const { randomUUID } = require('crypto');

const NOTIFICATION_TYPES = ['created', 'assigned', 'resolved'];
const RECIPIENT_ROLES = ['staff', 'customer'];

/** @type {Array<object>} */
const notifications = [];

function normalizeEmail(email) {
  return email ? String(email).trim().toLowerCase() : '';
}

function createNotification({
  ticketId,
  message,
  type,
  recipientRole,
  recipientId,
  recipientEmail,
}) {
  const ts = new Date().toISOString();
  const entry = {
    id: randomUUID(),
    ticketId: String(ticketId),
    recipientRole: String(recipientRole),
    recipientId: recipientId != null ? String(recipientId) : null,
    recipientEmail: recipientEmail
      ? normalizeEmail(recipientEmail)
      : null,
    message,
    type,
    timestamp: ts,
  };
  notifications.push(entry);
  return entry;
}

function getAll() {
  return [...notifications].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );
}

function getByTicketId(ticketId) {
  const id = String(ticketId);
  return notifications
    .filter((n) => n.ticketId === id)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

function filterForViewer({ viewerRole, viewerUserId, viewerEmail }) {
  const vr = String(viewerRole || '').toUpperCase();
  const uid = viewerUserId ? String(viewerUserId) : '';
  const em = normalizeEmail(viewerEmail);

  return getAll().filter((n) => {
    if (vr === 'STAFF') {
      return n.recipientRole === 'staff' || n.recipientId === '__all_staff__';
    }
    if (vr === 'CUSTOMER') {
      if (n.recipientRole !== 'customer') {
        return false;
      }
      if (uid && n.recipientId && n.recipientId === uid) {
        return true;
      }
      if (em && n.recipientEmail && n.recipientEmail === em) {
        return true;
      }
      return false;
    }
    return false;
  });
}

module.exports = {
  createNotification,
  getAll,
  getByTicketId,
  filterForViewer,
  NOTIFICATION_TYPES,
  RECIPIENT_ROLES,
};
