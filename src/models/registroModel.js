const db = require('../config/db');

function toMysqlDate(value, fallback = null) {
  if (!value) return fallback;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? fallback : value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

class RegistroModel {
  static async create({
    id_equipo,
    id_horario = null,
    usuario_windows,
    fecha_inicio,
    fecha_fin = null,
    estado,
    veces_pospuesta = 0,
    molestia_reportada = 'NINGUNA'
  }) {
    const fechaInicioDate = toMysqlDate(fecha_inicio, new Date());
    const fechaFinDate = toMysqlDate(fecha_fin, null);

    const [result] = await db.query(
      `INSERT INTO registros_pausas 
       (id_equipo, id_horario, usuario_windows, fecha_inicio, fecha_fin, estado, veces_pospuesta, molestia_reportada)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id_equipo,
        id_horario || null,
        usuario_windows,
        fechaInicioDate,
        fechaFinDate,
        estado,
        veces_pospuesta || 0,
        molestia_reportada || 'NINGUNA'
      ]
    );
    return result.insertId;
  }

  static async sincronizarLote(registros) {
    if (!Array.isArray(registros) || registros.length === 0) {
      return { procesados: 0, insertados: 0, duplicados: 0 };
    }

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      let insertados = 0;
      let duplicados = 0;

      for (const reg of registros) {
        let equipoId = reg.id_equipo;

        // Si viene con mac_address, buscar el id_equipo
        if (!equipoId && reg.mac_address) {
          const [eqRows] = await connection.query(
            'SELECT id FROM equipos WHERE mac_address = ? LIMIT 1',
            [reg.mac_address]
          );
          if (eqRows.length > 0) {
            equipoId = eqRows[0].id;
          }
        }

        if (!equipoId) {
          continue; // No se puede asociar registro sin equipo
        }

        const fechaInicioDate = toMysqlDate(reg.fecha_inicio, new Date());
        const fechaFinDate = toMysqlDate(reg.fecha_fin, null);

        // Verificar si ya existe un registro idéntico por equipo, fecha_inicio y usuario
        const [existe] = await connection.query(
          `SELECT id FROM registros_pausas 
           WHERE id_equipo = ? AND fecha_inicio = ? AND usuario_windows = ? LIMIT 1`,
          [equipoId, fechaInicioDate, reg.usuario_windows]
        );

        if (existe.length > 0) {
          duplicados++;
          continue;
        }

        await connection.query(
          `INSERT INTO registros_pausas 
           (id_equipo, id_horario, usuario_windows, fecha_inicio, fecha_fin, estado, veces_pospuesta, molestia_reportada)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            equipoId,
            reg.id_horario || null,
            reg.usuario_windows,
            fechaInicioDate,
            fechaFinDate,
            reg.estado,
            reg.veces_pospuesta || 0,
            reg.molestia_reportada || 'NINGUNA'
          ]
        );
        insertados++;
      }

      await connection.commit();
      return {
        procesados: registros.length,
        insertados,
        duplicados
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async getCumplimientoReporte({ fecha_desde, fecha_hasta, id_departamento, estado }) {
    let query = `
      SELECT r.id, r.id_equipo, r.id_horario, r.usuario_windows, 
             r.fecha_inicio, r.fecha_fin, r.estado, r.veces_pospuesta, 
             r.molestia_reportada, r.creado_en,
             e.nombre_pc, e.mac_address,
             d.id as id_departamento,
             d.nombre as departamento_nombre,
             rut.titulo as rutina_titulo,
             rut.tipo as rutina_tipo,
             rut.duracion_segundos as rutina_duracion
      FROM registros_pausas r
      INNER JOIN equipos e ON e.id = r.id_equipo
      LEFT JOIN departamentos d ON d.id = e.id_departamento
      LEFT JOIN horarios_pausas h ON h.id = r.id_horario
      LEFT JOIN rutinas rut ON rut.id = h.id_rutina
      WHERE 1=1
    `;

    const params = [];

    if (fecha_desde) {
      query += ' AND r.fecha_inicio >= ?';
      params.push(`${fecha_desde} 00:00:00`);
    }

    if (fecha_hasta) {
      query += ' AND r.fecha_inicio <= ?';
      params.push(`${fecha_hasta} 23:59:59`);
    }

    if (id_departamento) {
      query += ' AND e.id_departamento = ?';
      params.push(id_departamento);
    }

    if (estado) {
      query += ' AND r.estado = ?';
      params.push(estado);
    }

    query += ' ORDER BY r.fecha_inicio DESC LIMIT 1000';

    const [rows] = await db.query(query, params);
    return rows;
  }

  static async getEstadisticas() {
    // 1. Estado de equipos
    const [equiposStats] = await db.query(`
      SELECT 
        COUNT(*) as total_equipos,
        SUM(CASE WHEN estado_conexion = 'ONLINE' THEN 1 ELSE 0 END) as online_equipos,
        SUM(CASE WHEN estado_conexion = 'OFFLINE' THEN 1 ELSE 0 END) as offline_equipos,
        SUM(CASE WHEN estado_conexion = 'EN_PAUSA' THEN 1 ELSE 0 END) as en_pausa_equipos
      FROM equipos
    `);

    // 2. Cumplimiento del día de hoy
    const [hoyStats] = await db.query(`
      SELECT 
        COUNT(*) as total_hoy,
        SUM(CASE WHEN estado = 'COMPLETADA' THEN 1 ELSE 0 END) as completadas_hoy,
        SUM(CASE WHEN estado = 'POSPUESTA' THEN 1 ELSE 0 END) as pospuestas_hoy,
        SUM(CASE WHEN estado = 'OMITIDA_INACTIVIDAD' THEN 1 ELSE 0 END) as omitidas_hoy,
        SUM(CASE WHEN estado = 'DESBLOQUEO_EMERGENCIA' THEN 1 ELSE 0 END) as emergencia_hoy
      FROM registros_pausas
      WHERE DATE(fecha_inicio) = CURDATE()
    `);

    // 3. Distribución general de estados (últimos 30 días)
    const [estadosStats] = await db.query(`
      SELECT estado, COUNT(*) as cantidad
      FROM registros_pausas
      WHERE fecha_inicio >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY estado
    `);

    // 4. Distribución de molestias físicas (últimos 30 días)
    const [molestiasStats] = await db.query(`
      SELECT molestia_reportada, COUNT(*) as cantidad
      FROM registros_pausas
      WHERE fecha_inicio >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY molestia_reportada
    `);

    // 5. Cumplimiento por departamento (últimos 30 días)
    const [departamentosStats] = await db.query(`
      SELECT 
        COALESCE(d.nombre, 'Sin Asignar') as departamento,
        COUNT(r.id) as total_pausas,
        SUM(CASE WHEN r.estado = 'COMPLETADA' THEN 1 ELSE 0 END) as completadas,
        ROUND(
          (SUM(CASE WHEN r.estado = 'COMPLETADA' THEN 1 ELSE 0 END) / COUNT(r.id)) * 100, 
          1
        ) as porcentaje_cumplimiento
      FROM registros_pausas r
      INNER JOIN equipos e ON e.id = r.id_equipo
      LEFT JOIN departamentos d ON d.id = e.id_departamento
      WHERE r.fecha_inicio >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY d.id, d.nombre
      ORDER BY completadas DESC
    `);

    const totalHoy = hoyStats[0]?.total_hoy || 0;
    const completadasHoy = hoyStats[0]?.completadas_hoy || 0;
    const porcentajeHoy = totalHoy > 0 ? Math.round((completadasHoy / totalHoy) * 100) : 0;

    return {
      equipos: equiposStats[0] || { total_equipos: 0, online_equipos: 0, offline_equipos: 0, en_pausa_equipos: 0 },
      hoy: {
        total: totalHoy,
        completadas: completadasHoy,
        pospuestas: hoyStats[0]?.pospuestas_hoy || 0,
        omitidas: hoyStats[0]?.omitidas_hoy || 0,
        emergencia: hoyStats[0]?.emergencia_hoy || 0,
        porcentaje_cumplimiento: porcentajeHoy
      },
      distribucion_estados: estadosStats,
      distribucion_molestias: molestiasStats,
      cumplimiento_departamento: departamentosStats
    };
  }

  static async getAlertasErgonomicas() {
    // Alertas de los últimos 7 días:
    // Molestia distinta de NINGUNA con 2 o más reportes
    // 2 reportes = 'ADVERTENCIA'
    // 3 o más reportes = 'CRITICO'
    const [rows] = await db.query(`
      SELECT 
        e.id as id_equipo,
        e.nombre_pc,
        e.mac_address,
        r.usuario_windows,
        COALESCE(d.nombre, 'Sin Asignar') as departamento_nombre,
        r.molestia_reportada,
        COUNT(*) as total_reportes,
        MIN(r.fecha_inicio) as primer_reporte,
        MAX(r.fecha_inicio) as ultimo_reporte,
        CASE 
          WHEN COUNT(*) >= 3 THEN 'CRITICO'
          ELSE 'ADVERTENCIA'
        END as nivel_riesgo
      FROM registros_pausas r
      INNER JOIN equipos e ON e.id = r.id_equipo
      LEFT JOIN departamentos d ON d.id = e.id_departamento
      WHERE r.molestia_reportada != 'NINGUNA'
        AND r.fecha_inicio >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP BY e.id, e.nombre_pc, e.mac_address, r.usuario_windows, d.nombre, r.molestia_reportada
      HAVING COUNT(*) >= 2
      ORDER BY total_reportes DESC, ultimo_reporte DESC
    `);

    // Añadir recomendaciones ergonómicas según la molestia
    const alertas = rows.map((alerta) => {
      let recomendacion = 'Realizar seguimiento preventivo del puesto de trabajo.';
      switch (alerta.molestia_reportada) {
        case 'ESPALDA':
          recomendacion = 'Programar inspección ergonómica del puesto de trabajo: verificar apoyo lumbar de la silla, altura del asiento respecto a la mesa y apoyar pies planos.';
          break;
        case 'CUELLO':
          recomendacion = 'Ajustar la altura de la pantalla al nivel de los ojos (evitar flexión de cuello) y verificar distancia de visualización (50-60 cm).';
          break;
        case 'MUNECAS':
          recomendacion = 'Dotar de mousepad con reposamuñecas ergonómico o mouse vertical y verificar que antebrazos descansen a 90°.';
          break;
        case 'OJOS':
          recomendacion = 'Revisar iluminación del puesto, evitar reflejos directos en el monitor e insistir en la regla visual 20-20-20.';
          break;
      }

      return {
        ...alerta,
        recomendacion
      };
    });

    return alertas;
  }
}

module.exports = RegistroModel;
