const express = require('express');
const { body, param, query } = require('express-validator');
const {
  create,
  listAll,
  listByTicket,
} = require('../controllers/notificationController');
const { validateRequest } = require('../middleware/validate');
const {
  NOTIFICATION_TYPES,
  RECIPIENT_ROLES,
} = require('../models/notificationStore');

const router = express.Router();

router.post(
  '/notifications',
  [
    body('ticketId').trim().notEmpty().withMessage('ticketId is required'),
    body('message').trim().notEmpty().withMessage('message is required'),
    body('type')
      .isIn(NOTIFICATION_TYPES)
      .withMessage(`type must be one of: ${NOTIFICATION_TYPES.join(', ')}`),
    body('recipientRole')
      .isIn(RECIPIENT_ROLES)
      .withMessage(
        `recipientRole must be one of: ${RECIPIENT_ROLES.join(', ')}`
      ),
    body('recipientId').optional({ nullable: true }).isString().trim(),
    body('recipientEmail').optional({ nullable: true }).isString().trim(),
    body().custom((_, { req }) => {
      const role = req.body.recipientRole;
      const hasId = Boolean(
        req.body.recipientId && String(req.body.recipientId).trim()
      );
      const hasEmail = Boolean(
        req.body.recipientEmail && String(req.body.recipientEmail).trim()
      );
      if (role === 'customer' && !hasId && !hasEmail) {
        throw new Error(
          'recipientId or recipientEmail is required for customer notifications'
        );
      }
      return true;
    }),
  ],
  validateRequest,
  create
);

router.get(
  '/notifications',
  [
    query('viewerRole').optional().isString().trim(),
    query('viewerUserId').optional().isString().trim(),
    query('viewerEmail').optional().isString().trim(),
  ],
  validateRequest,
  listAll
);

router.get(
  '/notifications/ticket/:ticketId',
  [param('ticketId').trim().notEmpty().withMessage('ticketId is required')],
  validateRequest,
  listByTicket
);

module.exports = router;
