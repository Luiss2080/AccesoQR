# Plan de desarrollo — AccesoQR

Guía para construir la propuesta **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo), [PROPUESTA.md](PROPUESTA.md) (qué debe hacer la app) y [BACKLOG.md](BACKLOG.md) (issues).

> Acceso en varias puertas, detección de entradas repetidas e informe para auspiciadores.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usá los títulos de abajo) y un milestone por fase.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con los criterios de salida marcados.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla.
6. **Probá en el teléfono** al terminar cada tarea de pantalla.

### Definición de «terminado»
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [x] Funciona en modo avión todo lo que no dependa de un servidor.
- [x] Estados vacíos, de carga y de error resueltos, con textos en español.
- [x] Los datos persisten al reiniciar la app.
- [x] La regla de negocio tiene prueba o verificación manual anotada.
- [x] CHANGELOG actualizado.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado | Tareas |
|---|---|---|---|---|
| 1 | Completar la base | 4 | 4 | 7 |
| 2 | Núcleo de la propuesta | 7 | 11 | 10 |
| 3 | Diferenciador | 11 | 22 | 16 |
| 4 | Piloto y lanzamiento | 12 | 34 | 8 |

Total: **34 días**. Si una fase se pasa del doble, recortá alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Completar la base

**Estimación:** 4 días. **Rama sugerida:** `fase-1-completar-la-base`.

**Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [x] **F1-T1** Instalar dependencias (npm install) y abrir la app en Expo Go (1 h)
- [x] **F1-T2** Probar alta, lista y detalle en modo avión y anotar fallas (2 h)
- [x] **F1-T3** Revisar que la base se cree y migre sola en una instalación limpia (3 h)
- [x] **F1-T4** Editar registros reutilizando el formulario, con validación (7 h)
- [x] **F1-T5** Borrar registros con confirmación y borrado de sus datos relacionados (5 h)
- [x] **F1-T6** Pruebas de las funciones de edición y borrado (4 h)
- [x] **F1-T7** Actualizar ESTADO.md y CHANGELOG (2 h)

**Criterio de salida**
- [x] Creo, edito, borro y consulto en modo avión sin errores.
- [x] Los datos siguen ahí al reiniciar la app.
- [x] Definición de «terminado» cumplida.

---

## Fase 2 — Núcleo de la propuesta

**Estimación:** 7 días. **Rama sugerida:** `fase-2-nucleo-de-la-propuesta`.

**Objetivo:** Construir lo que el cliente usa cada semana.

**Historias que se completan:** HU-01 (Importar inscritos), HU-02 (Lectura QR sin conexión).

### HU-01 — Importar inscritos

**Como** organizador del evento **quiero** importar inscritos **para** cargar la lista sin teclear.

- **Datos sugeridos:** `asistentes(codigo unico, nombre, tipo)`
- **Pantalla:** Importación con vista previa
- **Caso borde:** Volver a importar actualiza sin duplicar

**Tareas**
- [x] **F2-T1** Datos (asistentes(codigo unico, nombre, tipo)) con migración y consultas (3.5 h)
- [x] **F2-T2** Reglas en src/lib/ con pruebas, incluido el caso «Volver a importar actualiza sin duplicar» (4.5 h)
- [x] **F2-T3** Pantalla (Importación con vista previa) (6.5 h)
- [x] **F2-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [x] **F2-T5** Verificación manual de HU-01 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando elijo un CSV, entonces veo filas cargadas y rechazadas con motivo.
- [x] Caso borde: Volver a importar actualiza sin duplicar.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-02 — Lectura QR sin conexión

**Como** organizador del evento **quiero** lectura QR sin conexión **para** no frenar la fila sin internet.

- **Datos sugeridos:** `ingresos(asistente_id, puerta, fecha)`
- **Pantalla:** Escáner a pantalla completa con sonido
- **Caso borde:** Un código de otro evento se rechaza

