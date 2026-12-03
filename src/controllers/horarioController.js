const HorarioModel = require('../models/horarioModel');

class HorarioController {
  static async listar(req, res, next) {
    try {
      const horarios = await HorarioModel.getAll();
      return res.status(200).json({
        success: true,
        data: horarios
      });
    } catch (error) {
      next(error);
    }
  }

  static async obtenerPorId(req, res, next) {
    try {
      const { id } = req.params;
      const horario = await HorarioModel.getById(id);
      if (!horario) {
        return res.status(404).json({
          success: false,
          message: 'Horario no encontrado.'
        });
      }
      return res.status(200).json({
        success: true,
        data: horario
      });
    } catch (error) {
      next(error);
    }
  }

  static async crear(req, res, next) {
    try {
      const { id_departamento, id_rutina, hora_programada, dias_semana, max_posposiciones, activo } = req.body;

      const nuevoId = await HorarioModel.create({
        id_departamento,
        id_rutina,
        hora_programada,
        dias_semana: dias_semana || 'L,M,X,J,V',
        max_posposiciones: max_posposiciones !== undefined ? parseInt(max_posposiciones, 10) : 2,
        activo: activo !== undefined ? Boolean(activo) : true
      });

      return res.status(201).json({
        success: true,
        message: 'Horario programado exitosamente.',
        data: { id: nuevoId, id_departamento, id_rutina, hora_programada }
      });
    } catch (error) {
      next(error);
    }
  }

  static async actualizar(req, res, next) {
    try {
      const { id } = req.params;
      const { id_departamento, id_rutina, hora_programada, dias_semana, max_posposiciones, activo } = req.body;

      const actualizado = await HorarioModel.update(id, {
        id_departamento,
        id_rutina,
        hora_programada,
        dias_semana: dias_semana || 'L,M,X,J,V',
        max_posposiciones: max_posposiciones !== undefined ? parseInt(max_posposiciones, 10) : 2,
        activo: activo !== undefined ? Boolean(activo) : true
      });

      if (!actualizado) {
        return res.status(404).json({
          success: false,
          message: 'Horario no encontrado o sin modificaciones.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Horario actualizado exitosamente.'
      });
    } catch (error) {
      next(error);
    }
  }

  static async eliminar(req, res, next) {
    try {
      const { id } = req.params;
      const eliminado = await HorarioModel.delete(id);
      if (!eliminado) {
        return res.status(404).json({
          success: false,
          message: 'Horario no encontrado.'
        });
      }
      return res.status(200).json({
        success: true,
        message: 'Horario eliminado correctamente.'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = HorarioController;
