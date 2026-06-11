const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

// Import backend routes
const authRoutes = require('./src/backend/routes/auth');
const paymentRoutes = require('./src/backend/routes/payments');
const webhookRoutes = require('./src/backend/routes/webhooks');
const adminRoutes = require('./src/backend/routes/admin');
const apiRoutes = require('./src/backend/routes/api');
const { errorHandler } = require('./src/backend/middleware/errorHandler');
const { logger } = require('./src/backend/utils/logger');
const paymentExpirationService = require('./src/backend/utils/paymentExpirationService');

const app = express();
const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : 'localhost');

console.log('🚀 Starting AURAS Pay Unified Server...');
console.log('📍 Current working directory:', process.cwd());
console.log('🌍 NODE_ENV:', process.env.NODE_ENV);
console.log('🔌 PORT:', PORT);
console.log('📡 HOST:', HOST);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https:", "wss:"]
    }
  }
}));

// CORS configuration
const allowedOrigins = [
  process.env.FRONTEND_URL || `http://localhost:${PORT}`,
  `http://localhost:${PORT}`,
  `http://0.0.0.0:${PORT}`,
  'http://localhost:3000',
  'http://localhost:5173'
];

if (process.env.ALLOWED_ORIGINS) {
  const additionalOrigins = process.env.ALLOWED_ORIGINS.split(',');
  allowedOrigins.push(...additionalOrigins);
}

console.log('🌐 Allowed CORS origins:', allowedOrigins);

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

// Rate limiting for API routes
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    error: 'Too many requests from this IP, please try again later.'
  }
});

app.use('/api/', limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  const health = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: '2.0.0',
    message: 'AURAS Pay Unified Server is running!',
    environment: process.env.NODE_ENV || 'development',
    port: PORT,
    pid: process.pid,
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    services: {
      backend: 'active',
      frontend: 'active',
      landingpage: 'active',
      wallet: 'active'
    }
  };
  
  console.log('📊 Health check accessed:', {
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    timestamp: health.timestamp
  });
  
  res.json(health);
});

// API Routes (Backend)
app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/webhooks', webhookRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', apiRoutes);

// Static file serving for built applications
app.use('/app', express.static(path.join(__dirname, 'public/app')));
app.use('/landing', express.static(path.join(__dirname, 'public/landing')));
app.use('/wallet', express.static(path.join(__dirname, 'public/wallet')));

// Route handlers for different applications
app.get('/', (req, res) => {
  // Serve landing page as default
  res.sendFile(path.join(__dirname, 'public/landing/index.html'));
});

app.get('/app*', (req, res) => {
  // Serve React frontend app
  res.sendFile(path.join(__dirname, 'public/app/index.html'));
});

app.get('/wallet*', (req, res) => {
  // Serve wallet page
  res.sendFile(path.join(__dirname, 'public/wallet/index.html'));
});

// Payment page route (for iframe integration)
app.get('/payment/:id', (req, res) => {
  // Serve the payment page from the frontend app
  res.sendFile(path.join(__dirname, 'public/app/index.html'));
});

// API route for testing
app.get('/api/test', (req, res) => {
  console.log('🧪 Test API accessed:', {
    ip: req.ip,
    origin: req.get('Origin'),
    userAgent: req.get('User-Agent')
  });
  
  res.json({
    success: true,
    message: 'Unified AURAS Pay API is working!',
    timestamp: new Date().toISOString(),
    origin: req.get('Origin'),
    ip: req.ip,
    services: ['backend', 'frontend', 'landingpage', 'wallet']
  });
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  console.log('❌ API route not found:', req.originalUrl);
  res.status(404).json({
    success: false,
    error: 'API endpoint not found',
    path: req.originalUrl,
    method: req.method
  });
});

// Catch-all handler for SPA routing
app.get('*', (req, res) => {
  // Determine which app to serve based on the path
  if (req.path.startsWith('/app') || req.path.startsWith('/login') || req.path.startsWith('/register') || 
      req.path.startsWith('/dashboard') || req.path.startsWith('/admin') || req.path.startsWith('/settings') ||
      req.path.startsWith('/payments') || req.path.startsWith('/api-docs')) {
    res.sendFile(path.join(__dirname, 'public/app/index.html'));
  } else if (req.path.startsWith('/wallet')) {
    res.sendFile(path.join(__dirname, 'public/wallet/index.html'));
  } else {
    // Default to landing page
    res.sendFile(path.join(__dirname, 'public/landing/index.html'));
  }
});

// Error handling middleware
app.use(errorHandler);

// Global error handlers
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Start server
const server = app.listen(PORT, HOST, () => {
  logger.info(`🚀 AURAS Pay Unified Server running on ${HOST}:${PORT}`);
  logger.info(`📊 Health check available at http://${HOST === '0.0.0.0' ? '0.0.0.0' : HOST}:${PORT}/health`);
  logger.info(`🏠 Landing page: http://${HOST === '0.0.0.0' ? '0.0.0.0' : HOST}:${PORT}/`);
  logger.info(`💼 Frontend app: http://${HOST === '0.0.0.0' ? '0.0.0.0' : HOST}:${PORT}/app`);
  logger.info(`👛 Wallet page: http://${HOST === '0.0.0.0' ? '0.0.0.0' : HOST}:${PORT}/wallet`);
  logger.info(`🧪 Test API: http://${HOST === '0.0.0.0' ? '0.0.0.0' : HOST}:${PORT}/api/test`);
  logger.info(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
  
  // Start payment expiration service
  try {
    paymentExpirationService.start();
    logger.info(`⏰ Payment expiration service started`);
  } catch (expireError) {
    logger.error(`❌ Failed to start payment expiration service:`, expireError);
  }
  
  if (process.env.NODE_ENV === 'production') {
    logger.info(`🌐 Server accessible externally on port ${PORT}`);
    logger.info(`🔒 Make sure firewall allows connections on port ${PORT}`);
    console.log(`\n✅ Unified server ready at http://0.0.0.0:${PORT}`);
    console.log(`✅ Health check: http://0.0.0.0:${PORT}/health`);
    console.log(`✅ Landing page: http://0.0.0.0:${PORT}/`);
    console.log(`✅ Frontend app: http://0.0.0.0:${PORT}/app`);
    console.log(`✅ Wallet page: http://0.0.0.0:${PORT}/wallet\n`);
  }
});

// Handle server errors
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use`);
    logger.error(`Port ${PORT} is already in use`);
  } else {
    console.error(`❌ Server error:`, error);
    logger.error('Server error:', error);
  }
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('Received SIGINT, shutting down gracefully...');
  paymentExpirationService.stop();
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  logger.info('Received SIGTERM, shutting down gracefully...');
  paymentExpirationService.stop();
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

module.exports = app;
