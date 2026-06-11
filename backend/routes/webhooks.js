const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { PrismaClient } = require('@prisma/client');
const { logger } = require('../utils/logger');

const router = express.Router();
const prisma = new PrismaClient();

// Stripe webhook endpoint
router.post('/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    logger.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object;
      await handleCheckoutSessionCompleted(session);
      break;
    case 'checkout.session.expired':
      const expiredSession = event.data.object;
      logger.info(`Checkout session expired: ${expiredSession.id}`);
      break;
    case 'customer.subscription.created':
      const createdSubscription = event.data.object;
      await handleSubscriptionCreated(createdSubscription);
      break;
    case 'customer.subscription.updated':
      const updatedSubscription = event.data.object;
      await handleSubscriptionUpdated(updatedSubscription);
      break;
    case 'customer.subscription.trial_will_end':
      const trialEndingSubscription = event.data.object;
      await handleTrialWillEnd(trialEndingSubscription);
      break;
    case 'invoice.payment_succeeded':
      const successfulInvoice = event.data.object;
      await handleInvoicePaymentSucceeded(successfulInvoice);
      break;
    case 'invoice.payment_failed':
      const failedInvoice = event.data.object;
      await handleInvoicePaymentFailed(failedInvoice);
      break;
    case 'customer.subscription.deleted':
      const deletedSubscription = event.data.object;
      await handleSubscriptionDeleted(deletedSubscription);
      break;
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      await handlePaymentIntentSucceeded(paymentIntent);
      break;
    default:
      logger.info(`Unhandled event type: ${event.type}`);
  }

  res.json({ received: true });
});

// Handle successful checkout session
const handleCheckoutSessionCompleted = async (session) => {
  try {
    const { client_reference_id, mode, subscription: subscriptionId, customer } = session;

    if (!client_reference_id) {
      logger.error('No client_reference_id in checkout session');
      return;
    }

    // Find user by ID
    const user = await prisma.users.findUnique({
      where: { id: client_reference_id }
    });

    if (!user) {
      logger.error(`User not found for ID: ${client_reference_id}`);
      return;
    }

    // Check if this is a subscription checkout (trial) or one-time payment
    if (mode === 'subscription') {
      // This is a trial subscription - update user with Stripe subscription ID
      await prisma.users.update({
        where: { id: user.id },
        data: {
          stripe_customer_id: customer,
          stripe_subscription_id: subscriptionId
        }
      });

      logger.info(`Checkout completed for trial subscription: User ${user.email}, Subscription ${subscriptionId}`);
      // Actual subscription activation will be handled by subscription.created/updated webhook
    } else {
      // This is a one-time payment for credits (pay-as-you-go)
      const { amount_total } = session;
      const creditsToAdd = calculateCreditsFromAmount(amount_total);

      await prisma.$transaction(async (tx) => {
        await tx.users.update({
          where: { id: user.id },
          data: {
            transaction_credits: {
              increment: creditsToAdd
            }
          }
        });

        await tx.transactions.create({
          data: {
            user_id: user.id,
            credits_added: creditsToAdd,
            amount_paid: amount_total / 100,
            payment_method: 'STRIPE',
            stripe_payment_id: session.id,
            status: 'COMPLETED'
          }
        });
      });

      logger.info(`One-time payment completed: User ${user.email}, ${creditsToAdd} credits added`);
    }

  } catch (error) {
    logger.error('Error handling checkout session completed:', error);
  }
};

