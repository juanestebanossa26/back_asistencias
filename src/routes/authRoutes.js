const express = require('express');
const { body } = require('express-validator');
const AuthController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');
const validate = require('../middlewares/validate');
const { loginLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

// Inicio de sesión administrativo con limitador estricto contra ataques de fuerza bruta
router.post(
  '/login',
  loginLimiter,
  [
    body('correo')
      .isEmail()
      .withMessage('Debe proporcionar un correo electrónico válido.')
      .normalizeEmail(),
    body('password')
      .notEmpty()
      .withMessage('La contraseña es obligatoria.')
  ],
  validate,
  AuthController.login
);

// Cambio de contraseña para el administrador autenticado
router.put(
  '/cambiar-password',
  authMiddleware,
  [
    body('password_actual')
      .notEmpty()
      .withMessage('La contraseña actual es requerida.'),
    body('password_nueva')
      .isLength({ min: 8 })
      .withMessage('La nueva contraseña debe tener al menos 8 caracteres.')
  ],
  validate,
  AuthController.cambiarPassword
);

// Perfil del administrador actual
router.get('/perfil', authMiddleware, AuthController.perfil);

module.exports = router;
