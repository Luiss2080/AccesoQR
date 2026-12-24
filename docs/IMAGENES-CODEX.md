# Imágenes para generar con Codex — AccesoQR

> Objetivo: que AccesoQR tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login con
> escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva, curva
> decorativa de las hojas, ilustraciones de bienvenida y de estados vacíos, y un catálogo propio (tipos de entrada).

## Cómo usar este archivo

1. Cada prompt (bloque de código) se pega tal cual en Codex, seguido de las **restricciones comunes** (sección 1).
2. Se genera con el **tamaño de generación** indicado y se recorta o redimensiona al **tamaño final**.
3. Se guarda con el nombre exacto en `assets/images/<tipo>/` (una subcarpeta por tipo). Cada PNG pesa menos de 500 KB.
4. Se revisa la lista de control del final antes de hacer commit (un commit por imagen: «Imagen: <nombre>»).
5. Las imágenes se piden desde el catálogo central `src/ui/imagenes.ts`; ninguna pantalla hace `require` suelto.

## 1. Restricciones comunes (van al final de cada prompt)

```
Restricciones: sin texto, sin letras, sin números, sin logos ni marcas reales (tampoco en credenciales, pancartas,
stands, pantallas, carteles ni ropa: todo es genérico con superficies lisas de color), sin rostros realistas
identificables, sin marcas de agua. Los códigos QR que aparezcan son patrones genéricos de cuadritos que no se pueden
leer. El verde no debe ser el color dominante (es el de CrucePass y el de «entrada válida»). Alta definición, bordes
limpios.
```

## 2. Concepto visual

La **entrada de una feria o congreso en Santa Cruz de la Sierra**: un arco de ingreso con lonas lisas violetas, una
fila ordenada de asistentes con credenciales colgadas de una cinta (lanyard), un portero con chaleco que apunta su
teléfono a un **código QR** que brilla, y al fondo un pabellón de exposiciones con techo curvo y palmeras. El símbolo
de la app es un **código QR violeta con un marco de escáner y un check**. Luz cálida de tarde, cielo despejado. Las
personas son pequeñas, de espaldas o de perfil, sin rostros.

## 3. Paleta (de `src/theme.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `primario` | `#A855F7` | Violeta principal: QR, lonas, brillos |
| `secundario` | `#7E22CE` | Violeta profundo: sombras, inicio del degradado |
| `claro` | `#D8B4FE` | Brillos y reflejos |
| `suave` | `#F3E8FF` | Cielo claro, fondos suaves |
| `oscuro` | `#3B0764` | Violeta noche: olas oscuras y siluetas (equivale al petróleo de CrucePass) |
| `fondo` | `#F1F5F9` | Color al que se funden las curvas inferiores |
| acento cálido | `#FBBF24` | Solo en luces y pequeños destellos |
| estados | `#16A34A` / `#EA580C` / `#DC2626` | Solo en las ilustraciones de válido, repetido e inválido |

## 4. La fórmula CrucePass, adaptada

| Pieza en CrucePass | Medida | Equivalente en AccesoQR |
|---|---|---|
| `logo.png` (bus 3D en cuadrado redondeado, arco verde) | 512×512 | `marca/icon.png`: QR violeta con marco de escáner y check, arco violeta noche |
| `cabecera_login.png` (escena a la derecha, marca a la izquierda) | 841×535 | `cabeceras/cabecera-login.png`: arco de ingreso de la feria con la fila |
| `pie_login.png` (ola petróleo con skyline tenue) | 841×255 | `cabeceras/pie-login.png`: ola violeta noche con siluetas de pabellones |
| `cabecera_estudiante.png` (escena a la derecha, curva inferior) | 841×375 | `cabeceras/cabecera-inicio.png`: portero escaneando una credencial |
| Ola verde en la esquina de las tarjetas | — | `decor/card-curve.png` (ola violeta) |
| Ilustraciones de bienvenida y vacíos | — | `bienvenida/*`, `ilustraciones/*` y `vacios/*` |
| Catálogo propio | — | `tipos/*` (6 tipos de entrada) |

**Diferencia con CrucePass:** las imágenes no llevan texto: `NOMBRE` y `ESLOGAN` de `src/theme.ts` los pone el
código, así no hay faltas de ortografía generadas por la IA.

---

## 5. Marca

### 5.1 Ícono de la app — `marca/icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** opaco
- **Uso:** `app.json` (`icon`), logo del login, del Inicio y del informe PDF.

