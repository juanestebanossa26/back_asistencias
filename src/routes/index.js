const express = require('express');
const db = require('../config/db');
const authRoutes = require('./authRoutes');
const departamentoRoutes = require('./departamentoRoutes');
const rutinaRoutes = require('./rutinaRoutes');
const horarioRoutes = require('./horarioRoutes');
const equipoRoutes = require('./equipoRoutes');
const reporteRoutes = require('./reporteRoutes');
const agentRoutes = require('./agentRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/departamentos', departamentoRoutes);
router.use('/rutinas', rutinaRoutes);
router.use('/horarios', horarioRoutes);
router.use('/equipos', equipoRoutes);
router.use('/reportes', reporteRoutes);
router.use('/agent', agentRoutes);

// Health check endpoint (incluye estado de conexión a MySQL)
router.get('/health', async (req, res) => {
  let dbConnected = false;
  let dbError = null;
  try {
    await db.query('SELECT 1');
    dbConnected = true;
  } catch (err) {
    dbError = err.message;
  }

  res.status(200).json({
    status: dbConnected ? 'healthy' : 'degraded',
    database: dbConnected ? 'connected' : 'disconnected',
    ...(dbError && process.env.NODE_ENV !== 'production' ? { db_error: dbError } : {}),
    service: 'SST Pausas Activas API',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
