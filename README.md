<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de AccesoQR" />
  <h1>AccesoQR</h1>
  <p><b>Acceso en varias puertas, detección de entradas repetidas e informe para auspiciadores.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="estado en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-58-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo 58" />
  <img src="https://img.shields.io/badge/React%20Native-0.88-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/NativeWind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="NativeWind 4" />
  <img src="https://img.shields.io/badge/SQLite-local-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite local" />
  <img src="https://img.shields.io/github/actions/workflow/status/Luiss2080/AccesoQR/ci.yml?branch=main&style=for-the-badge&label=CI" alt="Estado de CI" />
  <img src="https://img.shields.io/badge/licencia-MIT-green?style=for-the-badge" alt="licencia MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/AccesoQR?style=for-the-badge&color=0ea5e9" alt="Último commit" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**AccesoQR** es una app móvil para Android e iOS que funciona sin conexión: los datos quedan en el teléfono.

**Para:** organizadores de ferias y congresos · **Estado:** las cinco historias programadas y probadas en la vista web; falta el piloto en un teléfono real.

## 🎬 Vista rápida

Capturas reales de la app en el navegador, a tamaño de celular, con datos de ejemplo ficticios.

<table>
 <tr>
  <td align="center" valign="top"><img src="docs/capturas/app/organizador_celular_claro_00-login.png" width="240" alt="Inicio de sesión"><br><sub>Inicio de sesión</sub></td>
  <td align="center" valign="top"><img src="docs/capturas/app/organizador_celular_claro_01-inicio.png" width="240" alt="Inicio"><br><sub>Inicio</sub></td>
  <td align="center" valign="top"><img src="docs/capturas/app/organizador_celular_claro_02-escaner.png" width="240" alt="Escáner"><br><sub>Escáner</sub></td>
  <td align="center" valign="top"><img src="docs/capturas/app/organizador_celular_claro_03-valido.png" width="240" alt="Entrada válida"><br><sub>Entrada válida</sub></td>
 </tr>
 <tr>
  <td align="center" valign="top"><img src="docs/capturas/app/organizador_celular_claro_04-reingreso.png" width="240" alt="Reingreso"><br><sub>Reingreso</sub></td>
  <td align="center" valign="top"><img src="docs/capturas/app/organizador_celular_claro_08-asistentes.png" width="240" alt="Asistentes"><br><sub>Asistentes</sub></td>
  <td align="center" valign="top"><img src="docs/capturas/app/organizador_celular_claro_15-informe.png" width="240" alt="Informe de asistencia"><br><sub>Informe de asistencia</sub></td>
  <td align="center" valign="top"><img src="docs/capturas/app/organizador_celular_oscuro_01-inicio.png" width="240" alt="Inicio, tema oscuro"><br><sub>Inicio, tema oscuro</sub></td>
 </tr>
</table>

En tablet:

<table>
 <tr>
  <td align="center" valign="top"><img src="docs/capturas/app/organizador_tablet_claro_01-inicio.png" width="420" alt="Inicio"><br><sub>Inicio</sub></td>
  <td align="center" valign="top"><img src="docs/capturas/app/organizador_tablet_claro_15-informe.png" width="420" alt="Informe"><br><sub>Informe</sub></td>
 </tr>
</table>

Todas las capturas (organizador, portero y organización sin eventos) están en [docs/capturas/app](docs/capturas/app).

```text
Crear evento → importar inscritos → escanear en cada puerta → sincronizar puertas
   → detectar repetidos → informe en PDF y CSV
```

## ✨ Características

- **Importar inscritos** desde CSV o texto pegado, con vista previa y filas rechazadas con su motivo; reimportar actualiza sin duplicar.
- **Lectura QR sin conexión**: escáner a pantalla completa con la cámara, resultado en color visible de lejos, sonido y vibración; en web, ingreso manual del código.
- **Control de reingresos**: cada evento decide si se puede salir y volver a entrar, con o sin límite.
- **Sincronización entre puertas** con el servidor incluido en `servidor/` (con reintentos) o con un paquete de archivo sin internet; conserva el primer ingreso.
- **Detección de repetidos** con la hora y la puerta del primer ingreso.
- **Informe de asistencia** por hora, tipo y puerta, en PDF y CSV; nombres solo con consentimiento.
- Roles organizador y portero, notificaciones, historial, tema claro/oscuro, tamaño de texto, respaldo, ayuda y reclamos.

Guía de una página en [docs/GUIA-DE-USO.md](docs/GUIA-DE-USO.md).

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas y migraciones<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Estilos | NativeWind (Tailwind) |
| Cámara y sonido | expo-camera, expo-audio |
| Pruebas | Jest |

<details>
<summary>Estructura de carpetas</summary>

```text
AccesoQR/
├── app/        # Pantallas y rutas (Expo Router)
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes, capturas y estado
└── .github/    # CI y plantillas
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/AccesoQR.git
   cd AccesoQR
   npm install
   ```
2. Levanta la app y escanea el código QR con Expo Go. La base local se crea sola en el primer arranque.
   ```bash
   npx expo start
   ```
3. O mírala en el navegador.
   ```bash
   npm run web    # http://localhost:8090
   ```

Cuentas de prueba (solo en desarrollo): [docs/CREDENCIALES.md](docs/CREDENCIALES.md).

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
npm run lint
```

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo (SQLite): no hay cuentas en la nube. El servidor de `servidor/` es opcional y solo sincroniza las puertas.
- Las contraseñas locales se guardan con sal y hash. Protegen la entrada a la app, pero no reemplazan el bloqueo del teléfono.
- El respaldo se hace a mano: si se pierde el teléfono sin haber guardado uno, se pierden los datos.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).
- Los nombres aparecen en el informe solo con el consentimiento de cada persona.

## 🚧 Lo que todavía no existe

- Prueba en un teléfono real y piloto con clientes: hasta ahora se verificó en el navegador.

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md) · [Auditoría](docs/AUDITORIA.md)

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md) antes de abrir un pull request. Para errores o ideas abre un [issue](../../issues/new); los problemas de seguridad se informan según la [política de seguridad](SECURITY.md). Ayuda en [SUPPORT.md](SUPPORT.md) y cambios en el [CHANGELOG](CHANGELOG.md).

## 📄 Licencia

Distribuido bajo la licencia **MIT**. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · AccesoQR</sub>
</div>
