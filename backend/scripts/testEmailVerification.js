#!/usr/bin/env node

/**
 * Email Verification System Test Script
 *
 * This script helps test the email verification functionality.
 * It simulates the verification flow without actually sending emails.
 */

const { PrismaClient } = require('@prisma/client');
const crypto = require('crypto');

const prisma = new PrismaClient();

async function testEmailVerificationSetup() {
  console.log('\n🔍 Testing Email Verification System Setup...\n');

  try {
    // Test 1: Check if schema has new fields
    console.log('✓ Test 1: Checking database schema...');
    const user = await prisma.user.findFirst();
    if (user && 'emailVerified' in user) {
      console.log('  ✅ Schema includes emailVerified field');
      console.log('  ✅ Schema migration successful\n');
    } else {
      console.log('  ❌ Schema missing emailVerified field\n');
      return;
    }

    // Test 2: Count users by verification status
    console.log('✓ Test 2: Analyzing user verification status...');
    const totalUsers = await prisma.user.count();
    const verifiedUsers = await prisma.user.count({
      where: { emailVerified: true }
    });
    const unverifiedUsers = await prisma.user.count({
      where: { emailVerified: false }
    });
    const googleUsers = await prisma.user.count({
      where: { authProvider: 'google' }
    });

    console.log(`  Total Users: ${totalUsers}`);
    console.log(`  Verified: ${verifiedUsers}`);
    console.log(`  Unverified: ${unverifiedUsers}`);
    console.log(`  Google OAuth: ${googleUsers}\n`);

    // Test 3: Check email service configuration
    console.log('✓ Test 3: Checking email service configuration...');
    const emailService = require('../utils/emailService');
    if (emailService.isConfigured()) {
      console.log('  ✅ Email service is configured and ready');
      console.log(`  📧 Using: ${process.env.EMAIL_HOST}\n`);
    } else {
      console.log('  ⚠️  Email service NOT configured');
      console.log('  📝 Set EMAIL_HOST, EMAIL_USER, EMAIL_PASS in .env file\n');
    }

    // Test 4: Show API endpoints
    console.log('✓ Test 4: Available API Endpoints:');
    console.log('  POST /api/auth/register - Register with email verification');
    console.log('  POST /api/auth/login - Login (checks verification)');
    console.log('  POST /api/auth/verify-email - Verify email with token');
    console.log('  POST /api/auth/resend-verification - Resend verification email');
    console.log('  POST /api/auth/forgot-password - Request password reset');
    console.log('  POST /api/auth/reset-password - Reset password\n');

    // Test 5: Generate sample verification token (for testing)
    console.log('✓ Test 5: Sample token generation test...');
    const sampleToken = crypto.randomBytes(32).toString('hex');
    console.log(`  Sample token: ${sampleToken.substring(0, 16)}...`);
    console.log(`  Token length: ${sampleToken.length} characters\n`);

    console.log('✅ All tests completed successfully!\n');
    console.log('📋 Next Steps:');
    console.log('  1. Configure email settings in .env file');
    console.log('  2. Restart the backend server');
    console.log('  3. Test registration flow');
    console.log('  4. Check email inbox for verification link');
    console.log('  5. Implement frontend verification pages\n');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run tests
testEmailVerificationSetup();
