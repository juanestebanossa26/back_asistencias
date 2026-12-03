const express = require('express');
const { body, param } = require('express-validator');
const DepartamentoController = require('../controllers/departamentoController');
const authMiddleware = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validate');

const router = express.Router();

// Todas las rutas de departamentos requieren autenticación JWT
router.use(authMiddleware);

router.get('/', DepartamentoController.listar);

router.get(
  '/:id',
  [param('id').isInt().withMessage('El ID debe ser un número entero.')],
  validate,
  DepartamentoController.obtenerPorId
);

router.post(
  '/',
  [
    body('nombre')
      .trim()
      .notEmpty()
      .withMessage('El nombre del departamento es obligatorio.')
      .isLength({ max: 100 })
      .withMessage('El nombre no debe superar los 100 caracteres.'),
    body('descripcion')
      .optional()
      .trim()
  ],
  validate,
  DepartamentoController.crear
);

router.put(
  '/:id',
  [
    param('id').isInt().withMessage('El ID debe ser un número entero.'),
    body('nombre')
      .trim()
      .notEmpty()
      .withMessage('El nombre del departamento es obligatorio.')
      .isLength({ max: 100 })
      .withMessage('El nombre no debe superar los 100 caracteres.'),
    body('descripcion')
      .optional()
      .trim()
  ],
  validate,
  DepartamentoController.actualizar
);

router.delete(
  '/:id',
  [param('id').isInt().withMessage('El ID debe ser un número entero.')],
  validate,
  DepartamentoController.eliminar
);

module.exports = router;
