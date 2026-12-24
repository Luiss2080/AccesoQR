# Servidor de sincronización entre puertas

Servidor mínimo (Node 20+, sin dependencias) para que las puertas de un evento compartan sus ingresos (HU-03).

```bash
ACCESOQR_TOKEN="una-clave-de-al-menos-16-caracteres" PORT=8787 node servidor/servidor.js
```

En la app: **Sincronización entre puertas → Servidor**, escribe la dirección (por ejemplo `https://acceso.midominio.bo`)
y la misma clave. Cada puerta envía sus ingresos y recibe los de las otras; si no hay internet, quedan en la cola y
se reintenta solo.

- Guarda solo código de entrada, puerta, hora, teléfono y tipo (sin nombres ni correos).
- Datos en `servidor/datos/<EVENTO>.json` (escritura atómica).
- `GET /api/salud` para monitorear; `POST /api/sincronizar` con `Authorization: Bearer <clave>`.
- Pruebas: `src/lib/__tests__/servidor.test.ts`.

Dónde alojarlo (un VPS, un servicio gratuito para el piloto o una computadora del lugar en la misma red Wi-Fi) es
una decisión del organizador.
