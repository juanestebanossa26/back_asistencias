const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AdminModel = require('../models/adminModel');

class AuthController {
  static async login(req, res, next) {
    try {
      const { correo, password } = req.body;

      const admin = await AdminModel.findByEmail(correo);
      if (!admin) {
        return res.status(401).json({
          success: false,
          message: 'Credenciales de acceso incorrectas.'
        });
      }

      // Validar estrictamente con bcrypt.compare
      const passwordValida = await bcrypt.compare(password, admin.password_hash);
      if (!passwordValida) {
        return res.status(401).json({
          success: false,
          message: 'Credenciales de acceso incorrectas.'
        });
      }

      // Generar JWT
      const payload = {
        id: admin.id,
        nombre: admin.nombre,
        correo: admin.correo
      };

      const token = jwt.sign(
        payload,
        process.env.JWT_SECRET || 'super_secret_jwt_sst_token_2026_pausas_activas_segura',
        { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
      );

      return res.status(200).json({
        success: true,
        message: 'Inicio de sesión exitoso.',
        token,
        admin: {
          id: admin.id,
          nombre: admin.nombre,
          correo: admin.correo
        }
      });
    } catch (error) {
      next(error);
    }
  }

  static async cambiarPassword(req, res, next) {
    try {
      const adminId = req.admin.id;
      const { password_actual, password_nueva } = req.body;

      const currentHash = await AdminModel.getPasswordHashById(adminId);
      if (!currentHash) {
        return res.status(404).json({
          success: false,
          message: 'Administrador no encontrado.'
        });
      }

      const match = await bcrypt.compare(password_actual, currentHash);
      if (!match) {
        return res.status(400).json({
          success: false,
          message: 'La contraseña actual no es correcta.'
        });
      }

      const nuevoHash = await bcrypt.hash(password_nueva, 10);
      await AdminModel.updatePassword(adminId, nuevoHash);

      return res.status(200).json({
        success: true,
        message: 'Contraseña actualizada correctamente.'
      });
    } catch (error) {
      next(error);
    }
  }

  static async perfil(req, res, next) {
    try {
      const admin = await AdminModel.findById(req.admin.id);
      if (!admin) {
        return res.status(404).json({
          success: false,
          message: 'Administrador no encontrado.'
        });
      }

      return res.status(200).json({
        success: true,
        admin
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;
