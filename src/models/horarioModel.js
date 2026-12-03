const db = require('../config/db');

class HorarioModel {
  static async getAll() {
    const [rows] = await db.query(
      `SELECT h.id, h.id_departamento, h.id_rutina, h.hora_programada, 
              h.dias_semana, h.max_posposiciones, h.activo, h.creado_en,
              d.nombre as departamento_nombre,
              r.titulo as rutina_titulo,
              r.tipo as rutina_tipo,
              r.duracion_segundos as rutina_duracion
       FROM horarios_pausas h
       INNER JOIN departamentos d ON d.id = h.id_departamento
       INNER JOIN rutinas r ON r.id = h.id_rutina
       ORDER BY h.hora_programada ASC`
    );
    return rows;
  }

  static async getById(id) {
    const [rows] = await db.query(
      `SELECT h.id, h.id_departamento, h.id_rutina, h.hora_programada, 
              h.dias_semana, h.max_posposiciones, h.activo, h.creado_en,
              d.nombre as departamento_nombre,
              r.titulo as rutina_titulo,
              r.tipo as rutina_tipo,
              r.duracion_segundos as rutina_duracion,
              r.url_multimedia as rutina_url_multimedia,
              r.descripcion as rutina_descripcion
       FROM horarios_pausas h
       INNER JOIN departamentos d ON d.id = h.id_departamento
       INNER JOIN rutinas r ON r.id = h.id_rutina
       WHERE h.id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  static async getByDepartamento(id_departamento) {
    const [rows] = await db.query(
      `SELECT h.id, h.id_departamento, h.id_rutina, h.hora_programada, 
              h.dias_semana, h.max_posposiciones, h.activo,
              r.titulo as rutina_titulo,
              r.descripcion as rutina_descripcion,
              r.tipo as rutina_tipo,
              r.url_multimedia as rutina_url_multimedia,
              r.duracion_segundos as rutina_duracion
       FROM horarios_pausas h
       INNER JOIN rutinas r ON r.id = h.id_rutina
       WHERE h.id_departamento = ? AND h.activo = 1 AND r.activa = 1
       ORDER BY h.hora_programada ASC`,
      [id_departamento]
    );
    return rows;
  }

  static async create({ id_departamento, id_rutina, hora_programada, dias_semana, max_posposiciones = 2, activo = true }) {
    const [result] = await db.query(
      `INSERT INTO horarios_pausas (id_departamento, id_rutina, hora_programada, dias_semana, max_posposiciones, activo)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id_departamento, id_rutina, hora_programada, dias_semana, max_posposiciones, activo ? 1 : 0]
    );
    return result.insertId;
  }

  static async update(id, { id_departamento, id_rutina, hora_programada, dias_semana, max_posposiciones, activo }) {
    const [result] = await db.query(
      `UPDATE horarios_pausas 
       SET id_departamento = ?, id_rutina = ?, hora_programada = ?, dias_semana = ?, max_posposiciones = ?, activo = ?
       WHERE id = ?`,
      [id_departamento, id_rutina, hora_programada, dias_semana, max_posposiciones, activo ? 1 : 0, id]
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await db.query('DELETE FROM horarios_pausas WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = HorarioModel;
