const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUser() {
  try {
    const email = process.argv[2] || 'stepankungur24@gmail.com';

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        emailVerified: true,
        passwordResetToken: true,
        passwordResetExpiry: true,
        createdAt: true
      }
    });

    if (user) {
      console.log('\n✅ User found:');
      console.log(JSON.stringify(user, null, 2));

      if (user.passwordResetToken) {
        console.log('\n📧 Password reset token exists');
        console.log('Token expires:', user.passwordResetExpiry);
        console.log('Token expired:', new Date() > new Date(user.passwordResetExpiry));
      } else {
        console.log('\n❌ No password reset token found');
      }
    } else {
      console.log(`\n❌ User not found: ${email}`);

      // List all users
      const allUsers = await prisma.user.findMany({
        select: { email: true },
        take: 10
      });
      console.log('\n📋 Recent users in database:');
      allUsers.forEach(u => console.log(`  - ${u.email}`));
    }
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUser();
