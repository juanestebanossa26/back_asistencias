const express = require('express');
const { body, param } = require('express-validator');
const EquipoController = require('../controllers/equipoController');
const authMiddleware = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validate');

const router = express.Router();

router.use(authMiddleware);

router.get('/', EquipoController.listar);

router.get(
  '/:id',
  [param('id').isInt().withMessage('El ID debe ser un número entero.')],
  validate,
  EquipoController.obtenerPorId
);

router.put(
  '/:id',
  [
    param('id').isInt().withMessage('El ID debe ser un número entero.'),
    body('id_departamento')
      .optional({ nullable: true })
      .custom((val) => val === null || Number.isInteger(Number(val)))
      .withMessage('El departamento debe ser un ID válido o null.'),
    body('pin_emergencia')
      .optional({ nullable: true })
      .isString()
      .withMessage('El PIN debe ser una cadena de texto.')
  ],
  validate,
  EquipoController.actualizar
);

router.patch(
  '/:id/pausas',
  [
    param('id').isInt().withMessage('El ID debe ser un número entero.'),
    body('pausas_habilitadas')
      .isBoolean()
      .withMessage('El campo pausas_habilitadas debe ser un valor booleano (true o false).')
  ],
  validate,
  EquipoController.togglePausas
);

module.exports = router;
