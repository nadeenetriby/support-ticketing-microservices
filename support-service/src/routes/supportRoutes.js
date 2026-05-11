const express = require('express');
const { body, param } = require('express-validator');
const {
  assignToAgent,
  addResponse,
  resolveTicket,
  resolveNextByPriority,
} = require('../controllers/supportController');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.put(
  '/:id/assign',
  [
    param('id').isMongoId().withMessage('Invalid ticket id'),
    body('assignedTo').trim().notEmpty().withMessage('assignedTo is required'),
  ],
  validateRequest,
  assignToAgent
);

router.post(
  '/:id/respond',
  [
    param('id').isMongoId().withMessage('Invalid ticket id'),
    body('message').trim().notEmpty().withMessage('message is required'),
    body('agentId').optional().isString().trim(),
  ],
  validateRequest,
  addResponse
);

router.put(
  '/:id/resolve',
  [param('id').isMongoId().withMessage('Invalid ticket id')],
  validateRequest,
  resolveTicket
);

// Resolve the next highest-priority open ticket (no id required)
router.put('/resolve-next', resolveNextByPriority);

module.exports = router;
