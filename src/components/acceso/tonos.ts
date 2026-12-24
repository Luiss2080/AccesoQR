import type { Tono } from '../../lib/acceso';
import type { Paleta } from '../../ui/paleta';

/** Color fuerte y fondo suave de cada tono de resultado, según el tema. */
export function coloresTono(tono: Tono, pal: Paleta): { fuerte: string; suave: string } {
  switch (tono) {
    case 'exito':
      return { fuerte: pal.exito, suave: pal.exitoSuave };
    case 'alerta':
      return { fuerte: pal.alerta, suave: pal.alertaSuave };
    case 'peligro':
      return { fuerte: pal.peligro, suave: pal.peligroSuave };
    default:
      return { fuerte: pal.acento, suave: pal.marcaSuave };
  }
}

/** Hora local HH:MM de una fecha ISO. */
export function horaCorta(iso: string): string {
  const f = new Date(iso);
  return `${String(f.getHours()).padStart(2, '0')}:${String(f.getMinutes()).padStart(2, '0')}`;
}
