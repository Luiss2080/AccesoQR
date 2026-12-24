import type { SQLiteDatabase } from 'expo-sqlite';

import { hoyISO } from '../lib/format';
import { generarClaveEvento, normalizarCodigo } from '../lib/qr';
import { borrarAjuste, guardarAjuste, leerAjuste } from './ajustes';

export type Evento = {
  id: number;
  nombre: string;
  fecha: string;
  lugar: string | null;
  codigo: string;
  clave: string;
  reingreso: number;
  max_reingresos: number;
  hora_inicio: string | null;
  hora_fin: string | null;
  favorito: number;
};
export type EventoResumen = Evento & { inscritos: number; asistieron: number; alertas: number; pendientes: number };
export type DatosEvento = { nombre: string; fecha: string; lugar: string | null; codigo: string; reingreso: boolean; maxReingresos: number; horaInicio: string | null; horaFin: string | null; puertas?: string[] };

const COLUMNAS = 'e.id, e.nombre, e.fecha, e.lugar, e.codigo, e.clave, e.reingreso, e.max_reingresos, e.hora_inicio, e.hora_fin, e.favorito';
const RESUMEN = `${COLUMNAS},
  (SELECT COUNT(*) FROM asistentes a WHERE a.evento_id = e.id) AS inscritos,
  (SELECT COUNT(DISTINCT i.asistente_id) FROM ingresos i WHERE i.evento_id = e.id) AS asistieron,
  (SELECT COUNT(*) FROM lecturas l WHERE l.evento_id = e.id AND l.revisada = 0 AND l.resultado IN ('repetido','limite_reingresos','otro_evento','alterado','no_inscrito')) AS alertas,
  (SELECT COUNT(*) FROM cola c JOIN ingresos i ON i.id = c.ingreso_id WHERE i.evento_id = e.id AND c.enviado_en IS NULL) AS pendientes`;

export const MENSAJE_CODIGO_EXISTE = 'Ya hay un evento con ese código. Elige otro';
export const MENSAJE_CODIGO_FIJO = 'El código no se puede cambiar: ya hay entradas emitidas con él';

export function listarEventos(db: SQLiteDatabase): Promise<EventoResumen[]> {
  return db.getAllAsync<EventoResumen>(`SELECT ${RESUMEN} FROM eventos e ORDER BY e.favorito DESC, e.fecha DESC, e.id DESC`);
}

export function obtenerEvento(db: SQLiteDatabase, id: number): Promise<EventoResumen | null> {
  return db.getFirstAsync<EventoResumen>(`SELECT ${RESUMEN} FROM eventos e WHERE e.id = ?`, id);
}

export async function codigoLibre(db: SQLiteDatabase, codigo: string, excepto?: number): Promise<boolean> {
  const fila = await db.getFirstAsync<{ id: number }>('SELECT id FROM eventos WHERE codigo = ? AND id != ?', normalizarCodigo(codigo), excepto ?? 0);
  return !fila;
}

export async function crearEvento(db: SQLiteDatabase, d: DatosEvento): Promise<number> {
  if (!(await codigoLibre(db, d.codigo))) throw new Error(MENSAJE_CODIGO_EXISTE);
  let id = 0;
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync(
      'INSERT INTO eventos (nombre, fecha, lugar, codigo, clave, reingreso, max_reingresos, hora_inicio, hora_fin, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      d.nombre.trim(),
      d.fecha,
      d.lugar?.trim() || null,
      normalizarCodigo(d.codigo),
      generarClaveEvento(),
      d.reingreso ? 1 : 0,
      d.reingreso ? Math.max(0, d.maxReingresos) : 0,
      d.horaInicio,
      d.horaFin,
      new Date().toISOString(),
    );
    id = r.lastInsertRowId;
    for (const p of d.puertas?.length ? d.puertas : ['Puerta principal']) await db.runAsync('INSERT OR IGNORE INTO puertas (evento_id, nombre) VALUES (?, ?)', id, p.trim());
  });
  return id;
}

