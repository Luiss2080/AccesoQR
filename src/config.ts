import type { Config } from './lib/modelo';

// Formularios y consultas propios de esta app.
export const config: Config = {
  uno: "evento",
  resumen: {"etiqueta":"Ingresaron","dinero":false,"sql":"SELECT COUNT(ingreso_en) AS v FROM asistentes WHERE evento_id = ?"},
  campos: [{"etiqueta":"Nombre del evento","tipo":"texto"},{"etiqueta":"Fecha (AAAA-MM-DD)","tipo":"fecha"}],
  insertar: [{"sql":"INSERT INTO eventos (nombre, fecha) VALUES (?, ?)","args":[0,1]}],
  listar: "SELECT id, nombre AS titulo, fecha AS detalle FROM eventos ORDER BY fecha DESC",
  secciones: [{"titulo":"Registrar ingreso","campos":[{"etiqueta":"Código del asistente","tipo":"texto"}],"insertar":{"sql":"UPDATE asistentes SET ingreso_en = datetime('now','localtime') WHERE evento_id = ? AND codigo = ? AND ingreso_en IS NULL","args":["id",0]},"listar":"SELECT id, nombre AS titulo, 'Ingresó ' || ingreso_en AS detalle FROM asistentes WHERE evento_id = ? AND ingreso_en IS NOT NULL ORDER BY ingreso_en DESC"},{"titulo":"Lista de asistentes","campos":[{"etiqueta":"Nombre","tipo":"texto"},{"etiqueta":"Código","tipo":"texto"}],"insertar":{"sql":"INSERT INTO asistentes (evento_id, nombre, codigo) VALUES (?, ?, ?)","args":["id",0,1]},"listar":"SELECT id, nombre AS titulo, 'Código ' || codigo AS detalle FROM asistentes WHERE evento_id = ? ORDER BY nombre"}],
};
