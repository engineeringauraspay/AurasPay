const { PrismaClient } = require('@prisma/client');
const { logger } = require('../utils/logger');

const prisma = new PrismaClient();

class SubscriptionService {
  /**
   * Get subscription plan details
   */
  getPlanDetails(planName) {
    const plans = {
      PAYASYOUGO: {
        name: 'PAYASYOUGO',
        display_name: 'Pay as You Go',
        is_monthly: false,
        monthly_credits: 0,
        allowsApiKey: true,
        description: 'Buy credits as needed - $1 per credit'
      },
      STARTER: {
        name: 'STARTER',
        display_name: 'Starter Plan',
        is_monthly: true,
        monthly_credits: 250,
        allowsApiKey: true,
        price: 40,
        priceSOL: 0.16,
        priceUSDC: 40,
        description: 'Perfect for getting started'
      },
      GROWTH: {
        name: 'GROWTH',
        display_name: 'Growth Plan',
        is_monthly: true,
        monthly_credits: 850,
        allowsApiKey: true,
        price: 110,
        priceSOL: 0.44,
        priceUSDC: 110,
        description: 'Great for growing businesses'
      },
      ENTERPRISE: {
        name: 'ENTERPRISE',
        display_name: 'Enterprise Plan',
        is_monthly: true,
        monthly_credits: 2000,
        allowsApiKey: true,
        price: 270,
        priceSOL: 1.08,
        priceUSDC: 270,
        description: 'Best for high-volume merchants'
      }
    };

    return plans[planName.toUpperCase()] || null;
  }

  /**
   * Activate a subscription for a user
   */
  async activateSubscription(userId, planName, paymentMethod, paymentId, amountPaid) {
    try {
      const plan = this.getPlanDetails(planName);
      if (!plan) {
        throw new Error('Invalid plan name');
      }

      const now = new Date();
      const endDate = plan.is_monthly
        ? new Date(now.getFullYear(), now.getMonth() + 1, now.getDate())
        : null; // Pay-as-you-go doesn't expire

      // Use transaction to ensure data consistency
      const result = await prisma.$transaction(async (tx) => {
        // Create subscription record
        const subscription = await tx.subscription.create({
          data: {
            userId,
            plan_name: plan.name,
            credits: plan.is_monthly ? plan.monthly_credits : 0,
            status: 'ACTIVE',
            start_date: now,
            endDate,
            is_monthly: plan.is_monthly,
            auto_renew: false,
            stripe_payment_id: paymentMethod === 'stripe' ? paymentId : null,
            crypto_payment_id: paymentMethod === 'crypto' ? paymentId : null,
            amountPaid
          }
        });

        // Update user subscription status
        const updateData = {
          subscription_tier: plan.name,
          subscription_status: 'ACTIVE',
          subscriptionStartDate: now,
          subscriptionEndDate: endDate
        };

        // For monthly plans, set monthly credits and reset date
        if (plan.is_monthly) {
          updateData.monthly_credits = plan.monthly_credits;
          updateData.transaction_credits = plan.monthly_credits; // Set available credits
          updateData.credits_reset_date = endDate;
        }

        const user = await tx.user.update({
          where: { id: userId },
          data: updateData
        });

        return { subscription, user };
      });

      logger.info(`Subscription activated for user ${userId}: ${plan.name}`);
      return result;

    } catch (error) {
      logger.error('Error activating subscription:', error);
      throw error;
    }
  }

  /**
   * Check if user can generate API key
   */
  canGenerateApiKey(user) {
    // Admin users can always generate API keys
    if (user.is_admin === true) {
      return { allowed: true };
    }

    // Users with no plan (NONE) cannot generate API keys
    if (user.subscription_tier === 'NONE') {
      return { allowed: false, reason: 'API keys require an active plan. Please purchase credits or subscribe to a monthly plan.' };
    }

    // Pay-as-you-go users are allowed
    if (user.subscription_tier === 'PAYASYOUGO') {
      return { allowed: true };
    }

    // Check if monthly subscription is active
    if (user.subscription_status !== 'ACTIVE') {
      return { allowed: false, reason: 'Your subscription is not active. Please subscribe to a plan to use API features.' };
    }

    return { allowed: true };
  }

  /**
   * Expire subscriptions that have passed their end date
   */
  async expireSubscriptions() {
    try {
      const now = new Date();

      // Find all active subscriptions that have expired
      const expiredSubscriptions = await prisma.subscriptions.findMany({
        where: {
          status: 'ACTIVE',
          is_monthly: true,
          end_date: {
            lte: now
          }
        },
        include: {
          user: true
        }
      });

      logger.info(`Found ${expiredSubscriptions.length} expired subscriptions to process`);

      for (const subscription of expiredSubscriptions) {
        await prisma.$transaction(async (tx) => {
          // Update subscription status
          await tx.subscription.update({
            where: { id: subscription.id },
            data: { status: 'EXPIRED' }
          });

          // Update user status
          await tx.user.update({
            where: { id: subscription.userId },
            data: {
              subscription_status: 'EXPIRED',
              transaction_credits: 0, // Reset credits to 0
              monthly_credits: 0
            }
          });

          logger.info(`Expired subscription for user ${subscription.user.email}: ${subscription.plan_name}`);
        });
      }

      return expiredSubscriptions.length;

    } catch (error) {
      logger.error('Error expiring subscriptions:', error);
      throw error;
    }
  }

  /**
   * Reset monthly credits for active subscriptions
   */
  async resetMonthlyCredits() {
    try {
      const now = new Date();

      // Find users whose credits reset date has passed
      const usersToReset = await prisma.users.findMany({
        where: {
          subscription_status: 'ACTIVE',
          subscription_tier: { in: ['STARTER', 'GROWTH', 'ENTERPRISE'] },
          credits_reset_date: {
            lte: now
          }
        }
      });

      logger.info(`Found ${usersToReset.length} users to reset monthly credits`);

      for (const user of usersToReset) {
        const plan = this.getPlanDetails(user.subscription_tier);
        if (!plan || !plan.is_monthly) continue;

        const nextResetDate = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());

        await prisma.users.update({
          where: { id: user.id },
          data: {
            transaction_credits: plan.monthly_credits, // Reset to full monthly allocation
            monthly_credits: plan.monthly_credits,
            credits_reset_date: nextResetDate,
            subscriptionEndDate: nextResetDate
          }
        });

        logger.info(`Reset monthly credits for user ${user.email}: ${plan.monthly_credits} credits`);
      }

      return usersToReset.length;

    } catch (error) {
      logger.error('Error resetting monthly credits:', error);
      throw error;
    }
  }

  /**
   * Get user's subscription info
   */
  async getUserSubscriptionInfo(userId) {
    try {
      const user = await prisma.users.findUnique({
        where: { id: userId },
        select: {
          subscription_tier: true,
          subscription_status: true,
          subscriptionStartDate: true,
          subscriptionEndDate: true,
          monthly_credits: true,
          transaction_credits: true,
          credits_reset_date: true
        }
      });

      const plan = user.subscription_tier !== 'NONE'
        ? this.getPlanDetails(user.subscription_tier)
        : null;

      return {
        ...user,
        plan,
        is_monthly: plan?.is_monthly || false,
        allowsApiKey: plan?.allowsApiKey || false
      };

    } catch (error) {
      logger.error('Error getting user subscription info:', error);
      throw error;
    }
  }
}

module.exports = new SubscriptionService();
