/**
 * Servidor mínimo de sincronización entre puertas de AccesoQR (HU-03). Sin dependencias: solo Node 20+.
 *
 *   ACCESOQR_TOKEN=una-clave-larga PORT=8787 node servidor/servidor.js
 *
 * Guarda los ingresos de cada evento en servidor/datos/<EVENTO>.json, sin datos personales (solo código de
 * entrada, puerta, hora y teléfono). Cada puerta envía los suyos y recibe los de las demás desde su cursor.
 * La regla «un ingreso repetido entre puertas conserva el primero» (RP-03) la aplica cada teléfono al juntar.
 */
const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const MAX_CUERPO = 2 * 1024 * 1024;
const EVENTO = /^[A-Z0-9]{3,12}$/;

function crearAlmacen(carpeta) {
  fs.mkdirSync(carpeta, { recursive: true });
  const archivo = (evento) => path.join(carpeta, `${evento}.json`);
  return {
    leer(evento) {
      try {
        return JSON.parse(fs.readFileSync(archivo(evento), 'utf8'));
      } catch {
        return { ingresos: [] };
      }
    },
    guardar(evento, datos) {
      const temporal = `${archivo(evento)}.tmp`;
      fs.writeFileSync(temporal, JSON.stringify(datos));
      fs.renameSync(temporal, archivo(evento));
    },
  };
}

const valido = (i) =>
  i && typeof i.uid === 'string' && i.uid.length <= 80 && typeof i.codigo === 'string' && i.codigo.length <= 40 && typeof i.puerta === 'string' && i.puerta.length <= 60 && typeof i.dispositivo === 'string' && (i.tipo === 'ingreso' || i.tipo === 'reingreso') && !Number.isNaN(Date.parse(i.fecha));

/** Junta lo recibido (sin repetir uid) y devuelve lo de otros teléfonos desde el cursor. */
function sincronizar(almacen, cuerpo) {
  const { evento, dispositivo, desde = 0, ingresos = [] } = cuerpo;
  if (typeof evento !== 'string' || !EVENTO.test(evento)) return { estado: 400, datos: { error: 'Evento no válido' } };
  if (typeof dispositivo !== 'string' || !dispositivo) return { estado: 400, datos: { error: 'Falta el dispositivo' } };
  if (!Array.isArray(ingresos) || !ingresos.every(valido)) return { estado: 400, datos: { error: 'Ingresos no válidos' } };
  const guardado = almacen.leer(evento);
  const vistos = new Set(guardado.ingresos.map((i) => i.uid));
  let recibidos = 0;
  for (const i of ingresos) {
    if (vistos.has(i.uid)) continue;
    vistos.add(i.uid);
    guardado.ingresos.push({ uid: i.uid, codigo: i.codigo, puerta: i.puerta, fecha: i.fecha, dispositivo: i.dispositivo, tipo: i.tipo, seq: guardado.ingresos.length + 1 });
    recibidos++;
  }
  if (recibidos) almacen.guardar(evento, guardado);
  const otros = guardado.ingresos.filter((i) => i.seq > Number(desde) && i.dispositivo !== dispositivo).map(({ seq: _seq, ...i }) => i);
  return { estado: 200, datos: { recibidos, ingresos: otros, cursor: guardado.ingresos.length } };
}

/** Compara la clave en tiempo constante (no da pistas por el tiempo de respuesta). */
function claveCorrecta(cabecera, token) {
  const a = Buffer.from(String(cabecera || ''));
  const b = Buffer.from(`Bearer ${token}`);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function crearServidor({ token, carpeta }) {
  if (!token || token.length < 16) throw new Error('Define ACCESOQR_TOKEN con al menos 16 caracteres');
  const almacen = crearAlmacen(carpeta);
  return http.createServer((req, res) => {
    const responder = (estado, datos) => {
      res.writeHead(estado, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS' });
      res.end(JSON.stringify(datos));
    };
    if (req.method === 'OPTIONS') return responder(204, {});
    if (req.method === 'GET' && req.url === '/api/salud') return responder(200, { ok: true });
    if (req.method !== 'POST' || req.url !== '/api/sincronizar') return responder(404, { error: 'No encontrado' });
    if (!claveCorrecta(req.headers.authorization, token)) return responder(401, { error: 'Clave de acceso incorrecta' });
    let texto = '';
    req.on('data', (parte) => {
      texto += parte;
      if (texto.length > MAX_CUERPO) req.destroy();
    });
    req.on('end', () => {
      try {
        const r = sincronizar(almacen, JSON.parse(texto || '{}'));
        responder(r.estado, r.datos);
      } catch {
        responder(400, { error: 'Cuerpo no válido' });
      }
    });
  });
}

module.exports = { crearServidor, sincronizar, crearAlmacen, claveCorrecta };

if (require.main === module) {
  const puerto = Number(process.env.PORT) || 8787;
  crearServidor({ token: process.env.ACCESOQR_TOKEN, carpeta: path.join(__dirname, 'datos') }).listen(puerto, () => console.log(`AccesoQR sincronización en el puerto ${puerto}`));
}
