const axios = require('axios');

const INTERNAL_TICKET_HEADERS = {
  'Content-Type': 'application/json',
  'X-User-Role': 'STAFF',
  'X-User-Id': 'support-service',
  'X-User-Email': '',
};

function createTicketClient(baseURL, logger = console) {
  const client = axios.create({
    baseURL: baseURL.replace(/\/$/, ''),
    timeout: 15000,
    headers: { ...INTERNAL_TICKET_HEADERS },
  });

  client.interceptors.response.use(
    (res) => res,
    (err) => {
      if (err.response) {
        logger.error(
          `[ticket-client] ${err.config?.method?.toUpperCase()} ${err.config?.url} → ${err.response.status}`
        );
      } else if (err.request) {
        logger.error('[ticket-client] No response from Ticket Service');
      } else {
        logger.error('[ticket-client]', err.message);
      }
      return Promise.reject(err);
    }
  );

  return client;
}

module.exports = { createTicketClient };
