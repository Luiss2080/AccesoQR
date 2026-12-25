# Auditoría de AccesoQR (24/12/2026)

Revisión de punta a punta al pasar la app a la fórmula de CrucePass: código, capturas en la vista web (celular 412×915 y tablet 820×1180, tema claro y oscuro) y cumplimiento de cada documento de `docs/`. La app valida todo sin conexión; el único servicio externo es el servidor opcional de sincronización (`servidor/servidor.js`), que no tiene dependencias y se instala en una red propia.

## 1. Hallazgos

| # | Área | Hallazgo | Gravedad | Arreglo |
|---|---|---|---|---|
| 1 | Datos | La migración nueva partía el SQL por `;` y rompía el disparador de la migración original (`BEGIN … ; … END`). | Alta | `sentencias()` en `src/db/index.ts` vuelve a juntar las partes de `CREATE TRIGGER` hasta `END`. Prueba en `src/db/__tests__/migraciones.test.ts`. |
| 2 | Navegación | `SQLiteProvider` recibía `onInit` nuevo en cada render (error conocido de CuentaClara): la base se reabría y la navegación volvía al Inicio. | Alta | `alAbrir` con `useCallback` en `app/_layout.tsx`. |
| 3 | Escáner | Un QR firmado de otro evento podía buscar al asistente por código en el evento activo (tipo de unión sin comprobar). | Alta | `procesarLectura` solo busca si el QR es simple o firmado del mismo evento; la regla RP-02 la decide `evaluarLectura`. Prueba en `src/lib/__tests__/acceso.test.ts`. |
| 4 | Datos | El evento activo se calculaba con la fecha UTC: de noche en Bolivia el «evento de hoy» pasaba al día siguiente. | Media | `eventoActivo` usa `hoyISO()` (fecha local). |
| 5 | Datos | Se podía cambiar el código de un evento con entradas ya emitidas: todos los QR impresos quedaban inválidos. | Media | `actualizarEvento` lo impide (`MENSAJE_CODIGO_FIJO`) y el formulario deja el campo fijo con la explicación. |
| 6 | Seguridad | El servidor comparaba la clave con `!==` (da pistas por el tiempo de respuesta). | Media | `claveCorrecta` con `crypto.timingSafeEqual`; prueba en `servidor.test.ts`. |
| 7 | Escáner | La misma entrada frente a la cámara se leía varias veces por segundo y llenaba el historial. | Media | Lectura bloqueada mientras se muestra el resultado, pausa de 0,6 s y regla «doble lectura en la misma puerta en menos de 15 s» que no deja rastro. Prueba en `src/db/__tests__/acceso.test.ts`. |
| 8 | Sincronización | Sin servidor configurado, el botón quedaba activo y fallaba sin explicación; los reintentos dependían de una función aún no declarada (regla de React). | Media | Botón deshabilitado con el motivo; reintentos con espera creciente por referencia estable (`useSincronizar`). |
| 9 | Textos | Restos de la app de origen: montos en «Bs» en contadores y gráficos, «clientes», «azul cielo», README con voseo («Leé») y emojis. | Media | `numero()` en `src/lib/format.ts`, comentarios y textos corregidos, README reescrito en tú y sin emojis. |
| 10 | Pantallas | El splash generado traía el check en gris por la cuantización. | Baja | Check recoloreado en verde de éxito (único verde permitido). |
| 11 | Accesibilidad | El resultado del escáner debe leerse de lejos y con lector de pantalla. | — | Pantalla completa en color sólido con contraste AA para el texto blanco, ícono de 92 px, `accessibilityLiveRegion="assertive"` y sonido/vibración distintos por tono. |
| 12 | Rendimiento | Listas de asistentes e historial por tandas de 50/60 con «Ver más», filtros en SQL. Validación local: el tiempo de cada lectura se muestra en el resultado (milisegundos). | — | Sin cambios. |
| 13 | Seguridad | Contraseñas con sal y 1.000 rondas de SHA-256, límite de intentos en el login, consultas con parámetros, cuentas demo y «Acceso rápido de prueba» solo con `__DEV__`. La clave del servidor no se vuelve a mostrar. | — | Sin cambios. |
| 14 | Consistencia | Archivos de `app/` y `src/` de 300 líneas o menos; piezas reutilizables en `src/components/{escaner,acceso,asistentes,evento,importar,informe,sync,inicio}`. | — | Sin cambios. |
| 15 | Datos demo | Si la demo se abría antes de la hora de inicio del evento de hoy, quedaban ingresos con hora futura. | Media | El evento de hoy empieza 4 horas antes de abrir la demo. |
| 16 | Demo web | Una exportación web estática no traía las cuentas demo (`__DEV__` apagado). | Baja | `src/modoDemo.ts`: `EXPO_PUBLIC_DEMO=1` activa la demo también en una exportación. |
| 17 | Listas vacías | Asistentes e Historial mostraban buscador y filtros sin evento. | Baja | Sin evento solo se ve el estado vacío con su acción. |

