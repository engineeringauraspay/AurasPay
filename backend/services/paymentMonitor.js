const { PrismaClient } = require('@prisma/client');
const { logger } = require('../utils/logger');
const paymentService = require('./paymentService');
const webhookService = require('../utils/webhookService');

const prisma = new PrismaClient();

class PaymentMonitor {
  constructor() {
    this.isRunning = false;
    this.interval = null;
    // Reduced frequency to avoid rate limits on free RPC
    // For better performance, upgrade to premium RPC (Helius, Alchemy)
    this.checkInterval = 30000; // Check every 30 seconds (was 10s)
    this.lastCheckTime = 0;
    this.minTimeBetweenChecks = 5000; // Minimum 5s between checks
  }

  /**
   * Start monitoring pending payments
   */
  start() {
    if (this.isRunning) {
      logger.warn('Payment monitor is already running');
      return;
    }

    logger.info('Starting payment monitor...');
    this.isRunning = true;

    // Check immediately on start
    this.checkPendingPayments();

    // Then check at regular intervals
    this.interval = setInterval(() => {
      this.checkPendingPayments();
    }, this.checkInterval);
  }

  /**
   * Stop monitoring
   */
  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    this.isRunning = false;
    logger.info('Payment monitor stopped');
  }

  /**
   * Check all pending payments for confirmation
   */
  async checkPendingPayments() {
    try {
      // Rate limiting protection
      const now = Date.now();
      if (now - this.lastCheckTime < this.minTimeBetweenChecks) {
        logger.debug('Skipping check - too soon since last check');
        return;
      }
      this.lastCheckTime = now;

      // Get all pending payments (created in last 15 minutes to avoid checking old ones)
      const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);

      const pendingPayments = await prisma.payments.findMany({
        where: {
          status: 'PENDING',
          created_at: {
            gte: fifteenMinutesAgo
          }
        },
        select: {
          id: true,
          user_id: true,
          amount: true,
          currency: true,
          network: true,
          reference: true,
          label: true,
          created_at: true,
          recipient_address: true,
          webhook_url: true
        },
        orderBy: {
          created_at: 'desc' // Check newest first
        }
      });

      if (pendingPayments.length === 0) {
        return;
      }

      logger.info(`Checking ${pendingPayments.length} pending payment(s)...`);

      // Check each payment with delay to avoid rate limits
      for (let i = 0; i < pendingPayments.length; i++) {
        const payment = pendingPayments[i];

        // Add delay between checks to avoid rate limiting
        if (i > 0) {
          await new Promise(resolve => setTimeout(resolve, 2000)); // 2s delay between payments
        }

        await this.checkPayment(payment);
      }

    } catch (error) {
      logger.error('Error checking pending payments:', error);
    }
  }

  /**
   * Check a specific payment for confirmation on blockchain
   */
  async checkPayment(payment) {
    try {
      const network = payment.network || 'solana';

      logger.info(`Checking payment ${payment.id} on ${network}...`);

      // Use the payment service to check for transactions
      const result = await paymentService.findTransactionByReference({
        network,
        reference: payment.reference,
        recipient: payment.recipient_address,
        amount: payment.amount,
        token: payment.currency
      });

      if (result.found && result.signature) {
        // Transaction found! Verify and complete payment
        await this.completePayment(payment, result.signature);
      } else {
        // Check if payment has expired (15 minutes)
        const expiryTime = new Date(payment.created_at.getTime() + 15 * 60 * 1000);
        if (new Date() > expiryTime) {
          await this.expirePayment(payment);
        }
      }

    } catch (error) {
      logger.error(`Error checking payment ${payment.id}:`, error);
    }
  }

  /**
   * Complete a payment after verification
   */
  async completePayment(payment, signature) {
    try {
      logger.info(`Completing payment ${payment.id} with signature ${signature}`);

      // Update payment status
      const updatedPayment = await prisma.payments.update({
        where: { id: payment.id },
        data: {
          status: 'COMPLETED',
          transaction_signature: signature,
          verified_at: new Date()
        }
      });

      // Check if this is a credit purchase payment
      if (payment.label && payment.label.includes('AURAS Pay Credits')) {
        await this.addCreditsToUser(payment);
      }

      logger.info(`Payment ${payment.id} completed successfully`);

      // Send webhook notification if webhook URL is provided
      if (payment.webhook_url) {
        try {
          // Get user with webhook_secret
          const user = await prisma.users.findUnique({
            where: { id: payment.user_id },
            select: {
              id: true,
              email: true,
              webhook_secret: true
            }
          });

          if (user) {
            await webhookService.sendPaymentCompleted(
              payment.webhook_url,
              updatedPayment,
              user,
              { signature },
              user.webhook_secret
            );
            logger.info(`Webhook sent for payment completion: ${payment.id} to ${payment.webhook_url}`);
          }
        } catch (webhookError) {
          logger.error(`Failed to send webhook for payment ${payment.id}:`, webhookError);
          // Don't fail the payment completion if webhook fails
        }
      }

    } catch (error) {
      logger.error(`Error completing payment ${payment.id}:`, error);
    }
  }

  /**
   * Add credits to user account for credit purchase payments
   */
  async addCreditsToUser(payment) {
    try {
      // Extract credits from label (e.g., "AURAS Pay Credits - 850 credits")
      const creditsMatch = payment.label.match(/(\d+)\s+credits/);

      if (!creditsMatch || !payment.user_id) {
        logger.warn(`Could not extract credits from payment ${payment.id}`);
        return;
      }

      const credits = parseInt(creditsMatch[1]);

      // Add credits to user account in a transaction
      await prisma.$transaction(async (tx) => {
        // Add credits to user
        await tx.user.update({
          where: { id: payment.user_id },
          data: {
            transaction_credits: {
              increment: credits
            }
          }
        });

        // Create transaction record
        await tx.transaction.create({
          data: {
            user_id: payment.user_id,
            credits_added: credits,
            amount_paid: payment.amount,
            payment_method: 'CRYPTO_AURAS_PAY',
            status: 'COMPLETED'
          }
        });
      });

      logger.info(`Added ${credits} credits to user ${payment.user_id} via crypto payment ${payment.id}`);

    } catch (error) {
      logger.error(`Error adding credits for payment ${payment.id}:`, error);
      throw error;
    }
  }

  /**
   * Mark payment as expired
   */
  async expirePayment(payment) {
    try {
      const updatedPayment = await prisma.payments.update({
        where: { id: payment.id },
        data: {
          status: 'EXPIRED'
        }
      });

      logger.info(`Payment ${payment.id} marked as expired`);

      // Send webhook notification if webhook URL is provided
      if (payment.webhook_url) {
        try {
          // Get user with webhook_secret
          const user = await prisma.users.findUnique({
            where: { id: payment.user_id },
            select: {
              id: true,
              email: true,
              webhook_secret: true
            }
          });

          if (user) {
            await webhookService.sendPaymentExpired(
              payment.webhook_url,
              updatedPayment,
              user,
              user.webhook_secret
            );
            logger.info(`Webhook sent for payment expiration: ${payment.id} to ${payment.webhook_url}`);
          }
        } catch (webhookError) {
          logger.error(`Failed to send webhook for expired payment ${payment.id}:`, webhookError);
          // Don't fail the expiration if webhook fails
        }
      }

    } catch (error) {
      logger.error(`Error expiring payment ${payment.id}:`, error);
    }
  }
}

// Create singleton instance
const paymentMonitor = new PaymentMonitor();

module.exports = paymentMonitor;
