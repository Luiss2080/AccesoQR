import type { SQLiteDatabase } from 'expo-sqlite';

import { ES_ALERTA, evaluarLectura, explicar, registraIngreso, type IngresoPrevio, type Resultado } from '../lib/acceso';
import { leerCodigo } from '../lib/qr';
import { nuevoUid } from '../lib/sincronizar';
import { buscarPorCodigo, type Asistente } from './asistentes';
import { dispositivo } from './dispositivo';
import type { Evento } from './eventos';

export type Lectura = { resultado: Resultado; asistente: Asistente | null; detalle: string; codigo: string; ms: number };

/**
 * Lee un código en la puerta, decide y guarda: un ingreso si es válido (con su lugar en la cola de envío)
 * y siempre una lectura para el historial y las alertas. Todo local: responde en milisegundos sin internet.
 */
export async function procesarLectura(db: SQLiteDatabase, evento: Evento, texto: string, puerta: string, usuario: string, ahora = new Date()): Promise<Lectura> {
  const inicio = Date.now();
  const leido = leerCodigo(texto);
  const codigo = leido.tipo === 'vacio' ? '' : leido.codigo;
  const asistente = codigo && (leido.tipo === 'simple' || (leido.tipo === 'firmado' && leido.evento === evento.codigo)) ? await buscarPorCodigo(db, evento.id, codigo) : null;
  const previos = asistente ? await db.getAllAsync<IngresoPrevio>('SELECT fecha, puerta, tipo FROM ingresos WHERE asistente_id = ? ORDER BY fecha', asistente.id) : [];
  const repetidosAntes = asistente ? ((await db.getFirstAsync<{ n: number }>("SELECT COUNT(*) AS n FROM lecturas WHERE asistente_id = ? AND resultado = 'repetido'", asistente.id))?.n ?? 0) : 0;
  const resultado = evaluarLectura({
    evento: { codigo: evento.codigo, clave: evento.clave, reingreso: !!evento.reingreso, maxReingresos: evento.max_reingresos },
    leido,
    inscrito: !!asistente,
    previos,
    repetidosAntes,
    puerta,
    ahora,
  });
  const detalle = explicar(resultado);
  if (resultado.estado === 'vacio') return { resultado, asistente, detalle, codigo, ms: Date.now() - inicio };

  await db.withTransactionAsync(async () => {
    if (registraIngreso(resultado) && asistente) {
      const r = await db.runAsync(
        "INSERT INTO ingresos (uid, evento_id, asistente_id, puerta, fecha, tipo, dispositivo, origen, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?, 'local', ?)",
        nuevoUid(await dispositivo(db), ahora.getTime()),
        evento.id,
        asistente.id,
        puerta,
        ahora.toISOString(),
        resultado.estado === 'valido' ? 'ingreso' : 'reingreso',
        await dispositivo(db),
        usuario,
      );
      await db.runAsync('INSERT INTO cola (ingreso_id) VALUES (?)', r.lastInsertRowId);
    }
    if (resultado.estado !== 'doble_lectura') {
      await db.runAsync(
        'INSERT INTO lecturas (evento_id, asistente_id, codigo, resultado, detalle, puerta, fecha, registrado_por, revisada) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        evento.id,
        asistente?.id ?? null,
        codigo.slice(0, 60),
        resultado.estado,
        detalle,
        puerta,
        ahora.toISOString(),
        usuario,
        ES_ALERTA.includes(resultado.estado) ? 0 : 1,
      );
    }
  });
  const actualizado = asistente ? await buscarPorCodigo(db, evento.id, asistente.codigo) : null;
  return { resultado, asistente: actualizado, detalle, codigo, ms: Date.now() - inicio };
}

