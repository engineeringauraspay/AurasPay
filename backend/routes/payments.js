const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 } = require('uuid');
const { logger } = require('../utils/logger');
const { authenticate, authenticateApiKey, checkCredits } = require('../middleware/auth');
const paymentService = require('../services/paymentService');
const webhookService = require('../utils/webhookService');
const { generatePublicId, isValidPublicId } = require('../utils/publicIdGenerator');

const router = express.Router();
const prisma = new PrismaClient();

// Helper function to convert snake_case to camelCase for frontend compatibility
const toCamelCase = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;

  const camelObj = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const camelKey = key.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
      camelObj[camelKey] = obj[key];
    }
  }
  return camelObj;
};

// Validate wallet address for any network
const isValidAddress = (address, network) => {
  return paymentService.isValidAddress(address, network);
};

// @route   POST /api/payment-link
// @desc    Create a new payment link
// @access  Private (API Key or JWT)
router.post('/payment-link', [
  // Normalize field aliases so 'crypto' works as an alias for 'currency'
  (req, res, next) => {
    if (req.body.crypto && !req.body.currency) {
      req.body.currency = req.body.crypto;
    }
    next();
  },
  // Use either API key or JWT authentication
  (req, res, next) => {
    const authHeader = req.header('Authorization');
    const apiKeyHeader = req.header('X-API-Key');
    
    if (!authHeader && !apiKeyHeader) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required. Provide Authorization Bearer token or X-API-Key header.'
      });
    }

    // If X-API-Key header is present, use API key authentication
    if (apiKeyHeader) {
      return authenticateApiKey(req, res, next);
    }

    // If Authorization header is present, check if it's API key or JWT
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7);
      // Check if it's a UUID format (API key)
    const isApiKey = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(token);
    
    if (isApiKey) {
        return authenticateApiKey(req, res, next);
    } else {
        return authenticate(req, res, next);
      }
    }

    return res.status(401).json({
      success: false,
      error: 'Invalid authentication format'
    });
  },
  body('amount')
    .isFloat({ min: 0.000000001 })
    .withMessage('Amount must be a positive number'),
  body('currency')
    .optional()
    .isIn(['SOL', 'USDC', 'USDT', 'BTC', 'ETH', 'TRX', 'BNB'])
    .withMessage('Currency must be SOL, USDC, USDT, BTC, ETH, TRX, or BNB'),
  body('network')
    .optional()
    .isIn(['solana', 'bitcoin', 'ethereum', 'tron', 'bnb'])
    .withMessage('Network must be solana, bitcoin, ethereum, tron, or bnb'),
  body('label')
    .isLength({ min: 1, max: 100 })
    .withMessage('Label is required and must be less than 100 characters'),
  body('message')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Message must be less than 200 characters'),
  body('walletAddress')
    .optional()
    .custom((value, { req }) => {
      if (value) {
        try {
          const network = req.body.network || paymentService.getNetworkForToken(req.body.currency || 'SOL');
          if (!isValidAddress(value, network)) {
            throw new Error(`Invalid ${network} wallet address`);
          }
        } catch (error) {
          // Fallback to basic validation if network detection fails
          if (value.length < 20) {
            throw new Error('Invalid wallet address format');
          }
        }
      }
      return true;
    }),
  body('webhookUrl')
    .optional()
    .isURL({
      protocols: ['http', 'https'],
      require_protocol: true
    })
    .withMessage('Webhook URL must be a valid HTTP/HTTPS URL')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { amount, currency = 'SOL', network, label, message, walletAddress, webhookUrl, fiatAmount, fiatCurrency } = req.body;

    // Determine the network to use first
    let targetNetwork;
    try {
      targetNetwork = network || paymentService.getNetworkForToken(currency);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: `Unsupported currency: ${currency}. Please select a valid currency.`
      });
    }

    // Use provided wallet address or user's network-specific wallet address
    let recipientWallet = walletAddress;

    // If no wallet address provided, use the user's saved address for the target network
    if (!recipientWallet) {
      if (targetNetwork === 'solana') {
        recipientWallet = req.user.wallet_address;
      } else if (targetNetwork === 'ethereum') {
        recipientWallet = req.user.eth_address;
      } else if (targetNetwork === 'bitcoin') {
        recipientWallet = req.user.btc_address;
      } else if (targetNetwork === 'bnb') {
        recipientWallet = req.user.bnb_address;
      } else if (targetNetwork === 'tron') {
        recipientWallet = req.user.tron_address;
      }
    }

    if (!recipientWallet) {
      const networkLabel = targetNetwork === 'tron' ? 'Tron (TRX)' : targetNetwork;
      return res.status(400).json({
        success: false,
        error: `Please provide a ${networkLabel} wallet address for this payment, or configure your ${networkLabel} wallet address in settings.`
      });
    }

    // Validate the wallet address for the target network
    if (!isValidAddress(recipientWallet, targetNetwork)) {
      return res.status(400).json({
        success: false,
        error: `Invalid ${targetNetwork} wallet address. Please provide a valid ${targetNetwork} address.`
      });
    }

    // Generate unique invoice ID
    const invoiceId = `INV-${Date.now()}-${uuidv4().substring(0, 8)}`;
    const finalMessage = message || invoiceId;
    
    // Validate that the token is supported on the target network
    if (!paymentService.isTokenSupportedOnNetwork(currency, targetNetwork)) {
      return res.status(400).json({
        success: false,
        error: `Token ${currency} is not supported on ${targetNetwork} network`
      });
    }

    // Pre-generate the payment ID so we can embed it in the Transaction Request URL
    const newPaymentId = uuidv4();
    const publicId = generatePublicId();

    // Create payment request using the unified payment service.
    // For Solana, this returns a Transaction Request URL pointing to our split endpoint.
    let paymentRequest;
    try {
      paymentRequest = await paymentService.createPaymentRequest({
        network: targetNetwork,
        recipient: recipientWallet,
        amount: parseFloat(amount),
        token: currency,
        label,
        message: finalMessage,
        memo: invoiceId,
        paymentId: newPaymentId,
        publicId
      });
    } catch (error) {
      logger.error('Payment service error:', error);
      return res.status(400).json({
        success: false,
        error: error.message || 'Failed to create payment request'
      });
    }

    // Create payment record (no credit deduction — fees are collected on-chain)
    const result = await prisma.payments.create({
      data: {
        id: newPaymentId,
        user_id: req.user.id,
        amount: parseFloat(amount),
        currency,
        network: targetNetwork,
        label,
        message: finalMessage,
        recipient_address: recipientWallet,
        solana_pay_url: paymentRequest.url,
        qr_code_data: paymentRequest.qrCode,
        reference: paymentRequest.reference,
        public_id: publicId,
        created_via_api: false,
        webhook_url: webhookUrl,
        fiat_amount: fiatAmount ? parseFloat(fiatAmount) : null,
        fiat_currency: fiatAmount ? (fiatCurrency || 'USD') : null,
        updated_at: new Date()
      },
      select: {
        id: true,
        public_id: true,
        amount: true,
        currency: true,
        network: true,
        label: true,
        message: true,
        solana_pay_url: true,
        qr_code_data: true,
        fiat_amount: true,
        fiat_currency: true,
        status: true,
        created_at: true
      }
    });

    logger.info(`Payment link created by user ${req.user.email}: ${result.id}`);


    // Send webhook notification if webhook URL is provided
    if (webhookUrl) {
      try {
        await webhookService.sendPaymentCreated(webhookUrl, result, req.user, req.user.webhook_secret);
        logger.info(`Webhook sent for payment creation: ${result.id}`);
      } catch (webhookError) {
        logger.error(`Failed to send webhook for payment ${result.id}:`, webhookError);
        // Don't fail the payment creation if webhook fails
      }
    }

    // Generate public URL for shareable link
    const frontendUrl = process.env.FRONTEND_URL || 'https://pay.auraspay.com';
    const publicUrl = `${frontendUrl}/pay/${result.public_id}`;

    res.status(201).json({
      success: true,
      message: 'Payment link created successfully',
      data: {
        payment: toCamelCase(result),
        recipientWallet,
        invoiceId,
        publicUrl
      }
    });

  } catch (error) {
    logger.error('Create payment link error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while creating payment link'
    });
  }
});

