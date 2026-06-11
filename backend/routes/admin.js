const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { logger } = require('../utils/logger');
const { authenticate } = require('../middleware/auth');
const paymentExpirationService = require('../utils/paymentExpirationService');

const router = express.Router();
const prisma = new PrismaClient();

// Helper function to convert snake_case to camelCase for frontend compatibility
const toCamelCase = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;

  if (Array.isArray(obj)) {
    return obj.map(item => toCamelCase(item));
  }

  const camelObj = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const camelKey = key.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
      camelObj[camelKey] = obj[key];
    }
  }
  return camelObj;
};

// Helper function to convert camelCase to snake_case for database compatibility
const toSnakeCase = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;

  if (Array.isArray(obj)) {
    return obj.map(item => toSnakeCase(item));
  }

  const snakeObj = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      snakeObj[snakeKey] = obj[key];
    }
  }
  return snakeObj;
};

// Middleware to check if user is admin
const requireAdmin = (req, res, next) => {
  // Check if user has isAdmin flag set to true, or fallback to legacy checks
  if (!req.user || (!req.user.is_admin && !req.user.email?.includes('admin') && req.user.id !== 1)) {
    return res.status(403).json({
      success: false,
      error: 'Admin access required'
    });
  }
  next();
};

// @route   GET /api/admin/users
// @desc    Get all users with their stats
// @access  Admin only
router.get('/users', authenticate, requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 50, search, activeOnly } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    let activeUserIds = null;
    if (activeOnly === 'true') {
      const [usersWithWallets, usersWithPayments] = await Promise.all([
        prisma.users.findMany({
          where: {
            OR: [
              { wallet_address: { not: null } },
              { btc_address: { not: null } },
              { eth_address: { not: null } },
              { bnb_address: { not: null } },
              { tron_address: { not: null } }
            ]
          },
          select: { id: true }
        }),
        prisma.payments.groupBy({
          by: ['user_id'],
          where: { NOT: { label: { contains: 'AURAS Pay Credits' } } }
        })
      ]);
      activeUserIds = [...new Set([
        ...usersWithWallets.map(u => u.id),
        ...usersWithPayments.map(p => p.user_id)
      ])];
    }

    const where = {};
    if (activeUserIds !== null) {
      where.id = { in: activeUserIds };
    }
    if (search) {
      where.OR = [
        { email: { contains: search } },
        { wallet_address: { contains: search } }
      ];
    }

    const [users, total] = await Promise.all([
      prisma.users.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          wallet_address: true,
          btc_address: true,
          eth_address: true,
          bnb_address: true,
          tron_address: true,
          // Old onboarding fields (kept for backward compatibility)
          company_name: true,
          position: true,
          location: true,
          // New onboarding fields - Company Information
          legal_trade_name: true,
          registered_address: true,
          company_mobile: true,
          tax_number: true,
          onboarding_completed: true,
          transaction_credits: true,
          is_admin: true,
          status: true,
          created_at: true
        },
        orderBy: { created_at: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.users.count({ where })
    ]);

    // Get payment counts for each user
    const userIds = users.map(u => u.id);

    // Get all payments for these users
    const allPayments = await prisma.payments.findMany({
      where: {
        user_id: {
          in: userIds
        }
      },
      select: {
        user_id: true,
        label: true,
        amount: true,
        fiat_amount: true,
        status: true
      }
    });

    // Use fiat_amount (USD) when available, fall back to crypto amount
    const paymentValue = (p) => p.fiat_amount != null ? p.fiat_amount : parseFloat(p.amount || '0');

    // Separate payments into customer payments and credit purchases
    const paymentStats = users.map(user => {
      const userPayments = allPayments.filter(p => p.user_id === user.id);
      const customerPayments = userPayments.filter(p => !p.label?.includes('AURAS Pay Credits'));
      const creditPurchasePayments = userPayments.filter(p => p.label?.includes('AURAS Pay Credits'));
      const totalVolume = customerPayments.reduce((sum, p) => sum + paymentValue(p), 0);
      const completedVolume = customerPayments.filter(p => p.status === 'COMPLETED').reduce((sum, p) => sum + paymentValue(p), 0);

      return {
        user_id: user.id,
        totalPayments: userPayments.length,
        customerPayments: customerPayments.length,
        creditPurchases: creditPurchasePayments.length,
        totalVolume: Math.round(totalVolume * 100) / 100,
        completedVolume: Math.round(completedVolume * 100) / 100
      };
    });

    // Format users with payment counts
    const formattedUsers = users.map(user => {
      const stats = paymentStats.find(s => s.user_id === user.id);
      return {
        ...user,
        totalPayments: stats?.totalPayments || 0,
        customerPayments: stats?.customerPayments || 0,
        creditPurchases: stats?.creditPurchases || 0,
        totalVolume: stats?.totalVolume || 0,
        completedVolume: stats?.completedVolume || 0
      };
    });

    res.json({
      success: true,
      data: {
        users: formattedUsers.map(u => toCamelCase(u)),
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalUsers: total
        }
      }
    });

  } catch (error) {
    logger.error('Admin get users error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching users'
    });
  }
});

// @route   POST /api/admin/adjust-credits
// @desc    Manually adjust user credits
// @access  Admin only
router.post('/adjust-credits', authenticate, requireAdmin, async (req, res) => {
  try {
    const { userId, adjustment, reason } = req.body;

    if (!userId || adjustment === undefined) {
      return res.status(400).json({
        success: false,
        error: 'User ID and adjustment amount are required'
      });
    }

    const adjustmentValue = parseInt(adjustment);
    if (isNaN(adjustmentValue)) {
      return res.status(400).json({
        success: false,
        error: 'Adjustment must be a valid number'
      });
    }

    // Get current user
    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: { id: true, email: true, transaction_credits: true, is_admin: true }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Prevent adjusting admin user credits
    if (user.is_admin) {
      return res.status(400).json({
        success: false,
        error: 'Cannot adjust admin user credits'
      });
    }

    // Calculate new credit balance (ensure it doesn't go below 0)
    const newBalance = Math.max(0, user.transaction_credits + adjustmentValue);

    // Update user credits
    const updatedUser = await prisma.users.update({
      where: { id: userId },
      data: { transaction_credits: newBalance },
      select: {
        id: true,
        email: true,
        transaction_credits: true
      }
    });

    // Log the adjustment
    logger.info(`Admin ${req.user.email} adjusted credits for user ${user.email}: ${adjustmentValue} (reason: ${reason || 'No reason provided'})`);

    res.json({
      success: true,
      message: 'Credits adjusted successfully',
      data: {
        user: updatedUser,
        adjustment: adjustmentValue,
        previousBalance: user.transaction_credits,
        newBalance: newBalance
      }
    });

  } catch (error) {
    logger.error('Admin adjust credits error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while adjusting credits'
    });
  }
});

