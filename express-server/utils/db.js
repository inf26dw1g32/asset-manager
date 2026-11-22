const mysql = require('mysql2/promise');

// Creates a pool of MySQL connections
// Uses environment settings or local defaults
const db = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'asset_manager',
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 5,
});

// Shares the pool with the services
module.exports = db;
