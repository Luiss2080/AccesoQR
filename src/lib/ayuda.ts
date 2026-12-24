/** Preguntas frecuentes de la ayuda, agrupadas por tema. */
export type Pregunta = { pregunta: string; respuesta: string };
export type TemaAyuda = { clave: string; titulo: string; icono: 'qr-code' | 'warning' | 'cloud-upload' | 'document-text' | 'people'; preguntas: Pregunta[] };

export const AYUDA: TemaAyuda[] = [
  {
    clave: 'escaner',
    titulo: 'Escanear entradas',
    icono: 'qr-code',
    preguntas: [
      { pregunta: '¿Necesito internet para escanear?', respuesta: 'No. La lista de inscritos y la firma de cada entrada están en el teléfono: la puerta valida en menos de un segundo aunque no haya señal. Los ingresos quedan en la cola y se comparten con las otras puertas cuando vuelve la conexión.' },
      { pregunta: '¿Y si la cámara no funciona o no di permiso?', respuesta: 'Toca «Escribir código» en el escáner y escribe el código impreso en la entrada (por ejemplo A0012). Se valida igual que con la cámara. En el navegador siempre se usa el ingreso manual.' },
      { pregunta: '¿Qué significa cada color?', respuesta: 'Verde: puede pasar. Violeta: reingreso permitido o lectura repetida en el mismo instante. Naranja: la entrada ya se usó (o se acabaron sus reingresos). Rojo: código de otro evento, alterado o de alguien que no está inscrito.' },
      { pregunta: '¿Qué hago si alguien dice que ya entró y salió?', respuesta: 'Si el evento permite reingresos, la app lo deja pasar y lo cuenta como reingreso. Si no los permite, verás la hora y la puerta del primer ingreso: el organizador decide si lo deja pasar con «Registrar ingreso» desde la ficha del asistente.' },
    ],
  },
  {
    clave: 'repetidos',
    titulo: 'Entradas repetidas',
    icono: 'warning',
    preguntas: [
      { pregunta: '¿Cómo detecta una entrada compartida?', respuesta: 'Cada entrada tiene un código único. Si se vuelve a leer, la app muestra la hora y la puerta del primer ingreso y la guarda en Alertas para que el organizador la revise.' },
      { pregunta: '¿Por qué un código de otro evento se rechaza?', respuesta: 'El QR lleva el código del evento y una firma. Si el código es de otro evento o la firma no coincide (copiado o modificado), la puerta lo rechaza aunque el número de entrada exista.' },
    ],
  },
  {
    clave: 'puertas',
    titulo: 'Varias puertas',
    icono: 'cloud-upload',
    preguntas: [
      { pregunta: '¿Cómo se comparten los ingresos entre puertas?', respuesta: 'Con internet, cada puerta envía sus ingresos al servidor del evento y recibe los de las demás. Sin internet, en Sincronización toca «Compartir paquete» y pásalo a la otra puerta, que lo abre con «Recibir paquete».' },
      { pregunta: '¿Qué pasa si la misma entrada entró por dos puertas?', respuesta: 'Al juntar los datos se conserva el primer ingreso y el otro queda como alerta de conflicto entre puertas, con la hora y la puerta de cada uno.' },
    ],
  },
  {
    clave: 'informe',
    titulo: 'Inscritos e informe',
    icono: 'document-text',
    preguntas: [
      { pregunta: '¿Cómo cargo la lista sin teclear?', respuesta: 'En el evento toca «Importar inscritos» y elige un CSV con las columnas codigo, nombre, tipo, empresa, correo y consentimiento. Verás qué filas entran y cuáles se rechazan con su motivo. Volver a importar actualiza sin duplicar.' },
      { pregunta: '¿El informe incluye datos personales?', respuesta: 'Por defecto solo cifras: ingresos por hora, por tipo, por puerta y totales. Si activas «Incluir nombres», solo aparecen las personas que aceptaron compartir sus datos.' },
    ],
  },
  {
    clave: 'equipo',
    titulo: 'Equipo de puertas',
    icono: 'people',
    preguntas: [
      { pregunta: '¿Qué puede hacer un portero?', respuesta: 'Escanea entradas, registra ingresos manuales, ve la lista de asistentes y sincroniza su puerta. No crea eventos, no importa listas, no borra ni ve el informe: eso queda para el organizador.' },
      { pregunta: 'Olvidé mi contraseña', respuesta: 'Si eres portero, pídele al organizador que te ponga una nueva desde «Equipo de puertas». Si eres el organizador, crea una cuenta nueva y restaura tu respaldo desde Cuenta.' },
    ],
  },
];

/** Busca en preguntas y respuestas sin importar tildes ni mayúsculas. */
export function buscarAyuda(texto: string, temas: TemaAyuda[] = AYUDA): TemaAyuda[] {
  const limpio = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = limpio(texto.trim());
  if (!q) return temas;
  return temas.map((t) => ({ ...t, preguntas: t.preguntas.filter((p) => limpio(p.pregunta + ' ' + p.respuesta).includes(q)) })).filter((t) => t.preguntas.length);
}
