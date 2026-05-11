const express = require('express');
const { body, param } = require('express-validator');
const {
  createTicket,
  getAllTickets,
  getTicketById,
  updateTicketStatus,
  assignTicket,
  updateTicketPriority,
  addStaffReply,
} = require('../controllers/ticketController');
const { validateRequest } = require('../middleware/validate');
const { TICKET_STATUS, TICKET_PRIORITY } = require('../models/Ticket');
const {
  requireRoleHeaders,
  requireStaff,
} = require('../middleware/ticketAccess');

const router = express.Router();

router.use(requireRoleHeaders);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('title is required'),
    body('description').optional().isString(),
    body('customerId').optional().isString().trim(),
    body('customerEmail').optional().isString().trim(),
    body('priority')
      .optional()
      .isIn(TICKET_PRIORITY)
      .withMessage(
        `priority must be one of: ${TICKET_PRIORITY.join(', ')}`
      ),
  ],
  validateRequest,
  createTicket
);

router.get('/', getAllTickets);

router.get(
  '/:id',
  [param('id').isMongoId().withMessage('Invalid ticket id')],
  validateRequest,
  getTicketById
);

router.put(
  '/:id/status',
  requireStaff,
  [
    param('id').isMongoId().withMessage('Invalid ticket id'),
    body('status')
      .isIn(TICKET_STATUS)
      .withMessage(`status must be one of: ${TICKET_STATUS.join(', ')}`),
  ],
  validateRequest,
  updateTicketStatus
);

router.put(
  '/:id/assign',
  requireStaff,
  [
    param('id').isMongoId().withMessage('Invalid ticket id'),
    body('assignedTo').optional({ nullable: true }).isString().trim(),
  ],
  validateRequest,
  assignTicket
);

router.put(
  '/:id/priority',
  requireStaff,
  [
    param('id').isMongoId().withMessage('Invalid ticket id'),
    body('priority')
      .isIn(TICKET_PRIORITY)
      .withMessage(
        `priority must be one of: ${TICKET_PRIORITY.join(', ')}`
      ),
  ],
  validateRequest,
  updateTicketPriority
);

router.post(
  '/:id/replies',
  requireStaff,
  [
    param('id').isMongoId().withMessage('Invalid ticket id'),
    body('message').trim().notEmpty().withMessage('message is required'),
    body('agentId').optional().isString().trim(),
  ],
  validateRequest,
  addStaffReply
);

module.exports = router;
