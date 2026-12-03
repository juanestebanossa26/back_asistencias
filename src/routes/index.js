const express = require('express');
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

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'SST Pausas Activas API',
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
