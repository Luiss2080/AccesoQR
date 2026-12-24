# Estado del código

## Ya funciona (24/12/2026)
- Cuentas por organización con roles **organizador** y **portero**, login con límite de intentos, cambio de contraseña y cierre de sesión.
- Eventos con código, horario, regla de reingreso (con máximo) y puertas: crear, editar, borrar, favorito y evento activo.
- **HU-01** Importar inscritos desde CSV o texto pegado, con vista previa, filas rechazadas con su motivo y reimportación sin duplicar.
- **HU-02** Escáner a pantalla completa (cámara con `expo-camera`; en web, ingreso manual), resultado en color, sonido, vibración y lectura continua, todo sin conexión.
- **HU-03** Sincronización entre puertas por el servidor de la organización (`servidor/`) con reintentos, o por paquete de archivo sin internet; conserva el primer ingreso.
- **HU-04** Alertas de entradas repetidas con hora y puerta del primer ingreso; reingresos permitidos no alertan.
- **HU-05** Informe por hora, tipo y puerta con PDF y CSV; nombres solo con consentimiento.
- Asistentes con ficha, QR de la entrada en PDF, ingreso manual y reingreso autorizado; historial; notificaciones; preferencias (tema, texto, escáner); equipo; respaldo; ayuda; reclamos.

Detalle y verificación en [AUDITORIA.md](AUDITORIA.md). Credenciales de prueba en [CREDENCIALES.md](CREDENCIALES.md).

## Siguiente (ver [PLAN.md](PLAN.md))
- [x] Editar y borrar registros
- [x] Escanear QR con la cámara
- [x] Distinguir duplicado de código inválido
- [x] Importar la lista de asistentes
- [x] Sincronizar la cola (servidor incluido en `servidor/`)
- [x] Reporte para auspiciadores
- [ ] Probar en un teléfono Android real y generar el APK

## Cómo empezar
```bash
npm install
npm run web      # http://localhost:8090
npx expo start   # Expo Go
```
