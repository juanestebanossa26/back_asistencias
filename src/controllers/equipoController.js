const EquipoModel = require('../models/equipoModel');

class EquipoController {
  static async listar(req, res, next) {
    try {
      // Marcar offline equipos inactivos antes de responder
      await EquipoModel.marcarInactivosOffline();
      const equipos = await EquipoModel.getAll();
      return res.status(200).json({
        success: true,
        data: equipos
      });
    } catch (error) {
      next(error);
    }
  }

  static async obtenerPorId(req, res, next) {
    try {
      const { id } = req.params;
      const equipo = await EquipoModel.getById(id);
      if (!equipo) {
        return res.status(404).json({
          success: false,
          message: 'Equipo no encontrado.'
        });
      }
      return res.status(200).json({
        success: true,
        data: equipo
      });
    } catch (error) {
      next(error);
    }
  }

  static async actualizar(req, res, next) {
    try {
      const { id } = req.params;
      const { id_departamento, pin_emergencia } = req.body;

      const actualizado = await EquipoModel.updateAdminAssignment(id, {
        id_departamento,
        pin_emergencia
      });

      if (!actualizado) {
        return res.status(404).json({
          success: false,
          message: 'Equipo no encontrado.'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Configuración del equipo actualizada exitosamente.'
      });
    } catch (error) {
      next(error);
    }
  }

  static async togglePausas(req, res, next) {
    try {
      const { id } = req.params;
      const { pausas_habilitadas } = req.body;

      if (pausas_habilitadas === undefined) {
        return res.status(400).json({
          success: false,
          message: 'El campo pausas_habilitadas (boolean) es requerido.'
        });
      }

      const actualizado = await EquipoModel.updatePausasHabilitadas(id, pausas_habilitadas);
      if (!actualizado) {
        return res.status(404).json({
          success: false,
          message: 'Equipo no encontrado.'
        });
      }

      const equipo = await EquipoModel.getById(id);
      return res.status(200).json({
        success: true,
        message: pausas_habilitadas 
          ? `Pausas activas habilitadas en ${equipo.nombre_pc}.` 
          : `Pausas activas suspendidas temporalmente en ${equipo.nombre_pc}.`,
        data: {
          id: equipo.id,
          nombre_pc: equipo.nombre_pc,
          pausas_habilitadas: Boolean(equipo.pausas_habilitadas)
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = EquipoController;
