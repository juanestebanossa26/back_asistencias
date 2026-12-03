const db = require('../config/db');

class RutinaModel {
  static async getAll() {
    const [rows] = await db.query(
      `SELECT r.id, r.titulo, r.descripcion, r.tipo, r.url_multimedia, 
              r.duracion_segundos, r.activa, r.creado_en,
              COUNT(DISTINCT h.id) as total_horarios_asignados
       FROM rutinas r
       LEFT JOIN horarios_pausas h ON h.id_rutina = r.id
       GROUP BY r.id
       ORDER BY r.titulo ASC`
    );
    return rows;
  }

  static async getById(id) {
    const [rows] = await db.query(
      'SELECT id, titulo, descripcion, tipo, url_multimedia, duracion_segundos, activa, creado_en FROM rutinas WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }

  static async create({ titulo, descripcion, tipo, url_multimedia, duracion_segundos, activa = true }) {
    const [result] = await db.query(
      `INSERT INTO rutinas (titulo, descripcion, tipo, url_multimedia, duracion_segundos, activa)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [titulo, descripcion, tipo, url_multimedia || null, duracion_segundos || 180, activa ? 1 : 0]
    );
    return result.insertId;
  }

  static async update(id, { titulo, descripcion, tipo, url_multimedia, duracion_segundos, activa }) {
    const [result] = await db.query(
      `UPDATE rutinas 
       SET titulo = ?, descripcion = ?, tipo = ?, url_multimedia = ?, duracion_segundos = ?, activa = ?
       WHERE id = ?`,
      [titulo, descripcion, tipo, url_multimedia || null, duracion_segundos, activa ? 1 : 0, id]
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.query('DELETE FROM rutinas WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = RutinaModel;
