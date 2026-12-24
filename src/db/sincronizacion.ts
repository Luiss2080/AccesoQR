import type { SQLiteDatabase } from 'expo-sqlite';

import { crearPaquete, fusionar, type Fusion, type IngresoSync, type Paquete } from '../lib/sincronizar';
import { guardarAjuste, leerAjuste } from './ajustes';
import { dispositivo } from './dispositivo';
import type { Evento } from './eventos';

export type EstadoSync = { pendientes: number; enviados: number; recibidos: number; conflictos: number; ultimo: string | null; dispositivo: string; servidor: string | null };

export async function estadoSync(db: SQLiteDatabase, eventoId: number): Promise<EstadoSync> {
  const fila = await db.getFirstAsync<{ pendientes: number; enviados: number; recibidos: number; conflictos: number }>(
    `SELECT (SELECT COUNT(*) FROM cola c JOIN ingresos i ON i.id = c.ingreso_id WHERE i.evento_id = ? AND c.enviado_en IS NULL) AS pendientes,
      (SELECT COUNT(*) FROM cola c JOIN ingresos i ON i.id = c.ingreso_id WHERE i.evento_id = ? AND c.enviado_en IS NOT NULL) AS enviados,
      (SELECT COUNT(*) FROM ingresos WHERE evento_id = ? AND origen = 'remoto') AS recibidos,
      (SELECT COUNT(*) FROM lecturas WHERE evento_id = ? AND detalle LIKE 'Conflicto entre puertas%') AS conflictos`,
    eventoId,
    eventoId,
    eventoId,
    eventoId,
  );
  return {
    pendientes: fila?.pendientes ?? 0,
    enviados: fila?.enviados ?? 0,
    recibidos: fila?.recibidos ?? 0,
    conflictos: fila?.conflictos ?? 0,
    ultimo: await leerAjuste(db, `sync_ultimo:${eventoId}`),
    dispositivo: await dispositivo(db),
    servidor: await leerAjuste(db, 'servidor_url'),
  };
}

/** Todos los ingresos del evento en el formato que se comparte entre puertas. */
export function ingresosDelEvento(db: SQLiteDatabase, eventoId: number, soloLocales = false): Promise<IngresoSync[]> {
  return db.getAllAsync<IngresoSync>(
    `SELECT i.uid, a.codigo, i.puerta, i.fecha, i.dispositivo, i.tipo FROM ingresos i JOIN asistentes a ON a.id = i.asistente_id WHERE i.evento_id = ? ${soloLocales ? "AND i.origen = 'local'" : ''} ORDER BY i.fecha`,
    eventoId,
  );
}

const hora = (iso: string) => new Date(iso).toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' });

/**
 * Junta los ingresos recibidos con los de este teléfono según RP-03 y guarda el resultado en una transacción.
 * Los ingresos de códigos que no están inscritos aquí se informan (hay que importar la misma lista).
 */
export async function aplicarRemotos(db: SQLiteDatabase, evento: Evento, remotos: IngresoSync[]): Promise<{ fusion: Fusion; sinInscrito: number }> {
  const locales = await ingresosDelEvento(db, evento.id);
  const fusion = fusionar(locales, remotos, !!evento.reingreso);
  let sinInscrito = 0;
  await db.withTransactionAsync(async () => {
    for (const n of fusion.nuevos) {
      const a = await db.getFirstAsync<{ id: number }>('SELECT id FROM asistentes WHERE evento_id = ? AND codigo = ?', evento.id, n.codigo);
      if (!a) {
        sinInscrito++;
        continue;
      }
      await db.runAsync("INSERT OR IGNORE INTO ingresos (uid, evento_id, asistente_id, puerta, fecha, tipo, dispositivo, origen) VALUES (?, ?, ?, ?, ?, ?, ?, 'remoto')", n.uid, evento.id, a.id, n.puerta, n.fecha, n.tipo, n.dispositivo);
    }
    for (const r of fusion.retipar) await db.runAsync('UPDATE ingresos SET tipo = ? WHERE uid = ?', r.tipo, r.uid);
    for (const c of fusion.conflictos) {
      if (!fusion.quitar.includes(c.descartado.uid)) continue;
      const a = await db.getFirstAsync<{ id: number }>('SELECT asistente_id AS id FROM ingresos WHERE uid = ?', c.descartado.uid);
      await db.runAsync('DELETE FROM ingresos WHERE uid = ?', c.descartado.uid);
      await db.runAsync(
        "INSERT INTO lecturas (evento_id, asistente_id, codigo, resultado, detalle, puerta, fecha, revisada) VALUES (?, ?, ?, 'repetido', ?, ?, ?, 0)",
        evento.id,
        a?.id ?? null,
        c.codigo,
        `Conflicto entre puertas: la entrada ya había ingresado a las ${hora(c.conservado.fecha)} por ${c.conservado.puerta}. Se conserva el primer ingreso.`,
        c.descartado.puerta,
        c.descartado.fecha,
      );
    }
    await guardarAjuste(db, `sync_ultimo:${evento.id}`, new Date().toISOString());
  });
  return { fusion, sinInscrito };
}

/** Marca como enviados los ingresos pendientes de la cola del evento. */
export async function marcarEnviados(db: SQLiteDatabase, eventoId: number): Promise<number> {
  const r = await db.runAsync('UPDATE cola SET enviado_en = ? WHERE enviado_en IS NULL AND ingreso_id IN (SELECT id FROM ingresos WHERE evento_id = ?)', new Date().toISOString(), eventoId);
  return r.changes;
}

/** Paquete con los ingresos registrados en este teléfono, para pasarlo a otra puerta. */
export async function armarPaquete(db: SQLiteDatabase, evento: Evento): Promise<Paquete> {
  return crearPaquete(evento.codigo, await dispositivo(db), await ingresosDelEvento(db, evento.id, true));
}

export type Servidor = { url: string; token: string };

export async function leerServidor(db: SQLiteDatabase): Promise<Servidor | null> {
  const url = await leerAjuste(db, 'servidor_url');
  const token = await leerAjuste(db, 'servidor_token');
  return url && token ? { url, token } : null;
}

export async function guardarServidor(db: SQLiteDatabase, s: Servidor | null): Promise<void> {
  if (!s) {
    await db.runAsync("DELETE FROM ajustes WHERE clave IN ('servidor_url', 'servidor_token')");
    return;
  }
  await guardarAjuste(db, 'servidor_url', s.url.trim().replace(/\/+$/, ''));
  await guardarAjuste(db, 'servidor_token', s.token.trim());
}

export async function leerCursor(db: SQLiteDatabase, eventoId: number): Promise<number> {
  return Number(await leerAjuste(db, `sync_cursor:${eventoId}`)) || 0;
}

export function guardarCursor(db: SQLiteDatabase, eventoId: number, cursor: number): Promise<void> {
  return guardarAjuste(db, `sync_cursor:${eventoId}`, String(cursor));
}