## 2. Cumplimiento de documentos

Estados: **hecho** (ya estaba), **hecho ahora** (en esta vuelta), **imposible sin teléfono** o **imposible sin servidor externo / decisión del usuario**.

### PROPUESTA.md y SPEC.md (historias y criterios)

| Ítem | Estado | Dónde |
|---|---|---|
| HU-01 Elijo un CSV y veo filas cargadas y rechazadas con motivo | hecho ahora | `app/importar-inscritos.tsx`, `src/components/importar/VistaPrevia.tsx`, `src/lib/importar.ts`, `importar.test.ts` |
| HU-01 / RP-01 Volver a importar actualiza sin duplicar | hecho ahora | `aplicarImportacion` (upsert por código), `src/db/__tests__/acceso.test.ts` |
| HU-02 Escaneo y veo válido o inválido en menos de un segundo | hecho ahora | `app/lectura-qr-sin-conexion.tsx`, `procesarLectura` (local, muestra los ms) |
| HU-02 / RP-02 Un código de otro evento se rechaza | hecho ahora | `evaluarLectura` (firma con el código del evento), `acceso.test.ts` |
| HU-03 Al recuperar conexión envía sus ingresos y recibe los de otras | hecho ahora | `useSincronizar`, `servidor/servidor.js`, `servidor.test.ts`; sin internet, paquete de archivo |
| HU-03 / RP-03 Un ingreso repetido entre puertas conserva el primero | hecho ahora | `fusionar`, `aplicarRemotos`, `sincronizar.test.ts`, `src/db/__tests__/acceso.test.ts` |
| HU-04 Un código ya usado muestra hora y puerta del primer ingreso | hecho ahora | `Resultado.tsx`, `app/deteccion-repetidos.tsx` |
| HU-04 / RP-04 Con reingreso permitido no alerta igual | hecho ahora | `evaluarLectura` (reingreso y máximo), `acceso.test.ts` |
| HU-05 Informe con ingresos por hora, tipo y total | hecho ahora | `app/informe-asistencia.tsx`, `src/lib/informe.ts`, `informe.test.ts` |
| HU-05 / RP-05 Sin datos personales sin consentimiento | hecho ahora | `asistentesConConsentimiento`, PDF y CSV, `informe.test.ts` |
| Persistencia de cada historia | hecho ahora | SQLite local; verificado recargando la vista web |
| Validación de datos obligatorios | hecho ahora | Formularios de evento, asistente, puerta, servidor e importación |
| `npx tsc --noEmit` y `npm test` sin errores | hecho ahora | Ver sección 3 |
| Respaldo y restauración | hecho ahora | `app/respaldo.tsx`, `src/lib/respaldo.ts` |
| APK probado en un teléfono limpio y en modo avión | imposible sin teléfono | — |
| Piloto de dos semanas | imposible sin clientes reales (decisión del usuario) | — |

### PLANNING.md, BACKLOG.md y ROADMAP.md (tareas)

