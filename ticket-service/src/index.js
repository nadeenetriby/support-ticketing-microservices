require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { connectDb } = require('./config/db');
const { createNotificationClient } = require('./config/notificationClient');
const { injectNotificationClient } = require('./middleware/injectNotificationClient');
const ticketRoutes = require('./routes/ticketRoutes');
const { requestLogger } = require('./middleware/logger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/support_tickets';
const NOTIFICATION_SERVICE_URL =
  process.env.NOTIFICATION_SERVICE_URL || 'http://notification-service:5000';

const app = express();
const notificationClient = createNotificationClient(
  NOTIFICATION_SERVICE_URL,
  console
);

app.use(cors());
app.use(express.json());
app.use(requestLogger);
app.use(injectNotificationClient(notificationClient));

app.use('/tickets', ticketRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function bootstrap() {
  await connectDb(MONGODB_URI, console);
  app.listen(PORT, () => {
    console.log(`[ticket-service] Listening on port ${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('[ticket-service] Failed to start', err);
  process.exit(1);
});
