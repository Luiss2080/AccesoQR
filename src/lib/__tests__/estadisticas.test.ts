import { armarEstadisticas, type FilaEvento } from '../estadisticas';

const hora = (h: number) => new Date(2026, 11, 24, h, 15).toISOString();
const EVENTOS: FilaEvento[] = [
  { id: 1, nombre: 'Feria', fecha: '2026-12-10', inscritos: 10, asistieron: 8 },
  { id: 2, nombre: 'Congreso', fecha: '2026-12-20', inscritos: 4, asistieron: 1 },
  { id: 3, nombre: 'Sin lista', fecha: '2026-12-22', inscritos: 0, asistieron: 0 },
];

describe('armarEstadisticas', () => {
  it('suma totales, tasa y ranking por asistencia', () => {
    const e = armarEstadisticas(EVENTOS, []);
    expect(e).toMatchObject({ eventos: 3, inscritos: 14, asistieron: 9, tasa: 64, horaPico: null, porHora: [] });
    expect(e.ranking.map((r) => r.nombre)).toEqual(['Feria', 'Congreso']);
    expect(e.porEvento.map((r) => r.id)).toEqual([1, 2, 3]);
  });

  it('agrupa por hora local, rellena las horas vacías y marca la pico', () => {
    const e = armarEstadisticas(EVENTOS, [
      { fecha: hora(9), clase: 'ingreso' },
      { fecha: hora(11), clase: 'ingreso' },
      { fecha: hora(11), clase: 'ingreso' },
      { fecha: hora(11), clase: 'reingreso' },
    ]);
    expect(e.porHora).toEqual([
      { hora: 9, ingresos: 1, reingresos: 0 },
      { hora: 10, ingresos: 0, reingresos: 0 },
      { hora: 11, ingresos: 2, reingresos: 1 },
    ]);
    expect(e).toMatchObject({ ingresos: 3, reingresos: 1, horaPico: 11 });
  });
});