/** El código del evento no cambia si ya hay entradas emitidas con él (se romperían los QR). */
export async function actualizarEvento(db: SQLiteDatabase, id: number, d: DatosEvento): Promise<void> {
  if (!(await codigoLibre(db, d.codigo, id))) throw new Error(MENSAJE_CODIGO_EXISTE);
  const antes = await db.getFirstAsync<{ codigo: string; n: number }>('SELECT codigo, (SELECT COUNT(*) FROM asistentes WHERE evento_id = e.id) AS n FROM eventos e WHERE id = ?', id);
  if (antes && antes.n > 0 && antes.codigo !== normalizarCodigo(d.codigo)) throw new Error(MENSAJE_CODIGO_FIJO);
  await db.runAsync(
    'UPDATE eventos SET nombre = ?, fecha = ?, lugar = ?, codigo = ?, reingreso = ?, max_reingresos = ?, hora_inicio = ?, hora_fin = ? WHERE id = ?',
    d.nombre.trim(),
    d.fecha,
    d.lugar?.trim() || null,
    normalizarCodigo(d.codigo),
    d.reingreso ? 1 : 0,
    d.reingreso ? Math.max(0, d.maxReingresos) : 0,
    d.horaInicio,
    d.horaFin,
    id,
  );
}

/** Borra el evento con sus asistentes, puertas, ingresos y lecturas (ON DELETE CASCADE). */
export async function borrarEvento(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM eventos WHERE id = ?', id);
  if ((await leerAjuste(db, 'evento_activo')) === String(id)) await borrarAjuste(db, 'evento_activo');
}

export async function alternarFavorito(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('UPDATE eventos SET favorito = 1 - favorito WHERE id = ?', id);
}

/** Evento con el que trabaja el escáner. Si no se eligió, el de hoy o el más reciente. */
export async function eventoActivo(db: SQLiteDatabase): Promise<EventoResumen | null> {
  const guardado = Number(await leerAjuste(db, 'evento_activo'));
  if (guardado) {
    const e = await obtenerEvento(db, guardado);
    if (e) return e;
  }
  const hoy = hoyISO();
  const fila = await db.getFirstAsync<{ id: number }>('SELECT id FROM eventos ORDER BY (fecha = ?) DESC, (fecha >= ?) DESC, fecha ASC LIMIT 1', hoy, hoy);
  return fila ? obtenerEvento(db, fila.id) : null;
}

export function elegirEventoActivo(db: SQLiteDatabase, id: number): Promise<void> {
  return guardarAjuste(db, 'evento_activo', String(id));
}

export type Puerta = { id: number; nombre: string; ingresos: number };

export function listarPuertas(db: SQLiteDatabase, eventoId: number): Promise<Puerta[]> {
  return db.getAllAsync<Puerta>(
    "SELECT p.id, p.nombre, (SELECT COUNT(*) FROM ingresos i WHERE i.evento_id = p.evento_id AND i.puerta = p.nombre AND i.tipo = 'ingreso') AS ingresos FROM puertas p WHERE p.evento_id = ? ORDER BY p.id",
    eventoId,
  );
}

export async function agregarPuerta(db: SQLiteDatabase, eventoId: number, nombre: string): Promise<void> {
  const r = await db.runAsync('INSERT OR IGNORE INTO puertas (evento_id, nombre) VALUES (?, ?)', eventoId, nombre.trim());
  if (!r.changes) throw new Error('Ya hay una puerta con ese nombre');
}

export async function renombrarPuerta(db: SQLiteDatabase, id: number, nombre: string): Promise<void> {
  const p = await db.getFirstAsync<{ evento_id: number; nombre: string }>('SELECT evento_id, nombre FROM puertas WHERE id = ?', id);
  if (!p) return;
  if (await db.getFirstAsync('SELECT id FROM puertas WHERE evento_id = ? AND nombre = ? AND id != ?', p.evento_id, nombre.trim(), id)) throw new Error('Ya hay una puerta con ese nombre');
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE puertas SET nombre = ? WHERE id = ?', nombre.trim(), id);
    await db.runAsync('UPDATE ingresos SET puerta = ? WHERE evento_id = ? AND puerta = ?', nombre.trim(), p.evento_id, p.nombre);
  });
}

/** Una puerta con ingresos no se borra (el informe la necesita); la última tampoco. */
export async function borrarPuerta(db: SQLiteDatabase, id: number): Promise<void> {
  const p = await db.getFirstAsync<{ evento_id: number; nombre: string }>('SELECT evento_id, nombre FROM puertas WHERE id = ?', id);
  if (!p) return;
  const total = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM puertas WHERE evento_id = ?', p.evento_id);
  if ((total?.n ?? 0) <= 1) throw new Error('El evento necesita al menos una puerta');
  const usados = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM ingresos WHERE evento_id = ? AND puerta = ?', p.evento_id, p.nombre);
  if (usados?.n) throw new Error('Esta puerta ya tiene ingresos: cámbiale el nombre en lugar de borrarla');
  await db.runAsync('DELETE FROM puertas WHERE id = ?', id);
}
