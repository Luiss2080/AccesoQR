// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final;
// nunca edites uno ya publicado.
export const MIGRACIONES: string[] = [
  `CREATE TABLE eventos (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, fecha TEXT NOT NULL, origen_id TEXT);
CREATE TABLE asistentes (id INTEGER PRIMARY KEY AUTOINCREMENT, evento_id INTEGER NOT NULL REFERENCES eventos(id) ON DELETE CASCADE, nombre TEXT NOT NULL, codigo TEXT NOT NULL, ingreso_en TEXT, UNIQUE (evento_id, codigo));
CREATE TABLE sync_pendiente (id INTEGER PRIMARY KEY AUTOINCREMENT, asistente_id INTEGER NOT NULL REFERENCES asistentes(id) ON DELETE CASCADE, fecha_hora TEXT NOT NULL, enviado INTEGER NOT NULL DEFAULT 0);
CREATE TRIGGER ingreso_a_la_cola AFTER UPDATE OF ingreso_en ON asistentes WHEN NEW.ingreso_en IS NOT NULL BEGIN INSERT INTO sync_pendiente (asistente_id, fecha_hora) VALUES (NEW.id, NEW.ingreso_en); END;`,
  // v2: evento con código, clave de firma y reingresos (HU-02, HU-04); tipo, empresa, correo y consentimiento
  // del asistente (HU-01, RP-05); puertas; ingresos con uid para juntar puertas (HU-03); cola de envío;
  // lecturas (todo lo que pasó por el escáner, incluidas las alertas); importaciones; ajustes, avisos y reclamos.
  // Los ingresos de la versión base (asistentes.ingreso_en) se pasan a la tabla nueva.
  `DROP TRIGGER IF EXISTS ingreso_a_la_cola;
ALTER TABLE eventos ADD COLUMN lugar TEXT;
ALTER TABLE eventos ADD COLUMN codigo TEXT;
ALTER TABLE eventos ADD COLUMN clave TEXT;
ALTER TABLE eventos ADD COLUMN reingreso INTEGER NOT NULL DEFAULT 0;
ALTER TABLE eventos ADD COLUMN max_reingresos INTEGER NOT NULL DEFAULT 0;
ALTER TABLE eventos ADD COLUMN hora_inicio TEXT;
ALTER TABLE eventos ADD COLUMN hora_fin TEXT;
ALTER TABLE eventos ADD COLUMN favorito INTEGER NOT NULL DEFAULT 0;
ALTER TABLE eventos ADD COLUMN creado_en TEXT;
ALTER TABLE asistentes ADD COLUMN tipo TEXT NOT NULL DEFAULT 'general';
ALTER TABLE asistentes ADD COLUMN empresa TEXT;
ALTER TABLE asistentes ADD COLUMN correo TEXT;
ALTER TABLE asistentes ADD COLUMN consentimiento INTEGER NOT NULL DEFAULT 0;
ALTER TABLE asistentes ADD COLUMN actualizado_en TEXT;
UPDATE eventos SET codigo = 'EV' || id WHERE codigo IS NULL;
UPDATE eventos SET clave = lower(hex(randomblob(16))) WHERE clave IS NULL;
CREATE TABLE IF NOT EXISTS puertas (id INTEGER PRIMARY KEY AUTOINCREMENT, evento_id INTEGER NOT NULL REFERENCES eventos(id) ON DELETE CASCADE, nombre TEXT NOT NULL, UNIQUE (evento_id, nombre));
CREATE TABLE IF NOT EXISTS ingresos (id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT NOT NULL UNIQUE, evento_id INTEGER NOT NULL REFERENCES eventos(id) ON DELETE CASCADE, asistente_id INTEGER NOT NULL REFERENCES asistentes(id) ON DELETE CASCADE, puerta TEXT NOT NULL, fecha TEXT NOT NULL, tipo TEXT NOT NULL DEFAULT 'ingreso', dispositivo TEXT NOT NULL, origen TEXT NOT NULL DEFAULT 'local', registrado_por TEXT);
CREATE TABLE IF NOT EXISTS cola (id INTEGER PRIMARY KEY AUTOINCREMENT, ingreso_id INTEGER NOT NULL UNIQUE REFERENCES ingresos(id) ON DELETE CASCADE, enviado_en TEXT);
CREATE TABLE IF NOT EXISTS lecturas (id INTEGER PRIMARY KEY AUTOINCREMENT, evento_id INTEGER NOT NULL REFERENCES eventos(id) ON DELETE CASCADE, asistente_id INTEGER REFERENCES asistentes(id) ON DELETE SET NULL, codigo TEXT NOT NULL, resultado TEXT NOT NULL, detalle TEXT NOT NULL, puerta TEXT NOT NULL, fecha TEXT NOT NULL, revisada INTEGER NOT NULL DEFAULT 0, registrado_por TEXT);
CREATE TABLE IF NOT EXISTS importaciones (id INTEGER PRIMARY KEY AUTOINCREMENT, evento_id INTEGER NOT NULL REFERENCES eventos(id) ON DELETE CASCADE, archivo TEXT NOT NULL, nuevas INTEGER NOT NULL, actualizadas INTEGER NOT NULL, rechazadas INTEGER NOT NULL, fecha TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS avisos_leidos (clave TEXT PRIMARY KEY, leido_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reclamos (id INTEGER PRIMARY KEY AUTOINCREMENT, tema TEXT NOT NULL, detalle TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'abierto', creado_en TEXT NOT NULL, actualizado_en TEXT NOT NULL, nota TEXT);
INSERT OR IGNORE INTO puertas (evento_id, nombre) SELECT id, 'Puerta principal' FROM eventos;
INSERT OR IGNORE INTO ingresos (uid, evento_id, asistente_id, puerta, fecha, tipo, dispositivo, origen) SELECT 'base-' || a.id, a.evento_id, a.id, 'Puerta principal', a.ingreso_en, 'ingreso', 'base', 'local' FROM asistentes a WHERE a.ingreso_en IS NOT NULL;
INSERT OR IGNORE INTO cola (ingreso_id) SELECT i.id FROM ingresos i WHERE i.dispositivo = 'base';
CREATE UNIQUE INDEX IF NOT EXISTS idx_eventos_codigo ON eventos (codigo);
CREATE INDEX IF NOT EXISTS idx_asistentes_evento ON asistentes (evento_id, nombre);
CREATE INDEX IF NOT EXISTS idx_ingresos_asistente ON ingresos (asistente_id, fecha);
CREATE INDEX IF NOT EXISTS idx_ingresos_evento ON ingresos (evento_id, fecha);
CREATE INDEX IF NOT EXISTS idx_lecturas_evento ON lecturas (evento_id, fecha);
CREATE INDEX IF NOT EXISTS idx_lecturas_resultado ON lecturas (evento_id, resultado, revisada);
CREATE INDEX IF NOT EXISTS idx_reclamos_estado ON reclamos (estado, creado_en);`,
];

/** Tablas de datos de una organización, en orden de inserción (respaldo y restauración). */
export const TABLAS = ['eventos', 'asistentes', 'puertas', 'ingresos', 'cola', 'lecturas', 'importaciones', 'ajustes', 'avisos_leidos', 'reclamos'] as const;

/** Base de cuentas: usuarios con rol y la sesión recordada. */
export const MIGRACIONES_CUENTAS: string[] = [
  `CREATE TABLE IF NOT EXISTS usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario TEXT NOT NULL UNIQUE COLLATE NOCASE, nombre TEXT NOT NULL, rol TEXT NOT NULL, organizacion TEXT NOT NULL, sal TEXT NOT NULL, clave_hash TEXT NOT NULL, activo INTEGER NOT NULL DEFAULT 1, creado_en TEXT NOT NULL, avatar TEXT, puerta TEXT);
CREATE TABLE IF NOT EXISTS sesion (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);`,
];
