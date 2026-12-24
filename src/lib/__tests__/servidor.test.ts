/**
 * @jest-environment node
 */
import { MENSAJE_SIN_CONEXION, sincronizarConServidor, validarUrl } from '../servidor';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { sincronizar, claveCorrecta } = require('../../../servidor/servidor.js') as { claveCorrecta: (c: string | undefined, t: string) => boolean; sincronizar: (a: unknown, c: unknown) => { estado: number; datos: { recibidos: number; ingresos: { uid: string }[]; cursor: number } } };

const memoria = () => {
  const datos: Record<string, unknown> = {};
  return { leer: (e: string) => (datos[e] as { ingresos: unknown[] }) ?? { ingresos: [] }, guardar: (e: string, d: unknown) => (datos[e] = JSON.parse(JSON.stringify(d))) };
};
const ing = (uid: string, dispositivo: string) => ({ uid, codigo: 'A1', puerta: 'Norte', fecha: '2026-12-24T10:00:00.000Z', dispositivo, tipo: 'ingreso' });

describe('servidor de sincronización', () => {
  it('guarda sin repetir y devuelve a cada puerta los ingresos de las otras', () => {
    const a = memoria();
    expect(sincronizar(a, { evento: 'EXPO26', dispositivo: 'd1', ingresos: [ing('u1', 'd1')] }).datos).toMatchObject({ recibidos: 1, ingresos: [], cursor: 1 });
    const r2 = sincronizar(a, { evento: 'EXPO26', dispositivo: 'd2', ingresos: [ing('u2', 'd2'), ing('u1', 'd1')] });
    expect(r2.datos.recibidos).toBe(1);
    expect(r2.datos.ingresos.map((i) => i.uid)).toEqual(['u1']);
    expect(sincronizar(a, { evento: 'EXPO26', dispositivo: 'd1', desde: 1, ingresos: [] }).datos.ingresos.map((i) => i.uid)).toEqual(['u2']);
  });

  it('compara la clave de acceso', () => {
    expect(claveCorrecta(`Bearer ${'x'.repeat(16)}`, 'x'.repeat(16))).toBe(true);
    expect(claveCorrecta('Bearer otra', 'x'.repeat(16))).toBe(false);
    expect(claveCorrecta(undefined, 'x'.repeat(16))).toBe(false);
  });

  it('rechaza datos mal formados', () => {
    expect(sincronizar(memoria(), { evento: 'mal evento', dispositivo: 'd1' }).estado).toBe(400);
    expect(sincronizar(memoria(), { evento: 'EXPO26', dispositivo: 'd1', ingresos: [{ uid: 1 }] }).estado).toBe(400);
  });
});

describe('cliente del servidor', () => {
  const datos = { evento: 'EXPO26', dispositivo: 'd1', desde: 0, ingresos: [] };
  const responde = (status: number, cuerpo: unknown) => (async () => ({ status, ok: status < 300, json: async () => cuerpo })) as unknown as typeof fetch;

  it('envía con la clave y lee la respuesta', async () => {
    let cabeceras: Record<string, string> = {};
    const pedir = (async (_url: string, init: RequestInit) => {
      cabeceras = init.headers as Record<string, string>;
      return { status: 200, ok: true, json: async () => ({ recibidos: 0, ingresos: [], cursor: 3 }) };
    }) as unknown as typeof fetch;
    await expect(sincronizarConServidor({ url: 'https://x.bo', token: 't'.repeat(16) }, datos, pedir)).resolves.toEqual({ recibidos: 0, ingresos: [], cursor: 3 });
    expect(cabeceras.Authorization).toBe(`Bearer ${'t'.repeat(16)}`);
  });

  it('sin internet da un mensaje claro y la cola sigue', async () => {
    const falla = (async () => {
      throw new TypeError('Network request failed');
    }) as unknown as typeof fetch;
    await expect(sincronizarConServidor({ url: 'https://x.bo', token: 't' }, datos, falla)).rejects.toThrow(MENSAJE_SIN_CONEXION);
  });

  it('informa la clave rechazada y las respuestas raras', async () => {
    await expect(sincronizarConServidor({ url: 'https://x.bo', token: 't' }, datos, responde(401, {}))).rejects.toThrow('clave');
    await expect(sincronizarConServidor({ url: 'https://x.bo', token: 't' }, datos, responde(200, { nada: 1 }))).rejects.toThrow('no es válida');
  });

  it('valida la dirección', () => {
    expect(validarUrl('https://acceso.ejemplo.bo')).toBeNull();
    expect(validarUrl('acceso')).not.toBeNull();
  });
});