// @route   GET /api/admin/analytics
// @desc    Get platform analytics
// @access  Admin only
router.get('/analytics', authenticate, requireAdmin, async (req, res) => {
  try {
    const [
      totalUsers,
      totalAdmins,
      totalPayments,
      totalCreditsIssued,
      pendingPayments,
      completedPayments
    ] = await Promise.all([
      prisma.users.count({ where: { is_admin: false } }),
      prisma.users.count({ where: { is_admin: true } }),
      prisma.payments.count(),
      prisma.users.aggregate({
        _sum: {
          transaction_credits: true
        },
        where: { is_admin: false }
      }),
      prisma.payments.count({ where: { status: 'PENDING' } }),
      prisma.payments.count({ where: { status: 'COMPLETED' } })
    ]);

    // Calculate total revenue from transactions
    const revenueData = await prisma.transactions.aggregate({
      _sum: {
        amount_paid: true
      },
      where: {
        status: 'COMPLETED'
      }
    });

    // Payment link volume (excludes credit purchases)
    const paymentLinkFilter = {
      NOT: { label: { contains: 'AURAS Pay Credits' } }
    };

    const [pendingVolumeData, completedVolumeData, expiredVolumeData] = await Promise.all([
      prisma.payments.aggregate({
        _sum: { amount: true },
        where: { ...paymentLinkFilter, status: 'PENDING' }
      }),
      prisma.payments.aggregate({
        _sum: { amount: true },
        where: { ...paymentLinkFilter, status: 'COMPLETED' }
      }),
      prisma.payments.aggregate({
        _sum: { amount: true },
        where: { ...paymentLinkFilter, status: 'EXPIRED' }
      })
    ]);

    // Get recent activity (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentUsers = await prisma.users.count({
      where: {
        created_at: {
          gte: thirtyDaysAgo
        },
        is_admin: false
      }
    });

    const recentPayments = await prisma.payments.count({
      where: {
        created_at: {
          gte: thirtyDaysAgo
        }
      }
    });

    // Users who created at least one payment link or set any wallet address
    const usersWithPayments = await prisma.payments.groupBy({
      by: ['user_id'],
      where: { NOT: { label: { contains: 'AURAS Pay Credits' } } }
    });
    const usersWithPaymentIds = new Set(usersWithPayments.map(p => p.user_id));

    const usersWithWallets = await prisma.users.findMany({
      where: {
        is_admin: false,
        OR: [
          { wallet_address: { not: null } },
          { btc_address: { not: null } },
          { eth_address: { not: null } },
          { bnb_address: { not: null } },
          { tron_address: { not: null } }
        ]
      },
      select: { id: true }
    });
    const activeUserIds = new Set([
      ...usersWithPaymentIds,
      ...usersWithWallets.map(u => u.id)
    ]);

    const analytics = {
      totalUsers,
      totalAdmins,
      totalPayments,
      pendingPayments,
      completedPayments,
      activeUsers: activeUserIds.size,
      totalCreditsIssued: totalCreditsIssued._sum.transaction_credits || 0,
      totalRevenue: revenueData._sum.amount_paid || 0,
      totalPendingVolume: parseFloat(pendingVolumeData._sum.amount || 0),
      totalCompletedVolume: parseFloat(completedVolumeData._sum.amount || 0),
      totalExpiredVolume: parseFloat(expiredVolumeData._sum.amount || 0),
      totalVolume: parseFloat(pendingVolumeData._sum.amount || 0) + parseFloat(completedVolumeData._sum.amount || 0),
      recentActivity: {
        newUsers: recentUsers,
        newPayments: recentPayments
      }
    };

    res.json({
      success: true,
      data: analytics
    });

  } catch (error) {
    logger.error('Admin analytics error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching analytics'
    });
  }
});

// @route   GET /api/admin/recent-activity
// @desc    Get recent platform activity
// @access  Admin only
router.get('/recent-activity', authenticate, requireAdmin, async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    // Get recent users
    const recentUsers = await prisma.users.findMany({
      where: { is_admin: false },
      select: {
        id: true,
        email: true,
        created_at: true
      },
      orderBy: { created_at: 'desc' },
      take: parseInt(limit) / 2
    });

    // Get recent payments
    const recentPayments = await prisma.payments.findMany({
      select: {
        id: true,
        amount: true,
        currency: true,
        status: true,
        created_at: true,
        users: {
          select: {
            email: true
          }
        }
      },
      orderBy: { created_at: 'desc' },
      take: parseInt(limit) / 2
    });

    res.json({
      success: true,
      data: {
        recentUsers: recentUsers.map(u => toCamelCase(u)),
        recentPayments: recentPayments.map(p => toCamelCase(p))
      }
    });

  } catch (error) {
    logger.error('Admin recent activity error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching recent activity'
    });
  }
});

// @route   GET /api/admin/payment-expiration/stats
// @desc    Get payment expiration statistics
// @access  Admin only
router.get('/payment-expiration/stats', authenticate, requireAdmin, async (req, res) => {
  try {
    const stats = await paymentExpirationService.getExpirationStats();

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    logger.error('Admin payment expiration stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching expiration stats'
    });
  }
});

// @route   POST /api/admin/payment-expiration/run
// @desc    Manually run payment expiration cleanup
// @access  Admin only
router.post('/payment-expiration/run', authenticate, requireAdmin, async (req, res) => {
  try {
    logger.info(`Admin ${req.user.email} triggered manual payment expiration cleanup`);
    const result = await paymentExpirationService.expireOldPayments();

    res.json({
      success: true,
      message: 'Payment expiration cleanup completed',
      data: result
    });

  } catch (error) {
    logger.error('Admin manual payment expiration error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while running payment expiration'
    });
  }
});

