const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'pausas_activas_sst',
  waitForConnections: true,
  connectionLimit: 15,
  queueLimit: 0,
  timezone: '-05:00', // Configurable según zona horaria local
  charset: 'utf8mb4'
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
