const express = require('express');
const { body, param } = require('express-validator');
const AgentController = require('../controllers/agentController');
const agentAuthMiddleware = require('../middlewares/agentAuthMiddleware');
const validate = require('../middlewares/validate');

const router = express.Router();

// Todas las rutas del agente C# requieren la cabecera x-agent-key
router.use(agentAuthMiddleware);

router.post(
  '/heartbeat',
  [
    body('mac_address')
      .trim()
      .notEmpty()
      .withMessage('mac_address es requerida.'),
    body('nombre_pc')
      .trim()
      .notEmpty()
      .withMessage('nombre_pc es requerido.')
  ],
  validate,
  AgentController.heartbeat
);

router.get(
  '/config/:mac_address',
  [
    param('mac_address')
      .trim()
      .notEmpty()
      .withMessage('mac_address es requerida.')
  ],
  validate,
  AgentController.getConfig
);

router.post(
  '/registros',
  [
    body('usuario_windows')
      .trim()
      .notEmpty()
      .withMessage('usuario_windows es requerido.'),
    body('estado')
      .isIn(['COMPLETADA', 'POSPUESTA', 'OMITIDA_INACTIVIDAD', 'DESBLOQUEO_EMERGENCIA'])
      .withMessage('Estado inválido.'),
    body('molestia_reportada')
      .optional()
      .isIn(['NINGUNA', 'CUELLO', 'ESPALDA', 'MUNECAS', 'OJOS'])
      .withMessage('Molestia inválida.')
  ],
  validate,
  AgentController.registrarPausa
);

router.post('/registros/sincronizar', AgentController.sincronizarLote);

router.post(
  '/verificar-pin',
  [
    body('pin')
      .notEmpty()
      .withMessage('El PIN es requerido.')
  ],
  validate,
  AgentController.verificarPin
);

module.exports = router;