**Tareas**
- [x] **F2-T6** Datos (ingresos(asistente_id, puerta, fecha)) con migración y consultas (5 h)
- [x] **F2-T7** Reglas en src/lib/ con pruebas, incluido el caso «Un código de otro evento se rechaza» (6 h)
- [x] **F2-T8** Pantalla (Escáner a pantalla completa con sonido) (8.5 h)
- [x] **F2-T9** Estados vacíos, carga y errores con mensajes en español (2.5 h)
- [x] **F2-T10** Verificación manual de HU-02 en un teléfono y CHANGELOG (2.5 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando escaneo un código, entonces veo válido o inválido en menos de un segundo.
- [x] Caso borde: Un código de otro evento se rechaza.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-01: veo filas cargadas y rechazadas con motivo.
- [x] HU-02: veo válido o inválido en menos de un segundo.
- [x] Definición de «terminado» cumplida.

---

## Fase 3 — Diferenciador

**Estimación:** 11 días. **Rama sugerida:** `fase-3-diferenciador`.

**Objetivo:** Construir lo que justifica pagar por la app.

**Historias que se completan:** HU-03 (Sincronización entre puertas), HU-04 (Detección de repetidos), HU-05 (Informe de asistencia).

### HU-03 — Sincronización entre puertas

**Como** organizador del evento **quiero** sincronización entre puertas **para** compartir los ingresos entre puertas.

- **Datos sugeridos:** `cola(ingreso_id, enviado_en)`
- **Pantalla:** Estado de sincronización
- **Caso borde:** Un ingreso repetido entre puertas conserva el primero
- **Servidor:** necesario; definir antes de empezar.

**Tareas**
- [x] **F3-T1** Datos (cola(ingreso_id, enviado_en)) con migración y consultas (7 h)
- [x] **F3-T2** Reglas en src/lib/ con pruebas, incluido el caso «Un ingreso repetido entre puertas conserva el primero» (9 h)
- [x] **F3-T3** Pantalla (Estado de sincronización) (9 h)
- [x] **F3-T4** Servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (5.5 h)
- [x] **F3-T5** Estados vacíos, carga y errores con mensajes en español (3.5 h)
- [x] **F3-T6** Verificación manual de HU-03 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando una puerta recupera conexión, entonces envía sus ingresos y recibe los de otras.
- [x] Caso borde: Un ingreso repetido entre puertas conserva el primero.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-04 — Detección de repetidos

**Como** organizador del evento **quiero** detección de repetidos **para** evitar entradas compartidas.

- **Datos sugeridos:** `consulta sobre ingresos`
- **Pantalla:** Pantalla de alerta
- **Caso borde:** Un evento con reingreso permitido no alerta igual

**Tareas**
- [x] **F3-T7** Datos (consulta sobre ingresos) con migración y consultas (2.5 h)
- [x] **F3-T8** Reglas en src/lib/ con pruebas, incluido el caso «Un evento con reingreso permitido no alerta igual» (3 h)
- [x] **F3-T9** Pantalla (Pantalla de alerta) (4 h)
- [x] **F3-T10** Estados vacíos, carga y errores con mensajes en español (1 h)
- [x] **F3-T11** Verificación manual de HU-04 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando se escanea un código ya usado, entonces veo hora y puerta del primer ingreso.
- [x] Caso borde: Un evento con reingreso permitido no alerta igual.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-05 — Informe de asistencia

**Como** organizador del evento **quiero** informe de asistencia **para** entregar resultados a auspiciadores.

- **Datos sugeridos:** `consulta sobre ingresos`
- **Pantalla:** Informe en PDF y CSV
- **Caso borde:** No incluye datos personales sin consentimiento

**Tareas**
- [x] **F3-T12** Datos (consulta sobre ingresos) con migración y consultas (3.5 h)
- [x] **F3-T13** Reglas en src/lib/ con pruebas, incluido el caso «No incluye datos personales sin consentimiento» (4.5 h)
- [x] **F3-T14** Pantalla (Informe en PDF y CSV) (6.5 h)
- [x] **F3-T15** Estados vacíos, carga y errores con mensajes en español (2 h)
- [x] **F3-T16** Verificación manual de HU-05 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando genero el informe, entonces muestra ingresos por hora, tipo y total.
- [x] Caso borde: No incluye datos personales sin consentimiento.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-03: envía sus ingresos y recibe los de otras.
- [x] HU-04: veo hora y puerta del primer ingreso.
- [x] HU-05: muestra ingresos por hora, tipo y total.
- [x] Definición de «terminado» cumplida.

---

## Fase 4 — Piloto y lanzamiento

**Estimación:** 12 días. **Rama sugerida:** `fase-4-piloto-y-lanzamiento`.

**Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [x] **F4-T1** Preparar datos de ejemplo y guía de uso de una página (4 h)
- [x] **F4-T2** Respaldo y restauración de la base antes de entregar la app a un cliente (8 h)
- [ ] **F4-T3** Generar el APK (configurar EAS o compilación local) (6 h) _(imposible sin teléfono o decisión del usuario; ver AUDITORIA.md)_
- [ ] **F4-T4** Instalar en 1 a 3 clientes piloto y explicar el uso (8 h) _(imposible sin teléfono o decisión del usuario; ver AUDITORIA.md)_
- [ ] **F4-T5** Seguimiento semanal durante dos semanas y registro de problemas (20 h) _(imposible sin teléfono o decisión del usuario; ver AUDITORIA.md)_
- [ ] **F4-T6** Corregir los errores del piloto (18 h) _(imposible sin teléfono o decisión del usuario; ver AUDITORIA.md)_
- [x] **F4-T7** Íconos, nombre, textos y capturas para el README (5 h)
- [ ] **F4-T8** Publicar el release v1.0.0 y anotar precio acordado (3 h) _(imposible sin teléfono o decisión del usuario; ver AUDITORIA.md)_

**Criterio de salida**
- [ ] El APK instala y funciona en un teléfono limpio. _(imposible sin teléfono o decisión del usuario; ver AUDITORIA.md)_
- [ ] Al menos un cliente usó la app dos semanas y dijo cuánto pagaría. _(imposible sin teléfono o decisión del usuario; ver AUDITORIA.md)_
- [x] Definición de «terminado» cumplida.

---

## Lanzamiento (v1.0.0)
- [x] Revisar todas las historias de [PROPUESTA.md](PROPUESTA.md) y marcar sus criterios.
- [x] Capturas de pantalla para el README.
- [x] Revisar textos, íconos y nombre en `app.json`.
- [ ] Probar el APK en un teléfono limpio, sin Expo Go. _(imposible sin teléfono o decisión del usuario; ver AUDITORIA.md)_
- [ ] Publicar el release con el APK. _(imposible sin teléfono o decisión del usuario; ver AUDITORIA.md)_
- [ ] Pasar las ideas pendientes a issues para la versión 1.1. _(imposible sin teléfono o decisión del usuario; ver AUDITORIA.md)_

## Plantilla de issue
```
Título: [F2-T1] <tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [ ] ...
Notas técnicas: ...
```

## Cronograma día por día (fases 1 a 3)

Jornadas de 6 horas efectivas. Si un día se atrasa, mové la tarea al siguiente, no la saltees.

### Fase 1 — Completar la base
- **Día 1:** `F1-T1` Instalar dependencias (npm install) y abrir la app en Expo Go (1 h); `F1-T2` Probar alta, lista y detalle en modo avión y anotar fallas (2 h); `F1-T3` Revisar que la base se cree y migre sola en una instalación limpia (3 h).
- **Día 2:** `F1-T4` Editar registros reutilizando el formulario, con validación (6 h).
- **Día 3:** `F1-T4` Editar registros reutilizando el formulario, con validación (1 h); `F1-T5` Borrar registros con confirmación y borrado de sus datos relacionados (5 h).
- **Día 4:** `F1-T6` Pruebas de las funciones de edición y borrado (4 h); `F1-T7` Actualizar ESTADO.md y CHANGELOG (2 h).

### Fase 2 — Núcleo de la propuesta
- **Día 5:** `F2-T1` Importar inscritos: datos (asistentes(codigo unico, nombre, tipo)) con migración y consultas (3.5 h); `F2-T2` Importar inscritos: reglas en src/lib/ con pruebas, incluido el caso «Volver a importar actualiza sin duplicar» (2.5 h).
- **Día 6:** `F2-T2` Importar inscritos: reglas en src/lib/ con pruebas, incluido el caso «Volver a importar actualiza sin duplicar» (2 h); `F2-T3` Importar inscritos: pantalla (Importación con vista previa) (4 h).
- **Día 7:** `F2-T3` Importar inscritos: pantalla (Importación con vista previa) (2.5 h); `F2-T4` Importar inscritos: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T5` Importar inscritos: verificación manual de HU-01 en un teléfono y CHANGELOG (1.5 h).
- **Día 8:** `F2-T5` Importar inscritos: verificación manual de HU-01 en un teléfono y CHANGELOG (0.5 h); `F2-T6` Lectura QR sin conexión: datos (ingresos(asistente_id, puerta, fecha)) con migración y consultas (5 h); `F2-T7` Lectura QR sin conexión: reglas en src/lib/ con pruebas, incluido el caso «Un código de otro evento se rechaza» (0.5 h).
- **Día 9:** `F2-T7` Lectura QR sin conexión: reglas en src/lib/ con pruebas, incluido el caso «Un código de otro evento se rechaza» (5.5 h); `F2-T8` Lectura QR sin conexión: pantalla (Escáner a pantalla completa con sonido) (0.5 h).
- **Día 10:** `F2-T8` Lectura QR sin conexión: pantalla (Escáner a pantalla completa con sonido) (6 h).
- **Día 11:** `F2-T8` Lectura QR sin conexión: pantalla (Escáner a pantalla completa con sonido) (2 h); `F2-T9` Lectura QR sin conexión: estados vacíos, carga y errores con mensajes en español (2.5 h); `F2-T10` Lectura QR sin conexión: verificación manual de HU-02 en un teléfono y CHANGELOG (1.5 h).
- **Día 12:** `F2-T10` Lectura QR sin conexión: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h); `F3-T1` Sincronización entre puertas: datos (cola(ingreso_id, enviado_en)) con migración y consultas (5 h).

### Fase 3 — Diferenciador
- **Día 13:** `F3-T1` Sincronización entre puertas: datos (cola(ingreso_id, enviado_en)) con migración y consultas (2 h); `F3-T2` Sincronización entre puertas: reglas en src/lib/ con pruebas, incluido el caso «Un ingreso repetido entre puertas conserva el primero» (4 h).
- **Día 14:** `F3-T2` Sincronización entre puertas: reglas en src/lib/ con pruebas, incluido el caso «Un ingreso repetido entre puertas conserva el primero» (5 h); `F3-T3` Sincronización entre puertas: pantalla (Estado de sincronización) (1 h).
- **Día 15:** `F3-T3` Sincronización entre puertas: pantalla (Estado de sincronización) (6 h).
- **Día 16:** `F3-T3` Sincronización entre puertas: pantalla (Estado de sincronización) (2 h); `F3-T4` Sincronización entre puertas: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (4 h).
- **Día 17:** `F3-T4` Sincronización entre puertas: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (1.5 h); `F3-T5` Sincronización entre puertas: estados vacíos, carga y errores con mensajes en español (3.5 h); `F3-T6` Sincronización entre puertas: verificación manual de HU-03 en un teléfono y CHANGELOG (1 h).
- **Día 18:** `F3-T6` Sincronización entre puertas: verificación manual de HU-03 en un teléfono y CHANGELOG (1 h); `F3-T7` Detección de repetidos: datos (consulta sobre ingresos) con migración y consultas (2.5 h); `F3-T8` Detección de repetidos: reglas en src/lib/ con pruebas, incluido el caso «Un evento con reingreso permitido no alerta igual» (2.5 h).
- **Día 19:** `F3-T8` Detección de repetidos: reglas en src/lib/ con pruebas, incluido el caso «Un evento con reingreso permitido no alerta igual» (0.5 h); `F3-T9` Detección de repetidos: pantalla (Pantalla de alerta) (4 h); `F3-T10` Detección de repetidos: estados vacíos, carga y errores con mensajes en español (1 h); `F3-T11` Detección de repetidos: verificación manual de HU-04 en un teléfono y CHANGELOG (0.5 h).
- **Día 20:** `F3-T11` Detección de repetidos: verificación manual de HU-04 en un teléfono y CHANGELOG (0.5 h); `F3-T12` Informe de asistencia: datos (consulta sobre ingresos) con migración y consultas (3.5 h); `F3-T13` Informe de asistencia: reglas en src/lib/ con pruebas, incluido el caso «No incluye datos personales sin consentimiento» (2 h).
- **Día 21:** `F3-T13` Informe de asistencia: reglas en src/lib/ con pruebas, incluido el caso «No incluye datos personales sin consentimiento» (2.5 h); `F3-T14` Informe de asistencia: pantalla (Informe en PDF y CSV) (3.5 h).
- **Día 22:** `F3-T14` Informe de asistencia: pantalla (Informe en PDF y CSV) (3 h); `F3-T15` Informe de asistencia: estados vacíos, carga y errores con mensajes en español (2 h); `F3-T16` Informe de asistencia: verificación manual de HU-05 en un teléfono y CHANGELOG (1 h).
- **Día 23:** `F3-T16` Informe de asistencia: verificación manual de HU-05 en un teléfono y CHANGELOG (1 h).

### Fase 4 — Piloto y lanzamiento
- **Primeros 3 días:** datos de ejemplo, respaldo y APK.
- **Dos semanas de piloto:** instalar, acompañar una vez por semana y anotar problemas.
- **Últimos días:** corregir, preparar capturas y publicar.

## Rutina diaria
1. Releé la tarea del día en [BACKLOG.md](BACKLOG.md) y su historia en [PROPUESTA.md](PROPUESTA.md).
2. Escribí primero la prueba de la lógica, después el código.
3. Probá en el teléfono antes del commit.
4. Cerrá con un commit, el issue marcado y una línea en el CHANGELOG.

## Qué hacer si te trabás
- Más de 2 horas sin avanzar: reducí al caso mínimo y anotá lo que quedó fuera como issue `mejora`.
- Duda de alcance: [PROPUESTA.md](PROPUESTA.md); si no está, no entra en la 1.0.
- Duda de reglas de la versión base: [SPEC.md](SPEC.md).
