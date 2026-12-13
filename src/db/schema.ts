// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final.
export const MIGRACIONES: string[] = [
  `CREATE TABLE eventos (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, fecha TEXT NOT NULL, origen_id TEXT);
CREATE TABLE asistentes (id INTEGER PRIMARY KEY AUTOINCREMENT, evento_id INTEGER NOT NULL REFERENCES eventos(id) ON DELETE CASCADE, nombre TEXT NOT NULL, codigo TEXT NOT NULL, ingreso_en TEXT, UNIQUE (evento_id, codigo));
CREATE TABLE sync_pendiente (id INTEGER PRIMARY KEY AUTOINCREMENT, asistente_id INTEGER NOT NULL REFERENCES asistentes(id) ON DELETE CASCADE, fecha_hora TEXT NOT NULL, enviado INTEGER NOT NULL DEFAULT 0);
CREATE TRIGGER ingreso_a_la_cola AFTER UPDATE OF ingreso_en ON asistentes WHEN NEW.ingreso_en IS NOT NULL BEGIN INSERT INTO sync_pendiente (asistente_id, fecha_hora) VALUES (NEW.id, NEW.ingreso_en); END;`,
];

export const TABLAS = ['eventos', 'asistentes', 'sync_pendiente'] as const;
