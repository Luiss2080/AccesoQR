# Changelog

Todos los cambios notables de este proyecto se documentan aquí. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el versionado sigue [SemVer](https://semver.org/lang/es/).

## [Sin publicar]

### Agregado
- Estructura inicial del repositorio: licencia MIT, guía de contribución, código de conducta, política de seguridad, soporte, plantillas de issues y pull requests, CI y logo.
- README con el alcance, el modelo de datos y la hoja de ruta de la app.
- App completa con la fórmula de CrucePass: cabecera con imagen, hoja blanca, campos en píldora, botones con degradado, diálogos propios, estados vacíos ilustrados, animaciones que respetan «reducir movimiento», tema claro/oscuro y tamaño de texto.
- Cuentas por organización con roles organizador y portero, login con «Acceso rápido de prueba» (solo desarrollo), cambio de contraseña y cierre de sesión.
- HU-01 Importar inscritos desde CSV con vista previa, filas rechazadas con motivo y reimportación sin duplicar.
- HU-02 Escáner QR sin conexión a pantalla completa con sonido, vibración, lectura continua e ingreso manual (web).
- HU-03 Sincronización entre puertas con servidor propio (`servidor/`) y reintentos, o por paquete de archivo.
- HU-04 Alertas de entradas repetidas con hora y puerta del primer ingreso; control de reingresos con máximo.
- HU-05 Informe por hora, tipo y puerta en PDF y CSV; nombres solo con consentimiento.
- Eventos, puertas, asistentes con QR en PDF, historial, notificaciones, preferencias, equipo, respaldo, ayuda, reclamos y acerca.
- Imágenes de marca, cabeceras, bienvenida, ilustraciones, estados vacíos y tipos de entrada generadas para la app.

### Cambiado
- La validación de formularios genérica (`src/lib/modelo.ts`) se reemplazó por validaciones por pantalla.
