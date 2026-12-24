import type { SQLiteDatabase } from 'expo-sqlite';

import { contenidoQR } from '../lib/qr';
import { nuevoUid } from '../lib/sincronizar';
import type { Asistente } from './asistentes';
import { dispositivo } from './dispositivo';
import type { Evento } from './eventos';
import { procesarLectura, type Lectura } from './ingresos';

/**
 * Ingreso manual desde la ficha: pasa por la misma validación que el escáner (repetidos, reingresos),
 * así una entrada manual nunca salta las reglas del evento.
 */
export function registrarIngresoManual(db: SQLiteDatabase, evento: Evento, asistente: Asistente, puerta: string, usuario: string): Promise<Lectura> {
  return procesarLectura(db, evento, contenidoQR(evento.clave, evento.codigo, asistente.codigo), puerta, usuario);
}

/** El organizador deja pasar igual una entrada ya usada: queda como reingreso autorizado, con su nombre. */
export async function autorizarReingreso(db: SQLiteDatabase, evento: Evento, asistente: Asistente, puerta: string, usuario: string, ahora = new Date()): Promise<void> {
  const disp = await dispositivo(db);
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync(
      "INSERT INTO ingresos (uid, evento_id, asistente_id, puerta, fecha, tipo, dispositivo, origen, registrado_por) VALUES (?, ?, ?, ?, ?, 'reingreso', ?, 'local', ?)",
      nuevoUid(disp, ahora.getTime()),
      evento.id,
      asistente.id,
      puerta,
      ahora.toISOString(),
      disp,
      usuario,
    );
    await db.runAsync('INSERT INTO cola (ingreso_id) VALUES (?)', r.lastInsertRowId);
    await db.runAsync(
      "INSERT INTO lecturas (evento_id, asistente_id, codigo, resultado, detalle, puerta, fecha, revisada, registrado_por) VALUES (?, ?, ?, 'reingreso', ?, ?, ?, 1, ?)",
      evento.id,
      asistente.id,
      asistente.codigo,
      `Reingreso autorizado por ${usuario}.`,
      puerta,
      ahora.toISOString(),
      usuario,
    );
  });
}