export type FilaLectura = { id: number; codigo: string; resultado: Resultado['estado']; detalle: string; puerta: string; fecha: string; revisada: number; registrado_por: string | null; asistente_id: number | null; nombre: string | null; tipo: string | null };
export type FiltroLecturas = { resultado?: 'todas' | 'validas' | 'alertas' | 'reingresos'; puerta?: string | null; texto?: string; soloSinRevisar?: boolean };

/** Historial de lecturas del evento, del más nuevo al más viejo, con filtros. */
export async function listarLecturas(db: SQLiteDatabase, eventoId: number, f: FiltroLecturas = {}, limite = 60, desde = 0): Promise<{ filas: FilaLectura[]; total: number }> {
  const donde = ['l.evento_id = ?'];
  const args: (string | number)[] = [eventoId];
  if (f.resultado === 'validas') donde.push("l.resultado = 'valido'");
  if (f.resultado === 'reingresos') donde.push("l.resultado = 'reingreso'");
  if (f.resultado === 'alertas') donde.push(`l.resultado IN (${ES_ALERTA.map((e) => `'${e}'`).join(',')})`);
  if (f.soloSinRevisar) donde.push('l.revisada = 0');
  if (f.puerta) {
    donde.push('l.puerta = ?');
    args.push(f.puerta);
  }
  const texto = f.texto?.trim();
  if (texto) {
    donde.push('(a.nombre LIKE ? OR l.codigo LIKE ?)');
    args.push(`%${texto}%`, `%${texto}%`);
  }
  const where = donde.join(' AND ');
  const base = 'FROM lecturas l LEFT JOIN asistentes a ON a.id = l.asistente_id';
  const filas = await db.getAllAsync<FilaLectura>(
    `SELECT l.id, l.codigo, l.resultado, l.detalle, l.puerta, l.fecha, l.revisada, l.registrado_por, l.asistente_id, a.nombre, a.tipo ${base} WHERE ${where} ORDER BY l.fecha DESC, l.id DESC LIMIT ? OFFSET ?`,
    ...args,
    limite,
    desde,
  );
  const total = (await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n ${base} WHERE ${where}`, ...args))?.n ?? 0;
  return { filas, total };
}

export async function marcarRevisada(db: SQLiteDatabase, id: number, revisada = true): Promise<void> {
  await db.runAsync('UPDATE lecturas SET revisada = ? WHERE id = ?', revisada ? 1 : 0, id);
}

export async function marcarTodasRevisadas(db: SQLiteDatabase, eventoId: number): Promise<number> {
  return (await db.runAsync('UPDATE lecturas SET revisada = 1 WHERE evento_id = ? AND revisada = 0', eventoId)).changes;
}

/** Contadores en vivo del evento para el Inicio y el escáner. */
export async function contadores(db: SQLiteDatabase, eventoId: number, puerta?: string): Promise<{ adentro: number; inscritos: number; enPuerta: number; ultimaHora: number; alertas: number }> {
  const hace1h = new Date(Date.now() - 3600_000).toISOString();
  const fila = await db.getFirstAsync<{ adentro: number; inscritos: number; enPuerta: number; ultimaHora: number; alertas: number }>(
    `SELECT (SELECT COUNT(DISTINCT asistente_id) FROM ingresos WHERE evento_id = ?) AS adentro,
      (SELECT COUNT(*) FROM asistentes WHERE evento_id = ?) AS inscritos,
      (SELECT COUNT(*) FROM ingresos WHERE evento_id = ? AND puerta = ?) AS enPuerta,
      (SELECT COUNT(*) FROM ingresos WHERE evento_id = ? AND fecha >= ?) AS ultimaHora,
      (SELECT COUNT(*) FROM lecturas WHERE evento_id = ? AND revisada = 0) AS alertas`,
    eventoId,
    eventoId,
    eventoId,
    puerta ?? '',
    eventoId,
    hace1h,
    eventoId,
  );
  return fila ?? { adentro: 0, inscritos: 0, enPuerta: 0, ultimaHora: 0, alertas: 0 };
}
