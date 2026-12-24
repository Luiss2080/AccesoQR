/**
 * Cliente del servidor de sincronización (servidor/ en este repositorio). Envía los ingresos de esta puerta
 * y recibe los de las otras desde el último cursor. Si no hay internet, lanza un error claro y los ingresos
 * siguen en la cola para el próximo intento.
 */
import type { IngresoSync } from './sincronizar';

export type Respuesta = { recibidos: number; ingresos: IngresoSync[]; cursor: number };

export const MENSAJE_SIN_CONEXION = 'Sin conexión. Se enviará cuando vuelva internet.';

export function validarUrl(url: string): string | null {
  const u = url.trim();
  if (!u) return 'Completa este campo';
  if (!/^https?:\/\/[^\s/]+/i.test(u)) return 'Escribe la dirección completa, por ejemplo https://acceso.midominio.bo';
  return null;
}

export async function sincronizarConServidor(
  servidor: { url: string; token: string },
  datos: { evento: string; dispositivo: string; desde: number; ingresos: IngresoSync[] },
  pedir: typeof fetch = fetch,
  esperaMs = 8000,
): Promise<Respuesta> {
  const control = new AbortController();
  const reloj = setTimeout(() => control.abort(), esperaMs);
  let r: Response;
  try {
    r = await pedir(`${servidor.url}/api/sincronizar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${servidor.token}` },
      body: JSON.stringify(datos),
      signal: control.signal,
    });
  } catch {
    throw new Error(MENSAJE_SIN_CONEXION);
  } finally {
    clearTimeout(reloj);
  }
  if (r.status === 401) throw new Error('El servidor rechazó la clave de acceso. Revisa la clave en esta pantalla');
  if (!r.ok) throw new Error(`El servidor respondió con un error (${r.status}). Se volverá a intentar`);
  const cuerpo = (await r.json()) as Partial<Respuesta>;
  if (!Array.isArray(cuerpo.ingresos) || typeof cuerpo.cursor !== 'number') throw new Error('La respuesta del servidor no es válida');
  return { recibidos: cuerpo.recibidos ?? 0, ingresos: cuerpo.ingresos, cursor: cuerpo.cursor };
}