// @route   GET /api/payments/supported-tokens
// @desc    Get list of supported tokens for payments
// @access  Private
router.get('/supported-tokens', authenticate, async (req, res) => {
  try {
    const supportedTokens = {
      solana: [
        { symbol: 'SOL', name: 'Solana', decimals: 9 },
        { symbol: 'USDC', name: 'USD Coin', decimals: 6 },
        { symbol: 'USDT', name: 'Tether USD', decimals: 6 }
      ],
      bitcoin: [
        { symbol: 'BTC', name: 'Bitcoin', decimals: 8 }
      ],
      ethereum: [
        { symbol: 'ETH', name: 'Ethereum', decimals: 18 },
        { symbol: 'USDC', name: 'USD Coin', decimals: 6 },
        { symbol: 'USDT', name: 'Tether USD', decimals: 6 }
      ],
      tron: [
        { symbol: 'TRX', name: 'Tron', decimals: 6 },
        { symbol: 'USDT', name: 'Tether USD (TRC-20)', decimals: 6 }
      ],
      bnb: [
        { symbol: 'BNB', name: 'BNB', decimals: 18 },
        { symbol: 'USDC', name: 'USD Coin (BEP-20)', decimals: 18 },
        { symbol: 'USDT', name: 'Tether USD (BEP-20)', decimals: 18 }
      ]
    };

    const supportedNetworks = {
      solana: { name: 'Solana', tokens: ['SOL', 'USDC', 'USDT'] },
      bitcoin: { name: 'Bitcoin', tokens: ['BTC'] },
      ethereum: { name: 'Ethereum', tokens: ['ETH', 'USDC', 'USDT'] },
      tron: { name: 'Tron', tokens: ['TRX', 'USDT'] },
      bnb: { name: 'BNB Smart Chain', tokens: ['BNB', 'USDC', 'USDT'] }
    };

    res.json({
      success: true,
      data: {
        tokens: supportedTokens,
        networks: supportedNetworks
      }
    });
  } catch (error) {
    logger.error('Get supported tokens error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching supported tokens'
    });
  }
});

