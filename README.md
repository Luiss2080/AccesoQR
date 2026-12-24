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

[💡 Propuesta](#-propuesta) · [📱 Capturas](#-capturas) · [🚀 Características](#-características) · [📝 Cómo se usa](#-cómo-se-usa) · [🧰 Stack](#-stack) · [📂 Estructura](#-estructura) · [🔧 Configuración](#-configuración) · [🧪 Pruebas](#-pruebas) · [🤝 Contribuir](#-contribuir) · [📄 Licencia](#-licencia)

</div>

---

## 💡 Propuesta

Acceso en varias puertas, detección de entradas repetidas e informe para auspiciadores.

**Para:** Organizadores de ferias y congresos · **Estado:** en desarrollo (base programada y ejecutada en versión web, sin probar en teléfono)

## 📱 Capturas

| Inicio | Formulario | Detalle |
|:---:|:---:|:---:|
| <img src="docs/screenshots/inicio.png" width="240" alt="Lista de registros de AccesoQR"/> | <img src="docs/screenshots/nuevo.png" width="240" alt="Formulario para registrar evento"/> | <img src="docs/screenshots/detalle.png" width="240" alt="Detalle de un registro de AccesoQR"/> |

Capturas de la app ejecutada en su versión web, a tamaño de teléfono y con datos de ejemplo. En Android o iOS puede verse con pequeñas diferencias.

## 🚀 Características

### Ya programado
- Lista y alta, pantalla de detalle y formularios: eventos con asistentes e ingresos sin repetidos.
- Rechazo de ingresos repetidos.
- Base de datos local SQLite y validaciones con pruebas.

### Planificado
- [ ] Editar y borrar registros
- [ ] Importar inscritos
- [ ] Lectura QR sin conexión
- [ ] Sincronización entre puertas (requiere servidor)
- [ ] Informe de asistencia

## 📝 Cómo se usa

1. En **Inicio**, toca **Registrar evento** y completa el formulario.
2. Toca un registro de la lista para volver a abrirlo; al guardar uno nuevo se abre solo.
3. En el detalle se ve **ingresaron** y se agregan: registrar ingreso, lista de asistentes.

### Datos que registra

**Evento**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Nombre del evento | Texto | Sí |
| Fecha (AAAA-MM-DD) | Fecha | Usa la de hoy si se deja vacío |

**Registrar ingreso**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Código del asistente | Texto | Sí |

**Lista de asistentes**

| Campo | Tipo | Obligatorio |
|---|---|---|
| Nombre | Texto | Sí |
| Código | Texto | Sí |

### Reglas que aplica la app

- El asistente debe estar en la lista antes de registrar su ingreso.
- Un código que ya ingresó, o que no está en la lista, se rechaza.
- Hoy el código se escribe a mano: la lectura con cámara está planificada.
- Los datos se guardan solo en el dispositivo: no hay cuentas, servidor ni copia de seguridad.

## 🧰 Stack

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Pruebas | Jest |

## 🗺️ Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (7 días)
3. Diferenciador (11 días)
4. Piloto y lanzamiento (12 días)

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## 📂 Estructura

```
AccesoQR/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

## 🔧 Configuración

Requisitos: Node.js 20+ y Expo Go o un emulador.

```bash
git clone https://github.com/Luiss2080/AccesoQR.git
cd AccesoQR
npm install
npx expo start
```

## 🧪 Pruebas

```bash
npm test
npx tsc --noEmit
```

## 🤝 Contribuir

Leé la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## 📄 Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

---

<div align="center">

Hecho por [Luiss2080](https://github.com/Luiss2080)

</div>
