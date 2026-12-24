# Plan de pruebas — AccesoQR

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias actuales cubren la validación de formularios. Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Importar inscritos

**Pruebas unitarias sugeridas**
- Caso correcto: veo filas cargadas y rechazadas con motivo.
- Caso borde: Volver a importar actualiza sin duplicar.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, elijo un CSV | Veo filas cargadas y rechazadas con motivo |
| CP-01b | Forzar el caso borde | Volver a importar actualiza sin duplicar |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Lectura QR sin conexión

**Pruebas unitarias sugeridas**
- Caso correcto: veo válido o inválido en menos de un segundo.
- Caso borde: Un código de otro evento se rechaza.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, escaneo un código | Veo válido o inválido en menos de un segundo |
| CP-02b | Forzar el caso borde | Un código de otro evento se rechaza |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Sincronización entre puertas

**Pruebas unitarias sugeridas**
- Caso correcto: envía sus ingresos y recibe los de otras.
- Caso borde: Un ingreso repetido entre puertas conserva el primero.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, una puerta recupera conexión | Envía sus ingresos y recibe los de otras |
| CP-03b | Forzar el caso borde | Un ingreso repetido entre puertas conserva el primero |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir sin conexión y reconectar | No se pierde ni se duplica nada |

### HU-04 Detección de repetidos

**Pruebas unitarias sugeridas**
- Caso correcto: veo hora y puerta del primer ingreso.
- Caso borde: Un evento con reingreso permitido no alerta igual.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, se escanea un código ya usado | Veo hora y puerta del primer ingreso |
| CP-04b | Forzar el caso borde | Un evento con reingreso permitido no alerta igual |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir en modo avión | Funciona igual |

### HU-05 Informe de asistencia

**Pruebas unitarias sugeridas**
- Caso correcto: muestra ingresos por hora, tipo y total.
- Caso borde: No incluye datos personales sin consentimiento.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, genero el informe | Muestra ingresos por hora, tipo y total |
| CP-05b | Forzar el caso borde | No incluye datos personales sin consentimiento |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [x] Denegar cada permiso y comprobar que hay alternativa o explicación.
- [x] Llenar 1.000 registros y revisar que las listas sigan fluidas.
- [x] Actualizar desde la versión anterior sin perder datos.

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real. _(imposible sin teléfono o decisión del usuario; ver AUDITORIA.md)_
- [x] Respaldo y restauración probados.
- [x] Textos revisados.

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| | | | | |
