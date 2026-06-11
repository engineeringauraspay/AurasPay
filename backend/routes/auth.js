const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 } = require('uuid');
const { logger } = require('../utils/logger');
const { authenticate } = require('../middleware/auth');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const subscriptionService = require('../services/subscriptionService');
const { OAuth2Client } = require('google-auth-library');
const { generatePublicId } = require('../utils/publicIdGenerator');
const axios = require('axios');

const router = express.Router();
const prisma = new PrismaClient();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Helper function to convert snake_case to camelCase for frontend compatibility
const toCamelCase = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;

  const camelObj = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const camelKey = key.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
      camelObj[camelKey] = obj[key];
    }
  }
  return camelObj;
};

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Generate a short-lived 2FA pending token (10 min) — NOT a full auth token
const generateTwoFactorPendingToken = (userId) => {
  return jwt.sign(
    { userId, type: '2fa_pending' },
    process.env.JWT_SECRET,
    { expiresIn: '10m' }
  );
};

// Generate, hash, store, and email a 2FA OTP for a user
const emailService = require('../utils/emailService');

const sendTwoFactorCode = async (userId, userEmail, userName) => {
  const code = String(Math.floor(100000 + Math.random() * 900000)); // 6-digit
  const hashedCode = await bcrypt.hash(code, 10);
  const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await prisma.users.update({
    where: { id: userId },
    data: {
      two_fa_code: hashedCode,
      two_fa_expiry: expiry,
      two_fa_attempts: 0
    }
  });

  const emailResult = await emailService.sendTwoFactorEmail(userEmail, code, userName);
  if (!emailResult.success) {
    logger.error(`Failed to send 2FA code to ${userEmail}: ${emailResult.error}`);
    throw new Error('Failed to send verification email. Please try again.');
  }

  logger.info(`2FA code sent to ${userEmail}`);
};

// Verify reCAPTCHA token
const verifyRecaptcha = async (token) => {
  try {
    const secretKey = process.env.RECAPTCHA_SECRET_KEY;

    if (!secretKey) {
      logger.error('RECAPTCHA_SECRET_KEY is not configured');
      return { success: false, error: 'reCAPTCHA verification not configured' };
    }

    const response = await axios.post(
      'https://www.google.com/recaptcha/api/siteverify',
      null,
      {
        params: {
          secret: secretKey,
          response: token
        }
      }
    );

    if (response.data.success) {
      return { success: true };
    } else {
      logger.warn('reCAPTCHA verification failed:', response.data['error-codes']);
      return { success: false, error: 'reCAPTCHA verification failed' };
    }
  } catch (error) {
    logger.error('reCAPTCHA verification error:', error);
    return { success: false, error: 'reCAPTCHA verification error' };
  }
};

// @route   POST /auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must be at least 8 characters long and contain at least one lowercase letter, one uppercase letter, and one number'),
  body('recaptchaToken')
    .if((value, { req }) =>
      req.headers['x-client-type'] !== 'mobile-pos' && value !== 'mobile-app-bypass'
    )
    .notEmpty()
    .withMessage('reCAPTCHA verification is required'),
  body('walletAddress')
    .optional()
    .isLength({ min: 32, max: 44 })
    .withMessage('Invalid Solana wallet address format')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { email, password, recaptchaToken, walletAddress } = req.body;

    // Skip reCAPTCHA for mobile POS / bypass token (same as login route)
    const isMobileApp =
      req.headers['x-client-type'] === 'mobile-pos' ||
      recaptchaToken === 'mobile-app-bypass';

    if (!isMobileApp) {
      const recaptchaResult = await verifyRecaptcha(recaptchaToken);
      if (!recaptchaResult.success) {
        return res.status(400).json({
          success: false,
          error: recaptchaResult.error || 'reCAPTCHA verification failed. Please try again.'
        });
      }
    }

    // Check if user already exists
    const existingUser = await prisma.users.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User already exists with this email'
      });
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    // Generate verification token and code
    const crypto = require('crypto');
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationCode = crypto.randomInt(100000, 999999).toString().padStart(6, '0');
    const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Create user
    const user = await prisma.users.create({
      data: {
        id: uuidv4(),
        email,
        password_hash: passwordHash,
        wallet_address: walletAddress || null,
        email_verified: false,
        verification_token: verificationToken,
        verification_code: verificationCode,
        verification_token_expiry: verificationTokenExpiry,
        transaction_credits: 5,  // 5 welcome credits for testing
        updated_at: new Date()
      },
      select: {
        id: true,
        email: true,
        wallet_address: true,
        api_key: true,
        transaction_credits: true,
        status: true,
        email_verified: true,
        created_at: true
      }
    });

    // Send verification email
    const emailService = require('../utils/emailService');
    if (emailService.isConfigured()) {
      const emailResult = await emailService.sendVerificationEmail(email, verificationToken, verificationCode);
      if (!emailResult.success) {
        logger.error('Failed to send verification email:', emailResult.error);
        // Continue with registration even if email fails
      }
    } else {
      logger.warn('Email service not configured - verification email not sent');
    }

    logger.info(`New user registered: ${email}`);

    // DO NOT return JWT token - user must verify email first
    res.status(201).json({
      success: true,
      message: 'Registration successful! Please check your email to verify your account before logging in.',
      data: {
        email: user.email,
        requiresEmailVerification: true
      }
    });

  } catch (error) {
    logger.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error during registration'
    });
  }
});

// @route   POST /auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  body('recaptchaToken')
    .if((value, { req }) =>
      req.headers['x-client-type'] !== 'mobile-pos' && value !== 'mobile-app-bypass'
    )
    .notEmpty()
    .withMessage('reCAPTCHA verification is required')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { email, password, recaptchaToken } = req.body;

    // Skip reCAPTCHA for mobile POS app requests
    const isMobileApp =
      req.headers['x-client-type'] === 'mobile-pos' ||
      recaptchaToken === 'mobile-app-bypass';

    if (!isMobileApp) {
      const recaptchaResult = await verifyRecaptcha(recaptchaToken);
      if (!recaptchaResult.success) {
        return res.status(400).json({
          success: false,
          error: recaptchaResult.error || 'reCAPTCHA verification failed. Please try again.'
        });
      }
    }

    // Find user
    const user = await prisma.users.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        password_hash: true,
        name: true,
        picture: true,
        auth_provider: true,
        wallet_address: true,
        btc_address: true,
        eth_address: true,
        bnb_address: true,
        tron_address: true,
        company_name: true,
        position: true,
        location: true,
        city: true,
        onboarding_completed: true,
        onboarding_completed_at: true,
        api_key: true,
        transaction_credits: true,
        is_admin: true,
        status: true,
        subscription_tier: true,
        subscription_status: true,
        subscription_start_date: true,
        subscription_end_date: true,
        monthly_credits: true,
        credits_reset_date: true,
        stripe_customer_id: true,
        stripe_subscription_id: true,
        trial_ends_at: true,
        cancel_at_period_end: true,
        current_period_end: true,
        email_verified: true,
        created_at: true,
        updated_at: true
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // Check if account is active
    if (user.status !== 'ACTIVE') {
      return res.status(403).json({
        success: false,
        error: 'Account is not active'
      });
    }

    // Check if email is verified (only for email/password accounts)
    if (user.auth_provider === 'email' && !user.email_verified) {
      return res.status(403).json({
        success: false,
        error: 'Please verify your email address before logging in. Check your inbox for the verification link.',
        emailNotVerified: true,
        email: user.email
      });
    }

    // Skip 2FA for mobile POS app
    if (isMobileApp) {
      const token = generateToken(user.id);
      const { password_hash, ...userWithoutPassword } = user;
      const userCamelCase = toCamelCase(userWithoutPassword);
      logger.info(`User logged in (mobile bypass): ${email}`);
      return res.json({
        success: true,
        message: 'Login successful',
        data: { user: userCamelCase, token }
      });
    }

    // --- Two-Factor Authentication ---
    await sendTwoFactorCode(user.id, user.email, user.name);

    const twoFactorToken = generateTwoFactorPendingToken(user.id);

    logger.info(`2FA required for login: ${email}`);
    res.json({
      success: true,
      requiresTwoFactor: true,
      message: 'A verification code has been sent to your email.',
      data: {
        twoFactorToken,
        email: user.email
      }
    });

  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Server error during login'
    });
  }
});

// @route   POST /auth/verify-2fa
// @desc    Verify 2FA code and return full JWT
// @access  Public (requires twoFactorToken)
router.post('/verify-2fa', [
  body('twoFactorToken').notEmpty().withMessage('Two-factor token is required'),
  body('code').isLength({ min: 6, max: 6 }).isNumeric().withMessage('Code must be 6 digits')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, error: errors.array()[0].msg });
    }

    const { twoFactorToken, code } = req.body;

    // Verify the pending token
    let decoded;
    try {
      decoded = jwt.verify(twoFactorToken, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ success: false, error: 'Verification session expired. Please log in again.' });
    }

    if (decoded.type !== '2fa_pending') {
      return res.status(401).json({ success: false, error: 'Invalid token type.' });
    }

    // Fetch user with 2FA fields
    const user = await prisma.users.findUnique({
      where: { id: decoded.userId }
    });

    if (!user || user.status !== 'ACTIVE') {
      return res.status(401).json({ success: false, error: 'User not found or inactive.' });
    }

    // Check expiry
    if (!user.two_fa_code || !user.two_fa_expiry || new Date() > user.two_fa_expiry) {
      return res.status(400).json({ success: false, error: 'Verification code expired. Please log in again.' });
    }

    // Check attempt limit (max 5)
    if (user.two_fa_attempts >= 5) {
      // Clear the code so they must restart login
      await prisma.users.update({
        where: { id: user.id },
        data: { two_fa_code: null, two_fa_expiry: null, two_fa_attempts: 0 }
      });
      return res.status(429).json({ success: false, error: 'Too many failed attempts. Please log in again.' });
    }

    // Compare code
    const isValid = await bcrypt.compare(code, user.two_fa_code);
    if (!isValid) {
      await prisma.users.update({
        where: { id: user.id },
        data: { two_fa_attempts: { increment: 1 } }
      });
      const remaining = 4 - user.two_fa_attempts;
      return res.status(400).json({
        success: false,
        error: `Invalid code. ${remaining} attempt${remaining !== 1 ? 's' : ''} remaining.`
      });
    }

    // Code is valid — clear 2FA fields and issue full JWT
    await prisma.users.update({
      where: { id: user.id },
      data: { two_fa_code: null, two_fa_expiry: null, two_fa_attempts: 0 }
    });

    // Fetch full user data for response
    const fullUser = await prisma.users.findUnique({
      where: { id: user.id },
      select: {
        id: true, email: true, name: true, picture: true,
        auth_provider: true, wallet_address: true, btc_address: true,
        eth_address: true, bnb_address: true, tron_address: true,
        company_name: true, position: true, location: true, city: true,
        legal_trade_name: true, registered_address: true, company_mobile: true, tax_number: true,
        onboarding_completed: true, onboarding_completed_at: true,
        api_key: true, webhook_secret: true, transaction_credits: true,
        is_admin: true, status: true, subscription_tier: true, subscription_status: true,
        subscription_start_date: true, subscription_end_date: true,
        monthly_credits: true, credits_reset_date: true,
        stripe_customer_id: true, stripe_subscription_id: true,
        trial_ends_at: true, cancel_at_period_end: true, current_period_end: true,
        email_verified: true, created_at: true, updated_at: true
      }
    });

    const token = generateToken(user.id);
    const userCamelCase = toCamelCase(fullUser);

    logger.info(`2FA verified successfully for: ${user.email}`);
    res.json({
      success: true,
      message: 'Login successful',
      data: { user: userCamelCase, token }
    });

  } catch (error) {
    logger.error('2FA verification error:', error);
    res.status(500).json({ success: false, error: 'Server error during verification' });
  }
});

