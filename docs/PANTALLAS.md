# Pantallas — AccesoQR

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/importar-inscritos.tsx  (HU-01, propuesta)
├── app/lectura-qr-sin-conexion.tsx  (HU-02, propuesta)
├── app/sincronizacion-entre-puertas.tsx  (HU-03, propuesta)
├── app/deteccion-repetidos.tsx  (HU-04, propuesta)
└── app/informe-asistencia.tsx  (HU-05, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Importar inscritos — `app/importar-inscritos.tsx`

**Qué muestra:** Importación con vista previa.

**Objetivo:** cargar la lista sin teclear.

```
┌──────────────────────────────┐
│ ← Importar inscritos         │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** elijo un CSV → veo filas cargadas y rechazadas con motivo.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Volver a importar actualiza sin duplicar.» |

### HU-02 Lectura QR sin conexión — `app/lectura-qr-sin-conexion.tsx`

**Qué muestra:** Escáner a pantalla completa con sonido.

**Objetivo:** no frenar la fila sin internet.

```
┌──────────────────────────────┐
│ ← Lectura QR sin conexión    │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** escaneo un código → veo válido o inválido en menos de un segundo.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un código de otro evento se rechaza.» |

### HU-03 Sincronización entre puertas — `app/sincronizacion-entre-puertas.tsx`

**Qué muestra:** Estado de sincronización.

**Objetivo:** compartir los ingresos entre puertas.

```
┌──────────────────────────────┐
│ ← Sincronización entre puert │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** una puerta recupera conexión → envía sus ingresos y recibe los de otras.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un ingreso repetido entre puertas conserva el primero.» |
| Sin conexión | «Sin conexión. Se enviará cuando vuelva internet.» |

### HU-04 Detección de repetidos — `app/deteccion-repetidos.tsx`

**Qué muestra:** Pantalla de alerta.

**Objetivo:** evitar entradas compartidas.

```
┌──────────────────────────────┐
│ ← Detección de repetidos     │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** se escanea un código ya usado → veo hora y puerta del primer ingreso.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un evento con reingreso permitido no alerta igual.» |

### HU-05 Informe de asistencia — `app/informe-asistencia.tsx`

**Qué muestra:** Informe en PDF y CSV.

**Objetivo:** entregar resultados a auspiciadores.

```
┌──────────────────────────────┐
│ ← Informe de asistencia      │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** genero el informe → muestra ingresos por hora, tipo y total.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «No incluye datos personales sin consentimiento.» |

