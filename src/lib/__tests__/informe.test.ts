import { htmlEntrada, htmlInforme, svgQR } from '../documentos';
import { armarInforme, asistentesConConsentimiento, informeCsv, type AsistenteInforme, type IngresoInforme } from '../informe';

const fecha = (h: number, m = 0) => new Date(2026, 11, 24, h, m).toISOString();
const A: AsistenteInforme[] = [
  { codigo: 'A1', nombre: 'Ana Rojas', tipo: 'vip', empresa: 'Distribuidora del Valle', consentimiento: 1, primerIngreso: fecha(9) },
  { codigo: 'A2', nombre: 'Luis <Vaca>', tipo: 'general', empresa: null, consentimiento: 0, primerIngreso: fecha(10) },
  { codigo: 'A3', nombre: 'Mia Paz', tipo: 'general', empresa: null, consentimiento: 1, primerIngreso: null },
];
const I: IngresoInforme[] = [
  { fecha: fecha(9, 5), tipo: 'vip', puerta: 'Norte', clase: 'ingreso' },
  { fecha: fecha(10, 10), tipo: 'general', puerta: 'Sur', clase: 'ingreso' },
  { fecha: fecha(11, 30), tipo: 'vip', puerta: 'Norte', clase: 'reingreso' },
];

describe('informe', () => {
  const inf = armarInforme(A, I);

  it('HU-05: totales, tasa, horas y puertas', () => {
    expect(inf).toMatchObject({ inscritos: 3, asistieron: 2, reingresos: 1, tasa: 67 });
    expect(inf.porHora.map((h) => h.hora)).toEqual([9, 10, 11]);
    expect(inf.porPuerta).toEqual([
      { puerta: 'Norte', ingresos: 1 },
      { puerta: 'Sur', ingresos: 1 },
    ]);
    expect(inf.porTipo.find((t) => t.tipo === 'general')).toMatchObject({ inscritos: 2, asistieron: 1 });
  });

  it('RP-05: la lista con nombres solo trae a quien autorizó y asistió', () => {
    expect(asistentesConConsentimiento(A).map((a) => a.codigo)).toEqual(['A1']);
    const csv = informeCsv('Expo', inf, asistentesConConsentimiento(A));
    expect(csv).toContain('Ana Rojas');
    expect(csv).not.toContain('Luis');
    expect(informeCsv('Expo', inf, null)).not.toContain('Ana Rojas');
  });

  it('el PDF escapa el HTML y respeta el consentimiento', () => {
    const html = htmlInforme({ nombre: 'Expo <2026>', fecha: '2026-12-24', lugar: null }, inf, A, true, '2026-12-24');
    expect(html).toContain('Expo &lt;2026&gt;');
    expect(html).toContain('Ana Rojas');
    expect(html).not.toContain('Luis');
    expect(htmlInforme({ nombre: 'Expo', fecha: '2026-12-24', lugar: null }, inf, A, false, '2026-12-24')).not.toContain('Ana Rojas');
  });

  it('la entrada en PDF lleva el QR y el código', () => {
    const html = htmlEntrada({ evento: 'Expo', fecha: '2026-12-24', lugar: 'Pabellón', nombre: 'Ana', tipo: 'VIP', codigo: 'A1', qrSvg: svgQR('M0 0h1v1H0z', 21) });
    expect(html).toContain('<svg');
    expect(html).toContain('A1');
  });
});