// @route   POST /auth/resend-2fa
// @desc    Resend 2FA code (requires a valid pending token)
// @access  Public (requires twoFactorToken)
router.post('/resend-2fa', [
  body('twoFactorToken').notEmpty().withMessage('Two-factor token is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, error: errors.array()[0].msg });
    }

    const { twoFactorToken } = req.body;

    let decoded;
    try {
      decoded = jwt.verify(twoFactorToken, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ success: false, error: 'Session expired. Please log in again.' });
    }

    if (decoded.type !== '2fa_pending') {
      return res.status(401).json({ success: false, error: 'Invalid token type.' });
    }

    const user = await prisma.users.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, name: true, status: true }
    });

    if (!user || user.status !== 'ACTIVE') {
      return res.status(401).json({ success: false, error: 'User not found or inactive.' });
    }

    // Generate a fresh code and new pending token
    await sendTwoFactorCode(user.id, user.email, user.name);
    const newTwoFactorToken = generateTwoFactorPendingToken(user.id);

    logger.info(`2FA code resent to: ${user.email}`);
    res.json({
      success: true,
      message: 'A new verification code has been sent to your email.',
      data: { twoFactorToken: newTwoFactorToken, email: user.email }
    });

  } catch (error) {
    logger.error('Resend 2FA error:', error);
    res.status(500).json({ success: false, error: error.message || 'Server error' });
  }
});

