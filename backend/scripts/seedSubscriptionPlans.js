const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const defaultPlans = [
  {
    name: 'payasyougo',
    displayName: 'Pay as You Go',
    description: 'Perfect for small businesses with occasional payment needs',
    credits: 1,
    price: 1.00,
    currency: 'USD',
    features: JSON.stringify([
      'Buy Credits Anytime',
      'Payment Links & QR Codes',
      'Basic Dashboard Analytics',
      'Email Support',
      'Credits Never Expire',
      '⚠️ No API Access',
      'Dashboard Use Only'
    ]),
    isActive: true,
    isMonthly: false,
    sortOrder: 1
  },
  {
    name: 'starter',
    displayName: 'Starter Plan',
    description: 'Great for growing businesses needing API integration',
    credits: 250,
    price: 40.00,
    currency: 'USD',
    features: JSON.stringify([
      '250 Credits/Month',
      'Full API Access',
      'Payment Links & QR Codes',
      'Advanced Dashboard & Analytics',
      'Email Support',
      'Credits Reset Monthly',
      'Integration Support'
    ]),
    isActive: true,
    isMonthly: true,
    sortOrder: 2
  },
  {
    name: 'growth',
    displayName: 'Growth Plan',
    description: 'Perfect for businesses with regular API usage',
    credits: 850,
    price: 110.00,
    currency: 'USD',
    features: JSON.stringify([
      '850 Credits/Month',
      'Full API Access & Webhooks',
      'Custom Payment Pages',
      'Advanced Dashboard & Analytics',
      'Priority Support',
      'Credits Reset Monthly',
      'Bulk Transaction Reports'
    ]),
    isActive: true,
    isMonthly: true,
    sortOrder: 3
  },
  {
    name: 'enterprise',
    displayName: 'Enterprise Plan',
    description: 'Best for high-volume merchants and enterprise applications',
    credits: 2000,
    price: 270.00,
    currency: 'USD',
    features: JSON.stringify([
      '2000 Credits/Month',
      'Full API Access & Webhooks',
      'White-label Payment Pages',
      'Custom Integration Support',
      'Dedicated Account Manager',
      'Credits Reset Monthly',
      'Advanced Fraud Protection',
      'Custom Reporting & Analytics'
    ]),
    isActive: true,
    isMonthly: true,
    sortOrder: 4
  }
];

async function seedSubscriptionPlans() {
  try {
    console.log('🌱 Seeding subscription plans...');

    for (const plan of defaultPlans) {
      const existingPlan = await prisma.subscriptionPlan.findUnique({
        where: { name: plan.name }
      });

      if (existingPlan) {
        console.log(`✅ Plan "${plan.name}" already exists, updating...`);
        await prisma.subscriptionPlan.update({
          where: { name: plan.name },
          data: plan
        });
      } else {
        console.log(`➕ Creating plan "${plan.name}"...`);
        await prisma.subscriptionPlan.create({
          data: plan
        });
      }
    }

    console.log('✅ Subscription plans seeded successfully!');
    
    // Display created plans
    const plans = await prisma.subscriptionPlan.findMany({
      orderBy: { sortOrder: 'asc' }
    });
    
    console.log('\n📋 Current subscription plans:');
    plans.forEach(plan => {
      console.log(`- ${plan.displayName}: ${plan.credits} credits for $${plan.price}`);
    });

  } catch (error) {
    console.error('❌ Error seeding subscription plans:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
seedSubscriptionPlans();