```
Ícono de aplicación móvil para "AccesoQR", una app de control de ingreso a ferias y congresos con códigos QR que
funciona sin internet. Estilo ilustración 3D semirrealista, brillante y limpio, como un ícono premium de iOS/Android.

Composición: cuadrado con esquinas muy redondeadas (radio ~22%) que ocupa todo el lienzo. En primer plano y centrado,
un código QR genérico en relieve de color blanco sobre una placa violeta #A855F7, rodeado por cuatro esquinas de marco
de escáner gruesas y brillantes; una línea de luz horizontal #D8B4FE cruza el QR como un láser de lectura, y en la
esquina inferior derecha un círculo con un check blanco grueso. Detrás, pequeño y desenfocado, un arco de ingreso de
feria.

Fondo del cuadrado: degradado diagonal de violeta profundo #7E22CE (abajo a la izquierda) a violeta #A855F7 (arriba a
la derecha), con un brillo suave arriba. Un arco grueso violeta noche #3B0764 con un filo brillante violeta claro
recorre el borde inferior izquierdo y sube por la derecha, como el arco del logo de CrucePass.

Iluminación de estudio suave desde arriba a la izquierda. Se tiene que entender a 48 px: el QR con su marco es lo
principal.
```

### 5.2 Primer plano del ícono adaptable (Android) — `marca/adaptive-icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** transparente
- **Uso:** `app.json` → `android.adaptiveIcon.foregroundImage` con `backgroundColor: "#7E22CE"`.

```
El mismo símbolo del ícono de AccesoQR: un código QR genérico blanco sobre una placa violeta #A855F7 con cuatro
esquinas de marco de escáner y un círculo con check blanco abajo a la derecha, estilo 3D semirrealista brillante.

Fondo completamente transparente (PNG con canal alfa): sin cuadrado, sin degradado, sin escena detrás. El símbolo
centrado ocupa como máximo el 60% central del lienzo (zona segura de Android), con margen parejo alrededor.
```

### 5.3 Pantalla de carga — `marca/splash.png`

- **Generación:** 1024×1536 · **Final:** 1284×2778 (se agranda el fondo; el logo queda centrado) · **Fondo:** opaco
- **Uso:** `app.json` → plugin `expo-splash-screen` (fondo `#9333EA`).

```
Pantalla de carga vertical para la app móvil "AccesoQR". Fondo en degradado vertical de violeta profundo #7E22CE
(abajo) a violeta #A855F7 (arriba), con ondas curvas muy sutiles y un brillo claro en el centro.

En el centro exacto, el ícono de la app: un cuadrado redondeado con un código QR genérico blanco con marco de escáner
y un check, estilo 3D brillante, con un halo de luz #F3E8FF detrás. Debajo del ícono, espacio libre.

En el tercio inferior, la silueta muy tenue de pabellones de feria con techos curvos y palmeras, en un violeta más
oscuro que el fondo, y una línea curva fina violeta noche #3B0764 que cruza de lado a lado. Minimalista y elegante.
```

### 5.4 Favicon (web) — `marca/favicon.png`

No se genera: se deriva del ícono (48×48) con Pillow.

### 5.5 Marca del informe (PDF) — `marca/informe-marca.png`

- **Generación:** 1536×1024 · **Final:** 1200×300 · **Fondo:** transparente
- **Uso:** encabezado del informe de asistencia para auspiciadores.

```
Franja horizontal decorativa para el encabezado de un informe impreso: a la izquierda, el símbolo de AccesoQR (código
QR genérico blanco sobre placa violeta #A855F7 con marco de escáner y check) en 3D suave; hacia la derecha, ondas
curvas violeta #A855F7 y violeta claro #D8B4FE que se desvanecen a transparente, con pequeños puntos de luz.
Fondo totalmente transparente. Mucho espacio libre a la derecha para que el código escriba el título.
```

---

## 6. Cabeceras

### 6.1 Cabecera del login — `cabeceras/cabecera-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×977 · **Fondo:** opaco
- **Uso:** parte superior del login; el nombre de la app va encima, a la izquierda.

```
Ilustración horizontal 3D estilizada para la cabecera de una app de control de ingreso a eventos. A la DERECHA (60%
del ancho): el arco de ingreso de una feria con lonas lisas violetas #A855F7 y violeta profundo #7E22CE, una fila
ordenada de cuatro asistentes pequeños de espaldas con credenciales colgadas de cintas violetas, y un portero con
chaleco violeta que sostiene un teléfono del que sale un brillo de lectura sobre un QR genérico flotante. Al fondo, un
pabellón de exposiciones con techo curvo blanco y dos palmeras, cielo claro #F3E8FF.

A la IZQUIERDA (40%): zona limpia y muy clara, casi blanca (#FAF5FF), con solo un degradado suave, para poner encima
el nombre de la app y el eslogan. En la parte inferior, una curva suave que se funde con #F1F5F9.
```