// @route   POST /api/admin/payment-expiration/expire/:id
// @desc    Manually expire a specific payment
// @access  Admin only
router.post('/payment-expiration/expire/:id', [
  authenticate,
  requireAdmin,
  body('reason')
    .optional()
    .isLength({ max: 200 })
    .withMessage('Reason must be less than 200 characters')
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

    const { id } = req.params;
    const { reason = `Manual expiration by admin ${req.user.email}` } = req.body;

    const result = await paymentExpirationService.expirePayment(id, reason);

    logger.info(`Admin ${req.user.email} manually expired payment ${id}: ${reason}`);

    res.json({
      success: true,
      message: 'Payment expired successfully',
      data: result
    });

  } catch (error) {
    logger.error('Admin manual payment expiration error:', error);
    
    if (error.message === 'Payment not found') {
      return res.status(404).json({
        success: false,
        error: 'Payment not found'
      });
    }

    if (error.message.includes('not pending')) {
      return res.status(400).json({
        success: false,
        error: error.message
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error while expiring payment'
    });
  }
});

// @route   POST /api/admin/users
// @desc    Create a new user
// @access  Admin only
router.post('/users', [
  authenticate,
  requireAdmin,
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('walletAddress')
    .optional()
    .isLength({ min: 32, max: 44 })
    .withMessage('Invalid wallet address format'),
  body('isAdmin')
    .optional()
    .isBoolean()
    .withMessage('isAdmin must be a boolean'),
  body('transactionCredits')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Transaction credits must be a positive integer')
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

    const { email, password, walletAddress, isAdmin = false, transactionCredits = 5 } = req.body;

    // Check if user already exists
    const existingUser = await prisma.users.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User with this email already exists'
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const newUser = await prisma.users.create({
      data: {
        email,
        password_hash: hashedPassword,
        wallet_address: walletAddress || null,
        is_admin: isAdmin,
        transaction_credits: transactionCredits,
        status: 'ACTIVE'
      },
      select: {
        id: true,
        email: true,
        wallet_address: true,
        transaction_credits: true,
        is_admin: true,
        status: true,
        created_at: true
      }
    });

    logger.info(`Admin ${req.user.email} created new user: ${email}`);

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: { user: newUser }
    });

  } catch (error) {
    logger.error('Admin create user error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while creating user'
    });
  }
});

// @route   PUT /api/admin/users/:id
// @desc    Update a user
// @access  Admin only
router.put('/users/:id', [
  authenticate,
  requireAdmin,
  body('email')
    .optional()
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('walletAddress')
    .optional({ nullable: true, checkFalsy: true })
    .isLength({ min: 32, max: 44 })
    .withMessage('Invalid wallet address format'),
  body('btcAddress')
    .optional({ nullable: true, checkFalsy: true })
    .custom((value) => {
      if (value && value.trim().length > 0) {
        const legacyRegex = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/;
        const segwitRegex = /^bc1[a-z0-9]{39,59}$/;
        const taprootRegex = /^bc1p[a-z0-9]{58}$/;
        if (!legacyRegex.test(value) && !segwitRegex.test(value) && !taprootRegex.test(value)) {
          throw new Error('Invalid Bitcoin address format');
        }
      }
      return true;
    }),
  body('ethAddress')
    .optional({ nullable: true, checkFalsy: true })
    .custom((value) => {
      if (value && value.trim().length > 0 && !/^0x[a-fA-F0-9]{40}$/.test(value)) {
        throw new Error('Invalid Ethereum address format');
      }
      return true;
    }),
  body('bnbAddress')
    .optional({ nullable: true, checkFalsy: true })
    .custom((value) => {
      if (value && value.trim().length > 0 && !/^0x[a-fA-F0-9]{40}$/.test(value)) {
        throw new Error('Invalid BNB address format');
      }
      return true;
    }),
  body('name')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('companyName')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Company name must be between 2 and 200 characters'),
  body('position')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Position must be between 2 and 100 characters'),
  body('location')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Location must be between 2 and 200 characters'),
  body('isAdmin')
    .optional()
    .isBoolean()
    .withMessage('isAdmin must be a boolean'),
  body('transactionCredits')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Transaction credits must be a positive integer'),
  body('status')
    .optional()
    .isIn(['ACTIVE', 'INACTIVE', 'SUSPENDED'])
    .withMessage('Status must be ACTIVE, INACTIVE, or SUSPENDED')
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

    const { id } = req.params;

    // Build updateData with proper field mapping (camelCase to snake_case)
    const updateData = {};

    // Wallet addresses
    if (req.body.walletAddress !== undefined) {
      updateData.wallet_address = req.body.walletAddress ? req.body.walletAddress.trim() : null;
    }
    if (req.body.btcAddress !== undefined) {
      updateData.btc_address = req.body.btcAddress ? req.body.btcAddress.trim() : null;
    }
    if (req.body.ethAddress !== undefined) {
      updateData.eth_address = req.body.ethAddress ? req.body.ethAddress.trim() : null;
    }
    if (req.body.bnbAddress !== undefined) {
      updateData.bnb_address = req.body.bnbAddress ? req.body.bnbAddress.trim() : null;
    }

    // Profile fields
    if (req.body.name !== undefined) {
      updateData.name = req.body.name ? req.body.name.trim() : null;
    }
    // Old onboarding fields (kept for backward compatibility)
    if (req.body.companyName !== undefined) {
      updateData.company_name = req.body.companyName ? req.body.companyName.trim() : null;
    }
    if (req.body.position !== undefined) {
      updateData.position = req.body.position ? req.body.position.trim() : null;
    }
    if (req.body.location !== undefined) {
      updateData.location = req.body.location ? req.body.location.trim() : null;
    }

    // New onboarding fields - Company Information
    if (req.body.legalTradeName !== undefined) {
      updateData.legal_trade_name = req.body.legalTradeName ? req.body.legalTradeName.trim() : null;
    }
    if (req.body.registeredAddress !== undefined) {
      updateData.registered_address = req.body.registeredAddress ? req.body.registeredAddress.trim() : null;
    }
    if (req.body.companyMobile !== undefined) {
      updateData.company_mobile = req.body.companyMobile ? req.body.companyMobile.trim() : null;
    }
    if (req.body.taxNumber !== undefined) {
      updateData.tax_number = req.body.taxNumber ? req.body.taxNumber.trim() : null;
    }

    // Other fields
    if (req.body.email !== undefined) updateData.email = req.body.email;
    if (req.body.isAdmin !== undefined) updateData.is_admin = req.body.isAdmin;
    if (req.body.transactionCredits !== undefined) updateData.transaction_credits = req.body.transactionCredits;
    if (req.body.status !== undefined) updateData.status = req.body.status;

    // Always update the timestamp
    updateData.updated_at = new Date();

    // Check if user exists
    const existingUser = await prisma.users.findUnique({
      where: { id }
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Prevent admin from removing their own admin status
    if (existingUser.id === req.user.id && updateData.is_admin === false) {
      return res.status(400).json({
        success: false,
        error: 'Cannot remove your own admin privileges'
      });
    }

    // Update user
    const updatedUser = await prisma.users.update({
      where: { id },
      data: updateData,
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
        legal_trade_name: true,
        registered_address: true,
        company_mobile: true,
        tax_number: true,
        onboarding_completed: true,
        transaction_credits: true,
        is_admin: true,
        status: true,
        created_at: true,
        updated_at: true
      }
    });

    logger.info(`Admin ${req.user.email} updated user ${existingUser.email}`);

    res.json({
      success: true,
      message: 'User updated successfully',
      data: { user: toCamelCase(updatedUser) }
    });

  } catch (error) {
    logger.error('Admin update user error:', error);
    
    if (error.code === 'P2002') {
      return res.status(400).json({
        success: false,
        error: 'Email already exists'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Server error while updating user'
    });
  }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete a user
// @access  Admin only
router.delete('/users/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const existingUser = await prisma.users.findUnique({
      where: { id },
      include: {
        payments: true,
        transactions: true
      }
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Prevent admin from deleting themselves
    if (existingUser.id === req.user.id) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete your own account'
      });
    }

    // Prevent deleting admin users (safety measure)
    if (existingUser.is_admin) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete admin users'
      });
    }

    // Delete user (cascade will handle related records)
    await prisma.users.delete({
      where: { id }
    });

    logger.info(`Admin ${req.user.email} deleted user ${existingUser.email}`);

    res.json({
      success: true,
      message: 'User deleted successfully',
      data: {
        deletedUser: {
          id: existingUser.id,
          email: existingUser.email,
          paymentsCount: existingUser.payments.length,
          transactionsCount: existingUser.transactions.length
        }
      }
    });

  } catch (error) {
    logger.error('Admin delete user error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while deleting user'
    });
  }
});

