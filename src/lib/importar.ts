/**
 * Importación de inscritos desde CSV (HU-01). Lógica pura: lee el texto, valida cada fila y arma el plan
 * contra los asistentes que ya existen. Volver a importar actualiza sin duplicar (RP-01): la clave es el código.
 */
import { normalizarCodigo, siguienteCodigo, validarCodigoAsistente } from './qr';
import { leerTipo, type TipoEntrada } from './tipos';

export type FilaInscrito = { codigo: string; nombre: string; tipo: TipoEntrada; empresa: string | null; correo: string | null; consentimiento: boolean };
export type Rechazo = { fila: number; texto: string; motivo: string };
export type Existente = { codigo: string; nombre: string; tipo: string | null; empresa: string | null; correo: string | null; consentimiento: number };
export type Accion = 'nueva' | 'actualiza' | 'igual';
export type Plan = { filas: (FilaInscrito & { fila: number; accion: Accion })[]; rechazadas: Rechazo[]; codigosGenerados: boolean };

const COLUMNAS: Record<keyof FilaInscrito, string[]> = {
  codigo: ['codigo', 'cod', 'id', 'entrada', 'ticket', 'qr'],
  nombre: ['nombre', 'nombres', 'nombre completo', 'asistente', 'participante'],
  tipo: ['tipo', 'categoria', 'entrada tipo', 'tipo de entrada'],
  empresa: ['empresa', 'institucion', 'organizacion', 'stand'],
  correo: ['correo', 'email', 'e-mail', 'mail'],
  consentimiento: ['consentimiento', 'acepta datos', 'autoriza', 'acepta'],
};

const limpiar = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Separa una línea CSV respetando comillas («"Rojas, Ana"»). */
export function partirLinea(linea: string, separador: string): string[] {
  const celdas: string[] = [];
  let actual = '';
  let comillas = false;
  for (let i = 0; i < linea.length; i++) {
    const c = linea[i];
    if (c === '"') {
      if (comillas && linea[i + 1] === '"') {
        actual += '"';
        i++;
      } else comillas = !comillas;
    } else if (c === separador && !comillas) {
      celdas.push(actual.trim());
      actual = '';
    } else actual += c;
  }
  celdas.push(actual.trim());
  return celdas;
}

/** Punto y coma (Excel en español), coma o tabulación: el que más aparezca en la cabecera. */
export function detectarSeparador(cabecera: string): string {
  const cuenta = (s: string) => cabecera.split(s).length - 1;
  return [';', ',', '\t'].reduce((a, b) => (cuenta(b) > cuenta(a) ? b : a), ',');
}

const SI = ['si', '1', 'x', 'true', 'acepta', 'autoriza'];
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Lee el CSV y valida cada fila. Si no hay columna de código, se generan códigos nuevos. */
export function leerCsv(texto: string, codigosOcupados: string[] = []): { filas: (FilaInscrito & { fila: number })[]; rechazadas: Rechazo[]; codigosGenerados: boolean } | { error: string } {
  const lineas = texto.replace(/^\uFEFF/, '').split(/\r?\n/);
  const primera = lineas.findIndex((l) => l.trim());
  if (primera < 0) return { error: 'El archivo está vacío' };
  const separador = detectarSeparador(lineas[primera]);
  const cabecera = partirLinea(lineas[primera], separador).map(limpiar);
  const indice = (campo: keyof FilaInscrito) => cabecera.findIndex((c) => COLUMNAS[campo].includes(c));
  const col = { codigo: indice('codigo'), nombre: indice('nombre'), tipo: indice('tipo'), empresa: indice('empresa'), correo: indice('correo'), consentimiento: indice('consentimiento') };
  if (col.nombre < 0) return { error: 'Falta la columna «nombre» en la primera fila del archivo' };

  const filas: (FilaInscrito & { fila: number })[] = [];
  const rechazadas: Rechazo[] = [];
  const vistos = new Map<string, number>();
  const usados = [...codigosOcupados];
  for (let i = primera + 1; i < lineas.length; i++) {
    const linea = lineas[i];
    if (!linea.trim()) continue;
    const celdas = partirLinea(linea, separador);
    const celda = (j: number) => (j >= 0 ? (celdas[j] ?? '').trim() : '');
    const fila = i + 1;
    const rechazar = (motivo: string) => rechazadas.push({ fila, texto: linea.slice(0, 80), motivo });
    const nombre = celda(col.nombre).replace(/\s+/g, ' ');
    if (nombre.length < 2) {
      rechazar('Falta el nombre');
      continue;
    }
    if (nombre.length > 80) {
      rechazar('El nombre es demasiado largo (máximo 80 caracteres)');
      continue;
    }
    let codigo = normalizarCodigo(celda(col.codigo));
    if (col.codigo < 0 || !codigo) {
      if (col.codigo >= 0) {
        rechazar('Falta el código');
        continue;
      }
      codigo = siguienteCodigo(usados);
    }
    const errorCodigo = validarCodigoAsistente(codigo);
    if (errorCodigo) {
      rechazar(`Código no válido: ${errorCodigo.toLowerCase()}`);
      continue;
    }
    if (vistos.has(codigo)) {
      rechazar(`Código repetido en el archivo (ya está en la fila ${vistos.get(codigo)})`);
      continue;
    }
    const tipo = leerTipo(celda(col.tipo));
    if (!tipo) {
      rechazar(`Tipo de entrada desconocido: «${celda(col.tipo)}»`);
      continue;
    }
    const correo = celda(col.correo) || null;
    if (correo && !CORREO.test(correo)) {
      rechazar('Correo con formato no válido');
      continue;
    }
    vistos.set(codigo, fila);
    usados.push(codigo);
    filas.push({ fila, codigo, nombre, tipo, empresa: celda(col.empresa) || null, correo, consentimiento: SI.includes(limpiar(celda(col.consentimiento))) });
  }
  return { filas, rechazadas, codigosGenerados: col.codigo < 0 };
}

/** Compara con lo que ya hay: nueva, actualiza (cambió algún dato) o igual. */
export function planificar(leido: { filas: (FilaInscrito & { fila: number })[]; rechazadas: Rechazo[]; codigosGenerados: boolean }, existentes: Existente[]): Plan {
  const porCodigo = new Map(existentes.map((e) => [normalizarCodigo(e.codigo), e]));
  const filas = leido.filas.map((f) => {
    const e = porCodigo.get(f.codigo);
    if (!e) return { ...f, accion: 'nueva' as const };
    const igual = e.nombre === f.nombre && (e.tipo ?? 'general') === f.tipo && (e.empresa ?? null) === f.empresa && (e.correo ?? null) === f.correo && !!e.consentimiento === f.consentimiento;
    return { ...f, accion: igual ? ('igual' as const) : ('actualiza' as const) };
  });
  return { filas, rechazadas: leido.rechazadas, codigosGenerados: leido.codigosGenerados };
}

export function resumenPlan(plan: Plan): { nuevas: number; actualiza: number; iguales: number; rechazadas: number } {
  return {
    nuevas: plan.filas.filter((f) => f.accion === 'nueva').length,
    actualiza: plan.filas.filter((f) => f.accion === 'actualiza').length,
    iguales: plan.filas.filter((f) => f.accion === 'igual').length,
    rechazadas: plan.rechazadas.length,
  };
}

/** Planilla de ejemplo para descargar y llenar. */
export const PLANTILLA_CSV = 'codigo;nombre;tipo;empresa;correo;consentimiento\nA0001;Ana Rojas;General;;ana@correo.bo;si\nA0002;Carlos Vaca;Expositor;Cafés del Oriente;;no\n';