// @route   GET /api/payments
// @desc    Get user's recent payment links
// @access  Private (JWT or API Key)
router.get('/', authenticate, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      user_id: req.user.id,
      ...(status && { status: status.toUpperCase() })
    };

    const [payments, total] = await Promise.all([
      prisma.payments.findMany({
        where,
        select: {
          id: true,
          public_id: true,
          amount: true,
          currency: true,
          network: true,
          label: true,
          message: true,
          solana_pay_url: true,
          status: true,
          created_at: true,
          updated_at: true
        },
        orderBy: { created_at: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.payments.count({ where })
    ]);

    res.json({
      success: true,
      data: {
        payments: payments.map(p => toCamelCase(p)),
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalItems: total,
          itemsPerPage: parseInt(limit)
        }
      }
    });

  } catch (error) {
    logger.error('Get payments error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching payments'
    });
  }
});

// @route   GET /api/balance
// @desc    Get user's credit balance
// @access  Private
router.get('/balance', authenticate, async (req, res) => {
  try {
    const user = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: {
        transaction_credits: true,
        _count: {
          select: {
            payments: true,
            transactions: {
              where: { status: 'COMPLETED' }
            }
          }
        }
      }
    });

    res.json({
      success: true,
      data: {
        currentCredits: user.transaction_credits,
        totalPaymentsCreated: user._count.payments,
        totalCreditsPurchased: user._count.transactions
      }
    });

  } catch (error) {
    logger.error('Get balance error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching balance'
    });
  }
});