// @route   GET /auth/me
// @desc    Get current user profile
// @access  Private
router.get('/me', authenticate, async (req, res) => {
  try {
    // Convert to camelCase for frontend
    const userCamelCase = toCamelCase(req.user);

    logger.info(`/auth/me called for user: ${req.user.email}`);
    logger.info(`User data from middleware (camelCase):`, JSON.stringify({
      transactionCredits: userCamelCase.transactionCredits,
      walletAddress: userCamelCase.walletAddress,
      btcAddress: userCamelCase.btcAddress,
      ethAddress: userCamelCase.ethAddress,
      monthlyCredits: userCamelCase.monthlyCredits,
      subscriptionTier: userCamelCase.subscriptionTier
    }));

    res.json({
      success: true,
      data: {
        user: userCamelCase
      }
    });
  } catch (error) {
    logger.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// In-memory store for pending wallet address changes
// Map<userId, { code, expiry, wallets }>
const walletChangePending = new Map();

// Wallet address validation functions
const isValidSolanaAddress = (address) => {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address);
};

const isValidBitcoinAddress = (address) => {
  // Bitcoin address formats:
  // - P2PKH Legacy (1...) - 26-35 chars
  // - P2SH (3...) - 26-35 chars
  // - SegWit v0 Bech32 (bc1q...) - 42-62 chars
  // - Taproot/SegWit v1 Bech32m (bc1p...) - 62 chars
  const legacyRegex = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/;
  const segwitRegex = /^bc1q[a-z0-9]{38,58}$/;  // SegWit v0
  const taprootRegex = /^bc1p[a-z0-9]{58}$/;    // Taproot (always 62 chars total)
  return legacyRegex.test(address) || segwitRegex.test(address) || taprootRegex.test(address);
};

const isValidEthereumAddress = (address) => {
  // Ethereum address format: 0x followed by 40 hex characters
  return /^0x[a-fA-F0-9]{40}$/.test(address);
};

const isValidBNBAddress = (address) => {
  // BNB address format: same as Ethereum (0x followed by 40 hex characters)
  return /^0x[a-fA-F0-9]{40}$/.test(address);
};

const isValidTronAddress = (address) => {
  // Tron address format: starts with T, 34 characters, Base58
  return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(address);
};

// @route   PUT /auth/wallet
// @desc    Update user wallet address (legacy - Solana only)
// @access  Private
router.put('/wallet', [
  authenticate,
  body('walletAddress')
    .isLength({ min: 32, max: 44 })
    .withMessage('Invalid Solana wallet address format')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { walletAddress } = req.body;

    const updatedUser = await prisma.users.update({
      where: { id: req.user.id },
      data: { wallet_address: walletAddress },
      select: {
        id: true,
        email: true,
        wallet_address: true,
        btc_address: true,
        eth_address: true,
        bnb_address: true,
        tron_address: true,
        transaction_credits: true,
        status: true
      }
    });

    logger.info(`User ${req.user.email} updated wallet address`);

    // Convert to camelCase for frontend
    const userCamelCase = toCamelCase(updatedUser);

    res.json({
      success: true,
      message: 'Wallet address updated successfully',
      data: {
        user: userCamelCase
      }
    });

  } catch (error) {
    logger.error('Update wallet error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /auth/wallets
// @desc    Update user wallet addresses (multiple networks)
// @access  Private
// @route   POST /auth/wallets/request-change
// @desc    Request a wallet address change - sends 6-digit code to email
// @access  Private
router.post('/wallets/request-change', [
  authenticate,
  body('walletAddress')
    .optional()
    .custom((value) => {
      if (value && !isValidSolanaAddress(value)) throw new Error('Invalid Solana wallet address format');
      return true;
    }),
  body('btcAddress')
    .optional()
    .custom((value) => {
      if (value && !isValidBitcoinAddress(value)) throw new Error('Invalid Bitcoin wallet address format');
      return true;
    }),
  body('ethAddress')
    .optional()
    .custom((value) => {
      if (value && !isValidEthereumAddress(value)) throw new Error('Invalid Ethereum wallet address format');
      return true;
    }),
  body('bnbAddress')
    .optional()
    .custom((value) => {
      if (value && !isValidBNBAddress(value)) throw new Error('Invalid BNB wallet address format');
      return true;
    }),
  body('tronAddress')
    .optional()
    .custom((value) => {
      if (value && !isValidTronAddress(value)) throw new Error('Invalid Tron wallet address format');
      return true;
    })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, error: 'Validation failed', details: errors.array() });
    }

    const { walletAddress, btcAddress, ethAddress, bnbAddress, tronAddress } = req.body;

    if (!walletAddress && !btcAddress && !ethAddress && !bnbAddress && !tronAddress) {
      return res.status(400).json({ success: false, error: 'Please provide at least one wallet address' });
    }

    const crypto = require('crypto');
    const code = crypto.randomInt(100000, 999999).toString().padStart(6, '0');
    const expiry = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Store pending change
    walletChangePending.set(req.user.id, {
      code,
      expiry,
      wallets: { walletAddress, btcAddress, ethAddress, bnbAddress, tronAddress }
    });

    // Send verification email
    const emailService = require('../utils/emailService');
    if (emailService.isConfigured()) {
      await emailService.sendWalletChangeEmail(req.user.email, code, req.user.name);
    }

    logger.info(`Wallet change code sent to ${req.user.email}`);

    res.json({
      success: true,
      message: 'Verification code sent to your email address'
    });

  } catch (error) {
    logger.error('Wallet change request error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

router.put('/wallets', [
  authenticate,
  body('walletAddress')
    .optional()
    .custom((value) => {
      if (value && !isValidSolanaAddress(value)) {
        throw new Error('Invalid Solana wallet address format');
      }
      return true;
    }),
  body('btcAddress')
    .optional()
    .custom((value) => {
      if (value && !isValidBitcoinAddress(value)) {
        throw new Error('Invalid Bitcoin wallet address format');
      }
      return true;
    }),
  body('ethAddress')
    .optional()
    .custom((value) => {
      if (value && !isValidEthereumAddress(value)) {
        throw new Error('Invalid Ethereum wallet address format');
      }
      return true;
    }),
  body('bnbAddress')
    .optional()
    .custom((value) => {
      if (value && !isValidBNBAddress(value)) {
        throw new Error('Invalid BNB wallet address format');
      }
      return true;
    }),
  body('tronAddress')
    .optional()
    .custom((value) => {
      if (value && !isValidTronAddress(value)) {
        throw new Error('Invalid Tron wallet address format');
      }
      return true;
    }),
  body('verificationCode')
    .notEmpty()
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('Verification code is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, error: 'Validation failed', details: errors.array() });
    }

    const { verificationCode } = req.body;

    // Look up pending change
    const pending = walletChangePending.get(req.user.id);

    if (!pending) {
      return res.status(400).json({
        success: false,
        error: 'No pending wallet change found. Please request a new verification code.'
      });
    }

    // Check expiry
    if (new Date() > pending.expiry) {
      walletChangePending.delete(req.user.id);
      return res.status(400).json({
        success: false,
        error: 'Verification code has expired. Please request a new one.',
        expired: true
      });
    }

    // Check code
    if (pending.code !== verificationCode) {
      return res.status(400).json({
        success: false,
        error: 'Invalid verification code'
      });
    }

    // Clear pending change
    walletChangePending.delete(req.user.id);

    // Build update data from stored pending wallets
    const { walletAddress, btcAddress, ethAddress, bnbAddress, tronAddress } = pending.wallets;
    const updateData = {};
    if (walletAddress !== undefined) updateData.wallet_address = walletAddress || null;
    if (btcAddress !== undefined) updateData.btc_address = btcAddress || null;
    if (ethAddress !== undefined) updateData.eth_address = ethAddress || null;
    if (bnbAddress !== undefined) updateData.bnb_address = bnbAddress || null;
    if (tronAddress !== undefined) updateData.tron_address = tronAddress || null;

    const updatedUser = await prisma.users.update({
      where: { id: req.user.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        wallet_address: true,
        btc_address: true,
        eth_address: true,
        bnb_address: true,
        tron_address: true,
        tron_address: true,
        transaction_credits: true,
        status: true
      }
    });

    logger.info(`User ${req.user.email} confirmed wallet address change`);

    res.json({
      success: true,
      message: 'Wallet addresses updated successfully',
      data: { user: toCamelCase(updatedUser) }
    });

  } catch (error) {
    logger.error('Update wallets error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// @route   PUT /auth/profile
// @desc    Update user profile information (supports both old and new onboarding fields)
// @access  Private
router.put('/profile', [
  authenticate,
  // Old fields (backward compatibility)
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('companyName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Company name must be between 2 and 200 characters'),
  body('position')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Position must be between 2 and 100 characters'),
  body('location')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Location must be between 2 and 200 characters'),
  body('city')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('City must be between 2 and 100 characters'),

  // New fields - Company Information
  body('legalTradeName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Legal/Trade Name must be between 2 and 200 characters'),
  body('registeredAddress')
    .optional()
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('Registered Address must be between 10 and 500 characters'),
  body('companyMobile')
    .optional()
    .trim()
    .matches(/^[+]?[\d\s\-()]+$/)
    .withMessage('Invalid mobile number format')
    .isLength({ min: 7, max: 20 })
    .withMessage('Mobile number must be between 7 and 20 characters'),
  body('taxNumber')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[A-Za-z0-9\-\s]+$/)
    .withMessage('Tax number must be alphanumeric')
    .isLength({ min: 3, max: 50 })
    .withMessage('Tax number must be between 3 and 50 characters'),

], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const {
      name,
      companyName,
      position,
      location,
      city,
      legalTradeName,
      registeredAddress,
      companyMobile,
      taxNumber
    } = req.body;

    // Build update data object with only provided fields
    const updateData = { updated_at: new Date() };

    // Old fields
    if (name !== undefined) updateData.name = name ? name.trim() : null;
    if (companyName !== undefined) updateData.company_name = companyName ? companyName.trim() : null;
    if (position !== undefined) updateData.position = position ? position.trim() : null;
    if (location !== undefined) updateData.location = location ? location.trim() : null;
    if (city !== undefined) updateData.city = city ? city.trim() : null;

    // New company fields
    if (legalTradeName !== undefined) updateData.legal_trade_name = legalTradeName ? legalTradeName.trim() : null;
    if (registeredAddress !== undefined) updateData.registered_address = registeredAddress ? registeredAddress.trim() : null;
    if (companyMobile !== undefined) updateData.company_mobile = companyMobile ? companyMobile.trim() : null;
    if (taxNumber !== undefined) updateData.tax_number = taxNumber ? taxNumber.trim() : null;

    // Only proceed if there's something to update beyond updated_at
    if (Object.keys(updateData).length === 1) {
      return res.status(400).json({
        success: false,
        error: 'No valid fields provided for update'
      });
    }

    const updatedUser = await prisma.users.update({
      where: { id: req.user.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        // Old fields
        company_name: true,
        position: true,
        location: true,
        city: true,
        // New fields
        legal_trade_name: true,
        registered_address: true,
        company_mobile: true,
        tax_number: true,
        // Other fields
        wallet_address: true,
        btc_address: true,
        eth_address: true,
        bnb_address: true,
        tron_address: true,
        transaction_credits: true,
        status: true,
        onboarding_completed: true,
        onboarding_completed_at: true
      }
    });

    logger.info(`User ${req.user.email} updated profile information`);

    // Convert to camelCase for frontend
    const userCamelCase = toCamelCase(updatedUser);

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: userCamelCase
      }
    });

  } catch (error) {
    logger.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /auth/generate-api-key
// @desc    Generate a new API key for the user
// @access  Private
router.post('/generate-api-key', authenticate, async (req, res) => {
  try {
    const crypto = require('crypto');
    const newApiKey = 'apk_' + crypto.randomBytes(32).toString('base64url');

    const updatedUser = await prisma.users.update({
      where: { id: req.user.id },
      data: { api_key: newApiKey },
      select: {
        id: true,
        email: true,
        api_key: true,
        transaction_credits: true
      }
    });

    logger.info(`User ${req.user.email} generated new API key`);

    res.json({
      success: true,
      message: 'API key generated successfully',
      data: {
        apiKey: updatedUser.api_key,
        warning: 'Please store this API key securely. You will not be able to see it again.'
      }
    });

  } catch (error) {
    logger.error('Generate API key error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while generating API key'
    });
  }
});

// @route   GET /auth/api-key-info
// @desc    Get API key info (masked) and usage stats
// @access  Private
router.get('/api-key-info', authenticate, async (req, res) => {
  try {
    const user = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: {
        api_key: true,
        transaction_credits: true,
        created_at: true
      }
    });

    // Count API usage (payments created via API)
    const apiUsageCount = await prisma.payments.count({
      where: {
        user_id: req.user.id,
        // You could add a field to track if payment was created via API vs dashboard
      }
    });

    const maskedApiKey = user.api_key 
      ? `${user.api_key.substring(0, 8)}...${user.api_key.substring(user.api_key.length - 4)}`
      : null;

    res.json({
      success: true,
      data: {
        hasApiKey: !!user.api_key,
        apiKeyMasked: maskedApiKey,
        creditsRemaining: user.transaction_credits,
        totalApiCalls: apiUsageCount,
        memberSince: user.created_at
      }
    });

  } catch (error) {
    logger.error('Get API key info error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   DELETE /auth/revoke-api-key
// @desc    Revoke the current API key
// @access  Private
router.delete('/revoke-api-key', authenticate, async (req, res) => {
  try {
    await prisma.users.update({
      where: { id: req.user.id },
      data: { api_key: null }
    });

    logger.info(`User ${req.user.email} revoked API key`);

    res.json({
      success: true,
      message: 'API key revoked successfully'
    });

  } catch (error) {
    logger.error('Revoke API key error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while revoking API key'
    });
  }
});

// @route   POST /auth/generate-webhook-secret
// @desc    Generate a new webhook secret for the user
// @access  Private
router.post('/generate-webhook-secret', authenticate, async (req, res) => {
  try {
    // Get full user details including subscription info
    const user = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        subscription_tier: true,
        subscription_status: true
      }
    });

    const crypto = require('crypto');
    const newWebhookSecret = 'whsec_' + crypto.randomBytes(32).toString('base64url');

    const updatedUser = await prisma.users.update({
      where: { id: req.user.id },
      data: { webhook_secret: newWebhookSecret },
      select: {
        id: true,
        email: true,
        webhook_secret: true
      }
    });

    logger.info(`User ${req.user.email} generated new webhook secret`);

    res.json({
      success: true,
      message: 'Webhook secret generated successfully',
      data: {
        webhookSecret: updatedUser.webhook_secret,
        warning: 'Please store this webhook secret securely. You will not be able to see it again.'
      }
    });

  } catch (error) {
    logger.error('Generate webhook secret error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while generating webhook secret'
    });
  }
});

// @route   GET /auth/webhook-secret-info
// @desc    Get webhook secret info (masked)
// @access  Private
router.get('/webhook-secret-info', authenticate, async (req, res) => {
  try {
    const user = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: {
        webhook_secret: true,
        created_at: true
      }
    });

    const maskedWebhookSecret = user.webhook_secret
      ? `${user.webhook_secret.substring(0, 13)}...${user.webhook_secret.substring(user.webhook_secret.length - 4)}`
      : null;

    res.json({
      success: true,
      data: {
        hasWebhookSecret: !!user.webhook_secret,
        webhookSecretMasked: maskedWebhookSecret,
        memberSince: user.created_at
      }
    });

  } catch (error) {
    logger.error('Get webhook secret info error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   DELETE /auth/revoke-webhook-secret
// @desc    Revoke the current webhook secret
// @access  Private
router.delete('/revoke-webhook-secret', authenticate, async (req, res) => {
  try {
    await prisma.users.update({
      where: { id: req.user.id },
      data: { webhook_secret: null }
    });

    logger.info(`User ${req.user.email} revoked webhook secret`);

    res.json({
      success: true,
      message: 'Webhook secret revoked successfully'
    });

  } catch (error) {
    logger.error('Revoke webhook secret error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while revoking webhook secret'
    });
  }
});

// @route   POST /auth/change-password
// @desc    Change account password (requires current password)
// @access  Private
router.post('/change-password', [
  authenticate,
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, error: errors.array()[0].msg });
  }
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await prisma.users.findUnique({ where: { id: req.user.id } });

    if (!user.password_hash) {
      return res.status(400).json({ success: false, error: 'Password change is not available for social login accounts.' });
    }

    const bcrypt = require('bcryptjs');
    const valid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!valid) {
      return res.status(400).json({ success: false, error: 'Current password is incorrect.' });
    }

    const hash = await bcrypt.hash(newPassword, 12);
    await prisma.users.update({ where: { id: req.user.id }, data: { password_hash: hash } });

    logger.info(`User ${req.user.email} changed password`);
    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    logger.error('Change password error:', error);
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// @route   POST /auth/purchase-credits-crypto
// @desc    Create AURAS Pay payment link for purchasing credits with crypto
// @access  Private
router.post('/purchase-credits-crypto', [
  authenticate,
  body('package').isIn(['starter', 'growth', 'enterprise', 'payasyougo', 'additional_credits', 'additional_credits_starter', 'additional_credits_growth', 'additional_credits_enterprise']).withMessage('Invalid package'),
  body('credits').optional().isInt({ min: 1, max: 10000 }).withMessage('Credits must be between configured min and max'),
  body('network').optional().isIn(['SOL', 'BTC', 'ETH']).withMessage('Invalid network')
], async (req, res) => {
  try {
    logger.info('Crypto payment request received:', {
      body: req.body,
      user: req.user?.email
    });

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      logger.error('Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { package: packageId, credits: customCredits, network = 'SOL' } = req.body;
    const user = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        subscription_tier: true,
        subscription_status: true,
        transaction_credits: true
      }
    });

    let selectedPackage;
    let isSubscriptionPlan = false;

    // Check if this is a subscription plan purchase
    if (['starter', 'growth', 'enterprise'].includes(packageId)) {
      // Get subscription plan from database
      const plan = await prisma.subscription_plans.findUnique({
        where: { name: packageId }
      });

      if (!plan || !plan.is_active) {
        return res.status(400).json({
          success: false,
          error: 'Subscription plan not found or inactive'
        });
      }

      // Calculate SOL price (approximate: $1 = 0.004 SOL)
      const solPrice = plan.price * 0.004;

      selectedPackage = {
        credits: plan.credits,
        price: plan.price,
        priceSOL: solPrice,
        priceUSDC: plan.price,
        name: plan.display_name,
        description: plan.description,
        is_monthly: plan.is_monthly
      };
      isSubscriptionPlan = true;
    } else {
      // Get credit pricing from database (for payasyougo or additional_credits)
      let creditPricing;

      if (packageId === 'payasyougo') {
        // Pay-as-you-go pricing
        creditPricing = await prisma.credit_pricing.findUnique({
          where: { name: 'payasyougo' }
        });
      } else if (packageId === 'additional_credits') {
        // Get tier-specific pricing for monthly subscribers
        const isMonthlySubscriber = ['STARTER', 'GROWTH', 'ENTERPRISE'].includes(user.subscription_tier) && user.subscription_status === 'ACTIVE';

        if (!isMonthlySubscriber) {
          return res.status(403).json({
            success: false,
            error: 'Additional credits are only available for active monthly subscribers'
          });
        }

        // Find tier-specific pricing (e.g., additional_credits_starter for STARTER tier)
        const tierPricingName = `additional_credits_${user.subscription_tier.toLowerCase()}`;
        creditPricing = await prisma.credit_pricing.findFirst({
          where: {
            name: tierPricingName,
            is_active: true,
            subscription_tier: user.subscription_tier
          }
        });

        // Fallback to generic additional_credits if tier-specific not found
        if (!creditPricing) {
          creditPricing = await prisma.credit_pricing.findFirst({
            where: {
              allowedFor: 'MONTHLY_ONLY',
              subscription_tier: null,
              is_active: true
            }
          });
        }
      } else {
        // Try to find by package name directly
        creditPricing = await prisma.credit_pricing.findUnique({
          where: { name: packageId }
        });
      }

      if (!creditPricing || !creditPricing.is_active) {
        return res.status(400).json({
          success: false,
          error: 'Credit pricing option not found or inactive'
        });
      }

      // Check if user is allowed to use this pricing option
      if (creditPricing.allowedFor === 'MONTHLY_ONLY') {
        if (!['STARTER', 'GROWTH', 'ENTERPRISE'].includes(user.subscription_tier) || user.subscription_status !== 'ACTIVE') {
          return res.status(403).json({
            success: false,
            error: 'Additional credits are only available for active monthly subscribers'
          });
        }
      } else if (creditPricing.allowedFor === 'PAYASYOUGO_ONLY') {
        if (['STARTER', 'GROWTH', 'ENTERPRISE'].includes(user.subscription_tier) && user.subscription_status === 'ACTIVE') {
          return res.status(403).json({
            success: false,
            error: 'This pricing option is only available for pay-as-you-go users'
          });
        }
      }

      // Validate custom credits amount
      const credits = customCredits || creditPricing.min_credits;
      if (credits < creditPricing.min_credits || credits > creditPricing.max_credits) {
        return res.status(400).json({
          success: false,
          error: `Credits must be between ${creditPricing.min_credits} and ${creditPricing.max_credits}`
        });
      }

      const totalPrice = credits * creditPricing.price_per_credit;
      const solPrice = totalPrice * 0.004; // Approximate conversion

      selectedPackage = {
        credits: credits,
        price: totalPrice,
        priceSOL: solPrice,
        priceUSDC: totalPrice,
        name: creditPricing.display_name,
        description: creditPricing.description || `Purchase ${credits} credits at $${creditPricing.price_per_credit}/credit`,
        is_monthly: false
      };
    }

    // Calculate amount based on selected network
    let amount;
    let currency = network;

    switch(network) {
      case 'SOL':
        amount = selectedPackage.priceSOL;
        break;
      case 'BTC':
        // Calculate BTC price: $1 = 0.000015 BTC (approx $66,667 per BTC)
        amount = selectedPackage.price * 0.000015;
        break;
      case 'ETH':
        // Calculate ETH price: $1 = 0.00030 ETH (approx $3,333 per ETH)
        amount = selectedPackage.price * 0.00030;
        break;
      default:
        amount = selectedPackage.priceSOL;
        currency = 'SOL';
    }

    // Create payment via internal AURAS Pay API
    const paymentData = {
      amount: amount,
      currency: currency,
      network: network,
      label: `AURAS Pay Credits - ${selectedPackage.credits} credits`,
      message: `Purchase ${selectedPackage.credits} credits for ${user.email}`,
      reference: `credits_${user.id}_${Date.now()}`,
      metadata: {
        user_id: user.id,
        packageId: packageId,
        credits: selectedPackage.credits,
        userEmail: user.email,
        network: network
      }
    };

    // Create payment using internal payment creation logic
    const payment = await createInternalPayment(paymentData, user);

    logger.info(`Crypto payment created for user ${user.email}: ${payment.id}`);

    // Compute a client-facing expiry (10 minutes) without storing in DB
    const computedExpiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    // Generate public URL for shareable link
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const paymentUrl = `${frontendUrl}/pay/${payment.public_id}`;

    res.json({
      success: true,
      data: {
        paymentUrl: paymentUrl,
        payment: {
          id: payment.id,
          publicId: payment.public_id,
          amount: payment.amount,
          currency: payment.currency,
          network: network,
          recipient_address: payment.recipient_address,
          solana_pay_url: payment.solana_pay_url,
          qrCode: payment.qr_code_data,
          expiresAt: computedExpiresAt
        },
        package: {
          id: packageId,
          credits: selectedPackage.credits,
          priceSOL: selectedPackage.priceSOL,
          priceUSDC: selectedPackage.priceUSDC,
          priceBTC: selectedPackage.price * 0.000015,
          priceETH: selectedPackage.price * 0.00030
        }
      }
    });

  } catch (error) {
    logger.error('Purchase credits crypto error:', {
      message: error.message,
      stack: error.stack,
      user: req.user?.email,
      body: req.body
    });
    res.status(500).json({
      success: false,
      error: 'Failed to create crypto payment',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Helper function to create internal payment
async function createInternalPayment(paymentData, user) {
  const QRCode = require('qrcode');
  const crypto = require('crypto');

  try {
    const network = paymentData.network || 'SOL';
    let merchantWallet;
    let paymentUrl;
    let qrCodeData;
    let reference;

    // Get merchant wallet address based on network
    switch(network) {
      case 'SOL':
        merchantWallet = process.env.MERCHANT_WALLET_SOL || process.env.MERCHANT_WALLET || 'HmKAcbKZMuZgsDwdZDGYHKNxiRJ9aCMbzydTEmyZqMtB';
        // Use existing Solana service
        const solanaService = require('../services/solanaService');

        logger.info('Using Solana merchant wallet:', merchantWallet);

        if (!solanaService.isValidAddress(merchantWallet)) {
          throw new Error('Invalid Solana merchant wallet address configured');
        }

        const paymentRequest = await solanaService.createPaymentRequest({
          recipient: merchantWallet,
          amount: paymentData.amount,
          token: paymentData.currency,
          label: paymentData.label,
          message: paymentData.message
        });

        reference = paymentRequest.reference;
        paymentUrl = paymentRequest.url;
        qrCodeData = paymentRequest.qrCode;
        break;

      case 'BTC':
        merchantWallet = process.env.MERCHANT_WALLET_BTC || 'bc1phpeksfqaxfcewpz5adg0umtvwq68sxkmj9fs65q5ttrnez8qx56q66l264';
        logger.info('Using Bitcoin merchant wallet:', merchantWallet);

        // Generate reference for tracking
        reference = crypto.randomBytes(16).toString('hex');

        // Create Bitcoin payment URI
        paymentUrl = `bitcoin:${merchantWallet}?amount=${paymentData.amount}&label=${encodeURIComponent(paymentData.label)}`;

        // Generate QR code
        qrCodeData = await QRCode.toDataURL(paymentUrl);
        break;

      case 'ETH':
        merchantWallet = process.env.MERCHANT_WALLET_ETH || '0xaFf9186cBED61298c21f1163e0E5B4730Ff7324A';
        logger.info('Using Ethereum merchant wallet:', merchantWallet);

        // Generate reference for tracking
        reference = crypto.randomBytes(16).toString('hex');

        // Create Ethereum payment URI (EIP-681)
        // Convert ETH amount to Wei (1 ETH = 10^18 Wei)
        paymentUrl = `ethereum:${merchantWallet}?value=${BigInt(Math.round(paymentData.amount * 1e18)).toString()}`;

        // Generate QR code with full payment URI
        qrCodeData = await QRCode.toDataURL(paymentUrl);
        break;

      default:
        throw new Error('Unsupported network');
    }

    // Generate public ID for shareable link
    const publicId = generatePublicId();

    // Create payment record in database
    const payment = await prisma.payments.create({
      data: {
        id: uuidv4(),
        user_id: user.id,
        amount: paymentData.amount,
        currency: paymentData.currency,
        network: network,
        label: paymentData.label,
        message: paymentData.message,
        recipient_address: merchantWallet,
        reference: reference,
        solana_pay_url: paymentUrl,
        qr_code_data: qrCodeData,
        public_id: publicId,
        status: 'PENDING',
        updated_at: new Date()
      }
    });

    // Store metadata separately for webhook processing
    logger.info('Payment metadata for webhook processing:', {
      paymentId: payment.id,
      network: network,
      metadata: paymentData.metadata
    });

    return payment;
  } catch (error) {
    logger.error('Internal payment creation error:', error);
    throw new Error('Failed to create payment link: ' + error.message);
  }
}

// @route   POST /auth/start-trial-subscription
// @desc    Start a 7-day free trial subscription with card verification
// @access  Private
router.post('/subscribe-monthly', [
  authenticate,
  body('plan')
    .isIn(['starter', 'growth', 'enterprise'])
    .withMessage('Plan must be starter, growth, or enterprise'),
  body('currency')
    .optional()
    .isIn(['usd', 'aed'])
    .withMessage('Currency must be usd or aed')
], async (req, res) => {
  try {
    logger.info(`💳 SUBSCRIBE-MONTHLY endpoint called by user ${req.user.email} for plan: ${req.body.plan}`);

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { plan: planName, currency = 'usd' } = req.body;
    const selectedCurrency = currency.toLowerCase();

    // USD to AED conversion rate (1 USD = 3.67 AED)
    const USD_TO_AED_RATE = 3.67;

    // Get full user details
    const user = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        subscription_tier: true,
        subscription_status: true,
        stripe_customer_id: true,
        stripe_subscription_id: true,
        trial_ends_at: true
      }
    });

    // Check if user already has an active subscription
    if (user.subscription_status === 'ACTIVE' || user.subscription_status === 'TRIALING') {
      // Allow upgrades/downgrades - user is changing their plan
      const currentTier = user.subscription_tier;
      const requestedTier = planName.toUpperCase();

      // Check if they're trying to switch to the same plan
      if (currentTier === requestedTier) {
        return res.status(400).json({
          success: false,
          error: 'You are already subscribed to this plan',
          currentPlan: user.subscription_tier
        });
      }

      logger.info(`User ${user.email} is changing plan from ${currentTier} to ${requestedTier}`);

      // Cancel the old subscription and create a new checkout session for the new plan
      // This allows dynamic pricing to work correctly with admin panel price updates
      if (user.stripe_subscription_id) {
        try {
          // Cancel the old subscription immediately (no proration - clean switch)
          await stripe.subscriptions.cancel(user.stripe_subscription_id);

          // Update user to clear old subscription
          await prisma.users.update({
            where: { id: user.id },
            data: {
              stripe_subscription_id: null,
              subscription_status: 'INACTIVE',
              subscription_tier: 'NONE'
            }
          });

          logger.info(`Cancelled old subscription ${user.stripe_subscription_id} for user ${user.email} to allow plan change from ${currentTier} to ${requestedTier}`);
        } catch (stripeError) {
          logger.error('Stripe subscription cancellation error during upgrade:', stripeError);
          // Continue anyway to create new subscription
        }
      }

      // Fall through to create a new subscription checkout for the requested plan
      logger.info(`Creating new subscription checkout for user ${user.email} to switch from ${currentTier} to ${requestedTier}.`);
      // Continue to create a new subscription below
    }

    // Get subscription plan from database
    const subscriptionPlan = await prisma.subscription_plans.findUnique({
      where: { name: planName }
    });

    if (!subscriptionPlan || !subscriptionPlan.is_active) {
      return res.status(400).json({
        success: false,
        error: 'Subscription plan not found or inactive'
      });
    }

    // Note: We no longer require stripe_price_id because we use dynamic pricing
    // This allows admin panel price updates to immediately reflect in checkout

    // Determine frontend URL
    const origin = req.get('Origin') || req.get('Referer');
    let frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    if (origin) {
      try {
        const originUrl = new URL(origin);
        frontendUrl = `${originUrl.protocol}//${originUrl.host}`;
      } catch (error) {
        logger.warn('Invalid origin header:', error.message);
      }
    }

    let stripeCustomerId = user.stripe_customer_id;

    // Create or retrieve Stripe customer
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name || user.email,
        metadata: {
          user_id: user.id,
          plan: planName
        }
      });
      stripeCustomerId = customer.id;

      // Update user with Stripe customer ID
      await prisma.users.update({
        where: { id: user.id },
        data: { stripe_customer_id: customer.id }
      });

      logger.info(`Created Stripe customer for user ${user.email}: ${customer.id}`);
    }

    // Determine if this is an upgrade (user has existing active subscription)
    const isUpgrade = user.subscription_status === 'ACTIVE' || user.subscription_status === 'TRIALING';

    // Calculate price based on selected currency
    const basePriceUSD = subscriptionPlan.price;
    const finalPrice = selectedCurrency === 'aed'
      ? Math.round(basePriceUSD * USD_TO_AED_RATE * 100) // Convert USD to AED fils
      : Math.round(basePriceUSD * 100); // USD cents

    // Create Stripe Checkout Session for subscription
    const sessionConfig = {
      customer: stripeCustomerId,
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [
        {
          price_data: {
            currency: selectedCurrency,
            product_data: {
              name: subscriptionPlan.display_name,
              description: subscriptionPlan.description
            },
            unit_amount: finalPrice, // In cents/fils, using database price
            recurring: {
              interval: 'month'
            }
          },
          quantity: 1
        }
      ],
      subscription_data: {
        metadata: {
          user_id: user.id,
          plan_name: planName.toUpperCase(),
          credits: subscriptionPlan.credits.toString(),
          is_upgrade: isUpgrade ? 'true' : 'false',
          previous_tier: isUpgrade ? user.subscription_tier : 'NONE'
        }
      },
      payment_method_collection: 'always',
      allow_promotion_codes: true,
      success_url: `${frontendUrl}/thank-you?payment=success&${isUpgrade ? 'upgrade' : 'subscription'}=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${frontendUrl}/thank-you?payment=cancelled`,
      client_reference_id: user.id,
      metadata: {
        user_id: user.id,
        plan_name: planName.toUpperCase(),
        isTrial: 'false',
        isUpgrade: isUpgrade ? 'true' : 'false'
      }
    };

    const session = await stripe.checkout.sessions.create(sessionConfig);

    logger.info(`${isUpgrade ? 'Upgrade' : 'New'} subscription checkout created for user ${user.email}: ${session.id}`);

    res.json({
      success: true,
      message: isUpgrade ? 'Upgrade checkout session created' : 'Subscription checkout session created',
      data: {
        sessionId: session.id,
        sessionUrl: session.url,
        plan: {
          name: subscriptionPlan.display_name,
          credits: subscriptionPlan.credits,
          price: subscriptionPlan.price,
          trialDays: 0
        },
        isUpgrade: isUpgrade,
        previousPlan: isUpgrade ? user.subscription_tier : null
      }
    });

  } catch (error) {
    logger.error('Start trial subscription error:', error);

    if (error.type && error.type.startsWith('Stripe')) {
      return res.status(500).json({
        success: false,
        error: 'Stripe error occurred',
        details: error.message
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error while starting subscription'
    });
  }
});

