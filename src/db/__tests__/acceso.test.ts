import { contenidoQR } from '../../lib/qr';
import { leerCsv, planificar } from '../../lib/importar';
import { aplicarImportacion, existentesParaImportar, listarAsistentes } from '../asistentes';
import { crearEvento, obtenerEvento, type Evento } from '../eventos';
import { contadores, listarLecturas, procesarLectura } from '../ingresos';
import { autorizarReingreso } from '../manual';
import { baseEnMemoria } from '../pruebas/memoria';
import { aplicarRemotos, estadoSync, ingresosDelEvento, marcarEnviados } from '../sincronizacion';

async function preparar(reingreso = false) {
  const db = baseEnMemoria();
  const id = await crearEvento(db, { nombre: 'Expo Feria', fecha: '2026-12-24', lugar: null, codigo: 'EXPO26', reingreso, maxReingresos: 0, horaInicio: null, horaFin: null, puertas: ['Norte', 'Sur'] });
  const evento = (await obtenerEvento(db, id)) as Evento;
  const leido = leerCsv('codigo;nombre;tipo;consentimiento\nA1;Ana Rojas;vip;si\nA2;Luis Vaca;general;no');
  if ('error' in leido) throw new Error(leido.error);
  await aplicarImportacion(db, id, planificar(leido, []), 'lista.csv');
  return { db, evento };
}
const t = (min: number) => new Date(Date.UTC(2026, 11, 24, 14, min));

describe('lectura en la puerta (base real en memoria)', () => {
  it('HU-02 y HU-04: el primer QR entra y el segundo es alerta con la puerta del primero', async () => {
    const { db, evento } = await preparar();
    const qr = contenidoQR(evento.clave, evento.codigo, 'A1');
    expect((await procesarLectura(db, evento, qr, 'Norte', 'marco', t(0))).resultado.estado).toBe('valido');
    const r = await procesarLectura(db, evento, qr, 'Sur', 'marco', t(5));
    expect(r.resultado).toMatchObject({ estado: 'repetido', primero: { puerta: 'Norte' } });
    expect(await contadores(db, evento.id, 'Norte')).toMatchObject({ adentro: 1, inscritos: 2, enPuerta: 1, alertas: 1 });
    expect((await listarLecturas(db, evento.id, { resultado: 'alertas' })).total).toBe(1);
  });

  it('la doble lectura en la misma puerta no deja rastro', async () => {
    const { db, evento } = await preparar();
    await procesarLectura(db, evento, 'A1', 'Norte', 'marco', t(0));
    expect((await procesarLectura(db, evento, 'A1', 'Norte', 'marco', new Date(t(0).getTime() + 3000))).resultado.estado).toBe('doble_lectura');
    expect((await listarLecturas(db, evento.id)).total).toBe(1);
  });

  it('el organizador puede autorizar un reingreso y queda en la cola', async () => {
    const { db, evento } = await preparar();
    const r = await procesarLectura(db, evento, 'A1', 'Norte', 'marco', t(0));
    await autorizarReingreso(db, evento, r.asistente!, 'Norte', 'valeria', t(20));
    expect((await estadoSync(db, evento.id)).pendientes).toBe(2);
  });

  it('RP-01: reimportar actualiza y no duplica', async () => {
    const { db, evento } = await preparar();
    const leido = leerCsv('codigo;nombre;tipo\nA1;Ana Rojas Paz;vip\nA3;Mia Paz;prensa');
    if ('error' in leido) throw new Error(leido.error);
    expect(await aplicarImportacion(db, evento.id, planificar(leido, await existentesParaImportar(db, evento.id)), 'otra.csv')).toEqual({ nuevas: 1, actualizadas: 1 });
    const { filas, total } = await listarAsistentes(db, evento.id);
    expect(total).toBe(3);
    expect(filas.find((a) => a.codigo === 'A1')?.nombre).toBe('Ana Rojas Paz');
  });

  it('RP-03: al juntar puertas se conserva el primer ingreso y el otro queda como alerta', async () => {
    const { db, evento } = await preparar();
    await procesarLectura(db, evento, 'A1', 'Norte', 'marco', t(30));
    const remoto = { uid: 'otro-1', codigo: 'A1', puerta: 'Sur', fecha: t(10).toISOString(), dispositivo: 'd2', tipo: 'ingreso' as const };
    const { fusion } = await aplicarRemotos(db, evento, [remoto, { ...remoto, uid: 'otro-2', codigo: 'A2' }]);
    expect(fusion.conflictos).toHaveLength(1);
    const ingresos = await ingresosDelEvento(db, evento.id);
    expect(ingresos.map((i) => `${i.codigo}@${i.puerta}`).sort()).toEqual(['A1@Sur', 'A2@Sur']);
    expect((await listarLecturas(db, evento.id, { resultado: 'alertas' })).filas[0].detalle).toContain('Conflicto entre puertas');
    expect(await marcarEnviados(db, evento.id)).toBe(0);
  });
});
