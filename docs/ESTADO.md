# Estado del código

## Ya funciona
- Listado y alta de evento: `app/index.tsx`, `app/nuevo.tsx`.
- Detalle con registrar ingreso, lista de asistentes y "ingresaron": `app/detalle/[id].tsx`.
- Validación de formularios con pruebas: `src/lib/modelo.ts`.
- Tablas en `src/db/schema.ts`; formularios y consultas en `src/config.ts`.

Falta probarlo en un teléfono o emulador. Todavía no se puede editar ni borrar.

## Siguiente (ver [PLAN.md](PLAN.md))
- [ ] Editar y borrar registros
- [ ] Escanear QR con la cámara
- [ ] Distinguir duplicado de código inválido
- [ ] Importar la lista de asistentes
- [ ] Sincronizar la cola (necesita servidor)
- [ ] Reporte para auspiciadores

## Cómo empezar
```bash
npm install
npx expo start
```
