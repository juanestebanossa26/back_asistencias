const RegistroModel = require('../models/registroModel');

class ReporteController {
  static async cumplimiento(req, res, next) {
    try {
      const { fecha_desde, fecha_hasta, id_departamento, estado } = req.query;

      const reportes = await RegistroModel.getCumplimientoReporte({
        fecha_desde,
        fecha_hasta,
        id_departamento: id_departamento ? parseInt(id_departamento, 10) : null,
        estado
      });

      return res.status(200).json({
        success: true,
        total: reportes.length,
        data: reportes
      });
    } catch (error) {
      next(error);
    }
  }

  static async estadisticas(req, res, next) {
    try {
      const stats = await RegistroModel.getEstadisticas();
      return res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }

  static async alertasErgonomicas(req, res, next) {
    try {
      const alertas = await RegistroModel.getAlertasErgonomicas();
      return res.status(200).json({
        success: true,
        total: alertas.length,
        data: alertas
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ReporteController;
