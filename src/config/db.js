const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

const dbTimezone = process.env.DB_TIMEZONE || '-05:00';
const useSsl = String(process.env.DB_SSL || '').toLowerCase() === 'true';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pausas_activas_sst',
  waitForConnections: true,
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10', 10),
  queueLimit: 0,
  timezone: dbTimezone,
  charset: 'utf8mb4',
  ...(useSsl ? { ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true } } : {})
});

// Sincronizar zona horaria de sesión MySQL para que NOW() y CURDATE() coincidan
pool.on('connection', (connection) => {
  connection.query('SET time_zone = ?', [dbTimezone], (err) => {
    if (err) {
      console.warn('[DB Advertencia] No se pudo fijar time_zone en sesión:', err.message);
    }
  });
});

// Prueba de conexión opcional sin tumbar el proceso si la BD aún no está arriba
pool.getConnection()
  .then((conn) => {
    console.log('[DB] Conectado exitosamente al pool de MySQL:', process.env.DB_NAME || 'pausas_activas_sst');
    conn.release();
  })
  .catch((err) => {
    console.warn('[DB Advertencia] No se pudo conectar inmediatamente a MySQL:', err.message);
    console.warn('[DB Advertencia] Verifique que MySQL esté iniciado y configurado en .env');
  });

module.exports = pool;
