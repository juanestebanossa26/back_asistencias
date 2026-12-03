const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

// Cargar variables de entorno del backend
dotenv.config({ path: path.join(__dirname, '..', '.env') });

async function seedAdmin() {
  console.log('--- SEMBRANDO / RESTABLECIENDO ADMINISTRADOR SST ---');
  
  const adminNombre = 'Administrador SST';
  const adminCorreo = 'admin@sst-empresa.com';
  const adminPasswordPlano = 'AdminSST2026*';

  console.log(`Correo:     ${adminCorreo}`);
  console.log(`Contraseña: ${adminPasswordPlano}`);
  console.log('Generando hash real de bcrypt con 10 salt rounds...');

  const passwordHash = await bcrypt.hash(adminPasswordPlano, 10);
  console.log(`Hash generado: ${passwordHash}`);

  // Verificar la validez del hash
  const isValid = await bcrypt.compare(adminPasswordPlano, passwordHash);
  if (!isValid) {
    throw new Error('Error de validación interna: el hash generado no coincide con la contraseña.');
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'pausas_activas_sst'
  });

  try {
    console.log('Conectado a la base de datos MySQL...');

    const query = `
      INSERT INTO administradores (nombre, correo, password_hash)
      VALUES (?, ?, ?)
      ON DUPLICATE KEY UPDATE
        nombre = VALUES(nombre),
        password_hash = VALUES(password_hash)
    `;

    const [result] = await connection.execute(query, [adminNombre, adminCorreo, passwordHash]);

    console.log('¡Administrador sembrado con éxito!');
    console.log(`Filas afectadas: ${result.affectedRows}`);
    console.log('Ya puede iniciar sesión en el panel web con:');
    console.log(`Usuario:    ${adminCorreo}`);
    console.log(`Contraseña: ${adminPasswordPlano}`);
  } catch (error) {
    console.error('Error al sembrar el administrador en MySQL:', error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

seedAdmin();
