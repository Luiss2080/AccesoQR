# Roadmap de AccesoQR

> Acceso en varias puertas, detección de entradas repetidas e informe para auspiciadores.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Resumen
- **Objetivo:** Acceso en varias puertas, detección de entradas repetidas e informe para auspiciadores.
- **Usuario:** Organizadores de ferias y congresos.
- **Duración estimada:** 34 días (41 tareas, ~205 horas).
- **Servidor:** necesario para Sincronización entre puertas.

## Línea de tiempo

| Fase | Nombre | Objetivo | Días | Semana acumulada |
|---|---|---|---|---|
| 1 | Completar la base | Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga. | 4 | 1 |
| 2 | Núcleo de la propuesta | Construir lo que el cliente usa cada semana. | 7 | 3 |
| 3 | Diferenciador | Construir lo que justifica pagar por la app. | 11 | 5 |
| 4 | Piloto y lanzamiento | Validar con clientes reales y publicar la versión 1.0.0. | 12 | 7 |

## Hitos

### Hito 1 — Completar la base
**Demo:** Corrijo un registro mal cargado y lo veo actualizado al reabrir la app.

### Hito 2 — Núcleo de la propuesta
**Demo:** Cuando elijo un CSV, veo filas cargadas y rechazadas con motivo; cuando escaneo un código, veo válido o inválido en menos de un segundo.

### Hito 3 — Diferenciador
**Demo:** Cuando una puerta recupera conexión, envía sus ingresos y recibe los de otras; cuando se escanea un código ya usado, veo hora y puerta del primer ingreso; cuando genero el informe, muestra ingresos por hora, tipo y total.

### Hito 4 — Piloto y lanzamiento
**Demo:** Un cliente real la usa en su trabajo sin ayuda.

## Detalle por fase

### Fase 1 — Completar la base
- **Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.
- **Historias:** ninguna.
- **Depende de:** la base programada.
- **Duración:** 4 días, 24 horas.
- **Entregables:**
  - Instalar dependencias (npm install) y abrir la app en Expo Go
  - Probar alta, lista y detalle en modo avión y anotar fallas
  - Revisar que la base se cree y migre sola en una instalación limpia
  - Editar registros reutilizando el formulario, con validación
  - Borrar registros con confirmación y borrado de sus datos relacionados
  - Pruebas de las funciones de edición y borrado
  - Actualizar ESTADO.md y CHANGELOG
- **Criterio de salida:**
  - Creo, edito, borro y consulto en modo avión sin errores.
  - Los datos siguen ahí al reiniciar la app.

### Fase 2 — Núcleo de la propuesta
- **Objetivo:** Construir lo que el cliente usa cada semana.
- **Historias:** HU-01 Importar inscritos; HU-02 Lectura QR sin conexión.
- **Depende de:** fase 1.
- **Duración:** 7 días, 43 horas.
- **Entregables:**
  - Importar inscritos: Importación con vista previa
  - Lectura QR sin conexión: Escáner a pantalla completa con sonido
- **Criterio de salida:**
  - HU-01: veo filas cargadas y rechazadas con motivo.
  - HU-02: veo válido o inválido en menos de un segundo.

### Fase 3 — Diferenciador
- **Objetivo:** Construir lo que justifica pagar por la app.
- **Historias:** HU-03 Sincronización entre puertas; HU-04 Detección de repetidos; HU-05 Informe de asistencia.
- **Depende de:** fase 2.
- **Duración:** 11 días, 66 horas.
- **Entregables:**
  - Sincronización entre puertas: Estado de sincronización
  - Detección de repetidos: Pantalla de alerta
  - Informe de asistencia: Informe en PDF y CSV
- **Criterio de salida:**
  - HU-03: envía sus ingresos y recibe los de otras.
  - HU-04: veo hora y puerta del primer ingreso.
  - HU-05: muestra ingresos por hora, tipo y total.

### Fase 4 — Piloto y lanzamiento
- **Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.
- **Historias:** ninguna.
- **Depende de:** fase 3.
- **Duración:** 12 días, 72 horas.
- **Entregables:**
  - Preparar datos de ejemplo y guía de uso de una página
  - Respaldo y restauración de la base antes de entregar la app a un cliente
  - Generar el APK (configurar EAS o compilación local)
  - Instalar en 1 a 3 clientes piloto y explicar el uso
  - Seguimiento semanal durante dos semanas y registro de problemas
  - Corregir los errores del piloto
  - Íconos, nombre, textos y capturas para el README
  - Publicar el release v1.0.0 y anotar precio acordado
- **Criterio de salida:**
  - El APK instala y funciona en un teléfono limpio.
  - Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.

## Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| El servidor agrega costo y mantenimiento | Validar la app sin conexión primero y elegir un plan gratuito para el piloto |
| Un enlace compartido expone datos | Tokens largos, con vencimiento y sin datos de terceros |

## Después de la 1.0
- Versión iOS y publicación en tiendas.
- Sincronización y respaldo en la nube.
- Varios usuarios con permisos.
- Lo que pidan los clientes del piloto y no haya entrado.
