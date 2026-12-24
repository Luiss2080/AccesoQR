import type { SQLiteDatabase } from 'expo-sqlite';

import { guardarAjuste, leerAjuste } from './ajustes';

const enMemoria = new WeakMap<SQLiteDatabase, string>();

/** Identificador de este teléfono para los ingresos que registra (se crea una vez y se guarda). */
export async function dispositivo(db: SQLiteDatabase): Promise<string> {
  const ya = enMemoria.get(db);
  if (ya) return ya;
  let id = await leerAjuste(db, 'dispositivo');
  if (!id) {
    id = `d${Math.floor(Math.random() * 0xffffffff).toString(36)}`;
    await guardarAjuste(db, 'dispositivo', id);
  }
  enMemoria.set(db, id);
  return id;
}
