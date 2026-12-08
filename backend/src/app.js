const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const apiRoutes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandlers');

const app = express();

app.use(requestLogger);
app.use(cors());
app.use(express.json());
app.get('/health', (req, res) => res.status(200).json({ success: true, message: 'MediSlot API is running.' }));
app.use('/api/v1', apiRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
