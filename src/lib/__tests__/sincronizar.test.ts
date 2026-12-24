import { crearPaquete, esperaReintento, fusionar, leerPaquete, nuevoUid, type IngresoSync } from '../sincronizar';

const ing = (uid: string, codigo: string, hora: string, puerta = 'Norte', dispositivo = 'd1'): IngresoSync => ({ uid, codigo, puerta, fecha: `2026-12-24T${hora}:00.000Z`, dispositivo, tipo: 'ingreso' });

describe('sincronizar', () => {
  it('CP-03a: agrega los ingresos nuevos de otra puerta', () => {
    const f = fusionar([ing('a', 'A1', '10:00')], [ing('b', 'A2', '10:05', 'Sur', 'd2')], false);
    expect(f.nuevos.map((n) => n.uid)).toEqual(['b']);
    expect(f.conflictos).toHaveLength(0);
  });

  it('RP-03: la misma entrada en dos puertas conserva el primer ingreso', () => {
    const f = fusionar([ing('local', 'A1', '10:10')], [ing('remoto', 'A1', '10:00', 'Sur', 'd2')], false);
    expect(f.conflictos).toHaveLength(1);
    expect(f.conflictos[0].conservado.uid).toBe('remoto');
    expect(f.quitar).toEqual(['local']);
    expect(f.nuevos.map((n) => n.uid)).toEqual(['remoto']);
  });

  it('con reingreso, ordena y retipa: el primero es ingreso y los demás reingresos', () => {
    const f = fusionar([ing('local', 'A1', '10:10')], [ing('remoto', 'A1', '10:00', 'Sur', 'd2')], true);
    expect(f.conflictos).toHaveLength(0);
    expect(f.retipar).toEqual([{ uid: 'local', tipo: 'reingreso' }]);
    expect(f.nuevos[0]).toMatchObject({ uid: 'remoto', tipo: 'ingreso' });
  });

  it('recibir dos veces el mismo paquete no duplica', () => {
    const remotos = [ing('b', 'A2', '10:05', 'Sur', 'd2')];
    expect(fusionar([...remotos], remotos, false).nuevos).toHaveLength(0);
  });

  it('el paquete se lee solo en el mismo evento', () => {
    const p = JSON.stringify(crearPaquete('EXPO26', 'd1', [ing('a', 'A1', '10:00')]));
    expect(leerPaquete(p, 'EXPO26').ingresos).toHaveLength(1);
    expect(() => leerPaquete(p, 'CIE26')).toThrow();
    expect(() => leerPaquete('no es json', 'EXPO26')).toThrow();
  });

  it('reintenta con espera creciente y tope', () => {
    expect(esperaReintento(1)).toBe(5000);
    expect(esperaReintento(2)).toBe(15000);
    expect(esperaReintento(20)).toBe(300000);
    expect(nuevoUid('d1', 1)).not.toBe(nuevoUid('d1', 1));
  });
});
