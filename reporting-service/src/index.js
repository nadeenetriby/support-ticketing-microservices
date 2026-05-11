require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { createTicketClient } = require('./config/ticketClient');
const { injectTicketClient } = require('./middleware/injectTicketClient');
const reportRoutes = require('./routes/reportRoutes');
const { requestLogger } = require('./middleware/logger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const PORT = Number(process.env.PORT) || 6000;
const TICKET_SERVICE_URL =
  process.env.TICKET_SERVICE_URL || 'http://ticket-service:3000';

const app = express();
const ticketClient = createTicketClient(TICKET_SERVICE_URL, console);

app.use(cors());
app.use(express.json());
app.use(requestLogger);
app.use(injectTicketClient(ticketClient));

app.use('/reports', reportRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function bootstrap() {
  app.listen(PORT, () => {
    console.log(`[reporting-service] Listening on port ${PORT}`);
    console.log(`[reporting-service] Connected to ticket service at ${TICKET_SERVICE_URL}`);
  });
}

bootstrap().catch((err) => {
  console.error('[reporting-service] Failed to start', err);
  process.exit(1);
});