| Ítem | Estado | Dónde |
|---|---|---|
| F1-T1 Instalar dependencias | hecho ahora | `package.json`; abrir en Expo Go: imposible sin teléfono (verificado en la vista web) |
| F1-T2 Alta, lista y detalle en modo avión | hecho ahora | Todo es local; prueba en teléfono: imposible sin teléfono |
| F1-T3 La base se crea y migra sola | hecho ahora | `migrar`, `migraciones.test.ts` (idempotente, en paralelo) |
| F1-T4 Editar registros con validación | hecho ahora | `app/nuevo.tsx?id=`, `app/asistente-form.tsx?id=`, renombrar puertas |
| F1-T5 Borrar con confirmación y datos relacionados | hecho ahora | Borrar evento, asistente y puerta (`ON DELETE CASCADE`, diálogo propio) |
| F1-T6 Pruebas de edición y borrado | hecho ahora | `src/db/__tests__/acceso.test.ts` (reimportar actualiza) |
| F1-T7, F2-T5, F2-T10, F3-T6, F3-T11, F3-T16 ESTADO y CHANGELOG | hecho ahora | `docs/ESTADO.md`, `CHANGELOG.md`; la verificación «en un teléfono» es imposible sin teléfono |
| F2-T1 Tabla asistentes (código único, nombre, tipo) | hecho ahora | `MIGRACIONES[1]` en `src/db/schema.ts` |
| F2-T2 Reglas de importación con pruebas | hecho ahora | `src/lib/importar.ts`, `importar.test.ts` |
| F2-T3 Importación con vista previa | hecho ahora | `app/importar-inscritos.tsx` |
| F2-T4, F2-T9, F3-T5, F3-T10, F3-T15 Estados vacíos, carga y error | hecho ahora | `Aviso` con ilustración, `Cargando` con brillo, mensajes de error en español en cada pantalla |
| F2-T6 Tabla ingresos | hecho ahora | `ingresos`, `lecturas` |
| F2-T7 Reglas del escáner con pruebas | hecho ahora | `src/lib/acceso.ts`, `acceso.test.ts`, `qr.test.ts` |
| F2-T8 Escáner a pantalla completa con sonido | hecho ahora | `app/lectura-qr-sin-conexion.tsx`, `assets/sonidos/*`, `useRespuesta` |
| F3-T1 Tabla cola | hecho ahora | `cola(ingreso_id, enviado_en)` |
| F3-T2 Fusión entre puertas con pruebas | hecho ahora | `src/lib/sincronizar.ts` |
| F3-T3 Estado de sincronización | hecho ahora | `app/sincronizacion-entre-puertas.tsx` |
| F3-T4 Servidor con permisos y reintentos | hecho ahora | `servidor/servidor.js` (clave Bearer, validación, cursor), reintentos en `useSincronizar`. Publicarlo con HTTPS en internet: decisión del usuario |
| F3-T7, F3-T8, F3-T9 Detección de repetidos | hecho ahora | `listarLecturas`, `evaluarLectura`, `app/deteccion-repetidos.tsx` |
| F3-T12, F3-T13, F3-T14 Informe en PDF y CSV | hecho ahora | `src/db/informe.ts`, `src/lib/informe.ts`, `documentos.ts`, `app/informe-asistencia.tsx` |
| F4-T1 Datos de ejemplo y guía de una página | hecho ahora | `src/db/demo.ts`, `docs/GUIA-DE-USO.md` |
| F4-T2 Respaldo y restauración | hecho ahora | `app/respaldo.tsx` |
| F4-T3 Generar el APK | imposible sin decisión del usuario (no se compila con Gradle en esta vuelta) | `npm run build:apk` listo |
| F4-T4, F4-T5, F4-T6 Piloto con clientes | imposible sin clientes reales | — |
| F4-T7 Íconos, nombre, textos y capturas para el README | hecho ahora | `assets/images/marca/*`, `app.json`, `docs/capturas/` |
| F4-T8 Release v1.0.0 y precio | decisión del usuario | — |
| Definición de «terminado»: modo avión, vacíos/carga/error, persistencia, prueba de la regla, CHANGELOG | hecho ahora | Ver arriba |

### PANTALLAS.md, DATOS.md, PRUEBAS.md, PLAN.md, ESTADO.md y README.md

