const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { logger } = require('../utils/logger');
const emailService = require('../utils/emailService');
const { randomUUID } = require('crypto');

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

// @route   POST /api/wallet-tickets
// @desc    Create a new wallet support ticket (PUBLIC - no auth required)
// @access  Public
router.post('/',
  [
    body('email')
      .trim()
      .isEmail()
      .withMessage('Valid email is required')
      .normalizeEmail(),
    body('name')
      .optional()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Name must be less than 100 characters'),
    body('subject')
      .trim()
      .notEmpty()
      .withMessage('Subject is required')
      .isLength({ max: 200 })
      .withMessage('Subject must be less than 200 characters'),
    body('description')
      .trim()
      .notEmpty()
      .withMessage('Description is required')
      .isLength({ max: 5000 })
      .withMessage('Description must be less than 5000 characters'),
    body('category')
      .optional()
      .isIn(['WALLET', 'TRANSACTION', 'TECHNICAL', 'GENERAL', 'OTHER'])
      .withMessage('Invalid category'),
    body('priority')
      .optional()
      .isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
      .withMessage('Invalid priority')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const { email, name, subject, description, category = 'WALLET', priority = 'MEDIUM' } = req.body;

      // Create the wallet ticket
      const ticket = await prisma.wallet_tickets.create({
        data: {
          id: randomUUID(),
          email,
          name: name || null,
          subject,
          description,
          category,
          priority,
          status: 'OPEN',
          updated_at: new Date()
        }
      });

      // Send email notification to admins
      try {
        const admins = await prisma.users.findMany({
          where: { is_admin: true },
          select: { email: true }
        });

        // Collect admin emails
        const adminEmails = admins.map(a => a.email);

        // Add fallback admin email from environment if configured
        const fallbackAdminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
        if (fallbackAdminEmail && !adminEmails.includes(fallbackAdminEmail)) {
          adminEmails.push(fallbackAdminEmail);
        }

        // Send notification to each admin
        for (const adminEmail of adminEmails) {
          await emailService.sendWalletTicketCreatedEmail(
            adminEmail,
            ticket.subject,
            ticket.description,
            ticket.id,
            email,
            name
          );
        }

        if (adminEmails.length > 0) {
          logger.info(`Wallet ticket notification sent to ${adminEmails.length} admin(s) for ticket ${ticket.id}`);
        } else {
          logger.warn(`No admin emails found to notify for wallet ticket ${ticket.id}`);
        }
      } catch (emailError) {
        logger.error('Failed to send wallet ticket notification emails:', emailError);
        // Don't fail the request if email fails
      }

      logger.info(`Wallet ticket created: ${ticket.id} by ${email}`);

      res.status(201).json({
        success: true,
        message: 'Ticket created successfully. We will respond to your email shortly.',
        data: {
          ticketId: ticket.id,
          email: ticket.email
        }
      });

    } catch (error) {
      logger.error('Create wallet ticket error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create ticket'
      });
    }
  }
);

// @route   GET /api/wallet-tickets/:id
// @desc    Get a specific wallet ticket by ID (PUBLIC - for checking status)
// @access  Public
router.get('/:id', async (req, res) => {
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

    // Return limited info for public access
    res.json({
      success: true,
      data: {
        ticket: {
          id: ticket.id,
          subject: ticket.subject,
          status: ticket.status,
          priority: ticket.priority,
          category: ticket.category,
          created_at: ticket.createdAt,
          updated_at: ticket.updatedAt,
          messageCount: ticket.messages.length
        }
      }
    });

  } catch (error) {
    logger.error('Get wallet ticket error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve ticket'
    });
  }
});

// @route   POST /api/wallet-tickets/:id/reply
// @desc    Add a reply to a wallet ticket (PUBLIC - using email verification)
// @access  Public
router.post('/:id/reply',
  [
    body('email')
      .trim()
      .isEmail()
      .withMessage('Valid email is required')
      .normalizeEmail(),
    body('message')
      .trim()
      .notEmpty()
      .withMessage('Message is required')
      .isLength({ max: 5000 })
      .withMessage('Message must be less than 5000 characters')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          errors: errors.array()
        });
      }

      const { id } = req.params;
      const { email, name, message } = req.body;

      // Check if ticket exists
      const ticket = await prisma.wallet_tickets.findUnique({
        where: { id }
      });

      if (!ticket) {
        return res.status(404).json({
          success: false,
          error: 'Ticket not found'
        });
      }

      // Verify email matches ticket owner
      if (ticket.email.toLowerCase() !== email.toLowerCase()) {
        return res.status(403).json({
          success: false,
          error: 'Email does not match ticket owner'
        });
      }

      // Create the message
      const ticketMessage = await prisma.wallet_ticketsMessage.create({
        data: {
          ticket_id: id,
          email,
          name: name || null,
          message,
          is_admin_reply: false
        }
      });

      // Update ticket's updatedAt timestamp
      await prisma.wallet_tickets.update({
        where: { id },
        data: { updated_at: new Date() }
      });

      // Send email notification to admins
      try {
        const admins = await prisma.users.findMany({
          where: { is_admin: true },
          select: { email: true }
        });

        for (const admin of admins) {
          await emailService.sendWalletTicketReplyEmail(
            admin.email,
            ticket.subject,
            message,
            ticket.id,
            false // not admin reply
          );
        }
      } catch (emailError) {
        logger.error('Failed to send wallet ticket reply notification emails:', emailError);
      }

      logger.info(`Reply added to wallet ticket ${id} by ${email}`);

      res.status(201).json({
        success: true,
        message: 'Reply added successfully',
        data: { message: ticketMessage }
      });

    } catch (error) {
      logger.error('Add wallet ticket reply error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to add reply'
      });
    }
  }
);

module.exports = router;
