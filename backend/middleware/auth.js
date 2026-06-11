const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { logger } = require('../utils/logger');

const prisma = new PrismaClient();

// JWT Authentication middleware
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    const token = authHeader && authHeader.startsWith('Bearer ') 
      ? authHeader.slice(7) 
      : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. No token provided.'
      });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from database with admin flag
      const user = await prisma.users.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          email: true,
          name: true,
          picture: true,
          auth_provider: true,
          wallet_address: true,
          btc_address: true,
          eth_address: true,
          bnb_address: true,
          company_name: true,
          position: true,
          location: true,
          city: true,
          // New company fields
          legal_trade_name: true,
          registered_address: true,
          company_mobile: true,
          tax_number: true,
          onboarding_completed: true,
          onboarding_completed_at: true,
          api_key: true,
          webhook_secret: true,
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
          error: 'Invalid token. User not found.'
        });
      }

      if (user.status !== 'ACTIVE') {
        return res.status(403).json({
          success: false,
          error: 'Account is not active.'
        });
      }

      req.user = user;
      next();
    } catch (jwtError) {
      return res.status(401).json({
        success: false,
        error: 'Invalid token.'
      });
    }
  } catch (error) {
    logger.error('Authentication error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error during authentication'
    });
  }
};

// API Key Authentication middleware
const authenticateApiKey = async (req, res, next) => {
  try {
    // Check for API key in both X-API-Key header and Authorization Bearer header
    let apiKey = req.header('X-API-Key');
    
    if (!apiKey) {
      const authHeader = req.header('Authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.slice(7);
        // Check if it's an API key format (UUID or apk_ prefix)
        const isUuidApiKey = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(token);
        const isNewApiKey = /^apk_[A-Za-z0-9_-]{43}$/.test(token);
        if (isUuidApiKey || isNewApiKey) {
          apiKey = token;
        }
      }
    }

    if (!apiKey) {
      return res.status(401).json({
        success: false,
        error: 'API key is required. Provide it via X-API-Key header or Authorization: Bearer header.'
      });
    }

    const user = await prisma.users.findUnique({
      where: { api_key: apiKey },
      select: {
        id: true,
        email: true,
        wallet_address: true,
        btc_address: true,
        eth_address: true,
        bnb_address: true,
        webhook_secret: true,
        transaction_credits: true,
        status: true
      }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid API key'
      });
    }

    if (user.status !== 'ACTIVE') {
      return res.status(403).json({
        success: false,
        error: 'Account is not active'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    logger.error('API key authentication error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error during authentication'
    });
  }
};

// Check if user has sufficient credits
const checkCredits = (requiredCredits = 1) => {
  return (req, res, next) => {
    if (req.user.transaction_credits < requiredCredits) {
      return res.status(402).json({
        success: false,
        error: 'Insufficient credits',
        currentCredits: req.user.transaction_credits,
        requiredCredits
      });
    }
    next();
  };
};

module.exports = {
  authenticate,
  authenticateApiKey,
  checkCredits
}; 