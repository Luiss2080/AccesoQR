import type { SQLiteDatabase } from 'expo-sqlite';

import { TABLAS } from '../db/schema';

/** Respaldo de los datos de la organización en un JSON (F4-T2): se guarda fuera del teléfono y se restaura. */
export const FORMATO = 'accesoqr-respaldo';
export const VERSION_RESPALDO = 1;

export type Respaldo = {
  formato: typeof FORMATO;
  version: number;
  creado: string;
  organizacion: string | null;
  tablas: Record<string, Record<string, unknown>[]>;
};

export const MENSAJE_ARCHIVO_INVALIDO = 'El archivo no es un respaldo de AccesoQR';

export async function crearRespaldo(db: SQLiteDatabase, organizacion: string | null, ahora = new Date()): Promise<Respaldo> {
  const tablas: Respaldo['tablas'] = {};
  for (const t of TABLAS) tablas[t] = await db.getAllAsync<Record<string, unknown>>(`SELECT * FROM ${t}`);
  return { formato: FORMATO, version: VERSION_RESPALDO, creado: ahora.toISOString(), organizacion, tablas };
}

/** Lee y valida el texto de un respaldo; lanza un error con mensaje claro si no sirve. */
export function leerRespaldo(texto: string): Respaldo {
  let datos: unknown;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error(MENSAJE_ARCHIVO_INVALIDO);
  }
  const r = datos as Partial<Respaldo>;
  if (!r || typeof r !== 'object' || r.formato !== FORMATO || typeof r.tablas !== 'object' || !r.tablas) throw new Error(MENSAJE_ARCHIVO_INVALIDO);
  if (typeof r.version !== 'number' || r.version > VERSION_RESPALDO) throw new Error('El respaldo es de una versión más nueva de la app. Actualiza AccesoQR');
  for (const t of TABLAS) {
    const filas = r.tablas[t];
    if (filas !== undefined && (!Array.isArray(filas) || filas.some((f) => !f || typeof f !== 'object' || Array.isArray(f)))) throw new Error(MENSAJE_ARCHIVO_INVALIDO);
  }
  return r as Respaldo;
}

export function resumenRespaldo(r: Respaldo): { eventos: number; asistentes: number; ingresos: number; lecturas: number } {
  return {
    eventos: r.tablas.eventos?.length ?? 0,
    asistentes: r.tablas.asistentes?.length ?? 0,
    ingresos: r.tablas.ingresos?.length ?? 0,
    lecturas: r.tablas.lecturas?.length ?? 0,
  };
}

const NOMBRE_COLUMNA = /^[a-z_][a-z0-9_]*$/;

/** Reemplaza todos los datos de la organización por los del respaldo, en una sola transacción. */
export async function restaurarRespaldo(db: SQLiteDatabase, r: Respaldo): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const t of [...TABLAS].reverse()) await db.runAsync(`DELETE FROM ${t}`);
    for (const t of TABLAS) {
      const columnas = new Set((await db.getAllAsync<{ name: string }>(`PRAGMA table_info(${t})`)).map((c) => c.name));
      for (const fila of r.tablas[t] ?? []) {
        const claves = Object.keys(fila).filter((c) => NOMBRE_COLUMNA.test(c) && columnas.has(c));
        if (!claves.length) continue;
        await db.runAsync(
          `INSERT INTO ${t} (${claves.join(', ')}) VALUES (${claves.map(() => '?').join(', ')})`,
          ...claves.map((c) => {
            const v = fila[c];
            return v === undefined || (typeof v === 'object' && v !== null) ? null : (v as string | number | null);
          }),
        );
      }
    }
  });
}
