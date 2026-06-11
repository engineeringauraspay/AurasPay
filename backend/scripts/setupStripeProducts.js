require('dotenv').config();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Script to create Stripe Products and Prices (no trial)
 * Run this once to set up your Stripe products
 */

const plans = [
  {
    name: 'starter',
    displayName: 'Starter Plan',
    description: 'Perfect for getting started with API access and webhooks',
    credits: 250,
    price: 40.00,
    features: ['250 credits/month', 'Full API access', 'Webhook support', 'Advanced analytics', 'Email support']
  },
  {
    name: 'growth',
    displayName: 'Growth Plan',
    description: 'Great for growing businesses with custom payment pages',
    credits: 850,
    price: 110.00,
    features: ['850 credits/month', 'Full API access', 'Custom payment pages', 'Priority support', 'Advanced webhooks', '30% discount on additional credits']
  },
  {
    name: 'enterprise',
    displayName: 'Enterprise Plan',
    description: 'Best for high-volume merchants with white-label support',
    credits: 2000,
    price: 270.00,
    features: ['2000 credits/month', 'White-label solution', 'Dedicated support', 'Custom integrations', 'Fraud protection', '60% discount on additional credits']
  }
];

async function createStripeProducts() {
  console.log('🚀 Starting Stripe Products Setup...\n');

  for (const plan of plans) {
    try {
      console.log(`📦 Creating product: ${plan.displayName}...`);

      // Check if product already exists
      const existingProducts = await stripe.products.search({
        query: `name:'AURAS Pay - ${plan.displayName}'`
      });

      let product;
      if (existingProducts.data.length > 0) {
        product = existingProducts.data[0];
        console.log(`   ✓ Product already exists: ${product.id}`);
      } else {
        // Create Stripe Product
        product = await stripe.products.create({
          name: `AURAS Pay - ${plan.displayName}`,
          description: plan.description,
          metadata: {
            plan_name: plan.name,
            credits: plan.credits.toString(),
            features: JSON.stringify(plan.features)
          }
        });
        console.log(`   ✓ Product created: ${product.id}`);
      }

      // Check if price already exists
      const existingPrices = await stripe.prices.list({
        product: product.id,
        active: true
      });

      let price;
      if (existingPrices.data.length > 0) {
        price = existingPrices.data[0];
        console.log(`   ✓ Price already exists: ${price.id}`);
      } else {
        // Create Stripe Price with recurring subscription
        price = await stripe.prices.create({
          product: product.id,
          unit_amount: Math.round(plan.price * 100), // Convert to cents
          currency: 'usd',
          recurring: {
            interval: 'month'
          },
          metadata: {
            plan_name: plan.name,
            credits: plan.credits.toString()
          }
        });
        console.log(`   ✓ Price created: ${price.id} ($${plan.price}/month)`);
      }

      // Update database with Stripe Price ID
      const existingPlan = await prisma.subscriptionPlan.findUnique({
        where: { name: plan.name }
      });

      if (existingPlan) {
        await prisma.subscriptionPlan.update({
          where: { name: plan.name },
          data: {
            stripePriceId: price.id,
            price: plan.price,
            credits: plan.credits,
            description: plan.description,
            features: JSON.stringify(plan.features)
          }
        });
        console.log(`   ✓ Database updated with Price ID\n`);
      } else {
        await prisma.subscriptionPlan.create({
          data: {
            name: plan.name,
            displayName: plan.displayName,
            description: plan.description,
            credits: plan.credits,
            price: plan.price,
            currency: 'USD',
            stripePriceId: price.id,
            features: JSON.stringify(plan.features),
            isActive: true,
            isMonthly: true,
            sortOrder: plans.indexOf(plan)
          }
        });
        console.log(`   ✓ Database record created\n`);
      }

    } catch (error) {
      console.error(`   ✗ Error creating ${plan.name}:`, error.message);
    }
  }

  console.log('✅ Stripe Products Setup Complete!\n');
  console.log('📋 Summary:');
  const dbPlans = await prisma.subscriptionPlan.findMany({
    where: { isMonthly: true },
    orderBy: { sortOrder: 'asc' }
  });

  console.table(dbPlans.map(p => ({
    Name: p.displayName,
    Credits: p.credits,
    Price: `$${p.price}/month`,
    'Stripe Price ID': p.stripePriceId,
    Active: p.isActive ? '✓' : '✗'
  })));

  console.log('\n🔑 Next Steps:');
  console.log('1. Configure Stripe webhook endpoint in Stripe Dashboard');
  console.log('2. Set STRIPE_WEBHOOK_SECRET in your .env file');
  console.log('3. Test the subscription flow');
  console.log('\nWebhook URL: https://your-domain.com/api/webhooks/stripe');
  console.log('Required webhook events:');
  console.log('  - checkout.session.completed');
  console.log('  - customer.subscription.created');
  console.log('  - customer.subscription.updated');
  console.log('  - customer.subscription.deleted');
  console.log('  - customer.subscription.trial_will_end');
  console.log('  - invoice.payment_succeeded');
  console.log('  - invoice.payment_failed\n');
}

// Run the script
createStripeProducts()
  .catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
