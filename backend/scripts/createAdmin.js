const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function createAdminUser() {
  try {
    console.log('🔧 Creating admin user...');

    const adminEmail = 'admin@aurasepay.com';
    const adminPassword = 'admin123'; // Change this to a secure password

    // Check if admin already exists
    const existingAdmin = await prisma.users.findUnique({
      where: { email: adminEmail }
    });

    if (existingAdmin) {
      console.log('✅ Admin user already exists:', adminEmail);

      // Update to ensure is_admin is true
      await prisma.users.update({
        where: { email: adminEmail },
        data: { is_admin: true }
      });

      console.log('✅ Admin privileges confirmed');
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(adminPassword, 12);

    // Create admin user
    const adminUser = await prisma.users.create({
      data: {
        email: adminEmail,
        password_hash: hashedPassword,
        is_admin: true,
        transaction_credits: 1000, // Give admin plenty of credits
        status: 'ACTIVE'
      }
    });

    console.log('✅ Admin user created successfully!');
    console.log('📧 Email:', adminEmail);
    console.log('🔑 Password:', adminPassword);
    console.log('⚠️  Please change the password after first login!');
    console.log('🆔 User ID:', adminUser.id);

  } catch (error) {
    console.error('❌ Error creating admin user:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
createAdminUser();
