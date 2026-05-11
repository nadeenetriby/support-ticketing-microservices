require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { createTicketClient } = require('./config/ticketClient');
const { createNotificationClient } = require('./config/notificationClient');
const { injectTicketClient } = require('./middleware/injectTicketClient');
const { injectNotificationClient } = require('./middleware/injectNotificationClient');
const supportRoutes = require('./routes/supportRoutes');
const { requestLogger } = require('./middleware/logger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const PORT = Number(process.env.PORT) || 4000;
const TICKET_SERVICE_URL =
  process.env.TICKET_SERVICE_URL || 'http://ticket-service:3000';
const NOTIFICATION_SERVICE_URL =
  process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:5000';

const app = express();
const ticketClient = createTicketClient(TICKET_SERVICE_URL, console);
const notificationClient = createNotificationClient(
  NOTIFICATION_SERVICE_URL,
  console
);

app.use(cors());
app.use(express.json());
app.use(requestLogger);
app.use(injectTicketClient(ticketClient));
app.use(injectNotificationClient(notificationClient));

app.use('/support', supportRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`[support-service] Listening on port ${PORT}`);
  console.log(`[support-service] Ticket Service URL: ${TICKET_SERVICE_URL}`);
  console.log(
    `[support-service] Notification Service URL: ${NOTIFICATION_SERVICE_URL}`
  );
});