// @route   GET /api/payments/stats
// @desc    Get user's payment statistics
// @access  Private
router.get('/stats', authenticate, async (req, res) => {
  try {
    const stats = await prisma.payments.groupBy({
      by: ['status'],
      where: { user_id: req.user.id },
      _count: {
        status: true
      }
    });

    const totalAmount = await prisma.payments.aggregate({
      where: {
        user_id: req.user.id,
        status: 'COMPLETED'
      },
      _sum: {
        amount: true
      }
    });

    const formattedStats = stats.reduce((acc, stat) => {
      acc[stat.status.toLowerCase()] = stat._count.status;
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        paymentCounts: {
          pending: formattedStats.pending || 0,
          completed: formattedStats.completed || 0,
          expired: formattedStats.expired || 0,
          failed: formattedStats.failed || 0
        },
        totalAmountReceived: totalAmount._sum.amount || 0,
        currentCredits: req.user.transaction_credits
      }
    });

  } catch (error) {
    logger.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching statistics'
    });
  }
});

// @route   GET /api/payments/:id
// @desc    Get specific payment details
// @access  Private
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const payment = await prisma.payments.findFirst({
      where: {
        id,
        user_id: req.user.id
      },
      select: {
        id: true,
        amount: true,
        currency: true,
        network: true,
        label: true,
        message: true,
        recipient_address: true,
        solana_pay_url: true,
        qr_code_data: true,
        transaction_hash: true,
        transaction_signature: true,
        status: true,
        created_at: true,
        updated_at: true
      }
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    res.json({
      success: true,
      data: {
        payment: toCamelCase(payment)
      }
    });

  } catch (error) {
    logger.error('Get payment details error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching payment details'
    });
  }
});

// @route   POST /api/payments/:id/verify
// @desc    Verify a payment transaction
// @access  Private
router.post('/:id/verify', [
  authenticate,
  body('signature')
    .isLength({ min: 1 })
    .withMessage('Transaction signature is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { id } = req.params;
    const { signature } = req.body;

    // Get payment details
    const payment = await prisma.payments.findFirst({
      where: {
        id,
        user_id: req.user.id
      }
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    if (payment.status === 'COMPLETED') {
      return res.status(400).json({
        success: false,
        error: 'Payment already verified'
      });
    }

    // Get user's wallet address and webhook secret
    const user = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        wallet_address: true,
        webhook_secret: true
      }
    });

    // Verify the payment using the appropriate service
    const verification = await paymentService.verifyPayment({
      network: payment.network || 'solana',
      signature,
      txHash: signature, // For non-Solana networks, this would be txHash
      recipient: user.wallet_address,
      amount: payment.amount,
      token: payment.currency,
      reference: payment.reference
    });

    if (verification.verified) {
      // Update payment status
      const updatedPayment = await prisma.payments.update({
        where: { id },
        data: {
          status: 'COMPLETED',
          transaction_signature: signature,
          verified_at: new Date()
        }
      });

      logger.info(`Payment verified: ${id} with signature: ${signature}`);

      // Send webhook notification if webhook URL is provided
      if (payment.webhook_url) {
        try {
          await webhookService.sendPaymentCompleted(payment.webhook_url, updatedPayment, user, verification, user.webhook_secret);
          logger.info(`Webhook sent for payment completion: ${id}`);
        } catch (webhookError) {
          logger.error(`Failed to send webhook for payment ${id}:`, webhookError);
          // Don't fail the verification if webhook fails
        }
      }

      res.json({
        success: true,
        message: 'Payment verified successfully',
        data: {
          payment: updatedPayment,
          verification
        }
      });
    } else {
      res.status(400).json({
        success: false,
        error: 'Payment verification failed',
        details: verification.error
      });
    }

  } catch (error) {
    logger.error('Payment verification error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while verifying payment'
    });
  }
});

