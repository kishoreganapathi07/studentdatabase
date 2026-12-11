'use strict';

const mysql = require('mysql2/promise');

const requiredDatabaseSettings = ['DB_HOST', 'DB_USER', 'DB_NAME'];
const missingSettings = requiredDatabaseSettings.filter((name) => {
  return typeof process.env[name] !== 'string' || process.env[name].trim() === '';
});

if (missingSettings.length > 0) {
  throw new Error(
    `Missing required environment setting(s): ${missingSettings.join(', ')}. ` +
    'Copy .env.example to .env and fill in the database settings.'
  );
}

const databasePort = Number.parseInt(process.env.DB_PORT || '3306', 10);
if (!Number.isInteger(databasePort) || databasePort < 1 || databasePort > 65535) {
  throw new Error('DB_PORT must be a valid port number between 1 and 65535.');
}

// An empty password is valid for a default local XAMPP MySQL installation.
const pool = mysql.createPool({
  host: process.env.DB_HOST.trim(),
  port: databasePort,
  user: process.env.DB_USER.trim(),
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME.trim(),
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
