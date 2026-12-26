import { porcentaje } from './format';

/** Un evento con sus inscritos y cuántos ingresaron al menos una vez. */
export type FilaEvento = { id: number; nombre: string; fecha: string; inscritos: number; asistieron: number };
/** Un ingreso (o reingreso) con su fecha ISO. */
export type FilaIngreso = { fecha: string; clase: 'ingreso' | 'reingreso' };

export type Estadisticas = {
  eventos: number;
  inscritos: number;
  asistieron: number;
  ingresos: number;
  reingresos: number;
  tasa: number;
  /** Los eventos más recientes (hasta 6), del más antiguo al más nuevo, para el gráfico. */
  porEvento: (FilaEvento & { tasa: number })[];
  /** Ingresos y reingresos por hora del día, desde la primera hasta la última con datos. */
  porHora: { hora: number; ingresos: number; reingresos: number }[];
  horaPico: number | null;
  /** Eventos con inscritos ordenados por tasa de asistencia (mejor primero). */
  ranking: (FilaEvento & { tasa: number })[];
};

/** Resume eventos e ingresos para la pantalla de Estadísticas. La hora sale en la zona local. */
export function armarEstadisticas(eventos: FilaEvento[], ingresos: FilaIngreso[]): Estadisticas {
  const conTasa = eventos.map((e) => ({ ...e, tasa: porcentaje(e.asistieron, e.inscritos) }));
  const inscritos = eventos.reduce((s, e) => s + e.inscritos, 0);
  const asistieron = eventos.reduce((s, e) => s + e.asistieron, 0);

  const horas = new Map<number, { ingresos: number; reingresos: number }>();
  for (const i of ingresos) {
    const h = new Date(i.fecha).getHours();
    if (Number.isNaN(h)) continue;
    const fila = horas.get(h) ?? { ingresos: 0, reingresos: 0 };
    if (i.clase === 'reingreso') fila.reingresos += 1;
    else fila.ingresos += 1;
    horas.set(h, fila);
  }
  const claves = [...horas.keys()];
  const porHora = claves.length
    ? Array.from({ length: Math.max(...claves) - Math.min(...claves) + 1 }, (_, k) => {
        const hora = Math.min(...claves) + k;
        return { hora, ...(horas.get(hora) ?? { ingresos: 0, reingresos: 0 }) };
      })
    : [];
  const pico = porHora.reduce<{ hora: number; ingresos: number } | null>((m, h) => (h.ingresos > (m?.ingresos ?? 0) ? h : m), null);

  const recientes = [...conTasa].sort((a, b) => (a.fecha === b.fecha ? a.id - b.id : a.fecha < b.fecha ? -1 : 1)).slice(-6);
  return {
    eventos: eventos.length,
    inscritos,
    asistieron,
    ingresos: ingresos.filter((i) => i.clase !== 'reingreso').length,
    reingresos: ingresos.filter((i) => i.clase === 'reingreso').length,
    tasa: porcentaje(asistieron, inscritos),
    porEvento: recientes,
    porHora,
    horaPico: pico ? pico.hora : null,
    ranking: conTasa.filter((e) => e.inscritos > 0).sort((a, b) => b.tasa - a.tasa || b.asistieron - a.asistieron).slice(0, 5),
  };
}
