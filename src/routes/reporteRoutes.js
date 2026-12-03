const express = require('express');
const { query } = require('express-validator');
const ReporteController = require('../controllers/reporteController');
const authMiddleware = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validate');

const router = express.Router();

router.use(authMiddleware);

router.get(
  '/cumplimiento',
  [
    query('fecha_desde').optional().isDate().withMessage('fecha_desde debe tener formato YYYY-MM-DD.'),
    query('fecha_hasta').optional().isDate().withMessage('fecha_hasta debe tener formato YYYY-MM-DD.'),
    query('id_departamento').optional().isInt().withMessage('id_departamento debe ser numérico.'),
    query('estado').optional().isIn(['COMPLETADA', 'POSPUESTA', 'OMITIDA_INACTIVIDAD', 'DESBLOQUEO_EMERGENCIA']).withMessage('Estado inválido.')
  ],
  validate,
  ReporteController.cumplimiento
);

router.get('/estadisticas', ReporteController.estadisticas);

router.get('/alertas-ergonomicas', ReporteController.alertasErgonomicas);

module.exports = router;