// @route   POST /auth/start-trial-subscription (deprecated, redirects to subscribe-monthly)
// @desc    Legacy endpoint for backward compatibility
// @access  Private
router.post('/start-trial-subscription', authenticate, async (req, res) => {
  // Redirect to new endpoint
  req.url = '/subscribe-monthly';
  return router.handle(req, res);
});

// @route   POST /auth/cancel-subscription
// @desc    Cancel user's subscription immediately and remove all credits
// @access  Private
router.post('/cancel-subscription', authenticate, async (req, res) => {
  try {
    const user = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        subscription_status: true,
        stripe_subscription_id: true,
        subscription_tier: true
      }
    });

    if (!user.stripe_subscription_id) {
      return res.status(400).json({
        success: false,
        error: 'No active Stripe subscription found'
      });
    }

    // Cancel subscription IMMEDIATELY in Stripe (not at period end)
    const subscription = await stripe.subscriptions.cancel(
      user.stripe_subscription_id
    );

    // Update user in database - remove all credits and subscription access immediately
    await prisma.users.update({
      where: { id: user.id },
      data: {
        subscription_status: 'CANCELLED',
        subscription_tier: 'NONE',
        transaction_credits: 0,
        monthly_credits: 0,
        cancel_at_period_end: false,
        subscription_end_date: new Date(),
        trial_ends_at: null
      }
    });

    logger.info(`Subscription cancelled immediately for user ${user.email}: ${user.stripe_subscription_id} - all credits removed`);

    res.json({
      success: true,
      message: 'Subscription cancelled successfully. All subscription credits have been removed.',
      data: {
        cancelledAt: new Date()
      }
    });

  } catch (error) {
    logger.error('Cancel subscription error:', error);

    if (error.type && error.type.startsWith('Stripe')) {
      return res.status(500).json({
        success: false,
        error: 'Stripe error occurred',
        details: error.message
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error while cancelling subscription'
    });
  }
});

