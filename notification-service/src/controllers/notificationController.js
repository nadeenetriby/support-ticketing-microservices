const {
  createNotification,
  getAll,
  getByTicketId,
  filterForViewer,
} = require('../models/notificationStore');

const TYPE_LABELS = {
  created: 'Ticket created',
  assigned: 'Ticket assigned',
  resolved: 'Ticket resolved',
};

function logNotificationEvent(type) {
  const label = TYPE_LABELS[type] || type;
  console.log(`[NOTIFICATION] ${label}`);
}

async function create(req, res, next) {
  try {
    const {
      ticketId,
      message,
      type,
      recipientRole,
      recipientId,
      recipientEmail,
    } = req.body;
    let rid = recipientId != null ? String(recipientId).trim() : '';
    const rem = recipientEmail != null ? String(recipientEmail).trim() : '';
    if (recipientRole === 'staff' && !rid && !rem) {
      rid = '__all_staff__';
    }
    const notification = createNotification({
      ticketId,
      message,
      type,
      recipientRole,
      recipientId: rid || null,
      recipientEmail: rem || null,
    });
    logNotificationEvent(type);
    res.status(201).json(notification);
  } catch (err) {
    next(err);
  }
}

async function listAll(req, res, next) {
  try {
    const { viewerRole, viewerUserId, viewerEmail } = req.query;
    if (viewerRole) {
      return res.json(
        filterForViewer({
          viewerRole,
          viewerUserId,
          viewerEmail,
        })
      );
    }
    res.json(getAll());
  } catch (err) {
    next(err);
  }
}

async function listByTicket(req, res, next) {
  try {
    const { ticketId } = req.params;
    res.json(getByTicketId(ticketId));
  } catch (err) {
    next(err);
  }
}

module.exports = {
  create,
  listAll,
  listByTicket,
};
