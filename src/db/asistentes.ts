import type { SQLiteDatabase } from 'expo-sqlite';

import type { Existente, Plan } from '../lib/importar';
import { normalizarCodigo } from '../lib/qr';

export type Asistente = {
  id: number;
  evento_id: number;
  codigo: string;
  nombre: string;
  tipo: string;
  empresa: string | null;
  correo: string | null;
  consentimiento: number;
  /** Primer ingreso (null si todavía no entró). */
  primer_ingreso: string | null;
  primera_puerta: string | null;
  ingresos: number;
};
export type FiltroAsistentes = { texto?: string; tipo?: string | null; estado?: 'todos' | 'adentro' | 'pendiente'; orden?: 'nombre' | 'ingreso' | 'codigo' };
export type DatosAsistente = { codigo: string; nombre: string; tipo: string; empresa: string | null; correo: string | null; consentimiento: boolean };

const COLUMNAS = `a.id, a.evento_id, a.codigo, a.nombre, a.tipo, a.empresa, a.correo, a.consentimiento,
  (SELECT MIN(i.fecha) FROM ingresos i WHERE i.asistente_id = a.id) AS primer_ingreso,
  (SELECT i.puerta FROM ingresos i WHERE i.asistente_id = a.id ORDER BY i.fecha LIMIT 1) AS primera_puerta,
  (SELECT COUNT(*) FROM ingresos i WHERE i.asistente_id = a.id) AS ingresos`;

export const MENSAJE_CODIGO_REPETIDO = 'Ya hay un asistente con ese código en este evento';