// @route   POST /auth/reactivate-subscription
// @desc    Reactivate a cancelled subscription
// @access  Private
router.post('/reactivate-subscription', authenticate, async (req, res) => {
  try {
    const user = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        stripe_subscription_id: true,
        cancel_at_period_end: true
      }
    });

    // Since we cancel subscriptions immediately, users cannot reactivate
    // They must start a new subscription instead
    logger.info(`User ${user.email} attempted to reactivate cancelled subscription`);

    return res.status(400).json({
      success: false,
      error: 'Your subscription was cancelled. Please start a new subscription from the pricing plans.',
      requiresNewSubscription: true
    });

  } catch (error) {
    logger.error('Reactivate subscription error:', error);

    if (error.type && error.type.startsWith('Stripe')) {
      return res.status(500).json({
        success: false,
        error: 'Stripe error occurred',
        details: error.message
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error while reactivating subscription'
    });
  }
});

// @route   POST /auth/purchase-credits
// @desc    Create Stripe checkout session for purchasing credits
// @access  Private
router.post('/purchase-credits', [
  authenticate,
  body('package')
    .isIn(['payasyougo', 'starter', 'growth', 'enterprise', 'additional_credits', 'additional_credits_starter', 'additional_credits_growth', 'additional_credits_enterprise'])
    .withMessage('Package must be payasyougo, starter, growth, enterprise, additional_credits, or tier-specific additional credits'),
  body('credits')
    .optional()
    .isInt({ min: 1, max: 10000 })
    .withMessage('Credits must be between configured min and max'),
  body('currency')
    .optional()
    .isIn(['usd', 'aed'])
    .withMessage('Currency must be usd or aed')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { package: packageType, credits: customCredits, currency = 'usd' } = req.body;
    const selectedCurrency = currency.toLowerCase();

    // USD to AED conversion rate (1 USD = 3.67 AED)
    const USD_TO_AED_RATE = 3.67;

    const user = await prisma.users.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        subscription_tier: true,
        subscription_status: true,
        transaction_credits: true
      }
    });

    // Dynamically determine frontend URL from request
    const origin = req.get('Origin') || req.get('Referer');
    let frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

    if (origin) {
      // Extract the base URL from origin
      try {
        const originUrl = new URL(origin);
        frontendUrl = `${originUrl.protocol}//${originUrl.host}`;
      } catch (error) {
        logger.warn('Invalid origin header, using default frontend URL:', error.message);
      }
    }

    let selectedPackage;
    let isSubscriptionPlan = false;

    // BLOCK monthly subscription plans from this endpoint
    // Monthly plans (starter/growth/enterprise) should use /auth/start-trial-subscription
    if (['starter', 'growth', 'enterprise'].includes(packageType)) {
      logger.warn(`❌ User ${user.email} tried to purchase monthly plan '${packageType}' via purchase-credits endpoint`);
      return res.status(400).json({
        success: false,
        error: 'Monthly subscription plans must use the trial subscription endpoint. Please use the "Start 7-Day Free Trial" button.',
        code: 'USE_TRIAL_ENDPOINT'
      });
    } else {
      // Get credit pricing from database (for payasyougo or additional_credits)
      let creditPricing;

      if (packageType === 'payasyougo') {
        // Pay-as-you-go pricing
        creditPricing = await prisma.credit_pricing.findUnique({
          where: { name: 'payasyougo' }
        });
      } else if (packageType === 'additional_credits') {
        // Get tier-specific pricing for monthly subscribers
        const isMonthlySubscriber = ['STARTER', 'GROWTH', 'ENTERPRISE'].includes(user.subscription_tier) && user.subscription_status === 'ACTIVE';

        if (!isMonthlySubscriber) {
          return res.status(403).json({
            success: false,
            error: 'Additional credits are only available for active monthly subscribers'
          });
        }

        // Find tier-specific pricing (e.g., additional_credits_starter for STARTER tier)
        const tierPricingName = `additional_credits_${user.subscription_tier.toLowerCase()}`;
        creditPricing = await prisma.credit_pricing.findFirst({
          where: {
            name: tierPricingName,
            is_active: true,
            subscription_tier: user.subscription_tier
          }
        });

        // Fallback to generic additional_credits if tier-specific not found
        if (!creditPricing) {
          creditPricing = await prisma.credit_pricing.findFirst({
            where: {
              allowedFor: 'MONTHLY_ONLY',
              subscription_tier: null,
              is_active: true
            }
          });
        }
      } else {
        // Try to find by package name directly
        creditPricing = await prisma.credit_pricing.findUnique({
          where: { name: packageType }
        });
      }

      if (!creditPricing || !creditPricing.is_active) {
        return res.status(400).json({
          success: false,
          error: 'Credit pricing option not found or inactive'
        });
      }

      // Check if user is allowed to use this pricing option
      if (creditPricing.allowedFor === 'MONTHLY_ONLY') {
        // Only allow monthly subscribers
        if (!['STARTER', 'GROWTH', 'ENTERPRISE'].includes(user.subscription_tier) || user.subscription_status !== 'ACTIVE') {
          return res.status(403).json({
            success: false,
            error: 'Additional credits are only available for active monthly subscribers'
          });
        }
      } else if (creditPricing.allowedFor === 'PAYASYOUGO_ONLY') {
        // Only allow pay-as-you-go users
        if (['STARTER', 'GROWTH', 'ENTERPRISE'].includes(user.subscription_tier) && user.subscription_status === 'ACTIVE') {
          return res.status(403).json({
            success: false,
            error: 'This pricing option is only available for pay-as-you-go users'
          });
        }
      }

      // Validate custom credits amount
      const credits = customCredits || creditPricing.min_credits;
      if (credits < creditPricing.min_credits || credits > creditPricing.max_credits) {
        return res.status(400).json({
          success: false,
          error: `Credits must be between ${creditPricing.min_credits} and ${creditPricing.max_credits}`
        });
      }

      // Calculate price based on selected currency
      const basePriceUSD = credits * creditPricing.price_per_credit;
      const finalPrice = selectedCurrency === 'aed'
        ? Math.round(basePriceUSD * USD_TO_AED_RATE * 100) // Convert USD to AED cents (fils)
        : Math.round(basePriceUSD * 100); // USD cents

      const currencySymbol = selectedCurrency === 'aed' ? 'AED' : '$';
      const displayPrice = selectedCurrency === 'aed'
        ? (basePriceUSD * USD_TO_AED_RATE).toFixed(2)
        : basePriceUSD.toFixed(2);

      selectedPackage = {
        name: creditPricing.display_name,
        credits: credits,
        price: finalPrice,
        description: creditPricing.description || `Purchase ${credits} credits at ${currencySymbol}${displayPrice}`,
        pricePerCredit: creditPricing.price_per_credit,
        is_monthly: false,
        currency: selectedCurrency
      };
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: selectedCurrency,
            product_data: {
              name: `AURAS Pay - ${selectedPackage.name}`,
              description: selectedPackage.description,
              images: ['https://via.placeholder.com/300x200?text=AURAS+Pay+Credits']
            },
            unit_amount: selectedPackage.price,
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${frontendUrl}/thank-you?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${frontendUrl}/thank-you?payment=cancelled`,
      client_reference_id: user.id,
      customer_email: user.email,
      metadata: {
        package: packageType,
        credits: selectedPackage.credits.toString(),
        user_id: user.id
      }
    });

    logger.info(`Stripe checkout session created for user ${user.email}: ${session.id}`);

    // Credits/subscription will be added via webhook after successful payment
    // Only add immediately for TEST keys (not live keys in development mode)
    const isTestKey = process.env.STRIPE_SECRET_KEY?.includes('sk_test_');

    if (isTestKey) {
      logger.warn('Test mode detected - credits will be added immediately. This should NOT happen in production with live keys.');
      try {
        if (isSubscriptionPlan) {
          // Activate subscription
          await subscriptionService.activateSubscription(
            user.id,
            packageType.toUpperCase(),
            'stripe',
            session.id,
            selectedPackage.price / 100
          );
          logger.info(`Test mode: Subscription activated for user ${user.email}: ${packageType}`);
        } else {
          // Add credits immediately in test mode
          await prisma.$transaction(async (tx) => {
            // Add credits to user
            await tx.users.update({
              where: { id: user.id },
              data: {
                transaction_credits: {
                  increment: selectedPackage.credits
                }
              }
            });

            // Create transaction record
            await tx.transactions.create({
              data: {
                user_id: user.id,
                credits_added: selectedPackage.credits,
                amount_paid: selectedPackage.price / 100, // Convert from cents
                payment_method: 'STRIPE_TEST',
                stripe_payment_id: session.id,
                status: 'COMPLETED'
              }
            });
          });

          logger.info(`Test mode: Credits immediately added to user ${user.email}: ${selectedPackage.credits} credits`);
        }
      } catch (error) {
        logger.error('Error processing test mode purchase:', error);
      }
    } else {
      logger.info(`Live mode: Credits will be added via webhook after successful payment for session ${session.id}`);
    }

    res.json({
      success: true,
      message: 'Checkout session created successfully',
      data: {
        sessionId: session.id,
        url: session.url,
        package: selectedPackage
      }
    });

  } catch (error) {
    logger.error('Purchase credits error:', error);
    
    // Check if it's a Stripe-specific error
    if (error.type === 'StripeAuthenticationError') {
      return res.status(500).json({
        success: false,
        error: 'Stripe configuration error. Please check API keys.',
        details: 'STRIPE_SECRET_KEY may be missing or invalid'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Server error while creating checkout session',
      details: error.message
    });
  }
});

// @route   POST /auth/google
// @desc    Authenticate with Google OAuth
// @access  Public
router.post('/google', [
  body('credential').notEmpty().withMessage('Google credential is required')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { credential } = req.body;

    // Verify Google token
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();
    const googleId = payload['sub'];
    const email = payload['email'];
    const name = payload['name'];
    const picture = payload['picture'];
    const emailVerified = payload['email_verified'];

    if (!emailVerified) {
      return res.status(400).json({
        success: false,
        error: 'Google email is not verified'
      });
    }

    // Check if user exists
    let user = await prisma.users.findFirst({
      where: {
        OR: [
          { google_id: googleId },
          { email: email }
        ]
      }
    });

    if (user) {
      // User exists - update Google ID if needed
      if (!user.google_id && user.auth_provider === 'email') {
        // Link Google account to existing email account
        user = await prisma.users.update({
          where: { id: user.id },
          data: {
            google_id: googleId,
            name: name || user.name,
            picture: picture || user.picture,
            auth_provider: 'google',
            email_verified: true // Google OAuth emails are verified
          },
          select: {
            id: true,
            email: true,
            name: true,
            picture: true,
            wallet_address: true,
            btc_address: true,
            eth_address: true,
            bnb_address: true,
        tron_address: true,
            company_name: true,
            position: true,
            location: true,
            city: true,
            onboarding_completed: true,
            onboarding_completed_at: true,
            api_key: true,
            transaction_credits: true,
            status: true,
            is_admin: true,
            subscription_tier: true,
            subscription_status: true,
            email_verified: true,
            created_at: true
          }
        });
        logger.info(`Linked Google account to existing user: ${email}`);
      } else if (user.google_id === googleId) {
        // Update user info from Google
        user = await prisma.users.update({
          where: { id: user.id },
          data: {
            name: name,
            picture: picture
          },
          select: {
            id: true,
            email: true,
            name: true,
            picture: true,
            wallet_address: true,
            btc_address: true,
            eth_address: true,
            bnb_address: true,
        tron_address: true,
            company_name: true,
            position: true,
            location: true,
            city: true,
            onboarding_completed: true,
            onboarding_completed_at: true,
            api_key: true,
            transaction_credits: true,
            status: true,
            is_admin: true,
            subscription_tier: true,
            subscription_status: true,
            email_verified: true,
            created_at: true
          }
        });
      } else {
        // Email exists with different Google ID - this shouldn't happen
        return res.status(400).json({
          success: false,
          error: 'An account with this email already exists with different credentials'
        });
      }

      // Check if account is active
      if (user.status !== 'ACTIVE') {
        return res.status(403).json({
          success: false,
          error: 'Account is not active'
        });
      }

      // Skip 2FA for mobile POS app
      const isMobileApp =
        req.headers['x-client-type'] === 'mobile-pos';

      if (isMobileApp) {
        const token = generateToken(user.id);
        logger.info(`User logged in with Google (mobile bypass): ${email}`);
        return res.json({
          success: true,
          message: 'Login successful',
          data: { user: toCamelCase(user), token }
        });
      }

      // --- Two-Factor Authentication ---
      await sendTwoFactorCode(user.id, user.email, user.name);
      const twoFactorToken = generateTwoFactorPendingToken(user.id);

      logger.info(`Google login 2FA required: ${email}`);
      res.json({
        success: true,
        requiresTwoFactor: true,
        message: 'A verification code has been sent to your email.',
        data: { twoFactorToken, email: user.email }
      });
    } else {
      // Create new user
      user = await prisma.users.create({
        data: {
          id: uuidv4(),
          email,
          google_id: googleId,
          name,
          picture,
          auth_provider: 'google',
          password_hash: null,
          email_verified: true,
          onboarding_completed: false,
          updated_at: new Date()
        },
        select: {
          id: true,
          email: true,
          name: true,
          picture: true,
          wallet_address: true,
          btc_address: true,
          eth_address: true,
          bnb_address: true,
          tron_address: true,
          api_key: true,
          transaction_credits: true,
          status: true,
          is_admin: true,
          subscription_tier: true,
          subscription_status: true,
          onboarding_completed: true,
          onboarding_completed_at: true,
          email_verified: true,
          created_at: true
        }
      });

      // Skip 2FA for mobile POS app
      const isMobileApp =
        req.headers['x-client-type'] === 'mobile-pos';

      if (isMobileApp) {
        const token = generateToken(user.id);
        logger.info(`New Google user registered (mobile bypass): ${email}`);
        return res.status(201).json({
          success: true,
          message: 'User registered successfully',
          data: { user: toCamelCase(user), token }
        });
      }

      // --- Two-Factor Authentication for new Google users ---
      await sendTwoFactorCode(user.id, user.email, user.name);
      const twoFactorToken = generateTwoFactorPendingToken(user.id);

      logger.info(`New Google user 2FA required: ${email}`);
      res.status(201).json({
        success: true,
        requiresTwoFactor: true,
        message: 'A verification code has been sent to your email.',
        data: { twoFactorToken, email: user.email }
      });
    }

  } catch (error) {
    logger.error('Google OAuth error:', error);

    if (error.message && error.message.includes('Token used too late')) {
      return res.status(400).json({
        success: false,
        error: 'Google token has expired. Please try again.'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error during Google authentication'
    });
  }
});

// @route   POST /auth/facebook
// @desc    Authenticate with Facebook OAuth
// @access  Public
router.post('/facebook', [
  body('accessToken').notEmpty().withMessage('Facebook access token is required'),
  body('userID').notEmpty().withMessage('Facebook user ID is required')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { accessToken, userID } = req.body;

    // Verify token with Facebook Graph API
    try {
      // 1. Verify the access token belongs to our app
      const debugTokenResponse = await axios.get(
        `https://graph.facebook.com/debug_token?input_token=${accessToken}&access_token=${process.env.FACEBOOK_APP_ID}|${process.env.FACEBOOK_APP_SECRET}`
      );

      const tokenData = debugTokenResponse.data.data;

      if (!tokenData.is_valid) {
        return res.status(400).json({
          success: false,
          error: 'Invalid Facebook access token'
        });
      }

      if (tokenData.app_id !== process.env.FACEBOOK_APP_ID) {
        return res.status(400).json({
          success: false,
          error: 'Access token does not belong to this application'
        });
      }

      if (tokenData.user_id !== userID) {
        return res.status(400).json({
          success: false,
          error: 'User ID mismatch'
        });
      }

      // 2. Get user information from Facebook
      const userInfoResponse = await axios.get(
        `https://graph.facebook.com/v18.0/${userID}?fields=id,name,email,picture&access_token=${accessToken}`
      );

      const fbUser = userInfoResponse.data;
      const facebookId = fbUser.id;
      const email = fbUser.email;
      const name = fbUser.name;
      const picture = fbUser.picture?.data?.url;

      if (!email) {
        return res.status(400).json({
          success: false,
          error: 'Email permission is required. Please allow email access to continue.'
        });
      }

      // Check if user exists
      let user = await prisma.users.findFirst({
        where: {
          OR: [
            { facebook_id: facebookId },
            { email: email }
          ]
        }
      });

      if (user) {
        // User exists - update Facebook ID if needed
        if (!user.facebook_id && user.auth_provider === 'email') {
          // Link Facebook account to existing email account
          user = await prisma.users.update({
            where: { id: user.id },
            data: {
              facebook_id: facebookId,
              name: name || user.name,
              picture: picture || user.picture,
              auth_provider: 'facebook',
              email_verified: true // Facebook OAuth emails are verified
            },
            select: {
              id: true,
              email: true,
              name: true,
              picture: true,
              wallet_address: true,
              btc_address: true,
              eth_address: true,
              bnb_address: true,
        tron_address: true,
              company_name: true,
              position: true,
              location: true,
              city: true,
              onboarding_completed: true,
              onboarding_completed_at: true,
              api_key: true,
              transaction_credits: true,
              status: true,
              is_admin: true,
              subscription_tier: true,
              subscription_status: true,
              email_verified: true,
              created_at: true
            }
          });
          logger.info(`Linked Facebook account to existing user: ${email}`);
        } else if (user.facebook_id === facebookId) {
          // Update user info from Facebook
          user = await prisma.users.update({
            where: { id: user.id },
            data: {
              name: name,
              picture: picture
            },
            select: {
              id: true,
              email: true,
              name: true,
              picture: true,
              wallet_address: true,
              btc_address: true,
              eth_address: true,
              bnb_address: true,
        tron_address: true,
              company_name: true,
              position: true,
              location: true,
              city: true,
              onboarding_completed: true,
              onboarding_completed_at: true,
              api_key: true,
              transaction_credits: true,
              status: true,
              is_admin: true,
              subscription_tier: true,
              subscription_status: true,
              email_verified: true,
              created_at: true
            }
          });
        } else if (user.google_id && !user.facebook_id) {
          // Email exists with Google OAuth - prevent cross-linking
          return res.status(400).json({
            success: false,
            error: 'An account with this email already exists with different credentials'
          });
        } else {
          // Email exists with different Facebook ID - this shouldn't happen
          return res.status(400).json({
            success: false,
            error: 'An account with this email already exists with different credentials'
          });
        }

        // Check if account is active
        if (user.status !== 'ACTIVE') {
          return res.status(403).json({
            success: false,
            error: 'Account is not active'
          });
        }

        // Generate JWT token
        const token = generateToken(user.id);

        logger.info(`User logged in with Facebook: ${email}`);

        res.json({
          success: true,
          message: 'Login successful',
          data: {
            user: toCamelCase(user),
            token
          }
        });
      } else {
        // Create new user
        user = await prisma.users.create({
          data: {
            id: uuidv4(),
            email,
            facebook_id: facebookId,
            name,
            picture,
            auth_provider: 'facebook',
            password_hash: null, // No password for Facebook OAuth users
            email_verified: true, // Facebook OAuth emails are pre-verified
            onboarding_completed: false, // New users must complete onboarding
            updated_at: new Date()
          },
          select: {
            id: true,
            email: true,
            name: true,
            picture: true,
            wallet_address: true,
            btc_address: true,
            eth_address: true,
            bnb_address: true,
        tron_address: true,
            api_key: true,
            transaction_credits: true,
            status: true,
            is_admin: true,
            subscription_tier: true,
            subscription_status: true,
            onboarding_completed: true,
            onboarding_completed_at: true,
            email_verified: true,
            created_at: true
          }
        });

        // Generate JWT token
        const token = generateToken(user.id);

        logger.info(`New user registered with Facebook: ${email}`);

        res.status(201).json({
          success: true,
          message: 'User registered successfully',
          data: {
            user: toCamelCase(user),
            token
          }
        });
      }

    } catch (fbError) {
      logger.error('Facebook Graph API error:', fbError.response?.data || fbError.message);

      if (fbError.response?.data?.error) {
        return res.status(400).json({
          success: false,
          error: 'Failed to verify Facebook credentials',
          details: fbError.response.data.error.message
        });
      }

      throw fbError;
    }

  } catch (error) {
    logger.error('Facebook OAuth error:', error);

    res.status(500).json({
      success: false,
      error: 'Server error during Facebook authentication'
    });
  }
});

