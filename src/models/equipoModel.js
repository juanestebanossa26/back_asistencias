const db = require('../config/db');

class EquipoModel {
  static async getAll() {
    const [rows] = await db.query(
      `SELECT e.id, e.id_departamento, e.nombre_pc, e.usuario_windows, 
              e.mac_address, e.pin_emergencia, e.pausas_habilitadas, 
              e.estado_conexion, e.ultima_conexion, e.creado_en,
              d.nombre as departamento_nombre
       FROM equipos e
       LEFT JOIN departamentos d ON d.id = e.id_departamento
       ORDER BY e.ultima_conexion DESC, e.nombre_pc ASC`
    );
    return rows;
  }

  static async getById(id) {
    const [rows] = await db.query(
      `SELECT e.id, e.id_departamento, e.nombre_pc, e.usuario_windows, 
              e.mac_address, e.pin_emergencia, e.pausas_habilitadas, 
              e.estado_conexion, e.ultima_conexion, e.creado_en,
              d.nombre as departamento_nombre
       FROM equipos e
       LEFT JOIN departamentos d ON d.id = e.id_departamento
       WHERE e.id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  static async getByMac(mac_address) {
    const [rows] = await db.query(
      `SELECT e.id, e.id_departamento, e.nombre_pc, e.usuario_windows, 
              e.mac_address, e.pin_emergencia, e.pausas_habilitadas, 
              e.estado_conexion, e.ultima_conexion, e.creado_en,
              d.nombre as departamento_nombre
       FROM equipos e
       LEFT JOIN departamentos d ON d.id = e.id_departamento
       WHERE e.mac_address = ?`,
      [mac_address]
    );
    return rows[0] || null;
  }

  static async upsertHeartbeat({ mac_address, nombre_pc, usuario_windows }) {
    const defaultPin = process.env.DEFAULT_EMERGENCY_PIN || '1234';
    const [result] = await db.query(
      `INSERT INTO equipos (mac_address, nombre_pc, usuario_windows, estado_conexion, ultima_conexion, pin_emergencia)
       VALUES (?, ?, ?, 'ONLINE', NOW(), ?)
       ON DUPLICATE KEY UPDATE
         nombre_pc = VALUES(nombre_pc),
         usuario_windows = VALUES(usuario_windows),
         estado_conexion = 'ONLINE',
         ultima_conexion = NOW()`,
      [mac_address, nombre_pc, usuario_windows, defaultPin]
    );

    // Obtener equipo actualizado
    return this.getByMac(mac_address);
  }

  static async updateAdminAssignment(id, { id_departamento, pin_emergencia }) {
    const fields = [];
    const values = [];

    if (id_departamento !== undefined) {
      fields.push('id_departamento = ?');
      values.push(id_departamento || null);
    }

    if (pin_emergencia !== undefined) {
      fields.push('pin_emergencia = ?');
      values.push(pin_emergencia || null);
    }

    if (fields.length === 0) return true;

    values.push(id);
    const [result] = await db.query(
      `UPDATE equipos SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return result.affectedRows > 0;
  }

  static async updatePausasHabilitadas(id, pausas_habilitadas) {
    const [result] = await db.query(
      'UPDATE equipos SET pausas_habilitadas = ? WHERE id = ?',
      [pausas_habilitadas ? 1 : 0, id]
    );
    return result.affectedRows > 0;
  }

  static async updateEstado(id, estado_conexion) {
    const [result] = await db.query(
      'UPDATE equipos SET estado_conexion = ? WHERE id = ?',
      [estado_conexion, id]
    );
    return result.affectedRows > 0;
  }

  // Marcar como OFFLINE equipos que lleven más de 3 minutos sin heartbeat
  static async marcarInactivosOffline() {
    const [result] = await db.query(
      `UPDATE equipos 
       SET estado_conexion = 'OFFLINE' 
       WHERE estado_conexion != 'OFFLINE' 
         AND ultima_conexion < DATE_SUB(NOW(), INTERVAL 3 MINUTE)`
    );
    return result.affectedRows;
  }
}

module.exports = EquipoModel;