### 6.2 Pie del login — `cabeceras/pie-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×466 · **Fondo:** opaco
- **Uso:** pie del login, debajo de «Síguenos en redes».

```
Franja horizontal para el pie de una pantalla de login. Arriba, color liso #F1F5F9 que baja hacia una ola ancha y
suave violeta noche #3B0764 con un filo fino violeta #A855F7 brillante. Dentro de la ola, siluetas muy tenues de
pabellones de feria con techos curvos, un arco de ingreso y palmeras, en violeta un poco más claro, y pequeñas luces
cálidas #FBBF24. Minimalista, sin personas.
```

### 6.3 Cabecera del inicio — `cabeceras/cabecera-inicio.png`

- **Generación:** 1536×1024 · **Final:** 1536×685 · **Fondo:** opaco
- **Uso:** fondo de la cabecera del Inicio y de las pantallas internas (con velo violeta encima).

```
Ilustración horizontal 3D estilizada para la cabecera de una app de control de ingreso. Escena: puerta de ingreso de
un congreso bajo techo, con un mostrador de acreditación violeta, una mano que sostiene un teléfono escaneando la
credencial con QR genérico de un asistente (de perfil, sin rostro definido), luces cálidas del salón y lonas violetas
#A855F7 lisas al fondo. La escena ocupa la DERECHA; la izquierda queda más oscura y despejada (violeta profundo
#7E22CE a violeta noche #3B0764) para poner texto blanco encima. Luz de salón suave, profundidad de campo.
```

---

## 7. Decoración

### 7.1 Curva de las hojas — `decor/card-curve.png`

- **Generación:** 1536×1024 · **Final:** 1200×300 · **Fondo:** transparente
- **Uso:** esquina inferior derecha de las tarjetas destacadas (`Hoja curva`).

```
Ola decorativa abstracta que sube desde la esquina inferior derecha: dos capas de curvas suaves en violeta #A855F7 al
35% y violeta claro #D8B4FE al 25% de opacidad, con bordes muy suaves. Fondo totalmente transparente, el resto del
lienzo vacío.
```

---

## 8. Bienvenida (3 pasos)

Todas: **Generación** 1024×1024 · **Final** 720×720 · **Fondo** transparente · **Uso:** `app/bienvenida.tsx`.

### 8.1 `bienvenida/bienvenida-importar.png`

```
Ilustración 3D suave: una planilla genérica (hoja con filas de colores lisos, sin texto) que se convierte en una lista
de credenciales con QR genéricos que vuelan hacia un teléfono violeta #A855F7. Fondo transparente, sombra suave.
```

### 8.2 `bienvenida/bienvenida-escanear.png`

```
Ilustración 3D suave: un teléfono violeta #7E22CE con la cámara apuntando a una credencial con cinta violeta y QR
genérico; un marco de escáner brillante #D8B4FE rodea el QR y aparece un círculo verde con check; un pequeño ícono de
nube tachada indica que funciona sin internet. Fondo transparente.
```

### 8.3 `bienvenida/bienvenida-informe.png`

```
Ilustración 3D suave: un tablero con un gráfico de barras violeta #A855F7 que sube y una dona de colores (violeta,
naranja, ámbar), al lado un documento genérico con una franja violeta y un sobre que sale volando. Fondo transparente.
```

---

## 9. Ilustraciones

Todas: **Generación** 1024×1024 · **Final** 600×600 · **Fondo** transparente.

| Archivo | Uso | Prompt |
|---|---|---|
| `ilustraciones/sincronizar.png` | Estado de sincronización (HU-03) | `Ilustración 3D suave: dos teléfonos violetas #A855F7 sobre dos pequeños arcos de ingreso, unidos por flechas curvas violeta claro #D8B4FE que intercambian credenciales con QR genérico; una nube pequeña arriba. Fondo transparente.` |
| `ilustraciones/alerta-repetido.png` | Pantalla de alerta de entrada repetida (HU-04) | `Ilustración 3D suave: dos credenciales idénticas con QR genérico superpuestas, una con un triángulo de advertencia naranja #EA580C y un pequeño reloj al lado. Fondo transparente.` |
| `ilustraciones/importar-csv.png` | Importación con vista previa (HU-01) | `Ilustración 3D suave: una hoja de cálculo genérica con filas de colores lisos (sin texto), algunas filas con check verde y una con una cruz roja pequeña, entrando en una carpeta violeta #A855F7. Fondo transparente.` |
| `ilustraciones/informe.png` | Informe de asistencia (HU-05) | `Ilustración 3D suave: un documento impreso con gráfico de barras violeta y dona, junto a un apretón de manos estilizado sin rostros que representa a los auspiciadores. Fondo transparente.` |
| `ilustraciones/respaldo.png` | Respaldo y restauración | `Ilustración 3D suave: un teléfono violeta del que sale una caja fuerte pequeña con un escudo y una flecha circular de restaurar, en violeta #7E22CE y violeta claro. Fondo transparente.` |
| `ilustraciones/sin-camara.png` | Permiso de cámara denegado o web | `Ilustración 3D suave: una cámara de teléfono con una línea diagonal suave y, al lado, un teclado numérico violeta #A855F7 que representa el ingreso manual del código. Fondo transparente.` |

