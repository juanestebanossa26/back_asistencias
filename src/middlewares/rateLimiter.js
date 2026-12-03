const rateLimit = require('express-rate-limit');

// Limitador estricto para inicio de sesión (prevenir ataques de fuerza bruta)
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10, // Máximo 10 intentos por IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Demasiados intentos fallidos de inicio de sesión desde esta IP. Intente de nuevo en 15 minutos.'
  }
});

// Limitador general para la API
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 600, // 600 peticiones por cada 15 min por IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Límite de solicitudes excedido. Por favor espere unos momentos.'
  }
});

module.exports = {
  loginLimiter,
  generalLimiter
};
