// The Express app. server.js starts it, the tests use it directly.
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const errorHandler = require('./middleware/errorHandler');

const app = express();

// Task 3c: CORS lets a web page from ANOTHER port call this API.
// Set ENABLE_CORS=false in .env to see the browser error, then set it back to true.
if (process.env.ENABLE_CORS !== 'false') {
  app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
}

app.use(express.json());                                          // read JSON bodies
app.use(express.static(path.join(__dirname, '..', 'public')));    // serves the farmer portal

// Task 5c: health check for the hosting service
app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/deliveries', require('./routes/deliveries'));
app.use('/api/farmers', require('./routes/farmers'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/centres', require('./routes/centres'));
app.use('/api', require('./routes/payments'));

// Unknown address -> clear 404 message
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

app.use(errorHandler); // must be LAST

module.exports = app;