/** Lista paginada con búsqueda (nombre, código o empresa), tipo, estado y orden. */
export async function listarAsistentes(db: SQLiteDatabase, eventoId: number, f: FiltroAsistentes = {}, limite = 50, desde = 0): Promise<{ filas: Asistente[]; total: number }> {
  const donde = ['a.evento_id = ?'];
  const args: (string | number)[] = [eventoId];
  const texto = f.texto?.trim();
  if (texto) {
    donde.push('(a.nombre LIKE ? OR a.codigo LIKE ? OR a.empresa LIKE ?)');
    args.push(`%${texto}%`, `%${texto}%`, `%${texto}%`);
  }
  if (f.tipo) {
    donde.push('a.tipo = ?');
    args.push(f.tipo);
  }
  if (f.estado === 'adentro') donde.push('EXISTS (SELECT 1 FROM ingresos i WHERE i.asistente_id = a.id)');
  if (f.estado === 'pendiente') donde.push('NOT EXISTS (SELECT 1 FROM ingresos i WHERE i.asistente_id = a.id)');
  const orden = f.orden === 'ingreso' ? 'primer_ingreso IS NULL, primer_ingreso DESC' : f.orden === 'codigo' ? 'a.codigo' : 'a.nombre COLLATE NOCASE';
  const where = donde.join(' AND ');
  const filas = await db.getAllAsync<Asistente>(`SELECT ${COLUMNAS} FROM asistentes a WHERE ${where} ORDER BY ${orden} LIMIT ? OFFSET ?`, ...args, limite, desde);
  const total = (await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM asistentes a WHERE ${where}`, ...args))?.n ?? 0;
  return { filas, total };
}

export function obtenerAsistente(db: SQLiteDatabase, id: number): Promise<Asistente | null> {
  return db.getFirstAsync<Asistente>(`SELECT ${COLUMNAS} FROM asistentes a WHERE a.id = ?`, id);
}

export function buscarPorCodigo(db: SQLiteDatabase, eventoId: number, codigo: string): Promise<Asistente | null> {
  return db.getFirstAsync<Asistente>(`SELECT ${COLUMNAS} FROM asistentes a WHERE a.evento_id = ? AND a.codigo = ?`, eventoId, normalizarCodigo(codigo));
}

export async function codigosDelEvento(db: SQLiteDatabase, eventoId: number): Promise<string[]> {
  return (await db.getAllAsync<{ codigo: string }>('SELECT codigo FROM asistentes WHERE evento_id = ?', eventoId)).map((f) => f.codigo);
}

export async function crearAsistente(db: SQLiteDatabase, eventoId: number, d: DatosAsistente): Promise<number> {
  if (await buscarPorCodigo(db, eventoId, d.codigo)) throw new Error(MENSAJE_CODIGO_REPETIDO);
  const r = await db.runAsync(
    'INSERT INTO asistentes (evento_id, codigo, nombre, tipo, empresa, correo, consentimiento, actualizado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    eventoId,
    normalizarCodigo(d.codigo),
    d.nombre.trim(),
    d.tipo,
    d.empresa?.trim() || null,
    d.correo?.trim() || null,
    d.consentimiento ? 1 : 0,
    new Date().toISOString(),
  );
  return r.lastInsertRowId;
}

/** El código no se edita: es el que lleva la entrada impresa. */
export async function actualizarAsistente(db: SQLiteDatabase, id: number, d: Omit<DatosAsistente, 'codigo'>): Promise<void> {
  await db.runAsync(
    'UPDATE asistentes SET nombre = ?, tipo = ?, empresa = ?, correo = ?, consentimiento = ?, actualizado_en = ? WHERE id = ?',
    d.nombre.trim(),
    d.tipo,
    d.empresa?.trim() || null,
    d.correo?.trim() || null,
    d.consentimiento ? 1 : 0,
    new Date().toISOString(),
    id,
  );
}

/** Borra al asistente con sus ingresos (datos personales borrables, SPEC §8). */
export async function borrarAsistente(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM asistentes WHERE id = ?', id);
}

export function existentesParaImportar(db: SQLiteDatabase, eventoId: number): Promise<Existente[]> {
  return db.getAllAsync<Existente>('SELECT codigo, nombre, tipo, empresa, correo, consentimiento FROM asistentes WHERE evento_id = ?', eventoId);
}

/** Aplica el plan en una transacción: inserta las nuevas y actualiza las que cambiaron (RP-01). */
export async function aplicarImportacion(db: SQLiteDatabase, eventoId: number, plan: Plan, archivo: string): Promise<{ nuevas: number; actualizadas: number }> {
  let nuevas = 0;
  let actualizadas = 0;
  const ahora = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    for (const f of plan.filas) {
      if (f.accion === 'igual') continue;
      await db.runAsync(
        `INSERT INTO asistentes (evento_id, codigo, nombre, tipo, empresa, correo, consentimiento, actualizado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(evento_id, codigo) DO UPDATE SET nombre = excluded.nombre, tipo = excluded.tipo, empresa = excluded.empresa, correo = excluded.correo, consentimiento = excluded.consentimiento, actualizado_en = excluded.actualizado_en`,
        eventoId,
        f.codigo,
        f.nombre,
        f.tipo,
        f.empresa,
        f.correo,
        f.consentimiento ? 1 : 0,
        ahora,
      );
      if (f.accion === 'nueva') nuevas++;
      else actualizadas++;
    }
    await db.runAsync('INSERT INTO importaciones (evento_id, archivo, nuevas, actualizadas, rechazadas, fecha) VALUES (?, ?, ?, ?, ?, ?)', eventoId, archivo, nuevas, actualizadas, plan.rechazadas.length, ahora);
  });
  return { nuevas, actualizadas };
}

export type Importacion = { id: number; archivo: string; nuevas: number; actualizadas: number; rechazadas: number; fecha: string };

export function listarImportaciones(db: SQLiteDatabase, eventoId: number): Promise<Importacion[]> {
  return db.getAllAsync<Importacion>('SELECT id, archivo, nuevas, actualizadas, rechazadas, fecha FROM importaciones WHERE evento_id = ? ORDER BY fecha DESC LIMIT 10', eventoId);
}

export type IngresoAsistente = { id: number; puerta: string; fecha: string; tipo: 'ingreso' | 'reingreso'; origen: string; registrado_por: string | null };

export function ingresosDeAsistente(db: SQLiteDatabase, id: number): Promise<IngresoAsistente[]> {
  return db.getAllAsync<IngresoAsistente>('SELECT id, puerta, fecha, tipo, origen, registrado_por FROM ingresos WHERE asistente_id = ? ORDER BY fecha', id);
}

/** Conteo por tipo para los chips de filtro. */
export function contarPorTipo(db: SQLiteDatabase, eventoId: number): Promise<{ tipo: string; n: number }[]> {
  return db.getAllAsync<{ tipo: string; n: number }>('SELECT tipo, COUNT(*) AS n FROM asistentes WHERE evento_id = ? GROUP BY tipo', eventoId);
}
