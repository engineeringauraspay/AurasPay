#!/usr/bin/env node

require('dotenv').config();
const path = require('path');
const emailService = require(path.join(__dirname, '../utils/emailService'));
const crypto = require('crypto');

async function sendTestEmail() {
  console.log('\n📧 Sending Test Email...\n');

  if (!emailService.isConfigured()) {
    console.error('❌ Email service is not configured!');
    process.exit(1);
  }

  const testEmail = 'siyamweb3@gmail.com';
  const testToken = crypto.randomBytes(32).toString('hex');

  console.log(`Sending verification email to: ${testEmail}...\n`);

  try {
    const result = await emailService.sendVerificationEmail(
      testEmail,
      testToken,
      'Test User'
    );

    if (result.success) {
      console.log('✅ Test email sent successfully!');
      console.log(`📬 Message ID: ${result.messageId}`);
      console.log(`📧 Sent to: ${testEmail}`);
      console.log('\n🎉 Please check the inbox at siyamweb3@gmail.com\n');
    } else {
      console.error('❌ Failed to send test email');
      console.error('Error:', result.error);
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

sendTestEmail();