// Handle subscription created (when trial starts)
const handleSubscriptionCreated = async (subscription) => {
  try {
    const { customer, id: subscriptionId, status, trial_end, current_period_end, metadata } = subscription;

    logger.info(`Processing subscription.created webhook for subscription ${subscriptionId}, customer ${customer}`);

    // Find user by Stripe customer ID
    const user = await prisma.users.findUnique({
      where: { stripe_customer_id: customer }
    });

    if (!user) {
      logger.error(`User not found for Stripe customer: ${customer}`);
      return;
    }

    logger.info(`Found user ${user.email} for subscription ${subscriptionId}`);

    // Get plan name and credits from metadata, with fallbacks
    let planName = metadata?.plan_name || 'STARTER';
    let credits = parseInt(metadata?.credits);

    // If credits is NaN or 0, fetch from database based on plan name
    if (!credits || credits === 0) {
      logger.warn(`No credits in metadata for subscription ${subscriptionId}, fetching from database`);

      const subscriptionPlan = await prisma.subscription_plans.findUnique({
        where: { name: planName.toLowerCase() }
      });

      if (subscriptionPlan) {
        credits = subscriptionPlan.credits;
        logger.info(`Retrieved credits from database: ${credits} for plan ${planName}`);
      } else {
        // Final fallback based on plan name
        const planDefaults = { STARTER: 250, GROWTH: 850, ENTERPRISE: 2000 };
        credits = planDefaults[planName.toUpperCase()] || 250;
        logger.warn(`Using default credits: ${credits} for plan ${planName}`);
      }
    }

    logger.info(`Subscription ${subscriptionId}: plan=${planName}, credits=${credits}, status=${status}, trial_end=${trial_end}, current_period_end=${current_period_end}`);

    // Validate timestamps before creating Date objects
    const currentPeriodEndDate = current_period_end && !isNaN(current_period_end)
      ? new Date(current_period_end * 1000)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // Default to 30 days from now

    const updateData = {
      stripe_subscription_id: subscriptionId,
      subscription_tier: planName,
      subscription_status: status === 'trialing' ? 'TRIALING' : 'ACTIVE',
      subscription_start_date: new Date(),
      current_period_end: currentPeriodEndDate
    };

    // Assign credits if this is a trial subscription OR if it's an active paid subscription
    const isTrialSubscription = status === 'trialing' || (trial_end && !isNaN(trial_end));

    if (isTrialSubscription) {
      // EXISTING TRIAL USER - Let them complete their trial (grandfathered)
      if (trial_end && !isNaN(trial_end)) {
        updateData.trial_ends_at = new Date(trial_end * 1000);
        updateData.subscription_end_date = new Date(trial_end * 1000);
      }

      // Give trial users full credits immediately (backward compatibility)
      updateData.transaction_credits = credits;
      updateData.monthly_credits = credits;
      updateData.credits_reset_date = currentPeriodEndDate;

      logger.info(`GRANDFATHERED TRIAL - assigning ${credits} credits to user ${user.email}`);
    } else {
      // NEW SUBSCRIPTION - No trial, credits assigned on first payment
      logger.info(`New paid subscription for user ${user.email} - credits will be assigned on payment`);
    }

    await prisma.users.update({
      where: { id: user.id },
      data: updateData
    });

    logger.info(`✓ Subscription created successfully for user ${user.email}: ${planName}, Status: ${status}, Credits: ${credits}`);

  } catch (error) {
    logger.error('Error handling subscription created:', error);
    logger.error('Subscription data:', subscription);
  }
};

// Handle subscription updated
const handleSubscriptionUpdated = async (subscription) => {
  try {
    const { customer, id: subscriptionId, status, trial_end, current_period_end, cancel_at_period_end } = subscription;

    logger.info(`Processing subscription.updated webhook for subscription ${subscriptionId}, status ${status}`);

    const user = await prisma.users.findUnique({
      where: { stripe_customer_id: customer }
    });

    if (!user) {
      logger.error(`User not found for Stripe customer: ${customer}`);
      return;
    }

    // Validate timestamps before creating Date objects
    const currentPeriodEndDate = current_period_end && !isNaN(current_period_end)
      ? new Date(current_period_end * 1000)
      : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const updateData = {
      subscription_status: status.toUpperCase(),
      current_period_end: currentPeriodEndDate,
      cancel_at_period_end: cancel_at_period_end
    };

    if (trial_end && !isNaN(trial_end)) {
      updateData.trial_ends_at = new Date(trial_end * 1000);
    }

    await prisma.users.update({
      where: { id: user.id },
      data: updateData
    });

    logger.info(`Subscription updated for user ${user.email}: Status ${status}`);

  } catch (error) {
    logger.error('Error handling subscription updated:', error);
    logger.error('Subscription data:', subscription);
  }
};

// Handle trial ending soon (3 days before)
const handleTrialWillEnd = async (subscription) => {
  try {
    const { customer, trial_end } = subscription;

    const user = await prisma.users.findUnique({
      where: { stripe_customer_id: customer }
    });

    if (!user) {
      logger.error(`User not found for Stripe customer: ${customer}`);
      return;
    }

    const trialEndDate = new Date(trial_end * 1000);
    logger.info(`Trial ending soon for user ${user.email} on ${trialEndDate.toISOString()}`);

    // TODO: Send email notification to user about trial ending

  } catch (error) {
    logger.error('Error handling trial will end:', error);
  }
};

