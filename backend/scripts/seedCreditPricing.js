const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const defaultCreditPricing = [
  {
    name: 'payasyougo',
    displayName: 'Pay as You Go',
    pricePerCredit: 1.00,
    minCredits: 5,
    maxCredits: 1000,
    isActive: true,
    allowedFor: 'ALL',
    subscriptionTier: null,
    description: 'Standard credit pricing - $1 per credit'
  },
  {
    name: 'additional_credits_starter',
    displayName: 'Additional Credits (Starter)',
    pricePerCredit: 0.70,
    minCredits: 5,
    maxCredits: 1000,
    isActive: true,
    allowedFor: 'MONTHLY_ONLY',
    subscriptionTier: 'STARTER',
    description: 'Extra credits for Starter plan subscribers - $0.70 per credit'
  },
  {
    name: 'additional_credits_growth',
    displayName: 'Additional Credits (Growth)',
    pricePerCredit: 0.60,
    minCredits: 5,
    maxCredits: 1000,
    isActive: true,
    allowedFor: 'MONTHLY_ONLY',
    subscriptionTier: 'GROWTH',
    description: 'Extra credits for Growth plan subscribers - $0.60 per credit'
  },
  {
    name: 'additional_credits_enterprise',
    displayName: 'Additional Credits (Enterprise)',
    pricePerCredit: 0.40,
    minCredits: 5,
    maxCredits: 1000,
    isActive: true,
    allowedFor: 'MONTHLY_ONLY',
    subscriptionTier: 'ENTERPRISE',
    description: 'Extra credits for Enterprise plan subscribers - $0.40 per credit'
  }
];

async function seedCreditPricing() {
  try {
    console.log('🌱 Seeding credit pricing...');

    for (const pricing of defaultCreditPricing) {
      const existingPricing = await prisma.creditPricing.findUnique({
        where: { name: pricing.name }
      });

      if (existingPricing) {
        console.log(`✅ Credit pricing "${pricing.name}" already exists, updating...`);
        await prisma.creditPricing.update({
          where: { name: pricing.name },
          data: pricing
        });
      } else {
        console.log(`➕ Creating credit pricing "${pricing.name}"...`);
        await prisma.creditPricing.create({
          data: pricing
        });
      }
    }

    console.log('✅ Credit pricing seeded successfully!');

    // Display created pricing
    const pricings = await prisma.creditPricing.findMany({
      orderBy: { createdAt: 'asc' }
    });

    console.log('\n📋 Current credit pricing:');
    pricings.forEach(pricing => {
      console.log(`- ${pricing.displayName}: $${pricing.pricePerCredit}/credit (${pricing.allowedFor})`);
    });

  } catch (error) {
    console.error('❌ Error seeding credit pricing:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
seedCreditPricing();
