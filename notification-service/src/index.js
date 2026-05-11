require('dotenv').config();

const express = require('express');
const cors = require('cors');
const notificationRoutes = require('./routes/notificationRoutes');
const { requestLogger } = require('./middleware/logger');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const PORT = Number(process.env.PORT) || 5000;

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use(notificationRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`[notification-service] Listening on port ${PORT}`);
});