// @route   GET /api/admin/users/:id
// @desc    Get detailed user information
// @access  Admin only
router.get('/users/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.users.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        wallet_address: true,
        btc_address: true,
        eth_address: true,
        bnb_address: true,
        tron_address: true,
        // Old onboarding fields
        company_name: true,
        position: true,
        location: true,
        // New onboarding fields - Company Information
        legal_trade_name: true,
        registered_address: true,
        company_mobile: true,
        tax_number: true,
        onboarding_completed: true,
        transaction_credits: true,
        is_admin: true,
        status: true,
        created_at: true,
        updated_at: true,
        payments: {
          select: {
            id: true,
            amount: true,
            currency: true,
            status: true,
            created_at: true
          },
          orderBy: { created_at: 'desc' },
          take: 10
        },
        transactions: {
          select: {
            id: true,
            credits_added: true,
            amount_paid: true,
            payment_method: true,
            status: true,
            created_at: true
          },
          orderBy: { created_at: 'desc' },
          take: 10
        }
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Calculate user statistics
    const stats = await prisma.payments.aggregate({
      where: { user_id: id },
      _count: { id: true },
      _sum: { amount: true }
    });

    const userWithStats = {
      ...user,
      stats: {
        totalPayments: stats._count.id || 0,
        totalAmount: stats._sum.amount || 0
      }
    };

    res.json({
      success: true,
      data: { user: toCamelCase(userWithStats) }
    });

  } catch (error) {
    logger.error('Admin get user details error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching user details'
    });
  }
});

// @route   GET /api/admin/subscription-plans
// @desc    Get all subscription plans
// @access  Admin only
router.get('/subscription-plans', authenticate, requireAdmin, async (req, res) => {
  try {
    const plans = await prisma.subscription_plans.findMany({
      orderBy: { sort_order: 'asc' }
    });

    // Parse features JSON for each plan and convert to camelCase
    const formattedPlans = plans.map(plan => toCamelCase({
      ...plan,
      features: JSON.parse(plan.features || '[]')
    }));

    res.json({
      success: true,
      data: { plans: formattedPlans }
    });

  } catch (error) {
    logger.error('Admin get subscription plans error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching subscription plans'
    });
  }
});

// @route   POST /api/admin/subscription-plans
// @desc    Create a new subscription plan
// @access  Admin only
router.post('/subscription-plans', [
  authenticate,
  requireAdmin,
  body('name')
    .isLength({ min: 1 })
    .withMessage('Plan name is required')
    .matches(/^[a-z0-9_-]+$/)
    .withMessage('Plan name must contain only lowercase letters, numbers, hyphens, and underscores'),
  body('displayName')
    .isLength({ min: 1 })
    .withMessage('Display name is required'),
  body('description')
    .isLength({ min: 1 })
    .withMessage('Description is required'),
  body('credits')
    .isInt({ min: 1 })
    .withMessage('Credits must be a positive integer'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('features')
    .isArray()
    .withMessage('Features must be an array'),
  body('sortOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Sort order must be a non-negative integer')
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

    const { name, displayName, description, credits, price, features, currency = 'USD', sortOrder = 0, isActive = true } = req.body;

    // Check if plan name already exists
    const existingPlan = await prisma.subscription_plans.findUnique({
      where: { name }
    });

    if (existingPlan) {
      return res.status(400).json({
        success: false,
        error: 'A plan with this name already exists'
      });
    }

    // Create the plan (convert camelCase to snake_case for database)
    const newPlan = await prisma.subscription_plans.create({
      data: {
        name,
        display_name: displayName,
        description,
        credits,
        price,
        currency,
        features: JSON.stringify(features),
        is_active: isActive,
        sort_order: sortOrder
      }
    });

    logger.info(`Admin ${req.user.email} created subscription plan: ${name}`);

    res.status(201).json({
      success: true,
      message: 'Subscription plan created successfully',
      data: {
        plan: toCamelCase({
          ...newPlan,
          features: JSON.parse(newPlan.features)
        })
      }
    });

  } catch (error) {
    logger.error('Admin create subscription plan error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while creating subscription plan'
    });
  }
});

