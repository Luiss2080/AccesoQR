/** Tipos de entrada del catálogo propio (cada uno tiene su ilustración en assets/images/tipos/). */
export const TIPOS = ['general', 'vip', 'expositor', 'prensa', 'staff', 'invitado'] as const;
export type TipoEntrada = (typeof TIPOS)[number];

export const NOMBRE_TIPO: Record<TipoEntrada, string> = {
  general: 'General',
  vip: 'VIP',
  expositor: 'Expositor',
  prensa: 'Prensa',
  staff: 'Staff',
  invitado: 'Invitado',
};

/** Color de cada tipo en gráficos e insignias. */
export const COLOR_TIPO: Record<TipoEntrada, string> = {
  general: '#a855f7',
  vip: '#d97706',
  expositor: '#0891b2',
  prensa: '#db2777',
  staff: '#475569',
  invitado: '#16a34a',
};

const sinTildes = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Lee el tipo escrito en una planilla («Expositora», «PRENSA», «vip»…); null si no se reconoce. */
export function leerTipo(texto: string | null | undefined): TipoEntrada | null {
  const t = sinTildes(texto ?? '');
  if (!t) return 'general';
  if ((TIPOS as readonly string[]).includes(t)) return t as TipoEntrada;
  if (t.startsWith('expo')) return 'expositor';
  if (t.startsWith('invit')) return 'invitado';
  if (t.startsWith('period') || t === 'medios') return 'prensa';
  if (t === 'organizacion' || t === 'equipo' || t === 'voluntario') return 'staff';
  if (t === 'normal' || t === 'publico' || t === 'asistente') return 'general';
  return null;
}

export const nombreTipo = (tipo: string | null | undefined): string => NOMBRE_TIPO[(tipo ?? 'general') as TipoEntrada] ?? 'General';
export const colorTipo = (tipo: string | null | undefined): string => COLOR_TIPO[(tipo ?? 'general') as TipoEntrada] ?? COLOR_TIPO.general;
