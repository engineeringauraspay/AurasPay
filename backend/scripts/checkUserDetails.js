const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUserDetails(email) {
  try {
    console.log(`\n🔍 Checking user details for: ${email}\n`);

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        emailVerified: true,
        isAdmin: true,
        subscriptionTier: true,
        subscriptionStatus: true,
        transactionCredits: true,
        monthlyCredits: true,
        apiKey: true,
        createdAt: true
      }
    });

    if (!user) {
      console.log(`❌ User not found: ${email}`);
      return;
    }

    console.log('User Details:');
    console.log('─'.repeat(50));
    console.log(`Email:              ${user.email}`);
    console.log(`Email Verified:     ${user.emailVerified ? '✅' : '❌'}`);
    console.log(`Admin Status:       ${user.isAdmin ? '✅ Admin' : '❌ Not Admin'}`);
    console.log(`Subscription Tier:  ${user.subscriptionTier || 'None'}`);
    console.log(`Subscription Status: ${user.subscriptionStatus || 'None'}`);
    console.log(`Transaction Credits: ${user.transactionCredits}`);
    console.log(`Monthly Credits:    ${user.monthlyCredits || 'N/A'}`);
    console.log(`API Key:            ${user.apiKey ? '✅ Set' : '❌ Not Set'}`);
    console.log(`Created:            ${user.createdAt}`);
    console.log('─'.repeat(50));

    // Check if user needs upgrade
    if (!user.subscriptionTier || user.subscriptionTier === 'free') {
      console.log('\n⚠️  Issue Found:');
      console.log('   User has FREE tier - API keys require paid subscription');
      console.log('\n💡 Solution:');
      console.log('   Upgrade subscription tier to enable API key generation');
    } else if (!user.isAdmin) {
      console.log('\n⚠️  Issue Found:');
      console.log('   User is not marked as admin');
      console.log('\n💡 Solution:');
      console.log('   Set isAdmin to true for admin privileges');
    } else {
      console.log('\n✅ User configuration looks good!');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

const email = process.argv[2] || 'admin@auraspay.com';
checkUserDetails(email);