// @route   PUT /api/admin/subscription-plans/:id
// @desc    Update a subscription plan
// @access  Admin only
router.put('/subscription-plans/:id', [
  authenticate,
  requireAdmin,
  body('displayName')
    .optional()
    .isLength({ min: 1 })
    .withMessage('Display name cannot be empty'),
  body('description')
    .optional()
    .isLength({ min: 1 })
    .withMessage('Description cannot be empty'),
  body('credits')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Credits must be a positive integer'),
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('features')
    .optional()
    .isArray()
    .withMessage('Features must be an array'),
  body('sortOrder')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Sort order must be a non-negative integer'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean')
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

    const { id } = req.params;

    // Convert camelCase data from frontend to snake_case for database
    const updateData = toSnakeCase({ ...req.body });

    // Convert features array to JSON string if provided
    if (updateData.features) {
      updateData.features = JSON.stringify(updateData.features);
    }

    // Check if plan exists
    const existingPlan = await prisma.subscription_plans.findUnique({
      where: { id }
    });

    if (!existingPlan) {
      return res.status(404).json({
        success: false,
        error: 'Subscription plan not found'
      });
    }

    // Update the plan
    const updatedPlan = await prisma.subscription_plans.update({
      where: { id },
      data: updateData
    });

    logger.info(`Admin ${req.user.email} updated subscription plan: ${existingPlan.name}`);

    res.json({
      success: true,
      message: 'Subscription plan updated successfully',
      data: {
        plan: toCamelCase({
          ...updatedPlan,
          features: JSON.parse(updatedPlan.features)
        })
      }
    });

  } catch (error) {
    logger.error('Admin update subscription plan error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while updating subscription plan'
    });
  }
});

// @route   DELETE /api/admin/subscription-plans/:id
// @desc    Delete a subscription plan
// @access  Admin only
router.delete('/subscription-plans/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if plan exists
    const existingPlan = await prisma.subscription_plans.findUnique({
      where: { id }
    });

    if (!existingPlan) {
      return res.status(404).json({
        success: false,
        error: 'Subscription plan not found'
      });
    }

    // Delete the plan
    await prisma.subscription_plans.delete({
      where: { id }
    });

    logger.info(`Admin ${req.user.email} deleted subscription plan: ${existingPlan.name}`);

    res.json({
      success: true,
      message: 'Subscription plan deleted successfully',
      data: {
        deletedPlan: {
          id: existingPlan.id,
          name: existingPlan.name,
          display_name: existingPlan.display_name
        }
      }
    });

  } catch (error) {
    logger.error('Admin delete subscription plan error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while deleting subscription plan'
    });
  }
});

// @route   GET /api/admin/credit-pricing
// @desc    Get all credit pricing options
// @access  Admin only
router.get('/credit-pricing', authenticate, requireAdmin, async (req, res) => {
  try {
    const pricings = await prisma.credit_pricing.findMany({
      orderBy: { created_at: 'asc' }
    });

    // Convert to camelCase for frontend compatibility
    const formattedPricings = pricings.map(pricing => toCamelCase(pricing));

    res.json({
      success: true,
      data: { pricings: formattedPricings }
    });

  } catch (error) {
    logger.error('Admin get credit pricing error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching credit pricing'
    });
  }
});

// @route   POST /api/admin/credit-pricing
// @desc    Create a new credit pricing option
// @access  Admin only
router.post('/credit-pricing', [
  authenticate,
  requireAdmin,
  body('name')
    .isLength({ min: 1 })
    .withMessage('Name is required')
    .matches(/^[a-z0-9_-]+$/)
    .withMessage('Name must contain only lowercase letters, numbers, hyphens, and underscores'),
  body('displayName')
    .isLength({ min: 1 })
    .withMessage('Display name is required'),
  body('pricePerCredit')
    .isFloat({ min: 0.01 })
    .withMessage('Price per credit must be a positive number'),
  body('minCredits')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Minimum credits must be at least 1'),
  body('maxCredits')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Maximum credits must be at least 1'),
  body('allowedFor')
    .optional()
    .isIn(['ALL', 'MONTHLY_ONLY', 'PAYASYOUGO_ONLY'])
    .withMessage('allowedFor must be ALL, MONTHLY_ONLY, or PAYASYOUGO_ONLY')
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

    const { name, displayName, pricePerCredit, minCredits = 1, maxCredits = 10000, allowedFor = 'ALL', description, isActive = true } = req.body;

    // Check if pricing name already exists
    const existingPricing = await prisma.credit_pricing.findUnique({
      where: { name }
    });

    if (existingPricing) {
      return res.status(400).json({
        success: false,
        error: 'A credit pricing option with this name already exists'
      });
    }

    // Create the pricing (convert camelCase to snake_case for database)
    const newPricing = await prisma.credit_pricing.create({
      data: {
        name,
        display_name: displayName,
        price_per_credit: pricePerCredit,
        min_credits: minCredits,
        max_credits: maxCredits,
        allowedFor,
        description,
        is_active: isActive
      }
    });

    logger.info(`Admin ${req.user.email} created credit pricing: ${name}`);

    res.status(201).json({
      success: true,
      message: 'Credit pricing created successfully',
      data: { pricing: toCamelCase(newPricing) }
    });

  } catch (error) {
    logger.error('Admin create credit pricing error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while creating credit pricing'
    });
  }
});

// @route   PUT /api/admin/credit-pricing/:id
// @desc    Update a credit pricing option
// @access  Admin only
router.put('/credit-pricing/:id', [
  authenticate,
  requireAdmin,
  body('displayName')
    .optional()
    .isLength({ min: 1 })
    .withMessage('Display name cannot be empty'),
  body('pricePerCredit')
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage('Price per credit must be a positive number'),
  body('minCredits')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Minimum credits must be at least 1'),
  body('maxCredits')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Maximum credits must be at least 1'),
  body('allowedFor')
    .optional()
    .isIn(['ALL', 'MONTHLY_ONLY', 'PAYASYOUGO_ONLY'])
    .withMessage('allowedFor must be ALL, MONTHLY_ONLY, or PAYASYOUGO_ONLY'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean')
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

    const { id } = req.params;

    // Convert camelCase data from frontend to snake_case for database
    const updateData = toSnakeCase({ ...req.body });

    // Check if pricing exists
    const existingPricing = await prisma.credit_pricing.findUnique({
      where: { id }
    });

    if (!existingPricing) {
      return res.status(404).json({
        success: false,
        error: 'Credit pricing option not found'
      });
    }

    // Update the pricing
    const updatedPricing = await prisma.credit_pricing.update({
      where: { id },
      data: updateData
    });

    logger.info(`Admin ${req.user.email} updated credit pricing: ${existingPricing.name}`);

    res.json({
      success: true,
      message: 'Credit pricing updated successfully',
      data: { pricing: toCamelCase(updatedPricing) }
    });

  } catch (error) {
    logger.error('Admin update credit pricing error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while updating credit pricing'
    });
  }
});

