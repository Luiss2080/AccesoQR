/** HTML del informe de asistencia en PDF (HU-05). Sin dependencias: se prueba en Jest. */
import { fechaCorta } from './fechas';
import { asistentesConConsentimiento, rangoHora, type AsistenteInforme, type Informe } from './informe';
import { nombreTipo } from './tipos';

export const escapar = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const ESTILO = `
  body { font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 0; padding: 28px; }
  .banda { background: linear-gradient(90deg, #7e22ce, #a855f7); color: #fff; border-radius: 18px; padding: 18px 22px; }
  .banda h1 { margin: 0; font-size: 22px; } .banda p { margin: 4px 0 0; opacity: .9; font-size: 13px; }
  h2 { font-size: 15px; border-left: 4px solid #a855f7; padding-left: 8px; margin: 22px 0 8px; }
  .kpis { display: flex; gap: 10px; margin-top: 14px; } .kpi { flex: 1; background: #f3e8ff; border-radius: 16px; padding: 12px; }
  .kpi b { display: block; font-size: 22px; color: #7e22ce; } .kpi span { font-size: 12px; color: #64748b; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0; padding: 6px 4px; }
  td { border-bottom: 1px solid #f1f5f9; padding: 7px 4px; } td.n, th.n { text-align: right; }
  .barra { height: 10px; border-radius: 999px; background: #a855f7; }
  .nota { background: #f1f5f9; border-radius: 12px; padding: 10px 14px; font-size: 12px; color: #475569; margin-top: 14px; }
  .pie { margin-top: 26px; color: #64748b; font-size: 11px; text-align: center; }
`;

export function htmlInforme(evento: { nombre: string; fecha: string; lugar: string | null }, informe: Informe, asistentes: AsistenteInforme[], conNombres: boolean, generado: string): string {
  const maximo = Math.max(1, ...informe.porHora.map((h) => h.ingresos + h.reingresos));
  const horas = informe.porHora
    .map((h) => `<tr><td>${rangoHora(h.hora)}</td><td style="width:45%"><div class="barra" style="width:${Math.round(((h.ingresos + h.reingresos) / maximo) * 100)}%"></div></td><td class="n">${h.ingresos}</td><td class="n">${h.reingresos}</td></tr>`)
    .join('');
  const tipos = informe.porTipo.map((t) => `<tr><td>${escapar(t.nombre)}</td><td class="n">${t.inscritos}</td><td class="n">${t.asistieron}</td><td class="n">${t.inscritos ? Math.round((t.asistieron / t.inscritos) * 100) : 0} %</td></tr>`).join('');
  const puertas = informe.porPuerta.map((p) => `<tr><td>${escapar(p.puerta)}</td><td class="n">${p.ingresos}</td></tr>`).join('');
  const lista = conNombres ? asistentesConConsentimiento(asistentes) : [];
  const personas = lista.map((a) => `<tr><td>${escapar(a.codigo)}</td><td>${escapar(a.nombre)}</td><td>${escapar(nombreTipo(a.tipo))}</td><td>${escapar(a.empresa ?? '')}</td></tr>`).join('');
  const cuerpo = `
    <div class="banda"><h1>${escapar(evento.nombre)}</h1><p>Informe de asistencia · ${fechaCorta(evento.fecha)}${evento.lugar ? ` · ${escapar(evento.lugar)}` : ''}</p></div>
    <div class="kpis">
      <div class="kpi"><b>${informe.asistieron}</b><span>asistieron</span></div>
      <div class="kpi"><b>${informe.inscritos}</b><span>inscritos</span></div>
      <div class="kpi"><b>${informe.tasa} %</b><span>tasa de asistencia</span></div>
      <div class="kpi"><b>${informe.horaPico != null ? rangoHora(informe.horaPico) : '—'}</b><span>hora pico</span></div>
    </div>
    <h2>Ingresos por hora</h2><table><tr><th>Hora</th><th></th><th class="n">Ingresos</th><th class="n">Reingresos</th></tr>${horas || '<tr><td colspan="4">Sin ingresos</td></tr>'}</table>
    <h2>Por tipo de entrada</h2><table><tr><th>Tipo</th><th class="n">Inscritos</th><th class="n">Asistieron</th><th class="n">Asistencia</th></tr>${tipos}</table>
    <h2>Por puerta</h2><table><tr><th>Puerta</th><th class="n">Ingresos</th></tr>${puertas || '<tr><td colspan="2">Sin ingresos</td></tr>'}</table>
    ${conNombres ? `<h2>Asistentes que autorizaron compartir sus datos (${lista.length})</h2><table><tr><th>Código</th><th>Nombre</th><th>Tipo</th><th>Empresa</th></tr>${personas || '<tr><td colspan="4">Nadie autorizó compartir sus datos</td></tr>'}</table>` : ''}
    <p class="nota">${conNombres ? 'Solo se listan las personas que dieron su consentimiento.' : 'Informe sin datos personales: solo cifras agregadas.'} Los totales se calculan desde los ingresos registrados en las puertas.</p>`;
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Informe de asistencia</title><style>${ESTILO}</style></head><body>${cuerpo}<p class="pie">Generado con AccesoQR el ${fechaCorta(generado)}.</p></body></html>`;
}

/** SVG del QR (para el PDF de la entrada): un cuadrado por módulo, con margen blanco. */
export function svgQR(d: string, tamano: number, px = 220): string {
  const m = 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${-m} ${-m} ${tamano + m * 2} ${tamano + m * 2}"><rect x="${-m}" y="${-m}" width="${tamano + m * 2}" height="${tamano + m * 2}" fill="#fff"/><path d="${d}" fill="#0f172a"/></svg>`;
}

/** Entrada imprimible con su QR, para mandarla al asistente o imprimirla en acreditación. */
export function htmlEntrada(d: { evento: string; fecha: string; lugar: string | null; nombre: string; tipo: string; codigo: string; qrSvg: string }): string {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Entrada ${escapar(d.codigo)}</title><style>${ESTILO}
  .entrada { max-width: 420px; margin: 0 auto; border: 2px dashed #d8b4fe; border-radius: 24px; padding: 22px; text-align: center; }
  .entrada h2 { border: none; padding: 0; font-size: 20px; margin: 14px 0 2px; } .codigo { font-size: 22px; font-weight: 800; letter-spacing: 2px; color: #7e22ce; }</style></head><body>
  <div class="banda"><h1>${escapar(d.evento)}</h1><p>${fechaCorta(d.fecha)}${d.lugar ? ` · ${escapar(d.lugar)}` : ''}</p></div>
  <div class="entrada" style="margin-top:18px">${d.qrSvg}<h2>${escapar(d.nombre)}</h2><p>${escapar(d.tipo)}</p><p class="codigo">${escapar(d.codigo)}</p>
  <p class="nota">Muestra este código en la puerta. Es personal: si se usa dos veces, la segunda lectura queda como alerta.</p></div>
  <p class="pie">Generado con AccesoQR.</p></body></html>`;
}
