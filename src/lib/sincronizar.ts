/**
 * Sincronización entre puertas (HU-03). Cada puerta guarda sus ingresos con un identificador único (uid) y
 * los comparte por el servidor o con un archivo de puerta. Al juntar, si una entrada sin reingreso aparece en
 * dos puertas, se conserva el primer ingreso (RP-03) y el otro queda como conflicto. Todas las puertas aplican
 * la misma regla, así terminan con los mismos datos aunque se junten en distinto orden.
 */
export type IngresoSync = { uid: string; codigo: string; puerta: string; fecha: string; dispositivo: string; tipo: 'ingreso' | 'reingreso' };
export type Conflicto = { codigo: string; conservado: IngresoSync; descartado: IngresoSync };
export type Fusion = {
  /** Ingresos de otras puertas que hay que guardar. */
  nuevos: IngresoSync[];
  /** uid de ingresos locales que pierden contra uno anterior de otra puerta. */
  quitar: string[];
  /** Ingresos locales que cambian de tipo (ingreso ↔ reingreso) por el orden real. */
  retipar: { uid: string; tipo: 'ingreso' | 'reingreso' }[];
  conflictos: Conflicto[];
};

const antes = (a: IngresoSync, b: IngresoSync) => (a.fecha === b.fecha ? (a.uid < b.uid ? -1 : 1) : a.fecha < b.fecha ? -1 : 1);

export function fusionar(locales: IngresoSync[], remotos: IngresoSync[], reingreso: boolean): Fusion {
  const localPorUid = new Map(locales.map((i) => [i.uid, i]));
  const todos = new Map<string, IngresoSync>(locales.map((i) => [i.uid, i]));
  for (const r of remotos) if (!todos.has(r.uid)) todos.set(r.uid, r);

  const porCodigo = new Map<string, IngresoSync[]>();
  for (const i of todos.values()) porCodigo.set(i.codigo, [...(porCodigo.get(i.codigo) ?? []), i]);

  const fusion: Fusion = { nuevos: [], quitar: [], retipar: [], conflictos: [] };
  for (const [codigo, lista] of porCodigo) {
    lista.sort(antes);
    const quedan = reingreso ? lista : lista.slice(0, 1);
    if (!reingreso) {
      for (const otro of lista.slice(1)) {
        fusion.conflictos.push({ codigo, conservado: lista[0], descartado: otro });
        if (localPorUid.has(otro.uid)) fusion.quitar.push(otro.uid);
      }
    }
    quedan.forEach((i, n) => {
      const tipo = n === 0 ? 'ingreso' : 'reingreso';
      const local = localPorUid.get(i.uid);
      if (!local) fusion.nuevos.push({ ...i, tipo });
      else if (local.tipo !== tipo) fusion.retipar.push({ uid: i.uid, tipo });
    });
  }
  return fusion;
}

/** Archivo que una puerta comparte con las otras cuando no hay internet (por cable, Bluetooth o mensajería). */
export const FORMATO_PAQUETE = 'accesoqr-puerta';
export type Paquete = { formato: typeof FORMATO_PAQUETE; version: 1; evento: string; dispositivo: string; creado: string; ingresos: IngresoSync[] };

export function crearPaquete(evento: string, dispositivo: string, ingresos: IngresoSync[], ahora = new Date()): Paquete {
  return { formato: FORMATO_PAQUETE, version: 1, evento, dispositivo, creado: ahora.toISOString(), ingresos };
}

const esIngreso = (i: unknown): i is IngresoSync => {
  const x = i as Record<string, unknown>;
  return !!x && typeof x.uid === 'string' && typeof x.codigo === 'string' && typeof x.puerta === 'string' && typeof x.fecha === 'string' && typeof x.dispositivo === 'string' && (x.tipo === 'ingreso' || x.tipo === 'reingreso') && !Number.isNaN(Date.parse(x.fecha));
};

/** Lee un archivo de puerta; avisa si es de otro evento o si está dañado. */
export function leerPaquete(texto: string, eventoActual: string): Paquete {
  let datos: Partial<Paquete>;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error('El archivo no es un paquete de puerta de AccesoQR');
  }
  if (!datos || datos.formato !== FORMATO_PAQUETE || !Array.isArray(datos.ingresos)) throw new Error('El archivo no es un paquete de puerta de AccesoQR');
  if (datos.evento !== eventoActual) throw new Error(`El paquete es del evento ${datos.evento}, no de ${eventoActual}. Un código de otro evento se rechaza.`);
  if (!datos.ingresos.every(esIngreso)) throw new Error('El paquete tiene ingresos dañados; pide que lo vuelvan a generar');
  return datos as Paquete;
}

/** Identificador de ingreso que no se repite entre teléfonos. */
export function nuevoUid(dispositivo: string, ahora = Date.now()): string {
  return `${dispositivo}-${ahora.toString(36)}-${Math.floor(Math.random() * 0xffffff).toString(36)}`;
}

/** Espera antes de reintentar un envío fallido: 5 s, 15 s, 45 s… hasta 5 minutos. */
export function esperaReintento(fallos: number): number {
  return Math.min(5000 * 3 ** Math.max(0, fallos - 1), 300000);
}