// @route   DELETE /api/admin/credit-pricing/:id
// @desc    Delete a credit pricing option
// @access  Admin only
router.delete('/credit-pricing/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if pricing exists
    const existingPricing = await prisma.credit_pricing.findUnique({
      where: { id }
    });

    if (!existingPricing) {
      return res.status(404).json({
        success: false,
        error: 'Credit pricing option not found'
      });
    }

    // Delete the pricing
    await prisma.credit_pricing.delete({
      where: { id }
    });

    logger.info(`Admin ${req.user.email} deleted credit pricing: ${existingPricing.name}`);

    res.json({
      success: true,
      message: 'Credit pricing deleted successfully',
      data: {
        deletedPricing: {
          id: existingPricing.id,
          name: existingPricing.name,
          display_name: existingPricing.display_name
        }
      }
    });

  } catch (error) {
    logger.error('Admin delete credit pricing error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while deleting credit pricing'
    });
  }
});

// @route   GET /api/credit-pricing/public
// @desc    Get active credit pricing options (public endpoint)
// @access  Public
router.get('/credit-pricing/public', async (req, res) => {
  try {
    const pricings = await prisma.credit_pricing.findMany({
      where: { is_active: true },
      orderBy: { created_at: 'asc' },
      select: {
        id: true,
        name: true,
        display_name: true,
        price_per_credit: true,
        min_credits: true,
        max_credits: true,
        allowedFor: true,
        subscription_tier: true,
        description: true,
        is_active: true
      }
    });

    // Convert to camelCase for frontend compatibility
    const formattedPricings = pricings.map(pricing => toCamelCase(pricing));

    res.json({
      success: true,
      data: { pricings: formattedPricings }
    });

  } catch (error) {
    logger.error('Get public credit pricing error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching credit pricing'
    });
  }
});

// @route   GET /api/subscription-plans
// @desc    Get active subscription plans (public endpoint)
// @access  Public
router.get('/subscription-plans/public', async (req, res) => {
  try {
    const plans = await prisma.subscription_plans.findMany({
      where: { is_active: true },
      orderBy: { sort_order: 'asc' },
      select: {
        id: true,
        name: true,
        display_name: true,
        description: true,
        credits: true,
        price: true,
        currency: true,
        features: true,
        sort_order: true,
        is_monthly: true,
        is_active: true
      }
    });

    // Parse features JSON for each plan and convert to camelCase
    const formattedPlans = plans.map(plan => toCamelCase({
      ...plan,
      features: JSON.parse(plan.features || '[]')
    }));

    res.json({
      success: true,
      data: { plans: formattedPlans }
    });

  } catch (error) {
    logger.error('Get public subscription plans error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error while fetching subscription plans'
    });
  }
});

// ============================================
// SUPPORT TICKET MANAGEMENT ROUTES
// ============================================

// @route   GET /api/admin/tickets
// @desc    Get all support tickets (admin view)
// @access  Admin only
router.get('/tickets', authenticate, requireAdmin, async (req, res) => {
  try {
    const { status, priority, category, page = 1, limit = 20, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (category) where.category = category;

    if (search) {
      where.OR = [
        { subject: { contains: search } },
        { description: { contains: search } },
        { users: { email: { contains: search } } }
      ];
    }

    const [tickets, total] = await Promise.all([
      prisma.tickets.findMany({
        where,
        include: {
          users: {
            select: {
              id: true,
              email: true,
              name: true
            }
          },
          ticket_messages: {
            orderBy: { created_at: 'desc' },
            take: 1,
            include: {
              users: {
                select: {
                  id: true,
                  email: true,
                  name: true,
                  is_admin: true
                }
              }
            }
          },
          _count: {
            select: { ticket_messages: true }
          }
        },
        orderBy: [
          { status: 'asc' }, // Open tickets first
          { updated_at: 'desc' }
        ],
        skip,
        take: parseInt(limit)
      }),
      prisma.tickets.count({ where })
    ]);

    // Format tickets with additional info
    const formattedTickets = tickets.map(ticket => ({
      ...ticket,
      messageCount: ticket._count.ticket_messages,
      lastMessage: ticket.ticket_messages[0] || null,
      messages: ticket.ticket_messages // Keep for backwards compatibility
    }));

    res.json({
      success: true,
      data: {
        tickets: formattedTickets.map(t => toCamelCase(t)),
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalTickets: total
        }
      }
    });

  } catch (error) {
    logger.error('Admin get tickets error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve tickets'
    });
  }
});

// @route   GET /api/admin/tickets/stats
// @desc    Get ticket statistics for admin dashboard
// @access  Admin only
router.get('/tickets/stats', authenticate, requireAdmin, async (req, res) => {
  try {
    const [
      totalTickets,
      openTickets,
      inProgressTickets,
      resolvedTickets,
      closedTickets,
      urgentTickets
    ] = await Promise.all([
      prisma.tickets.count(),
      prisma.tickets.count({ where: { status: 'OPEN' } }),
      prisma.tickets.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.tickets.count({ where: { status: 'RESOLVED' } }),
      prisma.tickets.count({ where: { status: 'CLOSED' } }),
      prisma.tickets.count({ where: { priority: 'URGENT', status: { in: ['OPEN', 'IN_PROGRESS'] } } })
    ]);

    res.json({
      success: true,
      data: {
        totalTickets,
        openTickets,
        inProgressTickets,
        resolvedTickets,
        closedTickets,
        urgentTickets
      }
    });

  } catch (error) {
    logger.error('Admin get ticket stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve ticket statistics'
    });
  }
});

// @route   GET /api/admin/tickets/:id
// @desc    Get single ticket with full message history
// @access  Admin only
router.get('/tickets/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const ticket = await prisma.tickets.findUnique({
      where: { id },
      include: {
        users: {
          select: { id: true, email: true, name: true }
        },
        ticket_messages: {
          orderBy: { created_at: 'asc' },
          include: {
            users: {
              select: { id: true, email: true, name: true, is_admin: true }
            }
          }
        }
      }
    });

    if (!ticket) {
      return res.status(404).json({ success: false, error: 'Ticket not found' });
    }

    const formatted = {
      ...ticket,
      email: ticket.users?.email,
      messages: ticket.ticket_messages.map(m => ({
        id: m.id,
        message: m.message,
        isAdmin: m.is_admin_reply,
        createdAt: m.created_at,
        user: m.users
      }))
    };

    res.json({ success: true, data: { ticket: toCamelCase(formatted) } });

  } catch (error) {
    logger.error('Admin get ticket error:', error);
    res.status(500).json({ success: false, error: 'Failed to retrieve ticket' });
  }
});

