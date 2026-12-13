# AccesoQR: propuesta comercial

**Propuesta de valor:** Acceso en varias puertas, detección de entradas repetidas e informe para auspiciadores.

**Cliente objetivo:** Organizadores de ferias y congresos.

Este documento define las funciones que se van a construir. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## Funciones y criterios de aceptación

### P-01 Importar inscritos
- [ ] Importo un CSV y veo filas cargadas y rechazadas.

### P-02 Lectura QR sin conexión
- [ ] Un QR válido registra el ingreso en modo avión.

### P-03 Sincronización entre puertas
- [ ] Dos puertas terminan con la misma lista de ingresos.
- Requiere servidor.

### P-04 Detección de repetidos
- [ ] Un segundo ingreso muestra hora y puerta del primero.

### P-05 Informe de asistencia
- [ ] El informe muestra ingresos por hora y total.

## Servidor
Necesitan un servidor, todavía por definir: Sincronización entre puertas. Antes de empezarlas, decidí el servidor y anotá la decisión en PROPUESTA.md.

## Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## Por validar
Que organizadores de ferias y congresos tengan este problema y paguen por resolverlo.
