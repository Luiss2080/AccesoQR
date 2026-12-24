import { evaluarLectura, explicar, ES_ALERTA, PRESENTACION, registraIngreso, type EventoAcceso, type IngresoPrevio } from '../acceso';
import { contenidoQR, leerCodigo } from '../qr';

const EV: EventoAcceso = { codigo: 'EXPO26', clave: 'clave-secreta', reingreso: false, maxReingresos: 0 };
const AHORA = new Date('2026-12-24T15:00:00.000Z');
const previo = (min: number, puerta = 'Puerta Norte'): IngresoPrevio => ({ fecha: new Date(AHORA.getTime() - min * 60000).toISOString(), puerta, tipo: 'ingreso' });
const leer = (texto: string, extra: Partial<Parameters<typeof evaluarLectura>[0]> = {}) =>
  evaluarLectura({ evento: EV, leido: leerCodigo(texto), inscrito: true, previos: [], puerta: 'Puerta Norte', ahora: AHORA, ...extra });

describe('evaluarLectura', () => {
  it('CP-02a: una entrada válida y sin ingresos deja pasar', () => {
    const r = leer(contenidoQR(EV.clave, EV.codigo, 'A0001'));
    expect(r.estado).toBe('valido');
    expect(registraIngreso(r)).toBe(true);
  });

  it('CP-04a: sin reingreso, la segunda lectura es repetido con la hora y la puerta del primero', () => {
    const r = leer(contenidoQR(EV.clave, EV.codigo, 'A0001'), { previos: [previo(30, 'Puerta Sur')] });
    expect(r).toMatchObject({ estado: 'repetido', primero: { puerta: 'Puerta Sur' }, intentos: 1 });
    expect(explicar(r)).toContain('Puerta Sur');
    expect(ES_ALERTA).toContain(r.estado);
  });

  it('RP-04: con reingreso permitido volver a entrar es reingreso, no alerta', () => {
    const r = leer('A0001', { evento: { ...EV, reingreso: true }, previos: [previo(40)] });
    expect(r).toMatchObject({ estado: 'reingreso', numero: 1 });
    expect(ES_ALERTA).not.toContain(r.estado);
  });

  it('RP-04: con máximo de reingresos, al pasarse es alerta', () => {
    const r = leer('A0001', { evento: { ...EV, reingreso: true, maxReingresos: 1 }, previos: [previo(90), previo(40)] });
    expect(r).toMatchObject({ estado: 'limite_reingresos', maximo: 1 });
  });

  it('RP-02: un QR de otro evento se rechaza', () => {
    expect(leer(contenidoQR('otra', 'CIE26', 'A0001')).estado).toBe('otro_evento');
  });

  it('un QR con la firma cambiada es alterado', () => {
    expect(leer('AQR1.EXPO26.A0001.000000').estado).toBe('alterado');
  });

  it('un código que no está en la lista es no inscrito', () => {
    expect(leer('Z9999', { inscrito: false }).estado).toBe('no_inscrito');
  });

  it('la misma entrada leída dos veces seguidas en la misma puerta se ignora', () => {
    const r = leer('A0001', { previos: [{ ...previo(0), fecha: new Date(AHORA.getTime() - 5000).toISOString() }] });
    expect(r.estado).toBe('doble_lectura');
    expect(leer('A0001', { previos: [{ ...previo(0, 'Puerta Sur'), fecha: new Date(AHORA.getTime() - 5000).toISOString() }] }).estado).toBe('repetido');
  });

  it('cada estado tiene título y tono', () => {
    for (const p of Object.values(PRESENTACION)) {
      expect(p.titulo.length).toBeGreaterThan(3);
      expect(['exito', 'alerta', 'peligro', 'marca']).toContain(p.tono);
    }
  });
});