---

## 10. Estados vacíos

Todas: **Generación** 1024×1024 · **Final** 480×480 · **Fondo** transparente · estilo 3D suave con poco detalle, un
solo objeto principal violeta y sombras suaves.

| Archivo | Pantalla | Objeto principal |
|---|---|---|
| `vacios/vacio-eventos.png` | Eventos | `Un calendario de escritorio violeta #A855F7 con una estrella pequeña y un arco de ingreso en miniatura al lado.` |
| `vacios/vacio-asistentes.png` | Asistentes | `Una pila de credenciales con cinta violeta, todas en blanco, con un signo más suave.` |
| `vacios/vacio-ingresos.png` | Historial de lecturas | `Un torniquete de ingreso violeta sin nadie, con un camino de puntos que entra.` |
| `vacios/vacio-busqueda.png` | Búsqueda sin resultados | `Una lupa violeta sobre una credencial con QR genérico borroso.` |
| `vacios/vacio-avisos.png` | Notificaciones | `Una campana violeta dormida con pequeñas zetas hechas de puntos, sin letras.` |
| `vacios/vacio-alertas.png` | Detección de repetidos | `Un escudo violeta con un check que protege una credencial con QR genérico.` |
| `vacios/vacio-ayuda.png` | Ayuda sin resultados | `Un salvavidas violeta y blanco con un signo de pregunta hecho de puntos.` |
| `vacios/vacio-usuarios.png` | Equipo de puertas | `Dos chalecos de portero violetas colgados en un perchero, con una credencial.` |
| `vacios/vacio-informe.png` | Informe sin ingresos | `Un gráfico de barras violeta vacío con una regla y una hoja en blanco.` |

---

## 11. Catálogo propio: tipos de entrada

Todas: **Generación** 1024×1024 · **Final** 256×256 · **Fondo** transparente · **Uso:** filas de asistentes, chips de
tipo, gráfico «por tipo» del informe. Estilo: objeto 3D redondeado tipo ícono, iluminación suave, una sola pieza.

| Archivo | Tipo | Objeto |
|---|---|---|
| `tipos/general.png` | General | `Una credencial con cinta violeta #A855F7 y QR genérico.` |
| `tipos/vip.png` | VIP | `Una credencial dorada #FBBF24 con una estrella y cinta violeta noche #3B0764.` |
| `tipos/expositor.png` | Expositor | `Un stand de feria pequeño con mostrador violeta y un toldo liso.` |
| `tipos/prensa.png` | Prensa | `Un micrófono de mano con una cámara de fotos pequeña al lado, en violeta y gris.` |
| `tipos/staff.png` | Staff | `Un chaleco de portero violeta con franjas reflectivas lisas y un walkie-talkie.` |
| `tipos/invitado.png` | Invitado | `Un sobre de invitación violeta claro #D8B4FE abierto con una tarjeta con estrella.` |

---

## 12. Lista de control antes del commit

- [ ] Sin texto, letras, números ni marcas (revisar credenciales, pantallas y lonas).
- [ ] QR genéricos que no se pueden leer.
- [ ] Transparencia real donde se pidió (sin fondo blanco ni cuadriculado); esquinas negras rellenadas.
- [ ] Tamaño final exacto y menos de 500 KB.
- [ ] Violeta como color dominante; verde solo en el check de «válido».
- [ ] Guardada en su subcarpeta y registrada en `src/ui/imagenes.ts`.

## 13. Inventario

| Archivo | Estado |
|---|---|
| marca/icon.png, adaptive-icon.png, splash.png, favicon.png, informe-marca.png | pendiente |
| cabeceras/cabecera-login.png, pie-login.png, cabecera-inicio.png | pendiente |
| decor/card-curve.png | pendiente |
| bienvenida/* (3) | pendiente |
| ilustraciones/* (6) | pendiente |
| vacios/* (9) | pendiente |
| tipos/* (6) | pendiente |