// @route   PUT /api/admin/tickets/:id
// @desc    Update ticket (status, priority, category)
// @access  Admin only
router.put('/tickets/:id', [
  authenticate,
  requireAdmin,
  body('status')
    .optional()
    .isIn(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'])
    .withMessage('Invalid status'),
  body('priority')
    .optional()
    .isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
    .withMessage('Invalid priority'),
  body('category')
    .optional()
    .isIn(['GENERAL', 'BILLING', 'TECHNICAL', 'PAYMENT', 'ACCOUNT', 'OTHER'])
    .withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { status, priority, category } = req.body;

    const ticket = await prisma.tickets.findUnique({
      where: { id }
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        error: 'Ticket not found'
      });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;
    if (category) updateData.category = category;

    const updatedTicket = await prisma.tickets.update({
      where: { id },
      data: updateData,
      include: {
        users: {
          select: {
            id: true,
            email: true,
            name: true
          }
        },
        messages: {
          orderBy: { created_at: 'asc' },
          include: {
            users: {
              select: {
                id: true,
                email: true,
                name: true,
                is_admin: true
              }
            }
          }
        }
      }
    });

    logger.info(`Admin ${req.user.id} updated ticket ${id}`);

    res.json({
      success: true,
      message: 'Ticket updated successfully',
      data: { ticket: updatedTicket }
    });

  } catch (error) {
    logger.error('Admin update ticket error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update ticket'
    });
  }
});

// @route   POST /api/admin/tickets/:id/messages
// @desc    Admin reply to a ticket
// @access  Admin only
router.post('/tickets/:id/messages', [
  authenticate,
  requireAdmin,
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ max: 5000 })
    .withMessage('Message must be less than 5000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { message } = req.body;

    const ticket = await prisma.tickets.findUnique({
      where: { id },
      include: {
        users: {
          select: {
            id: true,
            email: true,
            name: true
          }
        }
      }
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        error: 'Ticket not found'
      });
    }

    // Create the message
    const ticketMessage = await prisma.ticket_messages.create({
      data: {
        id: uuidv4(),
        ticket_id: id,
        user_id: req.user.id,
        message,
        is_admin_reply: true
      },
      include: {
        users: {
          select: {
            id: true,
            email: true,
            name: true,
            is_admin: true
          }
        }
      }
    });

    // Update ticket status to IN_PROGRESS if it was OPEN
    if (ticket.status === 'OPEN') {
      await prisma.tickets.update({
        where: { id },
        data: { status: 'IN_PROGRESS', updated_at: new Date() }
      });
    } else {
      await prisma.tickets.update({
        where: { id },
        data: { updated_at: new Date() }
      });
    }

    // Send email notification to ticket owner
    try {
      const emailService = require('../utils/emailService');
      await emailService.sendTicketReplyEmail(
        ticket.users.email,
        ticket.subject,
        message,
        ticket.id,
        true // isAdminReply
      );
    } catch (emailError) {
      logger.error('Failed to send admin reply notification email:', emailError);
    }

    logger.info(`Admin ${req.user.id} replied to ticket ${id}`);

    res.status(201).json({
      success: true,
      message: 'Reply sent successfully',
      data: { message: ticketMessage }
    });

  } catch (error) {
    logger.error('Admin reply to ticket error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send reply'
    });
  }
});

// @route   POST /api/admin/tickets/:id/reply  (alias for /messages)
router.post('/tickets/:id/reply', [
  authenticate,
  requireAdmin,
  body('message').trim().notEmpty().withMessage('Message is required').isLength({ max: 5000 })
], async (req, res) => {
  req.url = req.url.replace('/reply', '/messages');
  // Forward by re-using the same handler logic inline
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

    const { id } = req.params;
    const { message } = req.body;

    const ticket = await prisma.tickets.findUnique({ where: { id }, include: { users: { select: { id: true, email: true, name: true } } } });
    if (!ticket) return res.status(404).json({ success: false, error: 'Ticket not found' });

    const ticketMessage = await prisma.ticket_messages.create({
      data: { id: uuidv4(), ticket_id: id, user_id: req.user.id, message, is_admin_reply: true },
      include: { users: { select: { id: true, email: true, name: true, is_admin: true } } }
    });

    await prisma.tickets.update({
      where: { id },
      data: { status: ticket.status === 'OPEN' ? 'IN_PROGRESS' : ticket.status, updated_at: new Date() }
    });

    try {
      const emailService = require('../utils/emailService');
      await emailService.sendTicketReplyEmail(ticket.users.email, ticket.subject, message, ticket.id, true);
    } catch {}

    res.status(201).json({ success: true, message: 'Reply sent successfully', data: { message: ticketMessage } });
  } catch (error) {
    logger.error('Admin reply to ticket error:', error);
    res.status(500).json({ success: false, error: 'Failed to send reply' });
  }
});

// @route   DELETE /api/admin/tickets/:id
// @desc    Delete a ticket (admin only - use with caution)
// @access  Admin only
router.delete('/tickets/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const ticket = await prisma.tickets.findUnique({
      where: { id }
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        error: 'Ticket not found'
      });
    }

    // Delete ticket (cascade will delete all messages)
    await prisma.tickets.delete({
      where: { id }
    });

    logger.info(`Admin ${req.user.id} deleted ticket ${id}`);

    res.json({
      success: true,
      message: 'Ticket deleted successfully'
    });

  } catch (error) {
    logger.error('Admin delete ticket error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete ticket'
    });
  }
});

// ============================================
// WALLET SUPPORT TICKET MANAGEMENT ROUTES
// ============================================

