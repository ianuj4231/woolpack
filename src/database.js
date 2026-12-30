import mysql from 'mysql2/promise';

const requiredSettings = ['DB_HOST', 'DB_USER', 'DB_NAME'];
const missingSettings = requiredSettings.filter((setting) => !process.env[setting]);

if (missingSettings.length > 0) {
  throw new Error(`Missing database settings: ${missingSettings.join(', ')}. Copy .env.example to .env and fill in local values.`);
}

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export async function initializeDatabase() {
  const databaseName = process.env.DB_NAME.replaceAll('`', '``');
  const adminConnection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
  });

  try {
    await adminConnection.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\``);
  } finally {
    await adminConnection.end();
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS items (
      item_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      item_name VARCHAR(255) NOT NULL,
      quantity INT UNSIGNED NOT NULL,
      PRIMARY KEY (item_id),
      CONSTRAINT chk_items_quantity_positive CHECK (quantity > 0)
    )
  `);
}
