#!/usr/bin/env bash
# Crea los issues del plan de AccesoQR. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Importar inscritos" --body "Fase 2: Núcleo de la propuesta. Criterio: Importo un CSV y veo filas cargadas y rechazadas. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] Lectura QR sin conexión" --body "Fase 2: Núcleo de la propuesta. Criterio: Un QR válido registra el ingreso en modo avión. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Sincronización entre puertas" --body "Fase 3: Diferenciador. Criterio: Dos puertas terminan con la misma lista de ingresos. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Detección de repetidos" --body "Fase 3: Diferenciador. Criterio: Un segundo ingreso muestra hora y puerta del primero. Ver docs/PLANNING.md."
gh issue create --title "[F3-T3] Informe de asistencia" --body "Fase 3: Diferenciador. Criterio: El informe muestra ingresos por hora y total. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
