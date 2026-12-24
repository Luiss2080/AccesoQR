/**
 * Informe de asistencia (HU-05): ingresos por hora, por tipo y total. Sin datos personales salvo de quienes
 * dieron su consentimiento (RP-05).
 */
import { NOMBRE_TIPO, TIPOS, type TipoEntrada } from './tipos';

export type IngresoInforme = { fecha: string; tipo: string | null; puerta: string; clase: 'ingreso' | 'reingreso' };
export type AsistenteInforme = { codigo: string; nombre: string; tipo: string | null; empresa: string | null; consentimiento: number; primerIngreso: string | null };

export type Informe = {
  inscritos: number;
  asistieron: number;
  reingresos: number;
  /** Porcentaje entero de inscritos que ingresaron. */
  tasa: number;
  porHora: { hora: number; ingresos: number; reingresos: number }[];
  porTipo: { tipo: TipoEntrada; nombre: string; inscritos: number; asistieron: number }[];
  porPuerta: { puerta: string; ingresos: number }[];
  horaPico: number | null;
};

const horaDe = (iso: string) => new Date(iso).getHours();
const tipoDe = (t: string | null) => ((TIPOS as readonly string[]).includes(t ?? '') ? (t as TipoEntrada) : 'general');

export function armarInforme(asistentes: AsistenteInforme[], ingresos: IngresoInforme[]): Informe {
  const asistieron = asistentes.filter((a) => a.primerIngreso).length;
  const horas = new Map<number, { ingresos: number; reingresos: number }>();
  for (const i of ingresos) {
    const h = horaDe(i.fecha);
    const v = horas.get(h) ?? { ingresos: 0, reingresos: 0 };
    if (i.clase === 'ingreso') v.ingresos++;
    else v.reingresos++;
    horas.set(h, v);
  }
  const conDatos = [...horas.keys()];
  const porHora = conDatos.length
    ? Array.from({ length: Math.max(...conDatos) - Math.min(...conDatos) + 1 }, (_, k) => {
        const hora = Math.min(...conDatos) + k;
        return { hora, ...(horas.get(hora) ?? { ingresos: 0, reingresos: 0 }) };
      })
    : [];
  const pico = porHora.reduce<{ hora: number; ingresos: number } | null>((m, h) => (h.ingresos > (m?.ingresos ?? 0) ? h : m), null);

  const porTipo = TIPOS.map((tipo) => ({
    tipo,
    nombre: NOMBRE_TIPO[tipo],
    inscritos: asistentes.filter((a) => tipoDe(a.tipo) === tipo).length,
    asistieron: asistentes.filter((a) => tipoDe(a.tipo) === tipo && a.primerIngreso).length,
  })).filter((t) => t.inscritos > 0);

  const puertas = new Map<string, number>();
  for (const i of ingresos) if (i.clase === 'ingreso') puertas.set(i.puerta, (puertas.get(i.puerta) ?? 0) + 1);
  const porPuerta = [...puertas].map(([puerta, n]) => ({ puerta, ingresos: n })).sort((a, b) => b.ingresos - a.ingresos);

  return {
    inscritos: asistentes.length,
    asistieron,
    reingresos: ingresos.filter((i) => i.clase === 'reingreso').length,
    tasa: asistentes.length ? Math.round((asistieron / asistentes.length) * 100) : 0,
    porHora,
    porTipo,
    porPuerta,
    horaPico: pico ? pico.hora : null,
  };
}

/** RP-05: solo se listan personas que aceptaron compartir sus datos. */
export function asistentesConConsentimiento(asistentes: AsistenteInforme[]): AsistenteInforme[] {
  return asistentes.filter((a) => a.consentimiento === 1 && a.primerIngreso);
}

const campoCsv = (v: string | number | null) => {
  const s = v == null ? '' : String(v);
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const linea = (celdas: (string | number | null)[]) => celdas.map(campoCsv).join(';');

export const rangoHora = (h: number) => `${String(h).padStart(2, '0')}:00 a ${String(h + 1).padStart(2, '0')}:00`;

/** CSV para planillas (separado por punto y coma, como lo abre Excel en español). */
export function informeCsv(evento: string, informe: Informe, conNombres: AsistenteInforme[] | null): string {
  const filas: string[] = [linea(['Informe de asistencia', evento]), linea(['Inscritos', informe.inscritos]), linea(['Asistieron', informe.asistieron]), linea(['Tasa de asistencia', `${informe.tasa} %`]), linea(['Reingresos', informe.reingresos]), ''];
  filas.push(linea(['Hora', 'Ingresos', 'Reingresos']), ...informe.porHora.map((h) => linea([rangoHora(h.hora), h.ingresos, h.reingresos])), '');
  filas.push(linea(['Tipo', 'Inscritos', 'Asistieron']), ...informe.porTipo.map((t) => linea([t.nombre, t.inscritos, t.asistieron])), '');
  filas.push(linea(['Puerta', 'Ingresos']), ...informe.porPuerta.map((p) => linea([p.puerta, p.ingresos])));
  if (conNombres) {
    filas.push('', linea(['Asistentes que autorizaron compartir sus datos']), linea(['Código', 'Nombre', 'Tipo', 'Empresa']));
    filas.push(...conNombres.map((a) => linea([a.codigo, a.nombre, NOMBRE_TIPO[tipoDe(a.tipo)], a.empresa])));
  }
  return '\uFEFF' + filas.join('\n') + '\n';
}
