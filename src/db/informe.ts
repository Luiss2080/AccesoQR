import type { SQLiteDatabase } from 'expo-sqlite';

import { armarInforme, type AsistenteInforme, type Informe, type IngresoInforme } from '../lib/informe';

/** Datos del informe de asistencia de un evento: asistentes con su primer ingreso y todos los ingresos. */
export async function datosInforme(db: SQLiteDatabase, eventoId: number): Promise<{ informe: Informe; asistentes: AsistenteInforme[] }> {
  const asistentes = await db.getAllAsync<AsistenteInforme>(
    `SELECT a.codigo, a.nombre, a.tipo, a.empresa, a.consentimiento,
       (SELECT MIN(i.fecha) FROM ingresos i WHERE i.asistente_id = a.id) AS primerIngreso
     FROM asistentes a WHERE a.evento_id = ? ORDER BY a.nombre COLLATE NOCASE`,
    eventoId,
  );
  const ingresos = await db.getAllAsync<IngresoInforme>(
    'SELECT i.fecha, a.tipo, i.puerta, i.tipo AS clase FROM ingresos i JOIN asistentes a ON a.id = i.asistente_id WHERE i.evento_id = ? ORDER BY i.fecha',
    eventoId,
  );
  return { informe: armarInforme(asistentes, ingresos), asistentes };
}
