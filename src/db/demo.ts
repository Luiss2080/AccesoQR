import type { SQLiteDatabase } from 'expo-sqlite';

import { sumarDias } from '../lib/fechas';
import { hoyISO } from '../lib/format';
import { aleatorio, asistentesDemo, EVENTOS_DEMO } from '../lib/demo';
import { explicar } from '../lib/acceso';
import { guardarAjuste, leerAjuste } from './ajustes';

/** Hora del día (en minutos) repartida en campana entre el inicio y el fin. */
function minutoEnCampana(azar: () => number, inicio: number, fin: number): number {
  const t = (azar() + azar() + azar()) / 3;
  return Math.round(inicio + (fin - inicio) * t);
}

const aMinutos = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
const aHora = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

function fechaHora(diaISO: string, minutos: number): string {
  const [a, m, d] = diaISO.split('-').map(Number);
  return new Date(a, m - 1, d, Math.floor(minutos / 60), minutos % 60, Math.floor((minutos * 7) % 60)).toISOString();
}

/** Siembra la organización de demostración una sola vez (eventos, inscritos, ingresos, alertas y cola). */
export async function sembrarDemo(db: SQLiteDatabase): Promise<void> {
  if (await leerAjuste(db, 'demo_sembrada')) return;
  const hoy = hoyISO();
  const ahora = new Date();
  const azar = aleatorio(2026);
  await db.withTransactionAsync(async () => {
    for (const [n, e] of EVENTOS_DEMO.entries()) {
      const dia = sumarDias(hoy, e.dias);
      // Si se abre la demo antes de que empiece el evento de hoy, el evento empezó hace 4 horas (los ingresos nunca quedan en el futuro).
      const finHoy = ahora.getHours() * 60 + ahora.getMinutes() - 5;
      const temprano = e.dias === 0 && finHoy < aMinutos(e.horaInicio) + 60;
      const horaInicio = temprano ? aHora(Math.max(0, finHoy - 240)) : e.horaInicio;
      const r = await db.runAsync(
        'INSERT INTO eventos (nombre, fecha, lugar, codigo, clave, reingreso, max_reingresos, hora_inicio, hora_fin, favorito, creado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        e.nombre,
        dia,
        e.lugar,
        e.codigo,
        `demo${e.codigo.toLowerCase()}clave2026`,
        e.reingreso ? 1 : 0,
        e.maxReingresos,
        horaInicio,
        e.horaFin,
        e.favorito ? 1 : 0,
        new Date(Date.now() - (30 - n) * 86400000).toISOString(),
      );
      const eventoId = r.lastInsertRowId;
      for (const p of e.puertas) await db.runAsync('INSERT INTO puertas (evento_id, nombre) VALUES (?, ?)', eventoId, p);
      const lista = asistentesDemo(e.asistentes, 100 + n);
      const ids: { id: number; codigo: string }[] = [];
      for (const a of lista) {
        const fila = await db.runAsync('INSERT INTO asistentes (evento_id, codigo, nombre, tipo, empresa, correo, consentimiento, actualizado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', eventoId, a.codigo, a.nombre, a.tipo, a.empresa, a.correo, a.consentimiento ? 1 : 0, new Date().toISOString());
        ids.push({ id: fila.lastInsertRowId, codigo: a.codigo });
      }
      await db.runAsync('INSERT INTO importaciones (evento_id, archivo, nuevas, actualizadas, rechazadas, fecha) VALUES (?, ?, ?, 0, ?, ?)', eventoId, 'inscritos.csv', lista.length, n === 0 ? 3 : 0, new Date(Date.now() - (5 - n) * 86400000).toISOString());
      if (!e.asistencia) continue;

      // Para el evento de hoy, los ingresos terminan unos minutos antes de ahora.
      const desde = aMinutos(horaInicio);
      const fin = e.dias === 0 ? Math.max(desde + 30, Math.min(aMinutos(e.horaFin), finHoy)) : aMinutos(e.horaFin) - 60;
      const asistieron = ids.slice(0, Math.round(ids.length * e.asistencia));
      const registros: { id: number; codigo: string; fecha: string; puerta: string; tipo: string; remoto: boolean }[] = [];
      for (const a of asistieron) {
        const minuto = minutoEnCampana(azar, desde, Math.max(desde + 30, fin));
        const puerta = e.puertas[Math.floor(azar() * e.puertas.length)];
        registros.push({ ...a, fecha: fechaHora(dia, minuto), puerta, tipo: 'ingreso', remoto: puerta !== e.puertas[0] && azar() < 0.5 });
        if (e.reingreso && azar() < 0.18) registros.push({ ...a, fecha: fechaHora(dia, Math.min(minuto + 40 + Math.floor(azar() * 90), Math.max(desde + 31, fin))), puerta, tipo: 'reingreso', remoto: false });
      }
      registros.sort((x, y) => (x.fecha < y.fecha ? -1 : 1));
      const pendientes = e.dias === 0 ? 14 : 0;
      for (const [k, g] of registros.entries()) {
        const ing = await db.runAsync(
          'INSERT INTO ingresos (uid, evento_id, asistente_id, puerta, fecha, tipo, dispositivo, origen, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
          `demo-${e.codigo}-${k}`,
          eventoId,
          g.id,
          g.puerta,
          g.fecha,
          g.tipo,
          g.remoto ? 'dpuertasur' : 'ddemo',
          g.remoto ? 'remoto' : 'local',
          g.remoto ? 'Puerta Sur' : 'marco',
        );
        if (!g.remoto) await db.runAsync('INSERT INTO cola (ingreso_id, enviado_en) VALUES (?, ?)', ing.lastInsertRowId, k >= registros.length - pendientes ? null : g.fecha);
        const resultado = g.tipo === 'ingreso' ? 'valido' : 'reingreso';
        const detalle = resultado === 'valido' ? explicar({ estado: 'valido' }) : 'Puede pasar: reingreso permitido por el evento.';
        await db.runAsync('INSERT INTO lecturas (evento_id, asistente_id, codigo, resultado, detalle, puerta, fecha, revisada, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)', eventoId, g.id, g.codigo, resultado, detalle, g.puerta, g.fecha, 'marco');
      }
      // Alertas para revisar: entradas repetidas, de otro evento, alteradas y sin inscripción.
      const ultimos = registros.filter((g) => g.tipo === 'ingreso').slice(-6);
      const alertas: [string, string | null, string, number | null][] = [
        ['otro_evento', null, 'CAFE26', null],
        ['no_inscrito', null, 'B0931', null],
        ['alterado', null, ultimos[0]?.codigo ?? 'A0001', ultimos[0]?.id ?? null],
      ];
      if (!e.reingreso && ultimos[1]) alertas.push(['repetido', ultimos[1].codigo, ultimos[1].codigo, ultimos[1].id]);
      if (e.reingreso && ultimos[2]) alertas.push(['limite_reingresos', ultimos[2].codigo, ultimos[2].codigo, ultimos[2].id]);
      for (const [j, [resultado, , codigo, asistenteId]] of alertas.entries()) {
        const textos: Record<string, string> = {
          otro_evento: `El código es del evento ${codigo}. Un código de otro evento se rechaza.`,
          no_inscrito: `El código ${codigo} no está en la lista de inscritos de este evento.`,
          alterado: 'La firma del código no coincide: puede estar copiado o modificado.',
          repetido: `Esta entrada ya ingresó por ${ultimos[1]?.puerta}. No dejes pasar sin revisar.`,
          limite_reingresos: 'Ya usó sus 2 reingresos.',
        };
        const fecha = new Date(new Date(registros[registros.length - 1].fecha).getTime() - j * 7 * 60000).toISOString();
        await db.runAsync('INSERT INTO lecturas (evento_id, asistente_id, codigo, resultado, detalle, puerta, fecha, revisada, registrado_por) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', eventoId, asistenteId, codigo, resultado, textos[resultado], e.puertas[j % e.puertas.length], fecha, e.dias === 0 ? 0 : 1, 'marco');
      }
    }
    const hace = (d: number) => new Date(Date.now() - d * 86400000).toISOString();
    await db.runAsync("INSERT INTO reclamos (tema, detalle, estado, creado_en, actualizado_en, nota) VALUES ('Algo no funciona', 'La cámara tarda en enfocar con poca luz en la Puerta Sur.', 'en_revision', ?, ?, 'Probamos con la linterna del teléfono: mejora la lectura.')", hace(3), hace(1));
    await db.runAsync("INSERT INTO reclamos (tema, detalle, estado, creado_en, actualizado_en, nota) VALUES ('Una idea', 'Sería útil ver cuántas personas entraron en la última hora.', 'resuelto', ?, ?, 'Listo: el inicio muestra los ingresos de la última hora.')", hace(10), hace(6));
    await guardarAjuste(db, 'organizacion_nombre', 'Ferias del Oriente');
    await guardarAjuste(db, 'dispositivo', 'ddemo');
    await guardarAjuste(db, 'demo_sembrada', '1');
  });
}
