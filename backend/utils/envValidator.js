const { logger } = require('./logger');

/**
 * Validate environment variables for production readiness
 */
function validateEnvironment() {
  const errors = [];
  const warnings = [];

  // Required variables
  const required = {
    DATABASE_URL: process.env.DATABASE_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    SOLANA_NETWORK: process.env.SOLANA_NETWORK,
    SOLANA_RPC_URL: process.env.SOLANA_RPC_URL,
    MERCHANT_WALLET: process.env.MERCHANT_WALLET,
  };

  // Check required variables
  for (const [key, value] of Object.entries(required)) {
    if (!value || value.trim() === '') {
      errors.push(`Missing required environment variable: ${key}`);
    }
  }

  // Validate JWT_SECRET strength
  if (process.env.JWT_SECRET) {
    if (process.env.JWT_SECRET.length < 32) {
      warnings.push('JWT_SECRET should be at least 32 characters long for security');
    }
    if (process.env.JWT_SECRET.includes('your-') || process.env.JWT_SECRET.includes('example')) {
      errors.push('JWT_SECRET contains placeholder text - must be changed for production');
    }
  }

  // Validate Solana configuration
  if (process.env.SOLANA_NETWORK) {
    const validNetworks = ['devnet', 'testnet', 'mainnet-beta'];
    if (!validNetworks.includes(process.env.SOLANA_NETWORK)) {
      errors.push(`Invalid SOLANA_NETWORK: ${process.env.SOLANA_NETWORK}. Must be one of: ${validNetworks.join(', ')}`);
    }

    // Warn if using devnet in production
    if (process.env.NODE_ENV === 'production' && process.env.SOLANA_NETWORK === 'devnet') {
      warnings.push('⚠️  Using Solana DEVNET in production environment - this should only be for testing!');
    }

    // Recommend premium RPC for mainnet production
    if (process.env.SOLANA_NETWORK === 'mainnet-beta' &&
        process.env.SOLANA_RPC_URL === 'https://api.mainnet-beta.solana.com') {
      warnings.push('Consider upgrading to a premium RPC provider (Helius, Alchemy, QuickNode) for better reliability and rate limits');
    }
  }

  // Validate merchant wallet
  if (process.env.MERCHANT_WALLET) {
    // Basic Solana address validation (base58, 32-44 characters)
    if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(process.env.MERCHANT_WALLET)) {
      errors.push('MERCHANT_WALLET appears to be an invalid Solana address format');
    }
    if (process.env.MERCHANT_WALLET.includes('YOUR_') || process.env.MERCHANT_WALLET.includes('EXAMPLE')) {
      errors.push('MERCHANT_WALLET contains placeholder text - must be set to your actual wallet address');
    }
  }

  // Validate platform fee wallet (receives 1% from smart contract)
  if (process.env.PLATFORM_FEE_WALLET) {
    if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(process.env.PLATFORM_FEE_WALLET)) {
      errors.push('PLATFORM_FEE_WALLET appears to be an invalid Solana address format');
    }
  } else {
    warnings.push('PLATFORM_FEE_WALLET not set — defaulting to hardcoded contract value (HmKAcbKZMuZgsDwdZDGYHKNxiRJ9aCMbzydTEmyZqMtB)');
  }

  // Validate deployed program ID
  if (process.env.SOLANA_PROGRAM_ID) {
    if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(process.env.SOLANA_PROGRAM_ID)) {
      errors.push('SOLANA_PROGRAM_ID appears to be an invalid Solana address format');
    }
  } else {
    warnings.push('SOLANA_PROGRAM_ID not set — using default devnet program ID');
  }

  // Validate Stripe configuration if present
  if (process.env.STRIPE_SECRET_KEY) {
    if (process.env.STRIPE_SECRET_KEY.startsWith('sk_test_')) {
      warnings.push('Using Stripe TEST keys - switch to live keys (sk_live_) for production');
    }
    if (process.env.STRIPE_SECRET_KEY.includes('your_stripe')) {
      errors.push('STRIPE_SECRET_KEY contains placeholder text');
    }
  }

  // Validate NODE_ENV
  if (process.env.NODE_ENV === 'production') {
    // Extra checks for production
    if (!process.env.RATE_LIMIT_WINDOW_MS || !process.env.RATE_LIMIT_MAX_REQUESTS) {
      warnings.push('Rate limiting configuration not set - using defaults');
    }

    // Check for development-only settings
    if (process.env.DATABASE_URL && process.env.DATABASE_URL.includes('dev.db')) {
      warnings.push('Using SQLite database (dev.db) in production - consider PostgreSQL for better performance');
    }
  }

  // Log results
  if (errors.length > 0) {
    logger.error('❌ Environment validation failed:');
    errors.forEach(error => logger.error(`  - ${error}`));
  }

  if (warnings.length > 0) {
    logger.warn('⚠️  Environment warnings:');
    warnings.forEach(warning => logger.warn(`  - ${warning}`));
  }

  if (errors.length === 0 && warnings.length === 0) {
    logger.info('✅ Environment validation passed');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Get environment info for debugging
 */
function getEnvironmentInfo() {
  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    solanaNetwork: process.env.SOLANA_NETWORK || 'not set',
    solanaRpc: process.env.SOLANA_RPC_URL ? maskUrl(process.env.SOLANA_RPC_URL) : 'not set',
    merchantWallet: process.env.MERCHANT_WALLET ? maskAddress(process.env.MERCHANT_WALLET) : 'not set',
    stripeMode: process.env.STRIPE_SECRET_KEY?.startsWith('sk_live_') ? 'live' : 'test',
    databaseType: process.env.DATABASE_URL?.includes('postgresql') ? 'PostgreSQL' : 'SQLite',
  };
}

/**
 * Mask sensitive URL (hide API keys)
 */
function maskUrl(url) {
  return url.replace(/api-key=[^&]+/, 'api-key=***')
            .replace(/\/v2\/[^\/]+/, '/v2/***');
}

/**
 * Mask wallet address (show first 4 and last 4 characters)
 */
function maskAddress(address) {
  if (!address || address.length < 12) return '***';
  return `${address.substring(0, 4)}...${address.substring(address.length - 4)}`;
}

module.exports = {
  validateEnvironment,
  getEnvironmentInfo
};
