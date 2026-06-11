#!/usr/bin/env node

/**
 * Send Test Email Script
 *
 * This script sends a test verification email to verify your SMTP configuration.
 */

require('dotenv').config();
const emailService = require('../utils/emailService');
const crypto = require('crypto');

async function sendTestEmail() {
  console.log('\n📧 Testing Email Configuration...\n');

  // Check if email service is configured
  if (!emailService.isConfigured()) {
    console.error('❌ Email service is not configured!');
    console.error('Please set EMAIL_HOST, EMAIL_USER, EMAIL_PASS in .env file\n');
    process.exit(1);
  }

  console.log('✅ Email service is configured');
  console.log(`📧 SMTP Host: ${process.env.EMAIL_HOST}`);
  console.log(`👤 From: ${process.env.EMAIL_FROM}`);
  console.log(`📮 User: ${process.env.EMAIL_USER}\n`);

  // Generate a test token
  const testToken = crypto.randomBytes(32).toString('hex');

  // Email to send to - extract from EMAIL_FROM or use a default
  let testEmail = 'support@auraspay.com';
  if (process.env.EMAIL_FROM && process.env.EMAIL_FROM.includes('<')) {
    // Extract email from "Name <email@example.com>" format
    const match = process.env.EMAIL_FROM.match(/<(.+)>/);
    if (match) testEmail = match[1];
  } else if (process.env.EMAIL_USER && process.env.EMAIL_USER !== 'apikey' && process.env.EMAIL_USER.includes('@')) {
    testEmail = process.env.EMAIL_USER;
  }

  console.log(`Sending test verification email to: ${testEmail}...\n`);

  try {
    // Send verification email
    const result = await emailService.sendVerificationEmail(
      testEmail,
      testToken,
      'Test User'
    );

    if (result.success) {
      console.log('✅ Test email sent successfully!');
      console.log(`📬 Message ID: ${result.messageId}`);
      console.log('\n🎉 Email configuration is working correctly!');
      console.log('\n📋 Next steps:');
      console.log('  1. Check your inbox at:', testEmail);
      console.log('  2. Look for email from:', process.env.EMAIL_FROM);
      console.log('  3. Check spam folder if not in inbox');
      console.log('  4. Try registering a new user to test the full flow\n');
    } else {
      console.error('❌ Failed to send test email');
      console.error('Error:', result.error);
      console.error('\n🔍 Troubleshooting:');
      console.error('  1. Check your email credentials in .env');
      console.error('  2. Verify SMTP server is correct:', process.env.EMAIL_HOST);
      console.error('  3. Ensure port is correct:', process.env.EMAIL_PORT);
      console.error('  4. For Office365, verify account is not blocked');
      console.error('  5. Check if 2FA or app-specific password is needed\n');
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Error sending test email:', error.message);
    console.error(error);
    process.exit(1);
  }
}

// Run the test
sendTestEmail();
