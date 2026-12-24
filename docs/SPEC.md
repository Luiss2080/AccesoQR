# Especificación — AccesoQR

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Acceso en varias puertas, detección de entradas repetidas e informe para auspiciadores.

**Cliente objetivo:** Organizadores de ferias y congresos. **Usuario principal:** organizador del evento.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Cargar la lista sin teclear.
- No frenar la fila sin internet.
- Compartir los ingresos entre puertas.
- Evitar entradas compartidas.
- Entregar resultados a auspiciadores.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Importar inscritos.
- Lectura QR sin conexión.
- Sincronización entre puertas (requiere servidor).
- Detección de repetidos.
- Informe de asistencia.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** Volver a importar actualiza sin duplicar.
- **RP-02** Un código de otro evento se rechaza.
- **RP-03** Un ingreso repetido entre puertas conserva el primero.
- **RP-04** Un evento con reingreso permitido no alerta igual.
- **RP-05** No incluye datos personales sin consentimiento.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Importar inscritos

**Como** organizador del evento **quiero** importar inscritos **para** cargar la lista sin teclear.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando elijo un CSV, entonces veo filas cargadas y rechazadas con motivo.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «Volver a importar actualiza sin duplicar».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Lectura QR sin conexión

**Como** organizador del evento **quiero** lectura QR sin conexión **para** no frenar la fila sin internet.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando escaneo un código, entonces veo válido o inválido en menos de un segundo.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «Un código de otro evento se rechaza».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Sincronización entre puertas

**Como** organizador del evento **quiero** sincronización entre puertas **para** compartir los ingresos entre puertas.

**Fase:** ver [PLANNING.md](PLANNING.md). **Requiere servidor.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando una puerta recupera conexión, entonces envía sus ingresos y recibe los de otras.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «Un ingreso repetido entre puertas conserva el primero».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Detección de repetidos

**Como** organizador del evento **quiero** detección de repetidos **para** evitar entradas compartidas.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando se escanea un código ya usado, entonces veo hora y puerta del primer ingreso.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «Un evento con reingreso permitido no alerta igual».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Informe de asistencia

**Como** organizador del evento **quiero** informe de asistencia **para** entregar resultados a auspiciadores.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando genero el informe, entonces muestra ingresos por hora, tipo y total.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «No incluye datos personales sin consentimiento».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Importación con vista previa.
- HU-02: Escáner a pantalla completa con sonido.
- HU-03: Estado de sincronización.
- HU-04: Pantalla de alerta.
- HU-05: Informe en PDF y CSV.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `eventos`, `asistentes`, `sync_pendiente`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- Volver a importar actualiza sin duplicar.
- Un código de otro evento se rechaza.
- Un ingreso repetido entre puertas conserva el primero.
- Un evento con reingreso permitido no alerta igual.
- No incluye datos personales sin consentimiento.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-print | Generar PDF |
| expo-sharing | Compartir archivos |
| expo-camera | Fotos y lectura de códigos |
| expo-notifications | Avisos locales |
| expo-file-system | Leer y escribir archivos |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |
| Costo y caídas del servidor | La app sigue registrando sin conexión y reintenta |

## 10. Criterios para lanzar la 1.0.0
- [x] Todas las historias aceptadas.
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión. _(imposible sin teléfono o decisión del usuario; ver AUDITORIA.md)_
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar. _(imposible sin teléfono o decisión del usuario; ver AUDITORIA.md)_

## 11. Glosario
- **eventos**: tabla con nombre, fecha, origen id.
- **asistentes**: tabla con evento id, nombre, codigo, ingreso en.
- **sync_pendiente**: tabla con asistente id, fecha hora, enviado.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intentá de nuevo. |
| Campo vacío | Completá este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que querés borrarlo? Esta acción no se puede deshacer. |
| RP-01 | Volver a importar actualiza sin duplicar. |
| RP-02 | Un código de otro evento se rechaza. |
| RP-03 | Un ingreso repetido entre puertas conserva el primero. |
| RP-04 | Un evento con reingreso permitido no alerta igual. |
| RP-05 | No incluye datos personales sin consentimiento. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Importación con vista previa | asistentes(codigo unico, nombre, tipo) |
| HU-02 | RP-02 | Escáner a pantalla completa con sonido | ingresos(asistente_id, puerta, fecha) |
| HU-03 | RP-03 | Estado de sincronización | cola(ingreso_id, enviado_en) |
| HU-04 | RP-04 | Pantalla de alerta | consulta sobre ingresos |
| HU-05 | RP-05 | Informe en PDF y CSV | consulta sobre ingresos |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
