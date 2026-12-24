/** Notificaciones de la campana, calculadas desde los datos (sin servidor). Lógica pura con pruebas. */
import { diasEntre } from './fechas';

export type AvisoApp = {
  /** Clave estable: si cambia el dato, cambia la clave y el aviso vuelve a quedar sin leer. */
  clave: string;
  titulo: string;
  texto: string;
  icono: 'warning' | 'cloud-upload' | 'calendar' | 'document-text' | 'chatbox-ellipses' | 'people';
  tono: 'alerta' | 'marca' | 'aviso' | 'exito';
  ruta: string;
};

export type DatosAvisos = {
  hoy: string;
  eventos: { id: number; nombre: string; fecha: string; alertas: number; pendientes: number; inscritos: number }[];
  importaciones: { id: number; evento: string; rechazadas: number; fecha: string }[];
  reclamos: { id: number; tema: string; estado: string; actualizado_en: string; nota: string | null }[];
  avisarAlertas: boolean;
};

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

export function generarAvisos(d: DatosAvisos): AvisoApp[] {
  const avisos: AvisoApp[] = [];
  for (const e of d.eventos) {
    if (d.avisarAlertas && e.alertas > 0) {
      avisos.push({ clave: `alertas:${e.id}:${e.alertas}`, titulo: `${plural(e.alertas, 'alerta', 'alertas')} sin revisar`, texto: `${e.nombre}: entradas repetidas o códigos rechazados en las puertas.`, icono: 'warning', tono: 'alerta', ruta: `/deteccion-repetidos?evento=${e.id}` });
    }
    if (e.pendientes >= 10) {
      avisos.push({ clave: `cola:${e.id}:${Math.floor(e.pendientes / 10)}`, titulo: `${plural(e.pendientes, 'ingreso', 'ingresos')} sin compartir`, texto: `${e.nombre}: sincroniza para que las otras puertas los vean.`, icono: 'cloud-upload', tono: 'aviso', ruta: '/sincronizacion-entre-puertas' });
    }
    const dias = diasEntre(d.hoy, e.fecha);
    if (dias >= 0 && dias <= 3) {
      const cuando = dias === 0 ? 'es hoy' : dias === 1 ? 'es mañana' : `es en ${dias} días`;
      avisos.push({ clave: `evento:${e.id}:${e.fecha}`, titulo: `${e.nombre} ${cuando}`, texto: e.inscritos ? `${plural(e.inscritos, 'inscrito', 'inscritos')}. Revisa las puertas y el equipo.` : 'Todavía no tiene inscritos: importa la lista.', icono: e.inscritos ? 'calendar' : 'people', tono: 'marca', ruta: `/detalle/${e.id}` });
    }
  }
  for (const i of d.importaciones) {
    if (i.rechazadas > 0 && diasEntre(i.fecha.slice(0, 10), d.hoy) <= 7) {
      avisos.push({ clave: `importacion:${i.id}`, titulo: `${plural(i.rechazadas, 'fila rechazada', 'filas rechazadas')} al importar`, texto: `${i.evento}: corrige el archivo y vuelve a importarlo; no se duplica nada.`, icono: 'document-text', tono: 'aviso', ruta: '/importar-inscritos' });
    }
  }
  for (const r of d.reclamos) {
    if (r.estado !== 'abierto' && r.nota) {
      avisos.push({ clave: `reclamo:${r.id}:${r.estado}:${r.actualizado_en}`, titulo: r.estado === 'resuelto' ? 'Reclamo resuelto' : 'Reclamo en revisión', texto: `${r.tema}: ${r.nota}`, icono: 'chatbox-ellipses', tono: r.estado === 'resuelto' ? 'exito' : 'marca', ruta: '/reclamos' });
    }
  }
  return avisos;
}
