# Credenciales de prueba

Las cuentas de demostración se crean solas la primera vez que se abre la app en modo desarrollo (`__DEV__`). En el login, la fila **«Acceso rápido de prueba»** completa el usuario y la contraseña con un toque (no entra sola: después se toca **Entrar**). Esa fila no aparece en la versión publicada.

| Usuario | Contraseña | Nombre | Rol | Organización | Para probar |
|---|---|---|---|---|---|
| `valeria` | `acceso123` | Valeria Suárez | Organizadora | Ferias del Oriente (con datos) | Todo: eventos, puertas, importar CSV, escanear, alertas, sincronizar, informe, equipo y respaldo |
| `marco` | `acceso123` | Marco Antelo | Portero (Puerta Norte) | Ferias del Oriente (con datos) | Lo que puede un portero: escanear, ingreso manual, ver asistentes y sincronizar (sin configurar eventos ni ver informes) |
| `lucia` | `acceso123` | Lucía Paz | Organizadora | Congresos Andinos (vacía) | Los estados vacíos y el primer uso |

Datos de la organización con datos: tres eventos (Expo Emprende Oriente 2026 hoy, con reingreso hasta 2 veces y tres puertas; Congreso de Innovación Educativa en 9 días, sin reingreso; Feria del Café y el Cacao hace 12 días), 280 inscritos, ingresos de dos teléfonos, alertas sin revisar, 14 ingresos sin compartir y dos reclamos. Todos los nombres, empresas y lugares son inventados.

Cada organización guarda sus datos en su propia base local (`accesoqr-demo.db`, `accesoqr-vacia.db`); las cuentas están en `accesoqr-cuentas.db`. Una organización creada desde **Crear organización** empieza vacía con su organizador.

## Probar el escáner

- En el teléfono (Expo Go o APK): **Escanear** abre la cámara. Puedes mostrar el QR de un asistente desde otro teléfono (ficha del asistente → la entrada).
- En la web no hay cámara: la misma pantalla ofrece **Escribe el código** (el impreso bajo el QR o el texto completo). En desarrollo aparecen chips **«Probar con»** con un QR válido, uno ya usado, uno de otro evento y uno alterado.

## Ver la app

```bash
npm install
npm run web        # Expo web en http://localhost:8090 (react-native-web, solo para probar)
npx expo start     # Expo Go en Android/iOS
```

Para una exportación web estática con la demo (por ejemplo, para mostrarla sin servidor de desarrollo): `EXPO_PUBLIC_DEMO=1 npx expo export --platform web`. Sin esa variable, la exportación sale como versión publicada: sin cuentas demo ni «Acceso rápido de prueba».

## Servidor de sincronización (opcional)

```bash
ACCESOQR_TOKEN=una-clave-de-al-menos-16 PORT=8787 node servidor/servidor.js
```

En **Sincronizar puertas → Por internet → Configurar** se escribe la dirección (por ejemplo `http://192.168.1.10:8787`) y la misma clave. La clave no se guarda en el código ni en el repositorio.