// @route   POST /auth/verify-email
// @desc    Verify user email with token OR code
// @access  Public
router.post('/verify-email', [
  body('token')
    .optional()
    .isLength({ min: 64, max: 64 })
    .withMessage('Invalid verification token format'),
  body('code')
    .optional()
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('Verification code must be 6 digits'),
  body('email')
    .if(body('code').exists())
    .notEmpty()
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email is required when using verification code')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { token, code, email } = req.body;

    // Validate that either token or (code + email) is provided
    if (!token && !code) {
      return res.status(400).json({
        success: false,
        error: 'Either verification token or code is required'
      });
    }

    if (code && !email) {
      return res.status(400).json({
        success: false,
        error: 'Email is required when using verification code'
      });
    }

    let user;

    // Method 1: Token-based verification (backward compatible)
    if (token) {
      user = await prisma.users.findUnique({
        where: { verification_token: token }
      });

      if (!user) {
        return res.status(400).json({
          success: false,
          error: 'Invalid or expired verification token'
        });
      }
    }
    // Method 2: Code-based verification (new)
    else if (code && email) {
      // Check rate limit before querying database
      const verificationRateLimit = require('../middleware/verificationRateLimit');
      const rateLimitCheck = verificationRateLimit.checkRateLimit(email.toLowerCase());

      if (!rateLimitCheck.allowed) {
        const resetMinutes = Math.ceil((rateLimitCheck.resetAt - Date.now()) / 60000);
        return res.status(429).json({
          success: false,
          error: `Too many verification attempts. Please try again in ${resetMinutes} minutes.`,
          rateLimited: true,
          resetAt: rateLimitCheck.resetAt
        });
      }

      // Find user by email and code
      user = await prisma.users.findFirst({
        where: {
          email: email.toLowerCase(),
          verification_code: code
        }
      });

      // Increment rate limit counter
      verificationRateLimit.incrementRateLimit(email.toLowerCase());

      if (!user) {
        return res.status(400).json({
          success: false,
          error: 'Invalid verification code or email',
          attemptsRemaining: rateLimitCheck.attemptsRemaining
        });
      }

      // Clear rate limit on successful verification
      verificationRateLimit.clearRateLimit(email.toLowerCase());
    }

    // Check if token/code has expired
    if (user.verification_token_expiry && new Date() > user.verification_token_expiry) {
      return res.status(400).json({
        success: false,
        error: 'Verification code/token has expired. Please request a new one.',
        expired: true
      });
    }

    // Check if email is already verified
    if (user.email_verified) {
      return res.status(400).json({
        success: false,
        error: 'Email is already verified',
        alreadyVerified: true
      });
    }

    // Update user - mark email as verified and clear verification token/code
    const updatedUser = await prisma.users.update({
      where: { id: user.id },
      data: {
        email_verified: true,
        verification_token: null,
        verification_code: null,
        verification_token_expiry: null
      },
      select: {
        id: true,
        email: true,
        name: true,
        wallet_address: true,
        btc_address: true,
        eth_address: true,
        bnb_address: true,
        tron_address: true,
        company_name: true,
        position: true,
        location: true,
        onboarding_completed: true,
        onboarding_completed_at: true,
        email_verified: true,
        transaction_credits: true,
        is_admin: true,
        status: true,
        subscription_tier: true,
        subscription_status: true,
        created_at: true
      }
    });

    // Send welcome email
    const emailService = require('../utils/emailService');
    if (emailService.isConfigured()) {
      await emailService.sendWelcomeEmail(updatedUser.email, updatedUser.name);
    }

    logger.info(`Email verified for user: ${updatedUser.email} using ${token ? 'token' : 'code'}`);

    // Generate JWT token for immediate login
    const jwtToken = generateToken(updatedUser.id);

    res.json({
      success: true,
      message: 'Email verified successfully! Welcome to AURAS Pay.',
      data: {
        user: updatedUser,
        token: jwtToken
      }
    });

  } catch (error) {
    logger.error('Email verification error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error during email verification'
    });
  }
});

