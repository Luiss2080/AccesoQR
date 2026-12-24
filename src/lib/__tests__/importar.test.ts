import { detectarSeparador, leerCsv, partirLinea, planificar, PLANTILLA_CSV, resumenPlan } from '../importar';

const leer = (t: string, ocupados: string[] = []) => {
  const r = leerCsv(t, ocupados);
  if ('error' in r) throw new Error(r.error);
  return r;
};

describe('importar CSV', () => {
  it('lee la plantilla sin rechazos', () => {
    const r = leer(PLANTILLA_CSV);
    expect(r.filas).toHaveLength(2);
    expect(r.rechazadas).toHaveLength(0);
    expect(r.filas[1]).toMatchObject({ codigo: 'A0002', tipo: 'expositor', empresa: 'Cafés del Oriente', consentimiento: false });
  });

  it('CP-01b: rechaza filas con su motivo y número de fila', () => {
    const r = leer('codigo;nombre;tipo;correo\nA1;Ana Rojas;vip;\nA1;Otra Ana;vip;\n;Sin Código;;\nA3;X;;\nA4;Luis Vaca;astronauta;\nA5;Mia Paz;;mal-correo');
    expect(r.filas.map((f) => f.codigo)).toEqual(['A1']);
    expect(r.rechazadas.map((x) => [x.fila, x.motivo.split(' ')[0]])).toEqual([
      [3, 'Código'],
      [4, 'Falta'],
      [5, 'Falta'],
      [6, 'Tipo'],
      [7, 'Correo'],
    ]);
  });

  it('sin columna de código asigna códigos libres', () => {
    const r = leer('nombre,tipo\nAna Rojas,VIP\nLuis Vaca,Prensa', ['A0007']);
    expect(r.codigosGenerados).toBe(true);
    expect(r.filas.map((f) => f.codigo)).toEqual(['A0008', 'A0009']);
  });

  it('avisa si falta la columna nombre o el archivo está vacío', () => {
    expect(leerCsv('codigo;tipo\nA1;vip')).toEqual({ error: expect.stringContaining('nombre') });
    expect(leerCsv('  \n ')).toEqual({ error: 'El archivo está vacío' });
  });

  it('respeta comillas y detecta el separador', () => {
    expect(partirLinea('"Vaca; Luis";vip', ';')).toEqual(['Vaca; Luis', 'vip']);
    expect(detectarSeparador('nombre,tipo')).toBe(',');
    expect(detectarSeparador('nombre;tipo')).toBe(';');
  });

  it('RP-01: reimportar actualiza por código y no duplica', () => {
    const plan = planificar(leer('codigo;nombre;tipo\nA1;Ana Rojas;vip\nA2;Luis Vaca;general\nA3;Mia Paz;prensa'), [
      { codigo: 'A1', nombre: 'Ana Rojas', tipo: 'vip', empresa: null, correo: null, consentimiento: 0 },
      { codigo: 'A2', nombre: 'Luis Vaca', tipo: 'vip', empresa: null, correo: null, consentimiento: 0 },
    ]);
    expect(resumenPlan(plan)).toEqual({ nuevas: 1, actualiza: 1, iguales: 1, rechazadas: 0 });
  });
});
