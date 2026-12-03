const express = require('express');
const { body, param } = require('express-validator');
const HorarioController = require('../controllers/horarioController');
const authMiddleware = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validate');

const router = express.Router();

router.use(authMiddleware);

router.get('/', HorarioController.listar);

router.get(
  '/:id',
  [param('id').isInt().withMessage('El ID debe ser un número entero.')],
  validate,
  HorarioController.obtenerPorId
);

router.post(
  '/',
  [
    body('id_departamento')
      .isInt()
      .withMessage('El departamento es obligatorio.'),
    body('id_rutina')
      .isInt()
      .withMessage('La rutina es obligatoria.'),
    body('hora_programada')
      .matches(/^([01]\d|2[0-3]):([0-5]\d)(:([0-5]\d))?$/)
      .withMessage('La hora programada debe tener formato HH:MM o HH:MM:SS.'),
    body('dias_semana')
      .notEmpty()
      .withMessage('Los días de la semana son obligatorios (ej: L,M,X,J,V).'),
    body('max_posposiciones')
      .optional()
      .isInt({ min: 0, max: 10 })
      .withMessage('El número máximo de posposiciones debe estar entre 0 y 10.')
  ],
  validate,
  HorarioController.crear
);

router.put(
  '/:id',
  [
    param('id').isInt().withMessage('El ID debe ser un número entero.'),
    body('id_departamento')
      .isInt()
      .withMessage('El departamento es obligatorio.'),
    body('id_rutina')
      .isInt()
      .withMessage('La rutina es obligatoria.'),
    body('hora_programada')
      .matches(/^([01]\d|2[0-3]):([0-5]\d)(:([0-5]\d))?$/)
      .withMessage('La hora programada debe tener formato HH:MM o HH:MM:SS.'),
    body('dias_semana')
      .notEmpty()
      .withMessage('Los días de la semana son obligatorios.'),
    body('max_posposiciones')
      .optional()
      .isInt({ min: 0, max: 10 })
      .withMessage('El número máximo de posposiciones debe estar entre 0 y 10.')
  ],
  validate,
  HorarioController.actualizar
);

router.delete(
  '/:id',
  [param('id').isInt().withMessage('El ID debe ser un número entero.')],
  validate,
  HorarioController.eliminar
);

module.exports = router;