// Handle successful invoice payment
const handleInvoicePaymentSucceeded = async (invoice) => {
  try {
    const { customer, subscription: subscriptionId, amount_paid, billing_reason } = invoice;

    const user = await prisma.users.findUnique({
      where: { stripe_customer_id: customer }
    });

    if (!user) {
      logger.error(`User not found for Stripe customer: ${customer}`);
      return;
    }

    // If this is the first payment after trial or a renewal
    if (billing_reason === 'subscription_create' || billing_reason === 'subscription_cycle') {
      const subscription = await stripe.subscriptions.retrieve(subscriptionId);
      const planName = subscription.metadata?.plan_name || user.subscription_tier;
      const credits = parseInt(subscription.metadata?.credits) || user.monthly_credits;

      await prisma.$transaction(async (tx) => {
        // Update subscription status to ACTIVE
        await tx.users.update({
          where: { id: user.id },
          data: {
            subscription_status: 'ACTIVE',
            transaction_credits: credits,
            monthly_credits: credits,
            credits_reset_date: new Date(subscription.current_period_end * 1000),
            subscription_end_date: new Date(subscription.current_period_end * 1000),
            current_period_end: new Date(subscription.current_period_end * 1000)
          }
        });

        // Create transaction record
        await tx.transactions.create({
          data: {
            user_id: user.id,
            credits_added: credits,
            amount_paid: amount_paid / 100,
            payment_method: 'STRIPE_SUBSCRIPTION',
            stripe_payment_id: invoice.id,
            status: 'COMPLETED'
          }
        });
      });

      logger.info(`Invoice paid for user ${user.email}: ${billing_reason}, ${credits} credits added`);
    }

  } catch (error) {
    logger.error('Error handling invoice payment succeeded:', error);
  }
};

// Handle failed invoice payment
const handleInvoicePaymentFailed = async (invoice) => {
  try {
    const { customer, attempt_count, next_payment_attempt } = invoice;

    const user = await prisma.users.findUnique({
      where: { stripe_customer_id: customer }
    });

    if (!user) {
      logger.error(`User not found for Stripe customer: ${customer}`);
      return;
    }

    // Immediately suspend on payment failure (as per user requirement)
    await prisma.users.update({
      where: { id: user.id },
      data: {
        subscription_status: 'PAST_DUE',
        transaction_credits: 0,
        monthly_credits: 0
      }
    });

    logger.warn(`Payment failed for user ${user.email}: Attempt ${attempt_count}`);

    // TODO: Send email notification about payment failure

  } catch (error) {
    logger.error('Error handling invoice payment failed:', error);
  }
};

// Handle subscription deleted (cancelled)
const handleSubscriptionDeleted = async (subscription) => {
  try {
    const { customer, id: subscriptionId } = subscription;

    const user = await prisma.users.findUnique({
      where: { stripe_customer_id: customer }
    });

    if (!user) {
      logger.error(`User not found for Stripe customer: ${customer}`);
      return;
    }

    // Update user to inactive
    await prisma.users.update({
      where: { id: user.id },
      data: {
        subscription_status: 'CANCELLED',
        subscription_tier: 'NONE',
        transaction_credits: 0,
        monthly_credits: 0,
        stripe_subscription_id: null,
        cancel_at_period_end: false,
        trial_ends_at: null
      }
    });

    logger.info(`Subscription cancelled for user ${user.email}`);

  } catch (error) {
    logger.error('Error handling subscription deleted:', error);
  }
};

// Handle successful payment intent
const handlePaymentIntentSucceeded = async (paymentIntent) => {
  try {
    logger.info(`Payment intent succeeded: ${paymentIntent.id}`);
    // Additional logic can be added here if needed
  } catch (error) {
    logger.error('Error handling payment intent succeeded:', error);
  }
};

// Calculate credits based on payment amount (in cents)
const calculateCreditsFromAmount = (amountInCents) => {
  const amount = amountInCents / 100; // Convert to dollars
  
  // Updated Credit packages:
  // $40 = 250 credits (Basic Plan)
  // $110 = 850 credits (Professional Plan)
  // $270 = 2000 credits (Enterprise Plan)
  
  if (amount >= 270) {
    return Math.floor(amount / 270) * 2000;
  } else if (amount >= 110) {
    return Math.floor(amount / 110) * 850;
  } else if (amount >= 40) {
    return Math.floor(amount / 40) * 250;
  } else {
    // For custom amounts, give credits based on $1 per credit
    return Math.floor(amount);
  }
};

module.exports = router; 