| Ítem | Estado | Dónde |
|---|---|---|
| Rutas sugeridas (`importar-inscritos`, `lectura-qr-sin-conexion`, `sincronizacion-entre-puertas`, `deteccion-repetidos`, `informe-asistencia`) | hecho ahora | `app/` con los mismos nombres |
| Elementos comunes (encabezado, estados, diálogos) | hecho ahora | `src/components/ui/*` |
| Tablas eventos, asistentes, ingresos, cola, sync_pendiente | hecho ahora | `src/db/schema.ts` (la original se conserva; se migra `ingreso_en` a `ingresos`/`cola`) |
| CB-01 a CB-05 | hecho ahora | Lista vacía con la cuenta `lucia`; validaciones; persistencia; todo local; el detalle actualiza los totales |
| CP-01a a CP-05d (pruebas automáticas) | hecho ahora | `src/lib/__tests__/*`, `src/db/__tests__/acceso.test.ts` |
| CP-0Xd en modo avión real y «todos los casos en un Android real» | imposible sin teléfono | — |
| Denegar permisos y ver alternativa | hecho ahora | Cámara denegada → ilustración, «Permitir cámara» o «Escribir código» |
| 1.000 registros fluidos | hecho ahora | Listas paginadas y consultas con índices; demo con 280 inscritos. Medición en teléfono: imposible sin teléfono |
| Actualizar desde la versión anterior sin perder datos | hecho ahora | Migración v2 conserva eventos, asistentes e `ingreso_en` |
| Textos revisados | hecho ahora | En tú, sin emojis, íconos vectoriales |
| PLAN: entrevistas, piloto, APK y release | decisión del usuario / imposible sin teléfono | — |
| ESTADO «Siguiente»: editar/borrar, cámara, duplicado vs inválido, importar, sincronizar, reporte | hecho ahora | Ver arriba |
| README: características, capturas, voseo y emojis | hecho ahora | `README.md` |

## 3. Verificación

- `npx tsc --noEmit`: 0 errores.
- `npx expo lint`: 0 errores, 0 advertencias.
- `npm test`: 15 suites, 73 pruebas, todas en verde.
- Capturas en `docs/capturas/app/` (59: organizador, portero y organización vacía; celular 412×915 y tablet 820×1180; claro y oscuro), sin errores de consola. Se tomaron sobre la exportación web (`EXPO_PUBLIC_DEMO=1 npx expo export --platform web`) servida en el puerto 8090.

## 4. Pendientes honestos

- Probar la cámara, el sonido, la vibración y el modo avión en un teléfono Android real (la vista web no tiene cámara; ahí se usa el ingreso manual).
- Publicar el servidor de sincronización con HTTPS en una máquina de la organización: decisión del usuario (el código y sus pruebas están listos).
- APK, piloto con clientes y release v1.0.0.

## Revisión final BRIEF7 (24/12/2026)

Recorrido en la exportación web con la demo (puerto 8090), en celular 412×915 y tablet 820×1180, claro y oscuro, con
las tres cuentas (Valeria organizadora, Marco portero, Lucía sin eventos), comparando con las capturas de CrucePass.

- **Login:** cabecera con imagen y velo, tarjeta superpuesta, campos con ícono, botón con degradado, «Acceso rápido de
  prueba» que solo rellena y «Síguenos en redes» con íconos reales. Nombre y eslogan propios. Sin hallazgos.
- **Inicio y menú:** saludo, evento activo con progreso, resumen, accesos rápidos, cola y actividad reciente; barra
  inferior con el botón central Escanear. Estados vacíos ilustrados con Lucía. Sin desbordes en tablet ni errores de
  consola en ninguna pantalla (19 rutas recorridas). El portero no ve Administración y no puede crear eventos.
- **Acciones reales probadas:** crear evento (queda en la lista y como activo), agregar asistente (aparece en la
  búsqueda), borrar evento con su diálogo de confirmación (desaparece de la lista) y exportar el informe en CSV
  (se descarga `informe-EXPO26.csv`).
- **Corregido:** «Sincronizar puertas» mostraba «Puerta con identificador ddemo»; ahora dice «Identificador: D7Q2M4»
  (en mayúsculas y con el mismo formato que genera un teléfono real).
- **Corregido:** los reclamos y el aviso de restaurar respaldo tomaban el día de la marca de tiempo en UTC; de noche
  (Bolivia, UTC−4) salía el día siguiente y «ayer» se mostraba como «Hoy». Ahora usan la fecha local.
- **Verificación:** `tsc --noEmit` sin errores; `npm test` 15 suites y 73 pruebas en verde.
