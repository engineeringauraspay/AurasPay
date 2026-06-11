const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 } = require('uuid');
const axios = require('axios');
const { logger } = require('../utils/logger');
const { authenticateApiKey } = require('../middleware/auth');
const paymentService = require('../services/paymentService');
const webhookService = require('../utils/webhookService');
const { generatePublicId } = require('../utils/publicIdGenerator');

const router = express.Router();
const prisma = new PrismaClient();

// ── Price conversion helpers ──────────────────────────────────────────────────

const COINGECKO_IDS = {
  SOL: 'solana', ETH: 'ethereum', BTC: 'bitcoin', BNB: 'binancecoin', TRX: 'tron'
};
const STABLECOINS = new Set(['USDC', 'USDT']);

async function fetchCryptoPrice(currency, fiatCurrency = 'USD') {
  if (STABLECOINS.has(currency)) {
    // Stablecoins are pegged 1:1 to USD; for other fiat we need the USD→fiat rate
    if (fiatCurrency === 'USD') return 1;
    // Reuse CoinGecko: fetch USD/fiat rate via a stable reference coin
    try {
      const r = await axios.get(
        `https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=${fiatCurrency.toLowerCase()}`,
        { timeout: 5000 }
      );
      return r.data?.tether?.[fiatCurrency.toLowerCase()] || null;
    } catch { return null; }
  }
  const coinId = COINGECKO_IDS[currency];
  if (!coinId) return null;
  try {
    const r = await axios.get(
      `https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=${fiatCurrency.toLowerCase()}`,
      { timeout: 5000 }
    );
    return r.data?.[coinId]?.[fiatCurrency.toLowerCase()] || null;
  } catch (err) {
    logger.error('CoinGecko price fetch error:', err.message);
    return null;
  }
}

// Helper function to convert snake_case to camelCase for frontend compatibility
const toCamelCase = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;

  if (Array.isArray(obj)) {
    return obj.map(item => toCamelCase(item));
  }

  const camelObj = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const camelKey = key.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
      camelObj[camelKey] = obj[key];
    }
  }
  return camelObj;
};

const isValidAddress = (address, network) => {
  return paymentService.isValidAddress(address, network);
};

