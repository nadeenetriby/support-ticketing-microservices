const axios = require('axios');

function createNotificationClient(baseURL, logger = console) {
  const client = axios.create({
    baseURL: baseURL.replace(/\/$/, ''),
    timeout: 5000,
    headers: { 'Content-Type': 'application/json' },
  });

  /**
   * Fire-and-forget friendly: never throws; logs if Notification Service is down.
   */
  async function notifyTicketEvent(payload, context = 'ticket-service') {
    try {
      await client.post('/notifications', payload);
    } catch (err) {
      const reason =
        err.response?.data?.message ||
        err.code ||
        err.message ||
        'unknown error';
      logger.warn(
        `[${context}] Notification service unreachable — event skipped (${reason})`
      );
    }
  }

  return { notifyTicketEvent };
}

module.exports = { createNotificationClient };