// @route   GET /api/admin/wallet-tickets
// @desc    Get all wallet support tickets (admin view)
// @access  Admin only
router.get('/wallet-tickets', authenticate, requireAdmin, async (req, res) => {
  try {
    const { status, priority, category, page = 1, limit = 20, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (category) where.category = category;

    if (search) {
      where.OR = [
        { subject: { contains: search } },
        { description: { contains: search } },
        { email: { contains: search } },
        { name: { contains: search } }
      ];
    }

    const [tickets, total] = await Promise.all([
      prisma.wallet_tickets.findMany({
        where,
        include: {
          ticket_messages: {
            orderBy: { created_at: 'desc' },
            take: 1
          },
          _count: {
            select: { messages: true }
          }
        },
        orderBy: [
          { status: 'asc' },
          { updated_at: 'desc' }
        ],
        skip,
        take: parseInt(limit)
      }),
      prisma.wallet_tickets.count({ where })
    ]);

    const formattedTickets = tickets.map(ticket => ({
      ...ticket,
      messageCount: ticket._count.messages,
      lastMessage: ticket.messages[0] || null
    }));

    res.json({
      success: true,
      data: {
        tickets: formattedTickets,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalTickets: total
        }
      }
    });

  } catch (error) {
    logger.error('Admin get wallet tickets error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve wallet tickets'
    });
  }
});

// @route   GET /api/admin/wallet-tickets/stats
// @desc    Get wallet ticket statistics
// @access  Admin only
router.get('/wallet-tickets/stats', authenticate, requireAdmin, async (req, res) => {
  try {
    const [
      totalTickets,
      openTickets,
      inProgressTickets,
      resolvedTickets,
      closedTickets,
      urgentTickets
    ] = await Promise.all([
      prisma.wallet_tickets.count(),
      prisma.wallet_tickets.count({ where: { status: 'OPEN' } }),
      prisma.wallet_tickets.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.wallet_tickets.count({ where: { status: 'RESOLVED' } }),
      prisma.wallet_tickets.count({ where: { status: 'CLOSED' } }),
      prisma.wallet_tickets.count({ where: { priority: 'URGENT', status: { in: ['OPEN', 'IN_PROGRESS'] } } })
    ]);

    res.json({
      success: true,
      data: {
        totalTickets,
        openTickets,
        inProgressTickets,
        resolvedTickets,
        closedTickets,
        urgentTickets
      }
    });

  } catch (error) {
    logger.error('Admin get wallet ticket stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve wallet ticket statistics'
    });
  }
});

// @route   GET /api/admin/wallet-tickets/:id
// @desc    Get wallet ticket details with full conversation
// @access  Admin only
router.get('/wallet-tickets/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const ticket = await prisma.wallet_tickets.findUnique({
      where: { id },
      include: {
        ticket_messages: {
          orderBy: { created_at: 'asc' }
        }
      }
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        error: 'Ticket not found'
      });
    }

    res.json({
      success: true,
      data: { ticket }
    });

  } catch (error) {
    logger.error('Admin get wallet ticket details error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve ticket'
    });
  }
});

// @route   PUT /api/admin/wallet-tickets/:id
// @desc    Update wallet ticket (status, priority, category)
// @access  Admin only
router.put('/wallet-tickets/:id', [
  authenticate,
  requireAdmin,
  body('status')
    .optional()
    .isIn(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'])
    .withMessage('Invalid status'),
  body('priority')
    .optional()
    .isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
    .withMessage('Invalid priority'),
  body('category')
    .optional()
    .isIn(['WALLET', 'TRANSACTION', 'TECHNICAL', 'GENERAL', 'OTHER'])
    .withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { status, priority, category } = req.body;

    const ticket = await prisma.wallet_tickets.findUnique({
      where: { id }
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        error: 'Ticket not found'
      });
    }

    const updateData = {};
    if (status) updateData.status = status;
    if (priority) updateData.priority = priority;
    if (category) updateData.category = category;

    const updatedTicket = await prisma.wallet_tickets.update({
      where: { id },
      data: updateData,
      include: {
        ticket_messages: {
          orderBy: { created_at: 'asc' }
        }
      }
    });

    logger.info(`Admin ${req.user.id} updated wallet ticket ${id}`);

    res.json({
      success: true,
      message: 'Ticket updated successfully',
      data: { ticket: updatedTicket }
    });

  } catch (error) {
    logger.error('Admin update wallet ticket error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update ticket'
    });
  }
});

// @route   POST /api/admin/wallet-tickets/:id/reply
// @desc    Admin reply to a wallet ticket
// @access  Admin only
router.post('/wallet-tickets/:id/reply', [
  authenticate,
  requireAdmin,
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ max: 5000 })
    .withMessage('Message must be less than 5000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const { message } = req.body;

    const ticket = await prisma.wallet_tickets.findUnique({
      where: { id }
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        error: 'Ticket not found'
      });
    }

    // Create admin reply
    const ticketMessage = await prisma.wallet_ticketsMessage.create({
      data: {
        ticket_id: id,
        email: req.user.email,
        name: 'Support Team',
        message,
        is_admin_reply: true
      }
    });

    // Update ticket status to IN_PROGRESS if it was OPEN
    if (ticket.status === 'OPEN') {
      await prisma.wallet_tickets.update({
        where: { id },
        data: { status: 'IN_PROGRESS', updated_at: new Date() }
      });
    } else {
      await prisma.wallet_tickets.update({
        where: { id },
        data: { updated_at: new Date() }
      });
    }

    // Send email notification to ticket owner
    try {
      const emailService = require('../utils/emailService');
      await emailService.sendWalletTicketReplyEmail(
        ticket.email,
        ticket.subject,
        message,
        ticket.id,
        true // isAdminReply
      );
    } catch (emailError) {
      logger.error('Failed to send wallet ticket reply notification email:', emailError);
    }

    logger.info(`Admin ${req.user.id} replied to wallet ticket ${id}`);

    res.status(201).json({
      success: true,
      message: 'Reply sent successfully',
      data: { message: ticketMessage }
    });

  } catch (error) {
    logger.error('Admin reply to wallet ticket error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send reply'
    });
  }
});

// @route   DELETE /api/admin/wallet-tickets/:id
// @desc    Delete a wallet ticket
// @access  Admin only
router.delete('/wallet-tickets/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const ticket = await prisma.wallet_tickets.findUnique({
      where: { id }
    });

    if (!ticket) {
      return res.status(404).json({
        success: false,
        error: 'Ticket not found'
      });
    }

    await prisma.wallet_tickets.delete({
      where: { id }
    });

    logger.info(`Admin ${req.user.id} deleted wallet ticket ${id}`);

    res.json({
      success: true,
      message: 'Wallet ticket deleted successfully'
    });

  } catch (error) {
    logger.error('Admin delete wallet ticket error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete wallet ticket'
    });
  }
});

module.exports = router; 