// @route   POST /api/v1/payment-links
// @desc    Create payment link via API (for store integration)
// @access  API Key Required
router.post('/v1/payment-links', [
  authenticateApiKey,
  body('amount')
    .optional()
    .isFloat({ min: 0.000000001 })
    .withMessage('amount must be a positive number'),
  body('fiatAmount')
    .optional()
    .isFloat({ min: 0.000000001 })
    .withMessage('fiatAmount must be a positive number'),
  body('fiatCurrency')
    .optional()
    .isIn(['USD', 'EUR', 'GBP', 'AED', 'JPY', 'CAD', 'AUD', 'SGD', 'INR'])
    .withMessage('fiatCurrency must be one of: USD, EUR, GBP, AED, JPY, CAD, AUD, SGD, INR'),
  body('amount').custom((value, { req }) => {
    if (!value && !req.body.fiatAmount) {
      throw new Error('Provide either amount (crypto) or fiatAmount — at least one is required');
    }
    return true;
  }),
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
  body('reference')
    .optional()
    .isLength({ max: 100 })
    .withMessage('Reference must be less than 100 characters'),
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
          if (value.length < 20) {
            throw new Error('Invalid wallet address format');
          }
        }
      }
      return true;
    }),
  body('webhookUrl')
    .optional()
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Webhook URL must be a valid HTTP/HTTPS URL')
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

    const {
      currency = 'SOL',
      network,
      label,
      message,
      reference,
      walletAddress,
      webhookUrl,
    } = req.body;

    const fiatCurr = (req.body.fiatCurrency || 'USD').toUpperCase();
    let cryptoAmount = req.body.amount ? parseFloat(req.body.amount) : null;
    let fiatAmt      = req.body.fiatAmount ? parseFloat(req.body.fiatAmount) : null;

    // ── Auto-convert fiat → crypto ────────────────────────────────────────────
    if (!cryptoAmount && fiatAmt) {
      const price = await fetchCryptoPrice(currency, fiatCurr);
      if (!price) {
        return res.status(400).json({
          success: false,
          error: `Could not fetch live ${currency}/${fiatCurr} price. Provide the crypto amount directly via the 'amount' field.`
        });
      }
      cryptoAmount = fiatAmt / price;
      logger.info(`API: converted ${fiatAmt} ${fiatCurr} → ${cryptoAmount} ${currency} (rate: ${price})`);
    }

    // ── Auto-calculate fiat equivalent when only crypto provided (best-effort) ─
    if (cryptoAmount && !fiatAmt) {
      const price = await fetchCryptoPrice(currency, fiatCurr);
      if (price) {
        fiatAmt = parseFloat((cryptoAmount * price).toFixed(2));
        logger.info(`API: calculated fiat equivalent ${fiatAmt} ${fiatCurr} for ${cryptoAmount} ${currency}`);
      }
    }

    // Determine target network
    let targetNetwork;
    try {
      targetNetwork = network || paymentService.getNetworkForToken(currency);
    } catch (error) {
      return res.status(400).json({
        success: false,
        error: `Unsupported currency: ${currency}. Please select a valid currency.`
      });
    }

    // Validate token is supported on the target network
    if (!paymentService.isTokenSupportedOnNetwork(currency, targetNetwork)) {
      return res.status(400).json({
        success: false,
        error: `Token ${currency} is not supported on ${targetNetwork} network`
      });
    }

    // Resolve recipient wallet per network
    let recipientWallet = walletAddress;
    if (!recipientWallet) {
      if (targetNetwork === 'solana')        recipientWallet = req.user.wallet_address;
      else if (targetNetwork === 'ethereum') recipientWallet = req.user.eth_address;
      else if (targetNetwork === 'bitcoin')  recipientWallet = req.user.btc_address;
      else if (targetNetwork === 'bnb')      recipientWallet = req.user.bnb_address;
      else if (targetNetwork === 'tron')     recipientWallet = req.user.tron_address;
    }

    if (!recipientWallet) {
      return res.status(400).json({
        success: false,
        error: `Please provide a ${targetNetwork} wallet address or configure it in your account settings.`
      });
    }

    if (!isValidAddress(recipientWallet, targetNetwork)) {
      return res.status(400).json({
        success: false,
        error: `Invalid ${targetNetwork} wallet address.`
      });
    }

    const newPaymentId = uuidv4();
    const publicId = generatePublicId();
    const invoiceId = reference || `API-${Date.now()}-${uuidv4().substring(0, 8)}`;
    const finalMessage = message || `Payment for ${label}`;

    let paymentRequest;
    try {
      paymentRequest = await paymentService.createPaymentRequest({
        network: targetNetwork,
        recipient: recipientWallet,
        amount: cryptoAmount,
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

    const result = await prisma.payments.create({
        data: {
          id: newPaymentId,
          user_id: req.user.id,
          amount: cryptoAmount,
          currency,
          network: targetNetwork,
          label,
          message: finalMessage,
          recipient_address: recipientWallet,
          solana_pay_url: paymentRequest.url,
          qr_code_data: paymentRequest.qrCode,
          reference: paymentRequest.reference,
          public_id: publicId,
          webhook_url: webhookUrl,
          fiat_amount: fiatAmt || null,
          fiat_currency: fiatAmt ? fiatCurr : null,
          merchant_reference: reference || null,
          created_via_api: true,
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
          merchant_reference: true,
          status: true,
          created_at: true
        }
    });

    logger.info(`API payment link created by user ${req.user.email}: ${result.id}`);

    if (webhookUrl) {
      try {
        await webhookService.sendPaymentCreated(webhookUrl, result, req.user, req.user.webhook_secret);
      } catch (webhookError) {
        logger.error(`Failed to send webhook for payment ${result.id}:`, webhookError);
      }
    }

    const frontendUrl = process.env.FRONTEND_URL || 'https://pay.auraspay.com';

    const camelResult = toCamelCase(result);
    res.status(201).json({
      success: true,
      message: 'Payment link created successfully',
      data: {
        ...camelResult,
        reference: camelResult.merchantReference || null,
        merchantReference: undefined,
        recipientWallet,
        publicUrl: `${frontendUrl}/pay/${publicId}`
      }
    });

  } catch (error) {
    logger.error('API create payment link error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while creating payment link'
    });
  }
});

// @route   GET /api/v1/payment-links/:id
// @desc    Get payment link status via API
// @access  API Key Required
router.get('/v1/payment-links/:id', authenticateApiKey, async (req, res) => {
  try {
    const { id } = req.params;
    logger.info(`API: Fetching payment ${id} for user ${req.user.id}`);

    const payment = await prisma.payments.findFirst({
      where: {
        id: id,
        user_id: req.user.id
      },
      select: {
        id: true,
        public_id: true,
        amount: true,
        currency: true,
        network: true,
        label: true,
        message: true,
        recipient_address: true,
        solana_pay_url: true,
        qr_code_data: true,
        reference: true,
        transaction_hash: true,
        transaction_signature: true,
        webhook_url: true,
        fiat_amount: true,
        fiat_currency: true,
        merchant_reference: true,
        status: true,
        created_at: true,
        updated_at: true,
        verified_at: true
      }
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        error: 'Payment link not found'
      });
    }

    const frontendUrl = process.env.FRONTEND_URL || 'https://pay.auraspay.com';

    const camelPayment = toCamelCase(payment);
    res.json({
      success: true,
      data: {
        ...camelPayment,
        reference: camelPayment.merchantReference || null,
        merchantReference: undefined,
        publicUrl: `${frontendUrl}/pay/${payment.public_id}`
      }
    });

  } catch (error) {
    logger.error('API get payment link error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching payment link'
    });
  }
});

