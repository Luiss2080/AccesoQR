/**
 * Formato de las entradas con QR. Cada código lleva el evento, el código del asistente y una firma corta
 * calculada con la clave secreta del evento: así la puerta valida sin internet que el QR no fue inventado
 * ni copiado de otro evento (RP-02).
 *
 *   AQR1.<EVENTO>.<CODIGO>.<FIRMA>      por ejemplo AQR1.EXPO26.A0012.3f9c1a
 */
import { sha256 } from './hash';

export const PREFIJO = 'AQR1';
const LARGO_FIRMA = 6;

export type CodigoLeido =
  | { tipo: 'firmado'; evento: string; codigo: string; firma: string }
  /** Texto suelto (código impreso o escrito a mano): se busca en el evento activo. */
  | { tipo: 'simple'; codigo: string }
  | { tipo: 'vacio' };

/** Deja un código en mayúsculas, sin espacios ni separadores raros. */
export function normalizarCodigo(texto: string): string {
  return texto.trim().toUpperCase().replace(/\s+/g, '');
}

/** Código corto del evento: letras y números, de 3 a 12. */
export function validarCodigoEvento(texto: string): string | null {
  const c = normalizarCodigo(texto);
  if (!c) return 'Completa este campo';
  if (!/^[A-Z0-9]{3,12}$/.test(c)) return 'Usa de 3 a 12 letras o números, sin espacios ni tildes';
  return null;
}

/** Código del asistente: letras, números o guion, de 2 a 24. */
export function validarCodigoAsistente(texto: string): string | null {
  const c = normalizarCodigo(texto);
  if (!c) return 'Completa este campo';
  if (!/^[A-Z0-9-]{2,24}$/.test(c)) return 'Usa de 2 a 24 letras, números o guiones';
  return null;
}

export function firmar(clave: string, evento: string, codigo: string): string {
  return sha256(`${clave}|${normalizarCodigo(evento)}|${normalizarCodigo(codigo)}`).slice(0, LARGO_FIRMA);
}

/** Texto que va dentro del QR de la entrada. */
export function contenidoQR(clave: string, evento: string, codigo: string): string {
  const e = normalizarCodigo(evento);
  const c = normalizarCodigo(codigo);
  return `${PREFIJO}.${e}.${c}.${firmar(clave, e, c)}`;
}

/** Interpreta lo que leyó la cámara o lo que escribió el portero. */
export function leerCodigo(texto: string): CodigoLeido {
  const limpio = normalizarCodigo(texto);
  if (!limpio) return { tipo: 'vacio' };
  const partes = limpio.split('.');
  if (partes[0] === PREFIJO && partes.length === 4 && partes.every(Boolean)) {
    return { tipo: 'firmado', evento: partes[1], codigo: partes[2], firma: partes[3].toLowerCase() };
  }
  return { tipo: 'simple', codigo: limpio };
}

/** Clave secreta nueva para firmar las entradas de un evento. */
export function generarClaveEvento(): string {
  let clave = '';
  for (let i = 0; i < 4; i++) clave += Math.floor(Math.random() * 0x100000000).toString(16).padStart(8, '0');
  return clave;
}

/** Siguiente código de asistente libre: A0001, A0002… */
export function siguienteCodigo(existentes: string[], prefijo = 'A'): string {
  let mayor = 0;
  for (const c of existentes) {
    const m = new RegExp(`^${prefijo}(\\d+)$`).exec(c);
    if (m) mayor = Math.max(mayor, Number(m[1]));
  }
  return `${prefijo}${String(mayor + 1).padStart(4, '0')}`;
}
