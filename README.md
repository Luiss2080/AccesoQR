<div align="center">

<img src="docs/assets/logo.svg" alt="AccesoQR" width="96" height="96"/>

# AccesoQR

**Acceso en varias puertas, detección de entradas repetidas e informe para auspiciadores.**

<p>
<img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo"/>
<img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native"/>
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript"/>
<img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite"/>
<img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT"/>
</p>

[Propuesta](#propuesta) · [Características](#características) · [Capturas](#capturas) · [Stack](#stack) · [Estructura](#estructura) · [Configuración](#configuración) · [Pruebas](#pruebas) · [Contribuir](#contribuir) · [Licencia](#licencia)

</div>

---

## Propuesta

Acceso en varias puertas, detección de entradas repetidas e informe para auspiciadores.

**Para:** Organizadores de ferias y congresos · **Estado:** las cinco historias programadas y probadas en la vista web; falta el piloto en un teléfono real

## Características

### Ya programado
- **Importar inscritos** desde CSV o texto pegado, con vista previa y filas rechazadas con su motivo; reimportar actualiza sin duplicar.
- **Lectura QR sin conexión**: escáner a pantalla completa con la cámara, resultado en color visible de lejos, sonido y vibración; en web, ingreso manual del código.
- **Control de reingresos**: cada evento decide si se puede salir y volver a entrar, con o sin límite.
- **Sincronización entre puertas** con el servidor incluido en `servidor/` (con reintentos) o con un paquete de archivo sin internet; conserva el primer ingreso.
- **Detección de repetidos** con la hora y la puerta del primer ingreso.
- **Informe de asistencia** por hora, tipo y puerta, en PDF y CSV; nombres solo con consentimiento.
- Roles organizador y portero, notificaciones, historial, tema claro/oscuro, tamaño de texto, respaldo, ayuda y reclamos.

## Capturas

| Login | Inicio | Escáner | Entrada válida | Reingreso |
|---|---|---|---|---|
| ![Login](docs/capturas/app/organizador_celular_claro_00-login.png) | ![Inicio](docs/capturas/app/organizador_celular_claro_01-inicio.png) | ![Escáner](docs/capturas/app/organizador_celular_claro_02-escaner.png) | ![Válida](docs/capturas/app/organizador_celular_claro_03-valido.png) | ![Reingreso](docs/capturas/app/organizador_celular_claro_04-reingreso.png) |

| Alertas | Asistentes | Informe | Tema oscuro | Tablet |
|---|---|---|---|---|
| ![Alertas](docs/capturas/app/organizador_celular_claro_06-alertas.png) | ![Asistentes](docs/capturas/app/organizador_celular_claro_08-asistentes.png) | ![Informe](docs/capturas/app/organizador_celular_claro_15-informe.png) | ![Oscuro](docs/capturas/app/organizador_celular_oscuro_01-inicio.png) | ![Tablet](docs/capturas/app/organizador_tablet_claro_01-inicio.png) |

Todas las capturas (organizador, portero y organización sin eventos; celular y tablet; claro y oscuro) están en [docs/capturas/app](docs/capturas/app).

Credenciales de prueba en [docs/CREDENCIALES.md](docs/CREDENCIALES.md). Guía de una página en [docs/GUIA-DE-USO.md](docs/GUIA-DE-USO.md).

## Stack

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Estilos | NativeWind (Tailwind) |
| Cámara y sonido | expo-camera, expo-audio |
| Pruebas | Jest |

## Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (7 días)
3. Diferenciador (11 días)
4. Piloto y lanzamiento (12 días)

[Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## Estructura

```
AccesoQR/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

## Configuración

Requisitos: Node.js 20+ y Expo Go o un emulador.

```bash
git clone https://github.com/Luiss2080/AccesoQR.git
cd AccesoQR
npm install
npx expo start     # Expo Go
npm run web        # vista web en http://localhost:8090
```

## Pruebas

```bash
npm test
npx tsc --noEmit
```

## Contribuir

Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

---

<div align="center">

Hecho por [Luiss2080](https://github.com/Luiss2080)

</div>
