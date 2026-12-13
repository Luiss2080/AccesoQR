# Plan de desarrollo de AccesoQR

Ya programado: lista y alta, pantalla de detalle y formularios (eventos con asistentes e ingresos sin repetidos). Falta probarlo en un teléfono. Ver [ESTADO.md](ESTADO.md).

## Forma de trabajo
1. Una rama por fase y commits chicos (`feat:`, `fix:`, `test:`, `docs:`).
2. Primero la lógica y su prueba, después la pantalla.
3. Probar en el teléfono al terminar cada tarea.

**Terminado significa:** `npx tsc --noEmit` y `npm test` sin errores, funciona en modo avión lo que no dependa de un servidor, los datos persisten y los textos están en español.

Duración estimada: **34 días** de trabajo (el piloto incluye dos semanas de uso).

## Fase 1: Completar la base

**Objetivo:** Dejar lo programado usable a diario. **Estimación:** 4 días. **Rama:** `fase-1`.

### F1-T1 Probar la base en un teléfono (1 d)
- [ ] Creo y consulto registros en modo avión sin errores

### F1-T2 Editar y borrar registros (3 d)
- [ ] Corrijo o elimino un registro, con confirmación antes de borrar

## Fase 2: Núcleo de la propuesta

**Objetivo:** Construir lo que el cliente usa cada semana. **Estimación:** 7 días. **Rama:** `fase-2`.

### F2-T1 Importar inscritos (3 d)
- [ ] Datos: tablas, migración y consultas necesarias (solo agregar al arreglo de migraciones)
- [ ] Lógica: regla en `src/lib/` con su prueba
- [ ] Pantalla: flujo completo con estados vacíos y errores en español
- [ ] Verificar en un teléfono en modo avión

**Se acepta cuando:** Importo un CSV y veo filas cargadas y rechazadas.

### F2-T2 Lectura QR sin conexión (4 d)
- [ ] Datos: tablas, migración y consultas necesarias (solo agregar al arreglo de migraciones)
- [ ] Lógica: regla en `src/lib/` con su prueba
- [ ] Pantalla: flujo completo con estados vacíos y errores en español
- [ ] Verificar en un teléfono en modo avión

**Se acepta cuando:** Un QR válido registra el ingreso en modo avión.

## Fase 3: Diferenciador

**Objetivo:** Construir lo que justifica pagar por la app. **Estimación:** 11 días. **Rama:** `fase-3`.

### F3-T1 Sincronización entre puertas (6 d)
- [ ] Datos: tablas, migración y consultas necesarias (solo agregar al arreglo de migraciones)
- [ ] Lógica: regla en `src/lib/` con su prueba
- [ ] Pantalla: flujo completo con estados vacíos y errores en español
- [ ] Servidor: endpoint, permisos y manejo sin conexión

**Se acepta cuando:** Dos puertas terminan con la misma lista de ingresos.

### F3-T2 Detección de repetidos (2 d)
- [ ] Datos: tablas, migración y consultas necesarias (solo agregar al arreglo de migraciones)
- [ ] Lógica: regla en `src/lib/` con su prueba
- [ ] Pantalla: flujo completo con estados vacíos y errores en español
- [ ] Verificar en un teléfono en modo avión

**Se acepta cuando:** Un segundo ingreso muestra hora y puerta del primero.

### F3-T3 Informe de asistencia (3 d)
- [ ] Datos: tablas, migración y consultas necesarias (solo agregar al arreglo de migraciones)
- [ ] Lógica: regla en `src/lib/` con su prueba
- [ ] Pantalla: flujo completo con estados vacíos y errores en español
- [ ] Verificar en un teléfono en modo avión

**Se acepta cuando:** El informe muestra ingresos por hora y total.

## Fase 4: Piloto y lanzamiento

**Objetivo:** Validar con clientes reales y publicar. **Estimación:** 12 días. **Rama:** `fase-4`.

### F4-T1 Piloto con 1 a 3 clientes (10 d)
- [ ] Usan la app dos semanas y anoto qué falta

### F4-T2 APK y release v1.0.0 (2 d)
- [ ] El APK instala y funciona en un teléfono limpio

## Si te trabás
Más de dos horas sin avanzar: reducí la tarea al caso mínimo y anotá lo que quedó fuera en el backlog.
