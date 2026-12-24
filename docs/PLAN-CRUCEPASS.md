# Plan CrucePass para AccesoQR

AccesoQR adopta la fórmula visual de CrucePass (cabecera con imagen y degradado, hoja blanca encima, radios 24/18/999, sombras suaves, títulos con barra de color, campos en píldora con ícono, botones con degradado, diálogos propios, estados vacíos ilustrados, animaciones que respetan «reducir movimiento») con la paleta violeta de la app y sus variaciones propias: escáner a pantalla completa, resultado de lectura en color sólido visible de lejos, sonido y vibración.

## Pantallas

| Ruta | Pantalla | Rol | Funciones |
|---|---|---|---|
| `/bienvenida` | Bienvenida en 3 pasos | todos | Importar, escanear, informe; botón «Saltar» |
| `/login` | Ingresar | todos | Usuario y contraseña, ojo para ver, intentos limitados, «Acceso rápido de prueba» (solo desarrollo), redes |
| `/registro` | Crear organización | — | Organización + organizador |
| `/` | Inicio | todos | Evento activo con cifras animadas, avance, accesos, ingresos sin compartir, actividad reciente, cambiar evento, campana con contador |
| `/lectura-qr-sin-conexion` | Escáner | todos | Cámara con marco animado, linterna, permiso con ilustración, ingreso manual (siempre en web), elegir puerta, resultado a pantalla completa, sonido, vibración, lectura continua, contadores |
| `/deteccion-repetidos` | Alertas | todos | Repetidos con hora y puerta del primer ingreso, otros rechazos, filtros, revisar una o todas con deshacer, deslizar |
| `/historial` | Historial | todos | Lecturas por día, filtros por resultado y puerta, buscador, «Ver más», refrescar |
| `/asistentes` | Asistentes | todos | Buscador, estado, tipo, orden, páginas, menú de acciones, 2 columnas en tablet |
| `/asistente/[id]` | Ficha | todos | QR de la entrada, compartir PDF, datos, ingresos por puerta, ingreso manual, reingreso autorizado (organizador), editar, borrar |
| `/asistente-form` | Alta / edición | organizador | Validación, código sugerido, tipo, consentimiento |
| `/eventos` | Eventos | organizador | Buscador, filtros, favoritos, cuál está activo |
| `/nuevo` | Crear / editar evento | organizador | Código sugerido y fijo si hay entradas, horario, reingreso y máximo, puertas |
| `/detalle/[id]` | Evento | todos | Cifras, reglas, puertas (agregar, renombrar, borrar), accesos, activar, borrar |
| `/importar-inscritos` | Importar CSV | organizador | Archivo o texto pegado, vista previa, filas rechazadas con motivo, plantilla, historial |
| `/sincronizacion-entre-puertas` | Sincronizar | todos | Estado de la cola, servidor con reintentos y modo automático, paquete de archivo sin internet, conflictos |
| `/informe-asistencia` | Informe | organizador | Totales, por hora, por tipo, por puerta (gráficos SVG que crecen), PDF y CSV, nombres solo con consentimiento |
| `/avisos` | Notificaciones | todos | Leídas / sin leer, marcar todas con deshacer, deslizar |
| `/ajustes` | Cuenta | todos | Perfil y avatar, contraseña, cerrar sesión, enlaces |
| `/preferencias` | Preferencias | todos | Tema claro/oscuro/sistema, tamaño de texto, sonido, vibración, lectura continua, sincronización, avisos, reducir movimiento |
| `/usuarios` | Equipo | organizador | Porteros con su puerta, activar y desactivar |
| `/respaldo` | Respaldo | organizador | Exportar e importar, vaciar datos personales |
| `/ayuda`, `/reclamos`, `/acerca` | Ayuda, reclamos, acerca | todos | Preguntas en acordeón, reclamos con estado, versión, términos y privacidad |