// @route   POST /auth/resend-verification
// @desc    Resend verification email
// @access  Public
router.post('/resend-verification', [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { email } = req.body;

    // Find user by email
    const user = await prisma.users.findUnique({
      where: { email }
    });

    if (!user) {
      // Don't reveal if user exists or not for security
      return res.json({
        success: true,
        message: 'If an account exists with this email, a verification link has been sent.'
      });
    }

    // Check if email is already verified
    if (user.email_verified) {
      return res.status(400).json({
        success: false,
        error: 'Email is already verified',
        alreadyVerified: true
      });
    }

    // Check if user is using Google OAuth
    if (user.auth_provider === 'google') {
      return res.status(400).json({
        success: false,
        error: 'Google OAuth accounts are automatically verified'
      });
    }

    // Generate new verification token and code
    const crypto = require('crypto');
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationCode = crypto.randomInt(100000, 999999).toString().padStart(6, '0');
    const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Update user with new token and code
    await prisma.users.update({
      where: { id: user.id },
      data: {
        verification_token: verificationToken,
        verification_code: verificationCode,
        verification_token_expiry: verificationTokenExpiry
      }
    });

    // Send verification email
    const emailService = require('../utils/emailService');
    if (emailService.isConfigured()) {
      const result = await emailService.sendVerificationEmail(email, verificationToken, verificationCode, user.name);
      if (!result.success) {
        logger.error('Failed to send verification email:', result.error);
        return res.status(500).json({
          success: false,
          error: 'Failed to send verification email. Please try again later.'
        });
      }
    } else {
      logger.warn('Email service not configured - verification email not sent');
      return res.status(500).json({
        success: false,
        error: 'Email service is not configured. Please contact support.'
      });
    }

    logger.info(`Verification email resent to: ${email}`);

    res.json({
      success: true,
      message: 'Verification email has been sent. Please check your inbox.'
    });

  } catch (error) {
    logger.error('Resend verification error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while resending verification email'
    });
  }
});