// @route   GET /api/v1/payment-links
// @desc    List payment links via API
// @access  API Key Required
router.get('/v1/payment-links', authenticateApiKey, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status,
      reference,
      from_date,
      to_date 
    } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build where clause
    const where = {
      user_id: req.user.id,
      ...(status && { status: status.toUpperCase() }),
      ...(reference && { merchant_reference: { contains: reference } }),
      ...(from_date || to_date) && {
        created_at: {
          ...(from_date && { gte: new Date(from_date) }),
          ...(to_date && { lte: new Date(to_date) })
        }
      }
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
          merchant_reference: true,
          fiat_amount: true,
          fiat_currency: true,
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
        payments: payments.map(p => {
          const cp = toCamelCase(p);
          return {
            ...cp,
            reference: cp.merchantReference || null,
            merchantReference: undefined,
            publicUrl: `${process.env.FRONTEND_URL || 'https://pay.auraspay.com'}/pay/${p.public_id}`
          };
        }),
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalPayments: total,
          hasNextPage: skip + parseInt(limit) < total,
          hasPreviousPage: parseInt(page) > 1
        }
      }
    });

  } catch (error) {
    logger.error('API list payments error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching payments'
    });
  }
});

// @route   GET /api/v1/account
// @desc    Get API account info and usage stats
// @access  API Key Required
router.get('/v1/account', authenticateApiKey, async (req, res) => {
  try {
    const user = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        wallet_address: true,
        transaction_credits: true,
        status: true,
        created_at: true
      }
    });

    // Get usage statistics
    const [totalPayments, totalApiPayments, completedPayments] = await Promise.all([
      prisma.payments.count({
        where: { user_id: req.user.id }
      }),
      prisma.payments.count({
        where: { 
          user_id: req.user.id,
          created_via_api: true 
        }
      }),
      prisma.payments.count({
        where: { 
          user_id: req.user.id,
          status: 'COMPLETED' 
        }
      })
    ]);

    res.json({
      success: true,
      data: {
        account: user,
        usage: {
          totalPayments,
          apiPayments: totalApiPayments,
          dashboardPayments: totalPayments - totalApiPayments,
          completedPayments,
          creditsRemaining: user.transaction_credits
        }
      }
    });

  } catch (error) {
    logger.error('API account info error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching account info'
    });
  }
});

// @route   GET /api/v1/supported-tokens
// @desc    Get list of supported tokens across all networks
// @access  API Key Required
router.get('/v1/supported-tokens', authenticateApiKey, async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        networks: paymentService.getSupportedNetworks(),
        tokens: paymentService.getAllSupportedTokens()
      }
    });
  } catch (error) {
    logger.error('API supported tokens error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching supported tokens'
    });
  }
});

// @route   POST /api/v1/payment-links/:id/verify
// @desc    Trigger an on-demand payment status check
// @access  API Key Required
router.post('/v1/payment-links/:id/verify', authenticateApiKey, async (req, res) => {
  try {
    const { id } = req.params;

    const payment = await prisma.payments.findFirst({
      where: { id, user_id: req.user.id }
    });

    if (!payment) {
      return res.status(404).json({ success: false, error: 'Payment not found' });
    }

    if (payment.status === 'COMPLETED') {
      return res.status(400).json({ success: false, error: 'Payment already completed' });
    }

    const result = await paymentService.findTransactionByReference({
      network: payment.network || 'solana',
      reference: payment.reference,
      recipient: payment.recipient_address,
      amount: payment.amount,
      token: payment.currency
    });

    if (result.found && result.signature) {
      const updatedPayment = await prisma.payments.update({
        where: { id },
        data: {
          status: 'COMPLETED',
          transaction_signature: result.signature,
          verified_at: new Date()
        }
      });

      if (payment.webhook_url) {
        try {
          const user = await prisma.users.findUnique({
            where: { id: req.user.id },
            select: { id: true, email: true, webhook_secret: true }
          });
          await webhookService.sendPaymentCompleted(payment.webhook_url, updatedPayment, user, result, user.webhook_secret);
        } catch (webhookError) {
          logger.error(`Failed to send webhook for payment ${id}:`, webhookError);
        }
      }

      logger.info(`API verify: payment ${id} confirmed with signature ${result.signature}`);

      return res.json({
        success: true,
        message: 'Payment verified successfully',
        data: toCamelCase(updatedPayment)
      });
    }

    res.status(404).json({
      success: false,
      error: 'Transaction not found on blockchain yet. Please retry shortly.',
      hint: 'It may take 10–30 seconds for the transaction to be confirmed.'
    });

  } catch (error) {
    logger.error('API verify payment error:', error);
    res.status(500).json({ success: false, error: 'Server error while verifying payment' });
  }
});

module.exports = router;
