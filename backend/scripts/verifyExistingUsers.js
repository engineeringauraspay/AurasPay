const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verifyExistingUsers() {
  try {
    console.log('🔍 Finding users with unverified emails...\n');

    // Find all users who are not verified
    const unverifiedUsers = await prisma.user.findMany({
      where: {
        emailVerified: false
      },
      select: {
        id: true,
        email: true,
        createdAt: true,
        authProvider: true
      }
    });

    console.log(`Found ${unverifiedUsers.length} unverified users:\n`);

    unverifiedUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} (Created: ${user.createdAt.toISOString().split('T')[0]}, Provider: ${user.authProvider})`);
    });

    if (unverifiedUsers.length === 0) {
      console.log('✅ All users are already verified!');
      return;
    }

    console.log('\n📧 Verifying all existing users...\n');

    // Update all unverified users to verified
    const result = await prisma.user.updateMany({
      where: {
        emailVerified: false
      },
      data: {
        emailVerified: true,
        verificationToken: null,
        verificationTokenExpiry: null
      }
    });

    console.log(`✅ Successfully verified ${result.count} users!\n`);

    // Show updated users
    const verifiedUsers = await prisma.user.findMany({
      where: {
        id: {
          in: unverifiedUsers.map(u => u.id)
        }
      },
      select: {
        email: true,
        emailVerified: true
      }
    });

    console.log('Updated users:');
    verifiedUsers.forEach((user, index) => {
      console.log(`${index + 1}. ${user.email} - Verified: ${user.emailVerified ? '✅' : '❌'}`);
    });

    console.log('\n🎉 All existing users can now login!');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// If specific email is provided as argument, verify only that user
async function verifySingleUser(email) {
  try {
    console.log(`🔍 Checking user: ${email}\n`);

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        emailVerified: true,
        createdAt: true
      }
    });

    if (!user) {
      console.log(`❌ User not found: ${email}`);
      return;
    }

    if (user.emailVerified) {
      console.log(`✅ User ${email} is already verified!`);
      return;
    }

    console.log(`User details:`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Verified: ${user.emailVerified}`);
    console.log(`  Created: ${user.createdAt}`);

    console.log(`\n📧 Verifying user ${email}...\n`);

    await prisma.user.update({
      where: { email },
      data: {
        emailVerified: true,
        verificationToken: null,
        verificationTokenExpiry: null
      }
    });

    console.log(`✅ Successfully verified ${email}!`);
    console.log(`🎉 User can now login!`);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Main execution
const emailArg = process.argv[2];

if (emailArg) {
  console.log('='.repeat(60));
  console.log('VERIFY SINGLE USER');
  console.log('='.repeat(60));
  verifySingleUser(emailArg);
} else {
  console.log('='.repeat(60));
  console.log('VERIFY ALL EXISTING USERS');
  console.log('='.repeat(60));
  verifyExistingUsers();
}