// @route   POST /auth/onboarding
// @desc    Complete user onboarding (company info)
// @access  Private (requires authentication + email verification)
router.post('/onboarding', [
  authenticate,
  // Part 1: Company Information
  body('legalTradeName')
    .trim()
    .notEmpty()
    .withMessage('Legal/Trade Name is required')
    .isLength({ min: 2, max: 200 })
    .withMessage('Legal/Trade Name must be between 2 and 200 characters'),
  body('registeredAddress')
    .trim()
    .notEmpty()
    .withMessage('Registered Address is required')
    .isLength({ min: 10, max: 500 })
    .withMessage('Registered Address must be between 10 and 500 characters'),
  body('companyMobile')
    .trim()
    .notEmpty()
    .withMessage('Company mobile number is required')
    .matches(/^[+]?[\d\s\-()]+$/)
    .withMessage('Invalid mobile number format')
    .isLength({ min: 7, max: 20 })
    .withMessage('Mobile number must be between 7 and 20 characters'),
  body('taxNumber')
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[A-Za-z0-9\-\s]+$/)
    .withMessage('Tax number must be alphanumeric')
    .isLength({ min: 3, max: 50 })
    .withMessage('Tax number must be between 3 and 50 characters'),

], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    // Check if email is verified
    if (!req.user.email_verified) {
      return res.status(403).json({
        success: false,
        error: 'Please verify your email before completing onboarding'
      });
    }

    // Check if already onboarded
    if (req.user.onboarding_completed) {
      return res.status(400).json({
        success: false,
        error: 'Onboarding already completed'
      });
    }

    const {
      legalTradeName,
      registeredAddress,
      companyMobile,
      taxNumber
    } = req.body;

    // Update user with onboarding data
    const updatedUser = await prisma.users.update({
      where: { id: req.user.id },
      data: {
        // Company Information
        legal_trade_name: legalTradeName.trim(),
        registered_address: registeredAddress.trim(),
        company_mobile: companyMobile.trim(),
        tax_number: taxNumber ? taxNumber.trim() : null,

        // Onboarding completion
        onboarding_completed: true,
        onboarding_completed_at: new Date(),
        updated_at: new Date()
      },
      select: {
        id: true,
        email: true,
        name: true,
        legal_trade_name: true,
        registered_address: true,
        company_mobile: true,
        tax_number: true,
        onboarding_completed: true,
        onboarding_completed_at: true,
        email_verified: true,
        transaction_credits: true,
        wallet_address: true,
        btc_address: true,
        eth_address: true,
        bnb_address: true
      }
    });

    logger.info(`User completed onboarding: ${req.user.email}`);

    // Convert to camelCase for frontend
    const userCamelCase = toCamelCase(updatedUser);

    res.json({
      success: true,
      message: 'Onboarding completed successfully',
      data: {
        user: userCamelCase
      }
    });

  } catch (error) {
    logger.error('Onboarding error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error during onboarding'
    });
  }
});

// @route   POST /auth/forgot-password
// @desc    Request password reset
// @access  Public
router.post('/forgot-password', [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { email } = req.body;

    // Find user by email
    const user = await prisma.users.findUnique({
      where: { email }
    });

    // Always return success to prevent email enumeration
    if (!user) {
      return res.json({
        success: true,
        message: 'If an account exists with this email, a password reset link has been sent.'
      });
    }

    // Check if user is using Google OAuth
    if (user.auth_provider === 'google' && !user.password_hash) {
      return res.json({
        success: true,
        message: 'If an account exists with this email, a password reset link has been sent.'
      });
    }

    // Generate password reset token
    const crypto = require('crypto');
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Update user with reset token
    await prisma.users.update({
      where: { id: user.id },
      data: {
        password_reset_token: resetToken,
        password_reset_expiry: resetExpiry
      }
    });

    // Send password reset email
    const emailService = require('../utils/emailService');
    if (emailService.isConfigured()) {
      const result = await emailService.sendPasswordResetEmail(email, resetToken, user.name);
      if (!result.success) {
        logger.error('Failed to send password reset email:', result.error);
      }
    } else {
      logger.warn('Email service not configured - password reset email not sent');
    }

    logger.info(`Password reset requested for: ${email}`);

    res.json({
      success: true,
      message: 'If an account exists with this email, a password reset link has been sent.'
    });

  } catch (error) {
    logger.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while processing password reset request'
    });
  }
});

// @route   POST /auth/reset-password
// @desc    Reset password with token
// @access  Public
router.post('/reset-password', [
  body('token')
    .notEmpty()
    .withMessage('Reset token is required'),
  body('password')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must be at least 8 characters long and contain at least one lowercase letter, one uppercase letter, and one number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { token, password } = req.body;

    // Find user with this reset token
    const user = await prisma.users.findUnique({
      where: { password_reset_token: token }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired reset token'
      });
    }

    // Check if token has expired
    if (user.password_reset_expiry && new Date() > user.password_reset_expiry) {
      return res.status(400).json({
        success: false,
        error: 'Reset token has expired. Please request a new one.',
        expired: true
      });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    // Update user password and clear reset token
    await prisma.users.update({
      where: { id: user.id },
      data: {
        password_hash,
        password_reset_token: null,
        password_reset_expiry: null
      }
    });

    logger.info(`Password reset successfully for user: ${user.email}`);

    res.json({
      success: true,
      message: 'Password has been reset successfully. You can now login with your new password.'
    });

  } catch (error) {
    logger.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while resetting password'
    });
  }
});

// Placeholder for auth routes
router.get('/test', (req, res) => {
  res.json({ message: 'Auth routes working' });
});

module.exports = router; 