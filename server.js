const dotenv = require('dotenv');
dotenv.config();

const app = require('./src/app');

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`  SISTEMA DE PAUSAS ACTIVAS (SST) - BACKEND API`);
  console.log(`====================================================`);
  console.log(`  Servidor corriendo en: http://localhost:${PORT}`);
  console.log(`  Entorno:               ${process.env.NODE_ENV || 'development'}`);
  console.log(`  API Base:              http://localhost:${PORT}/api`);
  console.log(`  Panel Administrativo:  http://localhost:${PORT}/`);
  console.log(`====================================================`);
});

// Manejo de apagado elegante (Graceful Shutdown)
process.on('SIGTERM', () => {
  console.log('Señal SIGTERM recibida. Cerrando servidor HTTP...');
  server.close(() => {
    console.log('Servidor HTTP cerrado.');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('Señal SIGINT recibida (Ctrl+C). Cerrando servidor HTTP...');
  server.close(() => {
    console.log('Servidor HTTP cerrado.');
    process.exit(0);
  });
});
