const express = require('express');
const { body, param } = require('express-validator');
const RutinaController = require('../controllers/rutinaController');
const authMiddleware = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validate');

const router = express.Router();

router.use(authMiddleware);

router.get('/', RutinaController.listar);

router.get(
  '/:id',
  [param('id').isInt().withMessage('El ID debe ser un número entero.')],
  validate,
  RutinaController.obtenerPorId
);

router.post(
  '/',
  [
    body('titulo')
      .trim()
      .notEmpty()
      .withMessage('El título de la rutina es obligatorio.')
      .isLength({ max: 150 })
      .withMessage('El título no debe exceder 150 caracteres.'),
    body('descripcion')
      .trim()
      .notEmpty()
      .withMessage('La descripción detallada es obligatoria.'),
    body('tipo')
      .isIn(['VISUAL', 'ESTIRAMIENTO', 'ERGONOMICA'])
      .withMessage('El tipo debe ser VISUAL, ESTIRAMIENTO o ERGONOMICA.'),
    body('duracion_segundos')
      .isInt({ min: 30, max: 1800 })
      .withMessage('La duración debe estar entre 30 y 1800 segundos (30 min).'),
    body('url_multimedia')
      .optional({ checkFalsy: true })
      .isURL()
      .withMessage('La URL multimedia debe ser un enlace válido.')
  ],
  validate,
  RutinaController.crear
);

router.put(
  '/:id',
  [
    param('id').isInt().withMessage('El ID debe ser un número entero.'),
    body('titulo')
      .trim()
      .notEmpty()
      .withMessage('El título de la rutina es obligatorio.')
      .isLength({ max: 150 })
      .withMessage('El título no debe exceder 150 caracteres.'),
    body('descripcion')
      .trim()
      .notEmpty()
      .withMessage('La descripción detallada es obligatoria.'),
    body('tipo')
      .isIn(['VISUAL', 'ESTIRAMIENTO', 'ERGONOMICA'])
      .withMessage('El tipo debe ser VISUAL, ESTIRAMIENTO o ERGONOMICA.'),
    body('duracion_segundos')
      .isInt({ min: 30, max: 1800 })
      .withMessage('La duración debe estar entre 30 y 1800 segundos.'),
    body('url_multimedia')
      .optional({ checkFalsy: true })
      .isURL()
      .withMessage('La URL multimedia debe ser un enlace válido.')
  ],
  validate,
  RutinaController.actualizar
);

router.delete(
  '/:id',
  [param('id').isInt().withMessage('El ID debe ser un número entero.')],
  validate,
  RutinaController.eliminar
);

module.exports = router;