// Webhook handler functions
async function handlePaymentCompleted(paymentData) {
  try {
    logger.info('Processing completed payment:', paymentData.id);
    
    // Update payment status in database
    const payment = await prisma.payments.update({
      where: { id: paymentData.id },
      data: {
        status: 'COMPLETED',
        transaction_signature: paymentData.transaction_signature,
        verified_at: new Date()
      }
    });

    // Check if this is a credit purchase payment by label pattern
    if (payment.label && payment.label.includes('AURAS Pay Credits')) {
      try {
        // Extract credits from label (e.g., "AURAS Pay Credits - 850 credits")
        const creditsMatch = payment.label.match(/(\d+)\s+credits/);
        if (creditsMatch && payment.userId) {
          const credits = parseInt(creditsMatch[1]);
          
          // This is a credit purchase - add credits to user account
          await prisma.$transaction(async (tx) => {
            // Add credits to user
            await tx.users.update({
              where: { id: payment.userId },
              data: {
                transaction_credits: {
                  increment: credits
                }
              }
            });

            // Create transaction record
            await tx.transactions.create({
              data: {
                user_id: payment.userId,
                credits_added: credits,
                amount_paid: payment.amount,
                payment_method: 'CRYPTO_AURAS_PAY',
                status: 'COMPLETED'
              }
            });
          });

          logger.info(`Added ${credits} credits to user ${payment.userId} via crypto payment`);
        }
      } catch (creditProcessError) {
        logger.error('Error processing credit purchase:', creditProcessError);
      }
    }

  } catch (error) {
    logger.error('Error handling completed payment:', error);
    throw error;
  }
}

async function handlePaymentFailed(paymentData) {
  try {
    logger.info('Processing failed payment:', paymentData.id);
    
    // Update payment status in database
    await prisma.payments.update({
      where: { id: paymentData.id },
      data: {
        status: 'FAILED',
        failureReason: paymentData.error || 'Payment failed'
      }
    });

  } catch (error) {
    logger.error('Error handling failed payment:', error);
    throw error;
  }
}

// Handle webhook events
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const event = JSON.parse(req.body.toString());
    
    logger.info('Webhook received:', { type: event.type, paymentId: event.data?.id });

    switch (event.type) {
      case 'payment.completed':
        await handlePaymentCompleted(event.data);
        break;
      case 'payment.failed':
        await handlePaymentFailed(event.data);
        break;
      default:
        logger.warn('Unhandled webhook event type:', event.type);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    logger.error('Webhook error:', error);
    res.status(400).json({ error: 'Webhook processing failed' });
  }
});

