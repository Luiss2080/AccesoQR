/** Cuentas y datos de demostración (ficticios, sin marcas reales). */
import type { Ionicons } from '@expo/vector-icons';

import type { Rol } from './roles';
import type { TipoEntrada } from './tipos';

export type CuentaDemoDatos = {
  usuario: string;
  clave: string;
  nombre: string;
  rol: Rol;
  organizacion: string;
  puerta?: string;
  /** Texto corto del chip de acceso rápido. */
  etiqueta: string;
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
};

export const CLAVE_DEMO = 'acceso123';

export const CUENTAS_DEMO: CuentaDemoDatos[] = [
  { usuario: 'valeria', clave: CLAVE_DEMO, nombre: 'Valeria Suárez', rol: 'organizador', organizacion: 'demo', etiqueta: 'Valeria', detalle: 'Organizadora', icono: 'ribbon' },
  { usuario: 'marco', clave: CLAVE_DEMO, nombre: 'Marco Antelo', rol: 'portero', organizacion: 'demo', puerta: 'Puerta Norte', etiqueta: 'Marco', detalle: 'Portero', icono: 'qr-code' },
  { usuario: 'lucia', clave: CLAVE_DEMO, nombre: 'Lucía Paz', rol: 'organizador', organizacion: 'vacia', etiqueta: 'Lucía', detalle: 'Sin eventos', icono: 'sparkles' },
];

/** Nombre de cada organización de demostración. */
export const ORGANIZACIONES_DEMO: Record<string, string> = { demo: 'Ferias del Oriente', vacia: 'Congresos Andinos' };

const NOMBRES = ['Ana', 'Carlos', 'Daniela', 'Jorge', 'Mariela', 'Rodrigo', 'Paola', 'Fernando', 'Gabriela', 'Luis', 'Camila', 'Diego', 'Verónica', 'Álvaro', 'Natalia', 'Sergio', 'Lorena', 'Pablo', 'Andrea', 'Raúl', 'Silvia', 'Mauricio', 'Carolina', 'Hugo', 'Fabiola', 'Iván', 'Claudia', 'Ronald', 'Patricia', 'Edwin'];
const APELLIDOS = ['Rojas', 'Vaca', 'Justiniano', 'Mamani', 'Quispe', 'Suárez', 'Gutiérrez', 'Flores', 'Peña', 'Áñez', 'Montaño', 'Rivero', 'Cuéllar', 'Arteaga', 'Salvatierra', 'Chávez', 'Ortiz', 'Terceros', 'Mercado', 'Velasco'];
const EMPRESAS = ['Cafés del Valle', 'Textiles Chiquitanos', 'Agro Semillas Oriente', 'Muebles Guarayos', 'Miel del Bosque', 'Cerámica Cotoca', 'Chocolates Amazonía', 'Software Pampa', null, null, null, null];

/** Generador repetible (misma semilla, mismos datos) para que las capturas no cambien. */
export function aleatorio(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

export type AsistenteDemo = { codigo: string; nombre: string; tipo: TipoEntrada; empresa: string | null; correo: string | null; consentimiento: boolean };

const TIPOS_REPARTO: TipoEntrada[] = ['general', 'general', 'general', 'general', 'general', 'general', 'vip', 'vip', 'expositor', 'expositor', 'prensa', 'staff', 'invitado'];

const sinTildes = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function asistentesDemo(cantidad: number, semilla: number, prefijo = 'A'): AsistenteDemo[] {
  const azar = aleatorio(semilla);
  const usados = new Set<string>();
  const lista: AsistenteDemo[] = [];
  for (let i = 1; lista.length < cantidad; i++) {
    const nombre = `${NOMBRES[Math.floor(azar() * NOMBRES.length)]} ${APELLIDOS[Math.floor(azar() * APELLIDOS.length)]}`;
    if (usados.has(nombre)) continue;
    usados.add(nombre);
    const tipo = TIPOS_REPARTO[Math.floor(azar() * TIPOS_REPARTO.length)];
    const empresa = tipo === 'expositor' ? EMPRESAS[Math.floor(azar() * 8)] : EMPRESAS[Math.floor(azar() * EMPRESAS.length)];
    const consentimiento = azar() < 0.6;
    const [n, a] = sinTildes(nombre).split(' ');
    lista.push({ codigo: `${prefijo}${String(i).padStart(4, '0')}`, nombre, tipo, empresa, correo: azar() < 0.7 ? `${n}.${a}@correo.bo` : null, consentimiento });
  }
  return lista;
}

export type EventoDemo = { nombre: string; codigo: string; lugar: string; dias: number; reingreso: boolean; maxReingresos: number; horaInicio: string; horaFin: string; puertas: string[]; asistentes: number; asistencia: number; favorito?: boolean };

/** `dias`: diferencia con hoy (0 = hoy, negativo = ya pasó). */
export const EVENTOS_DEMO: EventoDemo[] = [
  { nombre: 'Expo Emprende Oriente 2026', codigo: 'EXPO26', lugar: 'Pabellón Central, Santa Cruz', dias: 0, reingreso: true, maxReingresos: 2, horaInicio: '09:00', horaFin: '20:00', puertas: ['Puerta Norte', 'Puerta Sur', 'Acceso VIP'], asistentes: 140, asistencia: 0.62, favorito: true },
  { nombre: 'Congreso de Innovación Educativa', codigo: 'CIE26', lugar: 'Auditorio Universitario', dias: 9, reingreso: false, maxReingresos: 0, horaInicio: '08:30', horaFin: '18:00', puertas: ['Puerta principal', 'Puerta lateral'], asistentes: 60, asistencia: 0 },
  { nombre: 'Feria del Café y el Cacao', codigo: 'CAFE26', lugar: 'Plaza de Eventos Cotoca', dias: -12, reingreso: false, maxReingresos: 0, horaInicio: '10:00', horaFin: '19:00', puertas: ['Puerta principal'], asistentes: 80, asistencia: 0.81 },
];
