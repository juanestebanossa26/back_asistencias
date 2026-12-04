const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');
const { generalLimiter } = require('./middlewares/rateLimiter');

const app = express();

// Confiar en proxy inverso (Render, Koyeb, Nginx) para que express-rate-limit lea la IP real
app.set('trust proxy', 1);

// Cabeceras de seguridad HTTP con Helmet
app.use(helmet({
  crossOriginResourcePolicy: false // Permite servir imágenes/GIFs a través de dominios
}));

// Configuración de CORS controlada por variable de entorno CORS_ORIGIN
const rawCorsOrigin = (process.env.CORS_ORIGIN || '*').trim();
const corsOrigin = rawCorsOrigin === '*'
  ? '*'
  : rawCorsOrigin.split(',').map(o => o.trim()).filter(Boolean);

app.use(cors({
  origin: corsOrigin,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-agent-key']
}));

// Parseo de cuerpos JSON y URL-encoded
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Limitador de tasa general para prevenir sobrecarga y abusos
app.use('/api', generalLimiter);

// Rutas de la API REST
app.use('/api', routes);

// Deshabilitar caché del navegador para asegurar que los cambios de HTML/JS se reflejen de inmediato
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

// Servir frontend-admin como estático si se desea acceder desde el mismo puerto
const frontendPath = path.join(__dirname, '..', '..', 'frontend-admin');
app.use(express.static(frontendPath, { etag: false, maxAge: 0 }));

// Manejo de ruta 404 para endpoints de API
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
});

// Middleware centralizado de manejo de errores
app.use(errorHandler);

module.exports = app;
