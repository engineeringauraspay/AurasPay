const express = require('express');
const { body, validationResult } = require('express-validator');
const { PrismaClient } = require('@prisma/client');
const { v4: uuidv4 } = require('uuid');
const { logger } = require('../utils/logger');
const { authenticate } = require('../middleware/auth');
const emailService = require('../utils/emailService');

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

// @route   POST /api/tickets
// @desc    Create a new support ticket
// @access  Private
router.post('/',
  authenticate,
  [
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
      .isIn(['GENERAL', 'BILLING', 'TECHNICAL', 'PAYMENT', 'ACCOUNT', 'OTHER'])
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

      const { subject, description, category = 'GENERAL', priority = 'MEDIUM' } = req.body;

      // Create the ticket
      const ticket = await prisma.tickets.create({
        data: {
          id: uuidv4(),
          user_id: req.user.id,
          subject,
          description,
          category,
          priority,
          status: 'OPEN',
          updated_at: new Date()
        },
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

      // Send email notification to admins
      try {
        // Get all admin emails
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
        for (const email of adminEmails) {
          await emailService.sendTicketCreatedEmail(
            email,
            ticket.subject,
            ticket.description,
            ticket.id,
            req.user.email
          );
        }

        if (adminEmails.length > 0) {
          logger.info(`Ticket notification sent to ${adminEmails.length} admin(s) for ticket ${ticket.id}`);
        } else {
          logger.warn(`No admin emails found to notify for ticket ${ticket.id}`);
        }
      } catch (emailError) {
        logger.error('Failed to send ticket notification emails:', emailError);
        // Don't fail the request if email fails
      }

      logger.info(`Ticket created: ${ticket.id} by user ${req.user.id}`);

      res.status(201).json({
        success: true,
        message: 'Ticket created successfully',
        data: { ticket: toCamelCase(ticket) }
      });

    } catch (error) {
      logger.error('Create ticket error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create ticket'
      });
    }
  }
);

// @route   GET /api/tickets
// @desc    Get all tickets for the authenticated user
// @access  Private
router.get('/', authenticate, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      user_id: req.user.id
    };

    if (status) {
      where.status = status;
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
          }
        },
        orderBy: { updated_at: 'desc' },
        skip,
        take: parseInt(limit)
      }),
      prisma.tickets.count({ where })
    ]);

    // Format tickets with message count and last message
    const formattedTickets = tickets.map(ticket => ({
      ...ticket,
      messageCount: ticket.ticket_messages.length,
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
    logger.error('Get tickets error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve tickets'
    });
  }
});

// @route   GET /api/tickets/:id
// @desc    Get a specific ticket with all messages
// @access  Private (only ticket owner)
router.get('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const ticket = await prisma.tickets.findUnique({
      where: { id },
      include: {
        users: {
          select: {
            id: true,
            email: true,
            name: true
          }
        },
        ticket_messages: {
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

    if (!ticket) {
      return res.status(404).json({
        success: false,
        error: 'Ticket not found'
      });
    }

    // Check if user owns the ticket or is admin
    if (ticket.user_id !== req.user.id && !req.user.is_admin) {
      return res.status(403).json({
        success: false,
        error: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: { ticket: toCamelCase({...ticket, messages: ticket.ticket_messages}) }
    });

  } catch (error) {
    logger.error('Get ticket error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve ticket'
    });
  }
});

// @route   POST /api/tickets/:id/messages
// @desc    Add a message to a ticket
// @access  Private (ticket owner or admin)
router.post('/:id/messages',
  authenticate,
  [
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
      const { message } = req.body;

      // Check if ticket exists and user has access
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

      if (ticket.user_id !== req.user.id && !req.user.is_admin) {
        return res.status(403).json({
          success: false,
          error: 'Access denied'
        });
      }

      // Create the message
      const ticketMessage = await prisma.ticket_messages.create({
        data: {
          id: uuidv4(),
          ticket_id: id,
          user_id: req.user.id,
          message,
          is_admin_reply: req.user.is_admin || false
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

      // Update ticket's updatedAt timestamp
      await prisma.tickets.update({
        where: { id },
        data: { updated_at: new Date() }
      });

      // Send email notification
      try {
        if (req.user.is_admin) {
          // Admin replied, notify the ticket owner
          await emailService.sendTicketReplyEmail(
            ticket.users.email,
            ticket.subject,
            message,
            ticket.id,
            true // isAdminReply
          );
        } else {
          // User replied, notify all admins
          const admins = await prisma.users.findMany({
            where: { is_admin: true },
            select: { email: true }
          });

          for (const admin of admins) {
            await emailService.sendTicketReplyEmail(
              admin.email,
              ticket.subject,
              message,
              ticket.id,
              false // isAdminReply
            );
          }
        }
      } catch (emailError) {
        logger.error('Failed to send message notification emails:', emailError);
        // Don't fail the request if email fails
      }

      logger.info(`Message added to ticket ${id} by user ${req.user.id}`);

      res.status(201).json({
        success: true,
        message: 'Message added successfully',
        data: { message: toCamelCase(ticketMessage) }
      });

    } catch (error) {
      logger.error('Add ticket message error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to add message'
      });
    }
  }
);

// @route   PUT /api/tickets/:id
// @desc    Update ticket status (user can only close their own tickets)
// @access  Private
router.put('/:id',
  authenticate,
  [
    body('status')
      .optional()
      .isIn(['OPEN', 'CLOSED'])
      .withMessage('Users can only set status to OPEN or CLOSED')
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
      const { status } = req.body;

      // Check if ticket exists and user owns it
      const ticket = await prisma.tickets.findUnique({
        where: { id }
      });

      if (!ticket) {
        return res.status(404).json({
          success: false,
          error: 'Ticket not found'
        });
      }

      if (ticket.user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          error: 'Access denied'
        });
      }

      // Update ticket
      const updatedTicket = await prisma.tickets.update({
        where: { id },
        data: { status },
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

      logger.info(`Ticket ${id} status updated to ${status} by user ${req.user.id}`);

      res.json({
        success: true,
        message: 'Ticket updated successfully',
        data: { ticket: updatedTicket }
      });

    } catch (error) {
      logger.error('Update ticket error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update ticket'
      });
    }
  }
);

module.exports = router;
