const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function setupAdminAccount(email) {
  try {
    console.log(`\n🔧 Setting up admin account: ${email}\n`);

    // Check if user exists
    const user = await prisma.users.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        is_admin: true,
        subscription_tier: true,
        subscription_status: true
      }
    });

    if (!user) {
      console.log(`❌ User not found: ${email}`);
      console.log('\n💡 Create the user first, then run this script.');
      return;
    }

    console.log('Current Status:');
    console.log('─'.repeat(50));
    console.log(`Email:              ${user.email}`);
    console.log(`Admin:              ${user.is_admin ? '✅' : '❌'}`);
    console.log(`Subscription Tier:  ${user.subscription_tier || 'NONE'}`);
    console.log(`Subscription Status: ${user.subscription_status || 'INACTIVE'}`);
    console.log('─'.repeat(50));

    console.log('\n🔄 Updating admin account...\n');

    // Update user to admin with enterprise tier
    const updatedUser = await prisma.users.update({
      where: { email },
      data: {
        is_admin: true,
        subscription_tier: 'ENTERPRISE',
        subscription_status: 'ACTIVE',
        email_verified: true,
        monthly_credits: 999999, // Unlimited for admin
        transaction_credits: 999999 // Unlimited for admin
      }
    });

    console.log('✅ Admin account updated successfully!\n');
    console.log('New Status:');
    console.log('─'.repeat(50));
    console.log(`Email:              ${updatedUser.email}`);
    console.log(`Admin:              ${updatedUser.is_admin ? '✅ YES' : '❌ NO'}`);
    console.log(`Subscription Tier:  ${updatedUser.subscription_tier}`);
    console.log(`Subscription Status: ${updatedUser.subscription_status}`);
    console.log(`Email Verified:     ${updatedUser.email_verified ? '✅' : '❌'}`);
    console.log(`Transaction Credits: ${updatedUser.transaction_credits}`);
    console.log(`Monthly Credits:    ${updatedUser.monthly_credits}`);
    console.log('─'.repeat(50));

    console.log('\n🎉 Admin account is now fully configured!');
    console.log('\n✅ Admin can now:');
    console.log('   - Access admin dashboard');
    console.log('   - Generate API keys');
    console.log('   - Manage all users');
    console.log('   - Unlimited transaction credits');
    console.log('   - All enterprise features');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Get email from command line or use default
const email = process.argv[2] || 'admin@auraspay.com';

console.log('='.repeat(60));
console.log('SETUP ADMIN ACCOUNT');
console.log('='.repeat(60));

setupAdminAccount(email);
