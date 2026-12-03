const errorHandler = (err, req, res, next) => {
  console.error('[Error No Controlado]', err);

  const status = err.status || err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  res.status(status).json({
    success: false,
    message: err.message || 'Ocurrió un error interno en el servidor.',
    ...(isProduction ? {} : { stack: err.stack, details: err })
  });
};

module.exports = errorHandler;
