const db = require('../config/db');

class AdminModel {
  static async findByEmail(correo) {
    const [rows] = await db.query(
      'SELECT id, nombre, correo, password_hash, creado_en FROM administradores WHERE correo = ? LIMIT 1',
      [correo]
    );
    return rows[0] || null;
  }

  static async findById(id) {
    const [rows] = await db.query(
      'SELECT id, nombre, correo, creado_en FROM administradores WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  }

  static async getPasswordHashById(id) {
    const [rows] = await db.query(
      'SELECT password_hash FROM administradores WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0]?.password_hash || null;
  }

  static async updatePassword(id, passwordHash) {
    const [result] = await db.query(
      'UPDATE administradores SET password_hash = ? WHERE id = ?',
      [passwordHash, id]
    );
    return result.affectedRows > 0;
  }

  static async upsertAdmin(nombre, correo, passwordHash) {
    const [result] = await db.query(
      `INSERT INTO administradores (nombre, correo, password_hash)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE 
         nombre = VALUES(nombre),
         password_hash = VALUES(password_hash)`,
      [nombre, correo, passwordHash]
    );
    return result;
  }
}

module.exports = AdminModel;
