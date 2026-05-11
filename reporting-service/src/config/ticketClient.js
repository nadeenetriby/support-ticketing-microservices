const axios = require('axios');

const INTERNAL_TICKET_HEADERS = {
  'Content-Type': 'application/json',
  'X-User-Role': 'STAFF',
  'X-User-Id': 'reporting-service',
  'X-User-Email': '',
};

function createTicketClient(baseURL, logger = console) {
  const client = axios.create({
    baseURL: baseURL.replace(/\/$/, ''),
    timeout: 10000,
    headers: { ...INTERNAL_TICKET_HEADERS },
  });

  return {
    async getTickets() {
      try {
        const { data } = await client.get('/tickets');
        return data;
      } catch (err) {
        logger.error(`[ticket-client] Failed to fetch tickets: ${err.message}`);
        throw new Error('Failed to fetch tickets from ticket service');
      }
    },

    async getTicketById(id) {
      try {
        const { data } = await client.get(`/tickets/${id}`);
        return data;
      } catch (err) {
        logger.error(`[ticket-client] Failed to fetch ticket ${id}: ${err.message}`);
        throw new Error('Failed to fetch ticket from ticket service');
      }
    },
  };
}

module.exports = { createTicketClient };
