const RutinaModel = require('../models/rutinaModel');

class RutinaController {
  static async listar(req, res, next) {
    try {
      const rutinas = await RutinaModel.getAll();
      return res.status(200).json({
        success: true,
        data: rutinas
      });
    } catch (error) {
      next(error);
    }
  }

  static async obtenerPorId(req, res, next) {
    try {
      const { id } = req.params;
      const rutina = await RutinaModel.getById(id);
      if (!rutina) {
        return res.status(404).json({
          success: false,
          message: 'Rutina no encontrada.'
        });
      }
      return res.status(200).json({
        success: true,
        data: rutina
      });
    } catch (error) {
      next(error);
    }
  }

  static async crear(req, res, next) {
    try {
      const { titulo, descripcion, tipo, url_multimedia, duracion_segundos, activa } = req.body;
      const nuevoId = await RutinaModel.create({
        titulo,
        descripcion,
        tipo,
        url_multimedia,
        duracion_segundos: parseInt(duracion_segundos || '180', 10),
        activa: activa !== undefined ? Boolean(activa) : true
      });

      return res.status(201).json({
        success: true,
        message: 'Rutina creada exitosamente.',
        data: { id: nuevoId, titulo, tipo }
      });
    } catch (error) {
      next(error);
    }
  }

  static async actualizar(req, res, next) {
    try {
      const { id } = req.params;
      const { titulo, descripcion, tipo, url_multimedia, duracion_segundos, activa } = req.body;

      const actualizado = await RutinaModel.update(id, {
        titulo,
        descripcion,
        tipo,
        url_multimedia,
        duracion_segundos: parseInt(duracion_segundos || '180', 10),
        activa: activa !== undefined ? Boolean(activa) : true
      });

      if (!actualizado) {
        return res.status(404).json({
          success: false,
          message: 'Rutina no encontrada o sin cambios.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Rutina actualizada exitosamente.'
      });
    } catch (error) {
      next(error);
    }
  }

  static async eliminar(req, res, next) {
    try {
      const { id } = req.params;
      const eliminado = await RutinaModel.delete(id);
      if (!eliminado) {
        return res.status(404).json({
          success: false,
          message: 'Rutina no encontrada.'
        });
      }
      return res.status(200).json({
        success: true,
        message: 'Rutina eliminada correctamente.'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = RutinaController;
