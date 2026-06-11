const nodemailer = require('nodemailer');
const { logger } = require('./logger');

class EmailService {
  constructor() {
    this.transporter = null;
    this.sendgridClient = null;
    this.useSendGridAPI = false;
    this.initTransporter();
  }

  initTransporter() {
    // Check if email configuration is available
    if (!process.env.EMAIL_HOST || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      logger.warn('Email configuration not found. Email functionality will be disabled.');
      logger.warn('Please set EMAIL_HOST, EMAIL_USER, EMAIL_PASS, and EMAIL_FROM in your .env file');
      return;
    }

    // Check if we should use SendGrid HTTP API (to bypass SMTP port blocks)
    if (process.env.EMAIL_HOST === 'smtp.sendgrid.net' && process.env.EMAIL_USER === 'apikey') {
      try {
        const sgMail = require('@sendgrid/mail');
        sgMail.setApiKey(process.env.EMAIL_PASS);
        this.sendgridClient = sgMail;
        this.useSendGridAPI = true;
        logger.info('Email service initialized successfully with SendGrid HTTP API');
        return;
      } catch (error) {
        logger.error('Failed to initialize SendGrid HTTP API, falling back to SMTP:', error);
        // Fall through to SMTP initialization
      }
    }

    // Standard SMTP initialization for other providers
    try {
      this.transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        },
        tls: {
          rejectUnauthorized: true,
          minVersion: 'TLSv1.2'
        },
        connectionTimeout: parseInt(process.env.EMAIL_CONNECTION_TIMEOUT) || 60000,
        greetingTimeout: parseInt(process.env.EMAIL_GREETINGS_TIMEOUT) || 30000,
        socketTimeout: 60000
      });

      logger.info('Email service initialized successfully with SMTP');
    } catch (error) {
      logger.error('Failed to initialize email service:', error);
    }
  }

  async sendEmail({ to, subject, html, text }) {
    // SendGrid HTTP API
    if (this.useSendGridAPI && this.sendgridClient) {
      try {
        const fromAddress = process.env.EMAIL_FROM || 'noreply@auraspay.com';
        const msg = {
          to: to,
          from: fromAddress,
          replyTo: process.env.EMAIL_REPLY_TO || 'support@auraspay.com',
          subject: subject,
          text: text,
          html: html,
          headers: {
            'X-Mailer': 'AURAS Pay Email Service',
            'X-Priority': '3',
            'X-Entity-Ref-ID': `auraspay-${Date.now()}`,
          },
          mailSettings: {
            // bypass unsubscribe/suppression lists — transactional emails must always deliver
            bypassListManagement: {
              enable: true
            },
            footer: {
              enable: false
            },
            sandboxMode: {
              enable: false
            }
          },
          trackingSettings: {
            clickTracking: {
              enable: false,
              enableText: false
            },
            // disabled: tracking pixel pre-fetched by corporate email scanners can cause blocking
            openTracking: {
              enable: false
            },
            subscriptionTracking: {
              enable: false
            }
          },
          categories: ['transactional']
        };

        const response = await this.sendgridClient.send(msg);
        logger.info(`Email sent successfully to ${to} via SendGrid API`);

        return { success: true, messageId: response[0].headers['x-message-id'] };
      } catch (error) {
        logger.error(`Failed to send email to ${to} via SendGrid API:`, error.response?.body || error);
        return { success: false, error: error.message };
      }
    }

    // Standard SMTP
    if (!this.transporter) {
      logger.error('Email transporter not configured. Cannot send email.');
      return { success: false, error: 'Email service not configured' };
    }

    try {
      const fromAddress = process.env.EMAIL_FROM || process.env.EMAIL_USER;
      const mailOptions = {
        from: fromAddress,
        to,
        subject,
        text,
        html,
        headers: {
          'Return-Path': fromAddress,
          'Reply-To': process.env.EMAIL_REPLY_TO || 'support@auraspay.com',
          'X-Mailer': 'AURAS Pay Email Service',
          'X-Priority': '3',
          'Importance': 'Normal',
          'X-Entity-Ref-ID': `auraspay-${Date.now()}`,
          'MIME-Version': '1.0'
        }
      };

      const info = await this.transporter.sendMail(mailOptions);
      logger.info(`Email sent successfully to ${to}: ${info.messageId}`);

      return { success: true, messageId: info.messageId };
    } catch (error) {
      logger.error(`Failed to send email to ${to}:`, error);
      return { success: false, error: error.message };
    }
  }

  async sendVerificationEmail(email, verificationToken, verificationCode, userName = null) {
    const verificationUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email?token=${verificationToken}`;

    const subject = 'Verify Your Email - AURAS Pay';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .container {
            background-color: #ffffff;
            border-radius: 8px;
            padding: 40px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          }
          .logo {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo img {
            max-width: 180px;
            height: auto;
          }
          .logo h1 {
            color: #6366f1;
            margin: 10px 0 0 0;
            font-size: 28px;
          }
          .content {
            margin-bottom: 30px;
          }
          .verification-code-box {
            background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
            border-radius: 12px;
            padding: 30px;
            margin: 25px 0;
            text-align: center;
          }
          .verification-code-label {
            color: #ffffff;
            font-size: 14px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 10px;
          }
          .verification-code {
            font-size: 48px;
            font-weight: 700;
            color: #ffffff;
            letter-spacing: 8px;
            font-family: 'Courier New', monospace;
            margin: 10px 0;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          }
          .verification-code-instruction {
            color: #e0e7ff;
            font-size: 13px;
            margin-top: 10px;
          }
          .divider {
            text-align: center;
            margin: 30px 0;
            position: relative;
            color: #9ca3af;
            font-weight: 600;
            font-size: 14px;
          }
          .divider::before,
          .divider::after {
            content: '';
            position: absolute;
            top: 50%;
            width: 40%;
            height: 1px;
            background-color: #e5e7eb;
          }
          .divider::before {
            left: 0;
          }
          .divider::after {
            right: 0;
          }
          .button {
            display: inline-block;
            padding: 14px 32px;
            background-color: #6366f1;
            color: #ffffff !important;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
            text-align: center;
            margin: 20px 0;
          }
          .button:hover {
            background-color: #4f46e5;
          }
          .alternative-link {
            margin-top: 20px;
            padding: 15px;
            background-color: #f3f4f6;
            border-radius: 6px;
            word-break: break-all;
            font-size: 12px;
            color: #6b7280;
          }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            font-size: 12px;
            color: #6b7280;
            text-align: center;
          }
          .app-download {
            margin: 25px 0;
            padding: 20px;
            background-color: #f9fafb;
            border-radius: 8px;
            text-align: center;
          }
          .app-download h3 {
            color: #374151;
            margin: 0 0 15px 0;
            font-size: 16px;
          }
          .app-buttons {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 15px;
            flex-wrap: wrap;
          }
          .app-button {
            display: inline-block;
            text-decoration: none;
          }
          .app-button img {
            height: 60px;
            width: auto;
          }
          .coming-soon {
            display: inline-block;
            padding: 10px 20px;
            background-color: #e5e7eb;
            color: #6b7280;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 600;
          }
          .warning {
            margin-top: 20px;
            padding: 12px;
            background-color: #fef3c7;
            border-left: 4px solid #f59e0b;
            border-radius: 4px;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="logo">
            <img src="https://auraspay.com/_next/static/media/paylogo.ce72c0ce.png" alt="AURAS Pay Logo">
          </div>

          <div class="content">
            <h2>Welcome${userName ? ' ' + userName : ''}! 👋</h2>
            <p>Thank you for registering with AURAS Pay - your decentralized crypto payment gateway.</p>
            <p>To get started and activate your account, please verify your email address using the code below:</p>

            <div class="verification-code-box">
              <div class="verification-code-label">Your Verification Code</div>
              <div class="verification-code">${verificationCode}</div>
              <div class="verification-code-instruction">Enter this code on the verification page</div>
            </div>

            <div class="divider">OR</div>

            <p style="text-align: center; color: #6b7280; font-size: 14px;">Click the button below to verify automatically:</p>

            <div style="text-align: center;">
              <a href="${verificationUrl}" class="button">Verify Email Address</a>
            </div>

            <div class="alternative-link">
              <strong>Alternative link (if button doesn't work):</strong><br>
              <a href="${verificationUrl}" style="color: #6366f1;">${verificationUrl}</a>
            </div>

            <div class="warning">
              <strong>⏰ Note:</strong> This verification code and link will expire in 24 hours for security reasons.
            </div>

            <p style="margin-top: 30px;">
              <strong>What's next?</strong>
            </p>
            <ul>
              <li>Set up your crypto wallet addresses</li>
              <li>Generate your API key</li>
              <li>Start accepting crypto payments</li>
            </ul>
          </div>

          <div class="app-download">
            <h3>📱 Get Our POS App</h3>
            <p style="margin: 10px 0; color: #6b7280;">Accept crypto payments on the go with our mobile POS app!</p>
            <div class="app-buttons">
              <a href="https://play.google.com/store/apps/details?id=com.auraspay.pos&hl=en" class="app-button" target="_blank">
                <img src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" alt="Get it on Google Play" style="height: 60px;">
              </a>
            </div>
          </div>

          <div class="footer">
            <p>If you didn't create an account with AURAS Pay, please ignore this email.</p>
            <p>© ${new Date().getFullYear()} AURAS Pay. All rights reserved.</p>
            <p style="margin-top: 15px; font-size: 11px; color: #9ca3af;">
              AURAS Pay<br>
              Email: support@auraspay.com<br>
              Website: https://auraspay.com
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Welcome${userName ? ' ' + userName : ''}!

Thank you for registering with AURAS Pay.

Your verification code is: ${verificationCode}

Enter this code on the verification page, or click the link below:
${verificationUrl}

This code and link will expire in 24 hours.

If you didn't create an account with AURAS Pay, please ignore this email.

© ${new Date().getFullYear()} AURAS Pay
    `;

    return this.sendEmail({ to: email, subject, html, text });
  }

  async sendPasswordResetEmail(email, resetToken, userName = null) {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;

    const subject = 'Reset Your Password - AURAS Pay';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .container {
            background-color: #ffffff;
            border-radius: 8px;
            padding: 40px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          }
          .logo {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo img {
            max-width: 180px;
            height: auto;
          }
          .logo h1 {
            color: #6366f1;
            margin: 10px 0 0 0;
            font-size: 28px;
          }
          .content {
            margin-bottom: 30px;
          }
          .button {
            display: inline-block;
            padding: 14px 32px;
            background-color: #6366f1;
            color: #ffffff !important;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
            text-align: center;
            margin: 20px 0;
          }
          .button:hover {
            background-color: #4f46e5;
          }
          .alternative-link {
            margin-top: 20px;
            padding: 15px;
            background-color: #f3f4f6;
            border-radius: 6px;
            word-break: break-all;
            font-size: 12px;
            color: #6b7280;
          }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            font-size: 12px;
            color: #6b7280;
            text-align: center;
          }
          .app-download {
            margin: 25px 0;
            padding: 20px;
            background-color: #f9fafb;
            border-radius: 8px;
            text-align: center;
          }
          .app-download h3 {
            color: #374151;
            margin: 0 0 15px 0;
            font-size: 16px;
          }
          .app-buttons {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 15px;
            flex-wrap: wrap;
          }
          .app-button {
            display: inline-block;
            text-decoration: none;
          }
          .app-button img {
            height: 60px;
            width: auto;
          }
          .coming-soon {
            display: inline-block;
            padding: 10px 20px;
            background-color: #e5e7eb;
            color: #6b7280;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 600;
          }
          .warning {
            margin-top: 20px;
            padding: 12px;
            background-color: #fee2e2;
            border-left: 4px solid #ef4444;
            border-radius: 4px;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="logo">
            <img src="https://auraspay.com/_next/static/media/paylogo.ce72c0ce.png" alt="AURAS Pay Logo">
          </div>

          <div class="content">
            <h2>Password Reset Request 🔐</h2>
            <p>Hi${userName ? ' ' + userName : ''},</p>
            <p>We received a request to reset your password for your AURAS Pay account.</p>
            <p>Click the button below to create a new password:</p>

            <div style="text-align: center;">
              <a href="${resetUrl}" class="button">Reset Password</a>
            </div>

            <div class="alternative-link">
              <strong>Alternative link (if button doesn't work):</strong><br>
              <a href="${resetUrl}" style="color: #6366f1;">${resetUrl}</a>
            </div>

            <div class="warning">
              <strong>⏰ Important:</strong> This password reset link will expire in 1 hour for security reasons.
            </div>

            <p style="margin-top: 30px;">
              <strong>Security tip:</strong> Choose a strong password that includes uppercase and lowercase letters, numbers, and special characters.
            </p>
          </div>

          <div class="app-download">
            <h3>📱 Get Our POS App</h3>
            <p style="margin: 10px 0; color: #6b7280;">Accept crypto payments on the go with our mobile POS app!</p>
            <div class="app-buttons">
              <a href="https://play.google.com/store/apps/details?id=com.auraspay.pos&hl=en" class="app-button" target="_blank">
                <img src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" alt="Get it on Google Play" style="height: 60px;">
              </a>
            </div>
          </div>

          <div class="footer">
            <p><strong>Didn't request a password reset?</strong> You can safely ignore this email. Your password will not be changed.</p>
            <p>© ${new Date().getFullYear()} AURAS Pay. All rights reserved.</p>
            <p style="margin-top: 15px; font-size: 11px; color: #9ca3af;">
              AURAS Pay<br>
              Email: support@auraspay.com<br>
              Website: https://auraspay.com
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Password Reset Request

Hi${userName ? ' ' + userName : ''},

We received a request to reset your password for your AURAS Pay account.

To reset your password, please visit the following link:
${resetUrl}

This link will expire in 1 hour for security reasons.

If you didn't request a password reset, you can safely ignore this email. Your password will not be changed.

© ${new Date().getFullYear()} AURAS Pay
    `;

    return this.sendEmail({ to: email, subject, html, text });
  }

  async sendWelcomeEmail(email, userName = null) {
    const dashboardUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard`;

    const subject = 'Welcome to AURAS Pay! 🎉';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .container {
            background-color: #ffffff;
            border-radius: 8px;
            padding: 40px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          }
          .logo {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo img {
            max-width: 180px;
            height: auto;
          }
          .logo h1 {
            color: #6366f1;
            margin: 10px 0 0 0;
            font-size: 28px;
          }
          .content {
            margin-bottom: 30px;
          }
          .button {
            display: inline-block;
            padding: 14px 32px;
            background-color: #6366f1;
            color: #ffffff !important;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
            text-align: center;
            margin: 20px 0;
          }
          .feature-box {
            background-color: #f9fafb;
            padding: 20px;
            border-radius: 6px;
            margin: 15px 0;
          }
          .app-download {
            margin: 25px 0;
            padding: 20px;
            background-color: #f9fafb;
            border-radius: 8px;
            text-align: center;
          }
          .app-download h3 {
            color: #374151;
            margin: 0 0 15px 0;
            font-size: 16px;
          }
          .app-buttons {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 15px;
            flex-wrap: wrap;
          }
          .app-button {
            display: inline-block;
            text-decoration: none;
          }
          .app-button img {
            height: 60px;
            width: auto;
          }
          .coming-soon {
            display: inline-block;
            padding: 10px 20px;
            background-color: #e5e7eb;
            color: #6b7280;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 600;
          }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            font-size: 12px;
            color: #6b7280;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="logo">
            <img src="https://auraspay.com/_next/static/media/paylogo.ce72c0ce.png" alt="AURAS Pay Logo">
          </div>

          <div class="content">
            <h2>Welcome to AURAS Pay, ${userName || 'Friend'}! 🎉</h2>
            <p>Your email has been verified successfully! You now have full access to your account.</p>

            <div class="feature-box">
              <h3>🎁 Getting Started Bonus</h3>
              <p>We've credited your account with <strong>5 free transaction credits</strong> to help you get started!</p>
            </div>

            <div style="text-align: center;">
              <a href="${dashboardUrl}" class="button">Go to Dashboard</a>
            </div>

            <h3>Quick Start Guide:</h3>
            <ol>
              <li><strong>Set up your wallet addresses</strong> - Add your SOL, ETH, or BTC wallet addresses</li>
              <li><strong>Generate your API key</strong> - Create an API key for programmatic access</li>
              <li><strong>Create your first payment</strong> - Start accepting crypto payments</li>
              <li><strong>Explore subscription plans</strong> - Get more credits and unlock features</li>
            </ol>

            <div class="feature-box">
              <h3>🔗 Supported Networks</h3>
              <p>✓ Solana (SOL)<br>✓ Ethereum (ETH)<br>✓ Bitcoin (BTC)</p>
            </div>

            <p>Need help? Check out our API documentation or contact support.</p>
          </div>

          <div class="app-download">
            <h3>📱 Get Our POS App</h3>
            <p style="margin: 10px 0; color: #6b7280;">Accept crypto payments on the go with our mobile POS app!</p>
            <div class="app-buttons">
              <a href="https://play.google.com/store/apps/details?id=com.auraspay.pos&hl=en" class="app-button" target="_blank">
                <img src="https://play.google.com/intl/en_us/badges/static/images/badges/en_badge_web_generic.png" alt="Get it on Google Play" style="height: 60px;">
              </a>
            </div>
          </div>

          <div class="footer">
            <p>Thank you for choosing AURAS Pay for your crypto payment needs!</p>
            <p>© ${new Date().getFullYear()} AURAS Pay. All rights reserved.</p>
            <p style="margin-top: 15px; font-size: 11px; color: #9ca3af;">
              AURAS Pay<br>
              Email: support@auraspay.com<br>
              Website: https://auraspay.com
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Welcome to AURAS Pay, ${userName || 'Friend'}! 🎉

Your email has been verified successfully! You now have full access to your account.

Getting Started Bonus:
We've credited your account with 5 free transaction credits to help you get started!

Quick Start Guide:
1. Set up your wallet addresses - Add your SOL, ETH, or BTC wallet addresses
2. Generate your API key - Create an API key for programmatic access
3. Create your first payment - Start accepting crypto payments
4. Explore subscription plans - Get more credits and unlock features

Supported Networks:
✓ Solana (SOL)
✓ Ethereum (ETH)
✓ Bitcoin (BTC)

Visit your dashboard: ${dashboardUrl}

Need help? Check out our API documentation or contact support.

Thank you for choosing AURAS Pay!

© ${new Date().getFullYear()} AURAS Pay
    `;

    return this.sendEmail({ to: email, subject, html, text });
  }

  // Send ticket created notification email
  async sendTicketCreatedEmail(to, subject, description, ticketId, userEmail) {
    const dashboardUrl = process.env.FRONTEND_URL || 'https://auraspay.com/dashboard';
    const ticketUrl = `${dashboardUrl}/help?ticket=${ticketId}`;
    const adminTicketUrl = `${dashboardUrl}/admin/tickets/${ticketId}`;

    const emailSubject = `[AURAS Pay Support] New Ticket #${ticketId.substring(0, 8)}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700;">
              AURAS Pay Support
            </h1>
          </div>

          <div style="background-color: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            <h2 style="color: #1f2937; margin-top: 0; font-size: 24px;">New Support Ticket Created</h2>

            <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Ticket ID</p>
              <p style="margin: 0; color: #1f2937; font-size: 16px; font-family: 'Courier New', monospace; font-weight: 600;">#${ticketId.substring(0, 8)}</p>
            </div>

            <div style="margin: 25px 0;">
              <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 13px; font-weight: 600;">From:</p>
              <p style="margin: 0 0 20px 0; color: #1f2937; font-size: 15px;">${userEmail}</p>

              <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 13px; font-weight: 600;">Subject:</p>
              <p style="margin: 0 0 20px 0; color: #1f2937; font-size: 15px; font-weight: 600;">${subject}</p>

              <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 13px; font-weight: 600;">Description:</p>
              <p style="margin: 0; color: #1f2937; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${description}</p>
            </div>

            <div style="text-align: center; margin: 35px 0;">
              <a href="${adminTicketUrl}"
                 style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;
                        text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600;
                        font-size: 16px; box-shadow: 0 4px 6px rgba(102, 126, 234, 0.3);">
                View Ticket
              </a>
            </div>

            <div style="background-color: #fef3c7; border: 1px solid #fbbf24; padding: 15px; border-radius: 8px; margin-top: 25px;">
              <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.5;">
                <strong>⚡ Action Required:</strong> A user needs your help. Please review and respond to this ticket as soon as possible.
              </p>
            </div>
          </div>

          <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 13px;">
            <p>© ${new Date().getFullYear()} AURAS Pay. All rights reserved.</p>
            <p style="margin-top: 15px; font-size: 11px; color: #9ca3af;">
              AURAS Pay Support System<br>
              Email: support@auraspay.com<br>
              Website: https://auraspay.com
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
AURAS Pay Support - New Ticket Created

Ticket ID: #${ticketId.substring(0, 8)}
From: ${userEmail}
Subject: ${subject}

Description:
${description}

View ticket: ${adminTicketUrl}

A user needs your help. Please review and respond to this ticket as soon as possible.

© ${new Date().getFullYear()} AURAS Pay
    `;

    return this.sendEmail({ to, subject: emailSubject, html, text });
  }

  // Send ticket reply notification email
  async sendTicketReplyEmail(to, ticketSubject, message, ticketId, isAdminReply) {
    const dashboardUrl = process.env.FRONTEND_URL || 'https://auraspay.com/dashboard';
    const ticketUrl = isAdminReply
      ? `${dashboardUrl}/help?ticket=${ticketId}`
      : `${dashboardUrl}/admin/tickets/${ticketId}`;

    const emailSubject = isAdminReply
      ? `[AURAS Pay Support] Response to: ${ticketSubject}`
      : `[AURAS Pay Support] New reply on ticket #${ticketId.substring(0, 8)}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700;">
              AURAS Pay Support
            </h1>
          </div>

          <div style="background-color: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            <h2 style="color: #1f2937; margin-top: 0; font-size: 24px;">
              ${isAdminReply ? '✅ New Response from Support Team' : '💬 New Reply on Support Ticket'}
            </h2>

            <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Ticket</p>
              <p style="margin: 0; color: #1f2937; font-size: 16px; font-weight: 600;">${ticketSubject}</p>
              <p style="margin: 10px 0 0 0; color: #6b7280; font-size: 13px; font-family: 'Courier New', monospace;">ID: #${ticketId.substring(0, 8)}</p>
            </div>

            <div style="margin: 25px 0;">
              <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 13px; font-weight: 600;">
                ${isAdminReply ? 'Support Team replied:' : 'User replied:'}
              </p>
              <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; border: 1px solid #e5e7eb;">
                <p style="margin: 0; color: #1f2937; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${message}</p>
              </div>
            </div>

            <div style="text-align: center; margin: 35px 0;">
              <a href="${ticketUrl}"
                 style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;
                        text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600;
                        font-size: 16px; box-shadow: 0 4px 6px rgba(102, 126, 234, 0.3);">
                View Conversation
              </a>
            </div>

            ${isAdminReply ? `
            <div style="background-color: #dbeafe; border: 1px solid #3b82f6; padding: 15px; border-radius: 8px; margin-top: 25px;">
              <p style="margin: 0; color: #1e40af; font-size: 14px; line-height: 1.5;">
                <strong>💡 Tip:</strong> You can reply directly from your dashboard to continue the conversation.
              </p>
            </div>
            ` : ''}
          </div>

          <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 13px;">
            <p>© ${new Date().getFullYear()} AURAS Pay. All rights reserved.</p>
            <p style="margin-top: 15px; font-size: 11px; color: #9ca3af;">
              AURAS Pay Support System<br>
              Email: support@auraspay.com<br>
              Website: https://auraspay.com
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
AURAS Pay Support - ${isAdminReply ? 'New Response' : 'New Reply'}

Ticket: ${ticketSubject}
ID: #${ticketId.substring(0, 8)}

${isAdminReply ? 'Support Team replied:' : 'User replied:'}
${message}

View conversation: ${ticketUrl}

© ${new Date().getFullYear()} AURAS Pay
    `;

    return this.sendEmail({ to, subject: emailSubject, html, text });
  }

  // Send wallet ticket created notification email
  async sendWalletTicketCreatedEmail(to, subject, description, ticketId, userEmail, userName) {
    const dashboardUrl = process.env.FRONTEND_URL || 'https://auraspay.com/dashboard';
    const adminTicketUrl = `${dashboardUrl}/admin/wallet-tickets/${ticketId}`;

    const emailSubject = `[AURAS Wallet Support] New Ticket #${ticketId.substring(0, 8)}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700;">
              AURAS Wallet Support
            </h1>
          </div>

          <div style="background-color: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            <h2 style="color: #1f2937; margin-top: 0; font-size: 24px;">New Wallet Support Ticket</h2>

            <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Ticket ID</p>
              <p style="margin: 0; color: #1f2937; font-size: 16px; font-family: 'Courier New', monospace; font-weight: 600;">#${ticketId.substring(0, 8)}</p>
            </div>

            <div style="margin: 25px 0;">
              <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 13px; font-weight: 600;">From:</p>
              <p style="margin: 0 0 20px 0; color: #1f2937; font-size: 15px;">${userName ? `${userName} (${userEmail})` : userEmail}</p>

              <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 13px; font-weight: 600;">Subject:</p>
              <p style="margin: 0 0 20px 0; color: #1f2937; font-size: 15px; font-weight: 600;">${subject}</p>

              <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 13px; font-weight: 600;">Description:</p>
              <p style="margin: 0; color: #1f2937; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${description}</p>
            </div>

            <div style="text-align: center; margin: 35px 0;">
              <a href="${adminTicketUrl}"
                 style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white;
                        text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600;
                        font-size: 16px; box-shadow: 0 4px 6px rgba(102, 126, 234, 0.3);">
                View Ticket
              </a>
            </div>

            <div style="background-color: #fef3c7; border: 1px solid #fbbf24; padding: 15px; border-radius: 8px; margin-top: 25px;">
              <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.5;">
                <strong>⚡ Action Required:</strong> A wallet user needs your help. Please review and respond to this ticket as soon as possible.
              </p>
            </div>
          </div>

          <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 13px;">
            <p>© ${new Date().getFullYear()} AURAS Pay. All rights reserved.</p>
            <p style="margin-top: 15px; font-size: 11px; color: #9ca3af;">
              AURAS Wallet Support System<br>
              Email: support@auraspay.com<br>
              Website: https://auraspay.com
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
AURAS Wallet Support - New Ticket Created

Ticket ID: #${ticketId.substring(0, 8)}
From: ${userName ? `${userName} (${userEmail})` : userEmail}
Subject: ${subject}

Description:
${description}

View ticket: ${adminTicketUrl}

A wallet user needs your help. Please review and respond to this ticket as soon as possible.

© ${new Date().getFullYear()} AURAS Pay
    `;

    return this.sendEmail({ to, subject: emailSubject, html, text });
  }

  // Send wallet ticket reply notification email
  async sendWalletTicketReplyEmail(to, ticketSubject, message, ticketId, isAdminReply) {
    const emailSubject = isAdminReply
      ? `[AURAS Wallet Support] Response to: ${ticketSubject}`
      : `[AURAS Wallet Support] New reply on ticket #${ticketId.substring(0, 8)}`;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f3f4f6;">
        <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 700;">
              AURAS Wallet Support
            </h1>
          </div>

          <div style="background-color: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
            <h2 style="color: #1f2937; margin-top: 0; font-size: 24px;">
              ${isAdminReply ? '✅ New Response from Support Team' : '💬 New Reply on Support Ticket'}
            </h2>

            <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Ticket</p>
              <p style="margin: 0; color: #1f2937; font-size: 16px; font-weight: 600;">${ticketSubject}</p>
              <p style="margin: 10px 0 0 0; color: #6b7280; font-size: 13px; font-family: 'Courier New', monospace;">ID: #${ticketId.substring(0, 8)}</p>
            </div>

            <div style="margin: 25px 0;">
              <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 13px; font-weight: 600;">
                ${isAdminReply ? 'Support Team replied:' : 'User replied:'}
              </p>
              <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; border: 1px solid #e5e7eb;">
                <p style="margin: 0; color: #1f2937; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${message}</p>
              </div>
            </div>

            ${isAdminReply ? `
            <div style="background-color: #dbeafe; border: 1px solid #3b82f6; padding: 15px; border-radius: 8px; margin-top: 25px;">
              <p style="margin: 0; color: #1e40af; font-size: 14px; line-height: 1.5;">
                <strong>💡 Note:</strong> Our support team has responded to your ticket. Check your email for updates.
              </p>
            </div>
            ` : ''}
          </div>

          <div style="text-align: center; padding: 20px; color: #6b7280; font-size: 13px;">
            <p>© ${new Date().getFullYear()} AURAS Pay. All rights reserved.</p>
            <p style="margin-top: 15px; font-size: 11px; color: #9ca3af;">
              AURAS Wallet Support System<br>
              Email: support@auraspay.com<br>
              Website: https://auraspay.com
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
AURAS Wallet Support - ${isAdminReply ? 'New Response' : 'New Reply'}

Ticket: ${ticketSubject}
ID: #${ticketId.substring(0, 8)}

${isAdminReply ? 'Support Team replied:' : 'User replied:'}
${message}

© ${new Date().getFullYear()} AURAS Pay
    `;

    return this.sendEmail({ to, subject: emailSubject, html, text });
  }

  async sendWalletChangeEmail(email, code, userName = null) {
    const subject = 'Wallet Address Change Verification - AURAS Pay';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .container { background: #ffffff; border-radius: 8px; padding: 40px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
          .logo { text-align: center; margin-bottom: 30px; }
          .code-box { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); border-radius: 12px; padding: 30px; margin: 25px 0; text-align: center; }
          .code-label { color: #fff; font-size: 13px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; }
          .code { font-size: 48px; font-weight: 700; color: #fff; letter-spacing: 8px; font-family: 'Courier New', monospace; }
          .code-hint { color: #fef3c7; font-size: 13px; margin-top: 10px; }
          .warning { margin-top: 20px; padding: 14px; background: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px; font-size: 14px; }
          .security { margin-top: 20px; padding: 14px; background: #fee2e2; border-left: 4px solid #ef4444; border-radius: 4px; font-size: 14px; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="logo">
            <img src="https://auraspay.com/_next/static/media/paylogo.ce72c0ce.png" alt="AURAS Pay Logo" style="max-width:180px;">
          </div>
          <h2>Wallet Address Change Request${userName ? ' — ' + userName : ''}</h2>
          <p>We received a request to update the wallet addresses on your AURAS Pay account. Enter the code below to confirm this change.</p>

          <div class="code-box">
            <div class="code-label">Verification Code</div>
            <div class="code">${code}</div>
            <div class="code-hint">Valid for 15 minutes</div>
          </div>

          <div class="warning">
            <strong>⏰ This code expires in 15 minutes.</strong> If you did not request this change, please ignore this email — your wallet addresses will not be changed.
          </div>
          <div class="security">
            <strong>🔐 Security Notice:</strong> Never share this code with anyone. AURAS Pay staff will never ask for your verification codes.
          </div>

          <div class="footer">
            <p>© ${new Date().getFullYear()} AURAS Pay. All rights reserved.</p>
            <p>support@auraspay.com · https://auraspay.com</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
Wallet Address Change Verification - AURAS Pay

${userName ? 'Hello ' + userName + ',' : 'Hello,'}

Your verification code is: ${code}

This code expires in 15 minutes.

If you did not request this change, please ignore this email.

© ${new Date().getFullYear()} AURAS Pay
    `;

    return this.sendEmail({ to: email, subject, html, text });
  }

  async sendTwoFactorEmail(email, code, userName = null) {
    const subject = 'Your Login Verification Code - AURAS Pay';

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; }
          .container { background: #ffffff; border-radius: 8px; padding: 40px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
          .logo { text-align: center; margin-bottom: 30px; }
          .code-box { background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); border-radius: 12px; padding: 30px; margin: 25px 0; text-align: center; }
          .code-label { color: #fff; font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; }
          .code { font-size: 52px; font-weight: 700; color: #fff; letter-spacing: 10px; font-family: 'Courier New', monospace; margin: 10px 0; text-shadow: 0 2px 4px rgba(0,0,0,0.2); }
          .code-hint { color: #e0e7ff; font-size: 13px; margin-top: 8px; }
          .warning { margin-top: 20px; padding: 14px; background: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px; font-size: 14px; }
          .security { margin-top: 14px; padding: 14px; background: #fee2e2; border-left: 4px solid #ef4444; border-radius: 4px; font-size: 14px; }
          .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #6b7280; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="logo">
            <img src="https://auraspay.com/_next/static/media/paylogo.ce72c0ce.png" alt="AURAS Pay Logo" style="max-width:180px;">
          </div>
          <h2>Login Verification${userName ? ' — ' + userName : ''}</h2>
          <p>A login attempt was made on your AURAS Pay account. Enter the code below to complete your sign-in.</p>

          <div class="code-box">
            <div class="code-label">Your Verification Code</div>
            <div class="code">${code}</div>
            <div class="code-hint">Valid for 10 minutes · Do not share this code</div>
          </div>

          <div class="warning">
            <strong>⏰ This code expires in 10 minutes.</strong> If you did not attempt to log in, please change your password immediately.
          </div>
          <div class="security">
            <strong>🔐 Security Notice:</strong> AURAS Pay will never ask for this code. Never share it with anyone.
          </div>

          <div class="footer">
            <p>© ${new Date().getFullYear()} AURAS Pay. All rights reserved.</p>
            <p>support@auraspay.com · https://auraspay.com</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const text = `
AURAS Pay - Login Verification Code

${userName ? 'Hello ' + userName + ',' : 'Hello,'}

Your login verification code is: ${code}

This code expires in 10 minutes.

If you did not attempt to log in, please change your password immediately.
Never share this code with anyone.

© ${new Date().getFullYear()} AURAS Pay
    `;

    return this.sendEmail({ to: email, subject, html, text });
  }

  // Check if email service is configured
  isConfigured() {
    return this.transporter !== null || this.sendgridClient !== null;
  }
}

// Export singleton instance
module.exports = new EmailService();
