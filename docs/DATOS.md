# Modelo de datos — AccesoQR

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `eventos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| fecha | TEXT | Fecha en formato ISO 8601 |
| origen_id | INTEGER | Referencia a la tabla relacionada |

### `asistentes`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| evento_id | INTEGER | Referencia a la tabla relacionada |
| nombre | TEXT | Texto |
| codigo | TEXT | Texto |
| ingreso_en | TEXT | Fecha en formato ISO 8601 |

### `sync_pendiente`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| asistente_id | INTEGER | Referencia a la tabla relacionada |
| fecha_hora | TEXT | Fecha en formato ISO 8601 |
| enviado | INTEGER | Número |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, comparalo con las tablas actuales: si un concepto ya existe con otro nombre, reutilizalo en lugar de duplicarlo, y definí las referencias y valores por defecto.

### HU-01 Importar inscritos

Columnas nuevas en `asistentes`:

```sql
ALTER TABLE asistentes ADD COLUMN tipo TEXT;
```

- `tipo`: texto.

Regla a respetar: Volver a importar actualiza sin duplicar.

### HU-02 Lectura QR sin conexión

Tabla nueva `ingresos`:

```sql
CREATE TABLE ingresos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asistente_id INTEGER,
  puerta TEXT,
  fecha TEXT
);
```

- `asistente_id`: referencia a la tabla relacionada.
- `puerta`: texto.
- `fecha`: fecha en formato iso 8601.

Regla a respetar: Un código de otro evento se rechaza.

### HU-03 Sincronización entre puertas

Tabla nueva `cola`:

```sql
CREATE TABLE cola (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ingreso_id INTEGER,
  enviado_en INTEGER
);
```

- `ingreso_id`: referencia a la tabla relacionada.
- `enviado_en`: fecha en formato iso 8601.

Regla a respetar: Un ingreso repetido entre puertas conserva el primero.

### HU-04 Detección de repetidos

No agrega tablas: se resuelve con una consulta sobre ingresos.

### HU-05 Informe de asistencia

No agrega tablas: se resuelve con una consulta sobre ingresos.

## 3. Integridad y validaciones
- RP-01: Volver a importar actualiza sin duplicar. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: Un código de otro evento se rechaza. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: Un ingreso repetido entre puertas conserva el primero. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: Un evento con reingreso permitido no alerta igual. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: No incluye datos personales sin consentimiento. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
