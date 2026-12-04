const crypto = require('crypto');
const EquipoModel = require('../models/equipoModel');
const HorarioModel = require('../models/horarioModel');
const RegistroModel = require('../models/registroModel');

class AgentController {
  static async heartbeat(req, res, next) {
    try {
      const { mac_address, nombre_pc, usuario_windows } = req.body;

      if (!mac_address || !nombre_pc) {
        return res.status(400).json({
          success: false,
          message: 'mac_address y nombre_pc son requeridos para el heartbeat.'
        });
      }

      const equipo = await EquipoModel.upsertHeartbeat({
        mac_address,
        nombre_pc,
        usuario_windows: usuario_windows || 'Usuario'
      });

      return res.status(200).json({
        success: true,
        message: 'Heartbeat recibido correctamente.',
        equipo: {
          id: equipo.id,
          nombre_pc: equipo.nombre_pc,
          mac_address: equipo.mac_address,
          pausas_habilitadas: Boolean(equipo.pausas_habilitadas),
          id_departamento: equipo.id_departamento,
          departamento_nombre: equipo.departamento_nombre
        },
        server_time: new Date().toISOString()
      });
    } catch (error) {
      next(error);
    }
  }

  static async getConfig(req, res, next) {
    try {
      const { mac_address } = req.params;

      if (!mac_address) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere mac_address.'
        });
      }

      let equipo = await EquipoModel.getByMac(mac_address);
      if (!equipo) {
        // Si no existe, lo pre-registramos
        equipo = await EquipoModel.upsertHeartbeat({
          mac_address,
          nombre_pc: 'PC-NUEVO',
          usuario_windows: 'Default'
        });
      }

      // Obtener horarios y rutinas de su departamento
      let horarios = [];
      if (equipo.id_departamento) {
        const rawHorarios = await HorarioModel.getByDepartamento(equipo.id_departamento);
        horarios = rawHorarios.map((h) => ({
          ...h,
          activo: Boolean(h.activo)
        }));
      }

      // Generar hash SHA-256 del PIN de emergencia para validación offline segura
      const pinPlano = equipo.pin_emergencia || process.env.DEFAULT_EMERGENCY_PIN || '1234';
      const pinSha256 = crypto.createHash('sha256').update(pinPlano.trim()).digest('hex');

      return res.status(200).json({
        success: true,
        equipo: {
          id: equipo.id,
          nombre_pc: equipo.nombre_pc,
          mac_address: equipo.mac_address,
          pausas_habilitadas: Boolean(equipo.pausas_habilitadas),
          id_departamento: equipo.id_departamento,
          departamento_nombre: equipo.departamento_nombre
        },
        seguridad: {
          pin_hash_sha256: pinSha256
        },
        horarios,
        server_time: new Date().toISOString()
      });
    } catch (error) {
      next(error);
    }
  }

  static async registrarPausa(req, res, next) {
    try {
      const {
        mac_address,
        id_equipo,
        id_horario,
        usuario_windows,
        fecha_inicio,
        fecha_fin,
        estado,
        veces_pospuesta,
        molestia_reportada
      } = req.body;

      let equipoId = id_equipo;
      if (!equipoId && mac_address) {
        const eq = await EquipoModel.getByMac(mac_address);
        if (eq) equipoId = eq.id;
      }

      if (!equipoId) {
        return res.status(400).json({
          success: false,
          message: 'No se encontró el equipo correspondiente (id_equipo o mac_address).'
        });
      }

      const nuevoId = await RegistroModel.create({
        id_equipo: equipoId,
        id_horario: id_horario ? parseInt(id_horario, 10) : null,
        usuario_windows: usuario_windows || 'Usuario',
        fecha_inicio: fecha_inicio || new Date(),
        fecha_fin: fecha_fin || null,
        estado: estado || 'COMPLETADA',
        veces_pospuesta: veces_pospuesta || 0,
        molestia_reportada: molestia_reportada || 'NINGUNA'
      });

      return res.status(201).json({
        success: true,
        message: 'Registro de pausa activa guardado exitosamente.',
        id: nuevoId
      });
    } catch (error) {
      next(error);
    }
  }

  static async sincronizarLote(req, res, next) {
    try {
      const registros = req.body;

      if (!Array.isArray(registros)) {
        return res.status(400).json({
          success: false,
          message: 'El cuerpo de la solicitud debe ser un array de registros offline.'
        });
      }

      const resultado = await RegistroModel.sincronizarLote(registros);

      return res.status(200).json({
        success: true,
        message: 'Lote offline sincronizado exitosamente.',
        data: resultado
      });
    } catch (error) {
      next(error);
    }
  }

  static async verificarPin(req, res, next) {
    try {
      const { mac_address, pin } = req.body;

      if (!pin) {
        return res.status(400).json({
          success: false,
          message: 'El PIN es obligatorio.'
        });
      }

      const defaultPin = process.env.DEFAULT_EMERGENCY_PIN || '1234';
      let pinEsperado = defaultPin;

      if (mac_address) {
        const eq = await EquipoModel.getByMac(mac_address);
        if (eq && eq.pin_emergencia) {
          pinEsperado = eq.pin_emergencia;
        }
      }

      const esValido = String(pin).trim() === String(pinEsperado).trim();

      if (esValido) {
        return res.status(200).json({
          success: true,
          valido: true,
          message: 'PIN de emergencia verificado con éxito.'
        });
      }

      return res.status(403).json({
        success: false,
        valido: false,
        message: 'El PIN de emergencia ingresado es incorrecto.'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AgentController;
