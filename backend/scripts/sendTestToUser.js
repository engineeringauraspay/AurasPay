#!/usr/bin/env node

/**
 * Send Test Email to Specific Address
 */

require('dotenv').config();
const emailService = require('../utils/emailService');
const crypto = require('crypto');

async function sendTestEmail() {
  const testEmail = process.argv[2] || 'siyamweb3@gmail.com';

  console.log('\n📧 Testing Email Configuration...\n');

  if (!emailService.isConfigured()) {
    console.error('❌ Email service is not configured!');
    console.error('Please set EMAIL_HOST, EMAIL_USER, EMAIL_PASS in .env file\n');
    process.exit(1);
  }

  console.log('✅ Email service is configured');
  console.log(`📧 SMTP Host: ${process.env.EMAIL_HOST}`);
  console.log(`👤 From: ${process.env.EMAIL_FROM}`);
  console.log(`📮 To: ${testEmail}\n`);

  const testToken = crypto.randomBytes(32).toString('hex');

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
      console.log('\n🎉 Email sent!');
      console.log('\n📋 Next steps:');
      console.log('  1. Check inbox at:', testEmail);
      console.log('  2. Look for email from:', process.env.EMAIL_FROM);
      console.log('  3. Check spam folder if not in inbox');
      console.log('  4. Check email headers for SPF/DKIM/DMARC status\n');

      // Also send a password reset email for additional testing
      console.log('Sending password reset email as well...\n');
      const resetResult = await emailService.sendPasswordResetEmail(
        testEmail,
        crypto.randomBytes(32).toString('hex'),
        'Test User'
      );

      if (resetResult.success) {
        console.log('✅ Password reset email also sent successfully!');
        console.log(`📬 Message ID: ${resetResult.messageId}\n`);
      }
    } else {
      console.error('❌ Failed to send test email');
      console.error('Error:', result.error);
      console.error('\n🔍 Troubleshooting:');
      console.error('  1. Check your email credentials in .env');
      console.error('  2. Verify SendGrid API key is valid');
      console.error('  3. Check SendGrid domain authentication status');
      console.error('  4. Verify domain has DKIM records configured\n');
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Error sending test email:', error.message);
    console.error(error);
    process.exit(1);
  }
}

sendTestEmail();
