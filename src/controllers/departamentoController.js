const DepartamentoModel = require('../models/departamentoModel');

class DepartamentoController {
  static async listar(req, res, next) {
    try {
      const departamentos = await DepartamentoModel.getAll();
      return res.status(200).json({
        success: true,
        data: departamentos
      });
    } catch (error) {
      next(error);
    }
  }

  static async obtenerPorId(req, res, next) {
    try {
      const { id } = req.params;
      const departamento = await DepartamentoModel.getById(id);
      if (!departamento) {
        return res.status(404).json({
          success: false,
          message: 'Departamento no encontrado.'
        });
      }
      return res.status(200).json({
        success: true,
        data: departamento
      });
    } catch (error) {
      next(error);
    }
  }

  static async crear(req, res, next) {
    try {
      const { nombre, descripcion } = req.body;
      const nuevoId = await DepartamentoModel.create(nombre, descripcion);
      return res.status(201).json({
        success: true,
        message: 'Departamento creado exitosamente.',
        data: { id: nuevoId, nombre, descripcion }
      });
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          success: false,
          message: 'Ya existe un departamento con ese nombre.'
        });
      }
      next(error);
    }
  }

  static async actualizar(req, res, next) {
    try {
      const { id } = req.params;
      const { nombre, descripcion } = req.body;
      const actualizado = await DepartamentoModel.update(id, nombre, descripcion);
      if (!actualizado) {
        return res.status(404).json({
          success: false,
          message: 'Departamento no encontrado o sin cambios.'
        });
      }
      return res.status(200).json({
        success: true,
        message: 'Departamento actualizado exitosamente.'
      });
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          success: false,
          message: 'Ya existe un departamento con ese nombre.'
        });
      }
      next(error);
    }
  }

  static async eliminar(req, res, next) {
    try {
      const { id } = req.params;
      const eliminado = await DepartamentoModel.delete(id);
      if (!eliminado) {
        return res.status(404).json({
          success: false,
          message: 'Departamento no encontrado.'
        });
      }
      return res.status(200).json({
        success: true,
        message: 'Departamento eliminado correctamente.'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = DepartamentoController;