// @route   GET /api/test-services
// @desc    Test service connectivity
// @access  Public
router.get('/test-services', (req, res) => {
  try {
    const serviceStatus = {
      solana: 'OK',
      bitcoin: 'OK',
      ethereum: 'OK',
      bnb: 'OK',
      paymentService: 'OK'
    };

    // Test each service
    try {
      paymentService.getService('solana');
    } catch (error) {
      serviceStatus.solana = error.message;
    }

    try {
      paymentService.getService('bitcoin');
    } catch (error) {
      serviceStatus.bitcoin = error.message;
    }

    try {
      paymentService.getService('ethereum');
    } catch (error) {
      serviceStatus.ethereum = error.message;
    }

    try {
      paymentService.getService('bnb');
    } catch (error) {
      serviceStatus.bnb = error.message;
    }

    res.json({
      success: true,
      data: {
        services: serviceStatus,
        networks: paymentService.getSupportedNetworks()
      }
    });
  } catch (error) {
    logger.error('Test services error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// @route   GET /api/payments/:id/status
// @desc    Get payment status (for monitoring crypto payments)
// @access  Public (anyone with payment ID can check status)
router.get('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;

    const payment = await prisma.payments.findUnique({
      where: { id },
      select: {
        id: true,
        status: true,
        amount: true,
        currency: true,
        label: true,
        transaction_signature: true,
        verified_at: true,
        created_at: true
      }
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    res.json({
      success: true,
      data: {
        status: payment.status,
        transactionSignature: payment.transaction_signature,
        verifiedAt: payment.verified_at
      }
    });

  } catch (error) {
    logger.error('Get payment status error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching payment status'
    });
  }
});

// @route   POST /api/payments/:id/force-check
// @desc    Manually trigger payment check (for when auto-detection fails due to RPC limits)
// @access  Private
router.post('/:id/force-check', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    // Get payment details
    const payment = await prisma.payments.findFirst({
      where: {
        id,
        user_id: req.user.id
      }
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    if (payment.status === 'COMPLETED') {
      return res.status(400).json({
        success: false,
        error: 'Payment already completed'
      });
    }

    logger.info(`Force checking payment ${id} for user ${req.user.email}`);

    // Check for the transaction
    const result = await paymentService.findTransactionByReference({
      network: payment.network || 'solana',
      reference: payment.reference,
      recipient: payment.recipient_address,
      amount: payment.amount,
      token: payment.currency
    });

    if (result.found && result.signature) {
      // Transaction found! Update payment
      const updatedPayment = await prisma.payments.update({
        where: { id },
        data: {
          status: 'COMPLETED',
          transaction_signature: result.signature,
          verified_at: new Date()
        }
      });

      // Check if this is a credit purchase
      if (payment.label && payment.label.includes('AURAS Pay Credits')) {
        const creditsMatch = payment.label.match(/(\d+)\s+credits/);
        if (creditsMatch) {
          const credits = parseInt(creditsMatch[1]);

          await prisma.$transaction(async (tx) => {
            await tx.users.update({
              where: { id: payment.userId },
              data: {
                transaction_credits: {
                  increment: credits
                }
              }
            });

            await tx.transactions.create({
              data: {
                user_id: payment.userId,
                credits_added: credits,
                amount_paid: payment.amount,
                payment_method: 'CRYPTO_AURAS_PAY',
                status: 'COMPLETED'
              }
            });
          });

          logger.info(`Added ${credits} credits to user ${payment.userId} via force-check`);
        }
      }

      res.json({
        success: true,
        message: 'Payment verified successfully!',
        data: {
          payment: updatedPayment,
          signature: result.signature
        }
      });
    } else {
      res.status(404).json({
        success: false,
        error: 'Transaction not found on blockchain yet. Please wait a moment and try again.',
        hint: 'It may take 10-30 seconds for the transaction to be confirmed.'
      });
    }

  } catch (error) {
    logger.error('Force check payment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while checking payment',
      details: error.message
    });
  }
});

// @route   GET /api/payments/public/:publicId
// @desc    Get payment details by public ID (for shareable payment links)
// @access  Public (No authentication required)
router.get('/public/:publicId', async (req, res) => {
  try {
    const { publicId } = req.params;

    // Validate public ID format
    if (!isValidPublicId(publicId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid payment link format'
      });
    }

    // Find payment by public ID
    const payment = await prisma.payments.findUnique({
      where: { public_id: publicId },
      select: {
        // Safe public fields only - never expose sensitive data
        public_id: true,
        amount: true,
        currency: true,
        network: true,
        label: true,
        message: true,
        solana_pay_url: true,
        qr_code_data: true,
        fiat_amount: true,
        fiat_currency: true,
        status: true,
        created_at: true
        // Explicitly NOT including: id, user_id, reference, webhook_url, recipient_address
      }
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    res.json({
      success: true,
      data: {
        payment: toCamelCase(payment)
      }
    });

  } catch (error) {
    logger.error('Get public payment error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching payment'
    });
  }
});

// Test route
router.get('/test', (req, res) => {
  res.json({ message: 'Payment routes working' });
});

module.exports = router; 