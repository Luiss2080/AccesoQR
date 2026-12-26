import type { SQLiteDatabase } from 'expo-sqlite';

import { armarEstadisticas, type Estadisticas, type FilaEvento, type FilaIngreso } from '../lib/estadisticas';

/** Estadísticas de todos los eventos desde una fecha (AAAA-MM-DD) o de todos si `desde` es null. */
export async function estadisticasGenerales(db: SQLiteDatabase, desde: string | null): Promise<Estadisticas> {
  const filtro = desde ? 'WHERE e.fecha >= ?' : '';
  const params = desde ? [desde] : [];
  const eventos = await db.getAllAsync<FilaEvento>(
    `SELECT e.id, e.nombre, e.fecha,
       (SELECT COUNT(*) FROM asistentes a WHERE a.evento_id = e.id) AS inscritos,
       (SELECT COUNT(DISTINCT i.asistente_id) FROM ingresos i WHERE i.evento_id = e.id) AS asistieron
     FROM eventos e ${filtro} ORDER BY e.fecha, e.id`,
    ...params,
  );
  const ingresos = await db.getAllAsync<FilaIngreso>(`SELECT i.fecha, i.tipo AS clase FROM ingresos i JOIN eventos e ON e.id = i.evento_id ${filtro}`, ...params);
  return armarEstadisticas(eventos, ingresos);
}
