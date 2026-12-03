const db = require('../config/db');

class DepartamentoModel {
  static async getAll() {
    const [rows] = await db.query(
      `SELECT d.id, d.nombre, d.descripcion, d.creado_en,
              COUNT(DISTINCT e.id) as total_equipos,
              COUNT(DISTINCT h.id) as total_horarios
       FROM departamentos d
       LEFT JOIN equipos e ON e.id_departamento = d.id
       LEFT JOIN horarios_pausas h ON h.id_departamento = d.id
       GROUP BY d.id
       ORDER BY d.nombre ASC`
    );
    return rows;
  }

  static async getById(id) {
    const [rows] = await db.query(
      'SELECT id, nombre, descripcion, creado_en FROM departamentos WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }

  static async create(nombre, descripcion) {
    const [result] = await db.query(
      'INSERT INTO departamentos (nombre, descripcion) VALUES (?, ?)',
      [nombre, descripcion]
    );
    return result.insertId;
  }

  static async update(id, nombre, descripcion) {
    const [result] = await db.query(
      'UPDATE departamentos SET nombre = ?, descripcion = ? WHERE id = ?',
      [nombre, descripcion, id]
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.query(
      'DELETE FROM departamentos WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }
}

module.exports = DepartamentoModel;
