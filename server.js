'use strict';

require('dotenv').config();

const express = require('express');
const path = require('path');
const database = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');

const app = express();
const port = Number.parseInt(process.env.PORT || '3000', 10);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid port number between 1 and 65535.');
}

const publicDirectory = path.join(__dirname, 'public');

app.use(express.json({ limit: '100kb' }));
app.use(express.static(publicDirectory));
app.use('/api/students', studentRoutes);

// Report application and database availability without returning connection details.
app.get('/api/health', async (request, response) => {
  try {
    await database.query('SELECT 1');
    response.status(200).json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('Health check could not reach the database.');
    response.status(503).json({ status: 'error', database: 'unavailable' });
  }
});

// Keep unknown API paths in a predictable JSON format.
app.use('/api', (request, response) => {
  response.status(404).json({ error: 'API endpoint not found.' });
});

// Handle malformed JSON and other request errors without exposing internals.
app.use((error, request, response, next) => {
  if (response.headersSent) return next(error);

  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return response.status(400).json({ error: 'Request body contains invalid JSON.' });
  }

  console.error('An unexpected request error occurred.');
  return response.status(500).json({ error: 'An unexpected server error occurred.' });
});

app.listen(port, () => {
  console.log(`Student Management Workshop server listening on port ${port}`);
});

