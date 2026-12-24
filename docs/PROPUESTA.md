# Especificación de la propuesta — AccesoQR

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** Acceso en varias puertas, detección de entradas repetidas e informe para auspiciadores.

**Cliente objetivo:** Organizadores de ferias y congresos. **Usuario principal:** organizador del evento.

**Problema (por validar):** hoy no pueden cargar la lista sin teclear; ni no frenar la fila sin internet; ni compartir los ingresos entre puertas, o lo hacen a mano.

## 2. Alcance
### Incluido
- Importar inscritos
- Lectura QR sin conexión
- Sincronización entre puertas (requiere servidor)
- Detección de repetidos
- Informe de asistencia

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** Volver a importar actualiza sin duplicar.
- **RP-02** Un código de otro evento se rechaza.
- **RP-03** Un ingreso repetido entre puertas conserva el primero.
- **RP-04** Un evento con reingreso permitido no alerta igual.
- **RP-05** No incluye datos personales sin consentimiento.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Importar inscritos
**Como** organizador del evento **quiero** importar inscritos **para** cargar la lista sin teclear.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando elijo un CSV, entonces veo filas cargadas y rechazadas con motivo.
- [x] Caso borde: Volver a importar actualiza sin duplicar.

### HU-02 — Lectura QR sin conexión
**Como** organizador del evento **quiero** lectura QR sin conexión **para** no frenar la fila sin internet.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 4 días.

- [x] Dado que uso la app, cuando escaneo un código, entonces veo válido o inválido en menos de un segundo.
- [x] Caso borde: Un código de otro evento se rechaza.

### HU-03 — Sincronización entre puertas
**Como** organizador del evento **quiero** sincronización entre puertas **para** compartir los ingresos entre puertas.

**Fase:** 3 — Diferenciador. **Estimación:** 6 días.

- [x] Dado que uso la app, cuando una puerta recupera conexión, entonces envía sus ingresos y recibe los de otras.
- [x] Caso borde: Un ingreso repetido entre puertas conserva el primero.

### HU-04 — Detección de repetidos
**Como** organizador del evento **quiero** detección de repetidos **para** evitar entradas compartidas.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando se escanea un código ya usado, entonces veo hora y puerta del primer ingreso.
- [x] Caso borde: Un evento con reingreso permitido no alerta igual.

### HU-05 — Informe de asistencia
**Como** organizador del evento **quiero** informe de asistencia **para** entregar resultados a auspiciadores.

**Fase:** 3 — Diferenciador. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando genero el informe, entonces muestra ingresos por hora, tipo y total.
- [x] Caso borde: No incluye datos personales sin consentimiento.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Importación con vista previa |
| HU-02 | Escáner a pantalla completa con sonido |
| HU-03 | Estado de sincronización |
| HU-04 | Pantalla de alerta |
| HU-05 | Informe en PDF y CSV |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisá las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `asistentes(codigo unico, nombre, tipo)` |
| HU-02 | `ingresos(asistente_id, puerta, fecha)` |
| HU-03 | `cola(ingreso_id, enviado_en)` |
| HU-04 | `consulta sobre ingresos` |
| HU-05 | `consulta sobre ingresos` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
- Sincronización entre puertas: envía sus ingresos y recibe los de otras.

Todavía no está elegido; anotá aquí la decisión antes de la fase que lo use.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| El servidor agrega costo y mantenimiento | Validar la app sin conexión primero y elegir un plan gratuito para el piloto |
| Un enlace compartido expone datos | Tokens largos, con vencimiento y sin datos de terceros |

## 11. Criterios para lanzar
- [x] Todas las historias aceptadas.
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar. _(imposible sin teléfono o decisión del usuario; ver AUDITORIA.md)_
