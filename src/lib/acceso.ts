/**
 * Decisión de la puerta al leer un código, sin conexión (HU-02 y HU-04). Es lógica pura: recibe lo que la
 * base ya sabe del evento y del asistente y devuelve qué mostrar y qué guardar.
 */
import { firmar, normalizarCodigo, type CodigoLeido } from './qr';

export type EventoAcceso = { codigo: string; clave: string; reingreso: boolean; maxReingresos: number };
export type IngresoPrevio = { fecha: string; puerta: string; tipo: 'ingreso' | 'reingreso' };

export type Resultado =
  | { estado: 'valido' }
  | { estado: 'reingreso'; numero: number; primero: IngresoPrevio }
  | { estado: 'repetido'; primero: IngresoPrevio; intentos: number }
  | { estado: 'limite_reingresos'; primero: IngresoPrevio; maximo: number }
  | { estado: 'doble_lectura'; anterior: IngresoPrevio }
  | { estado: 'otro_evento'; evento: string }
  | { estado: 'alterado' }
  | { estado: 'no_inscrito'; codigo: string }
  | { estado: 'vacio' };

export type Estado = Resultado['estado'];

/** Segundos en los que una segunda lectura en la misma puerta se toma como la misma persona. */
export const SEGUNDOS_DOBLE_LECTURA = 15;

type Entrada = {
  evento: EventoAcceso;
  leido: CodigoLeido;
  /** El asistente con ese código en el evento, si existe. */
  inscrito: boolean;
  /** Ingresos anteriores del asistente, del más viejo al más nuevo. */
  previos: IngresoPrevio[];
  /** Lecturas repetidas que ya tuvo este código (para contar intentos). */
  repetidosAntes?: number;
  puerta: string;
  ahora: Date;
};

export function evaluarLectura({ evento, leido, inscrito, previos, repetidosAntes = 0, puerta, ahora }: Entrada): Resultado {
  if (leido.tipo === 'vacio') return { estado: 'vacio' };
  if (leido.tipo === 'firmado') {
    if (normalizarCodigo(leido.evento) !== normalizarCodigo(evento.codigo)) return { estado: 'otro_evento', evento: leido.evento };
    if (firmar(evento.clave, leido.evento, leido.codigo) !== leido.firma) return { estado: 'alterado' };
  }
  if (!inscrito) return { estado: 'no_inscrito', codigo: leido.codigo };
  if (!previos.length) return { estado: 'valido' };

  const ultimo = previos[previos.length - 1];
  const segundos = (ahora.getTime() - new Date(ultimo.fecha).getTime()) / 1000;
  if (ultimo.puerta === puerta && segundos >= 0 && segundos < SEGUNDOS_DOBLE_LECTURA) return { estado: 'doble_lectura', anterior: ultimo };

  const primero = previos[0];
  if (!evento.reingreso) return { estado: 'repetido', primero, intentos: repetidosAntes + 1 };
  const reingresos = previos.length - 1;
  if (evento.maxReingresos > 0 && reingresos >= evento.maxReingresos) return { estado: 'limite_reingresos', primero, maximo: evento.maxReingresos };
  return { estado: 'reingreso', numero: reingresos + 1, primero };
}

/** Solo los resultados válidos dejan un ingreso guardado; el resto queda como lectura en el historial. */
export const registraIngreso = (r: Resultado): r is Extract<Resultado, { estado: 'valido' | 'reingreso' }> => r.estado === 'valido' || r.estado === 'reingreso';

/** Lo que debe revisar el organizador en la pantalla de alertas. */
export const ES_ALERTA: readonly Estado[] = ['repetido', 'limite_reingresos', 'otro_evento', 'alterado', 'no_inscrito'];

export type Tono = 'exito' | 'alerta' | 'peligro' | 'marca';

export const PRESENTACION: Record<Estado, { titulo: string; tono: Tono; icono: 'checkmark-circle' | 'repeat' | 'warning' | 'close-circle' | 'alert-circle' | 'time' | 'swap-horizontal' | 'help-circle' }> = {
  valido: { titulo: 'Entrada válida', tono: 'exito', icono: 'checkmark-circle' },
  reingreso: { titulo: 'Reingreso permitido', tono: 'marca', icono: 'repeat' },
  repetido: { titulo: 'Entrada ya usada', tono: 'alerta', icono: 'warning' },
  limite_reingresos: { titulo: 'Sin reingresos disponibles', tono: 'alerta', icono: 'alert-circle' },
  doble_lectura: { titulo: 'Ya registrado recién', tono: 'marca', icono: 'time' },
  otro_evento: { titulo: 'Código de otro evento', tono: 'peligro', icono: 'swap-horizontal' },
  alterado: { titulo: 'Código no válido', tono: 'peligro', icono: 'close-circle' },
  no_inscrito: { titulo: 'No está inscrito', tono: 'peligro', icono: 'help-circle' },
  vacio: { titulo: 'Escribe o escanea un código', tono: 'peligro', icono: 'help-circle' },
};

const hora = (iso: string) => {
  const f = new Date(iso);
  return `${String(f.getHours()).padStart(2, '0')}:${String(f.getMinutes()).padStart(2, '0')}`;
};

/** Explicación corta para el portero (y para el historial). */
export function explicar(r: Resultado): string {
  switch (r.estado) {
    case 'valido':
      return 'Puede pasar. Ingreso registrado.';
    case 'reingreso':
      return `Puede pasar: es su reingreso ${r.numero}. Primer ingreso a las ${hora(r.primero.fecha)} por ${r.primero.puerta}. El evento permite reingresos, por eso no es alerta.`;
    case 'repetido':
      return `Esta entrada ya ingresó a las ${hora(r.primero.fecha)} por ${r.primero.puerta}. No dejes pasar sin revisar.${r.intentos > 1 ? ` Es su intento repetido número ${r.intentos}.` : ''}`;
    case 'limite_reingresos':
      return `Ya usó ${r.maximo === 1 ? 'su reingreso' : `sus ${r.maximo} reingresos`}. Primer ingreso a las ${hora(r.primero.fecha)} por ${r.primero.puerta}.`;
    case 'doble_lectura':
      return `Se leyó hace un momento en esta puerta (${hora(r.anterior.fecha)}). No se cuenta dos veces.`;
    case 'otro_evento':
      return `El código es del evento ${r.evento}. Un código de otro evento se rechaza.`;
    case 'alterado':
      return 'La firma del código no coincide: puede estar copiado o modificado.';
    case 'no_inscrito':
      return `El código ${r.codigo} no está en la lista de inscritos de este evento.`;
    case 'vacio':
      return 'No se leyó ningún código.';
  }
}
