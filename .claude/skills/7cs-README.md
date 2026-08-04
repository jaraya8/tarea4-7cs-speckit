# Skills de extracción 7Cs → COM

Seis skills, uno por tipo de canvas del framework 7Cs. Cada uno lee **una imagen** de un
tablero (PNG, o una página de PDF) y emite su **Canvas Object Model (COM)**: el JSON
canónico con el contenido literal del tablero, post-it por post-it, con coordenadas.

Copian; no interpretan. Toda interpretación es trabajo de la capa siguiente.

## Los seis

| Skill | Título del tablero que lo activa | Secciones | Instancias por entrega |
|---|---|---|---|
| [`7cs-business-context-extract`](7cs-business-context-extract/SKILL.md) | `Business Context Canvas` | 10 | 1 |
| [`7cs-architectural-context-extract`](7cs-architectural-context-extract/SKILL.md) | `Architectural Context Canvas` | 10 | 1 |
| [`7cs-system-context-extract`](7cs-system-context-extract/SKILL.md) | `System Context Canvas` | 16 | 1 |
| [`7cs-structural-extract`](7cs-structural-extract/SKILL.md) | `Structural Canvas` | 16 | 1 |
| [`7cs-functional-extract`](7cs-functional-extract/SKILL.md) | `Functional Canvas` | 16 | **N** (una por bundle) |
| [`7cs-deployment-extract`](7cs-deployment-extract/SKILL.md) | `Deployment Canvas` | 15 | 1 |

El contrato que comparten —esquema del COM, identificadores, procedimiento, guardrails y
criterios de aceptación— vive en [`_shared/extraccion-com.md`](_shared/extraccion-com.md)
y es su SSOT. Cada `SKILL.md` aporta solo lo propio de su canvas: el vocabulario cerrado
de secciones, la geometría del tablero y sus errores de lectura característicos.

## Activación en Claude Code

Viven en `.claude/skills/`, que es la ruta de descubrimiento: Claude Code los carga solos y
se invocan con `/7cs-<canvas>-extract`. Conviven acá con los diez skills `speckit-*` que
instaló `specify init`.

`_shared/` no tiene `SKILL.md`, así que no se descubre como skill: es material que cada
`SKILL.md` referencia por ruta relativa.

## Procedencia

- **Plantilla:** 7Cs v1.1 June 2026, Apheleia SE / upstream-se · DCC Universidad de Chile,
  CC BY-SA 4.0. El vocabulario de secciones se transcribió de los rótulos impresos en los
  tableros de [`docs/canvasv1/`](../../docs/canvasv1/), que son esa plantilla.
- **Método:** *De canvas 7Cs a especificaciones ejecutables con Spec Kit* (DCC, Diploma de
  Postítulo en Ingeniería de Software) — esquema del COM (Fig. 3), regla de oro del paso 3
  y contrato de skill del paso 5.1.

## Decisiones de diseño que conviene conocer

- **Ingesta distribuida, no centralizada.** El documento fuente propone un
  `7cs-canvas-ingest` único que clasifica y segmenta todas las páginas de una entrega. Acá
  se distribuyó en seis skills, uno por canvas, porque la entrada es una imagen por
  tablero: si ya se sabe qué canvas se está procesando, un clasificador central no aporta
  y sí agrega un punto de falla. Cada skill verifica el título y se detiene si no calza.
- **El color no se registra.** No es semántico en este corpus: en los tableros de
  Almacén Conectado hay post-its morados que dicen "(preliminar)" y otros que no, y un
  celeste suelto. Sin convención declarada, leerlo sería inventar.
- **Identificadores por sección.** `{delivery_id}-{ABREV}-{nn}`, correlativo dentro de
  cada sección. El documento fuente usa dos convenciones distintas en sus ejemplos
  (`E1-BO-01` y `E1-SCC-14`); se adoptó la primera, que es estable si se agrega un post-it
  en medio del tablero.
- **Vacío ≠ "No aplica".** Una sección sin post-its va a `empty_sections`. Un post-it cuyo
  texto dice "No aplica" es un sticky normal. La diferencia es lo que permite después
  distinguir una decisión de un olvido.
- **Ilegible se declara, no se adivina.** Los post-its que no se puedan leer con confianza
  van a `unreadable[]` con su bbox, para que alguien recorte la imagen y verifique.

## Fuera de alcance

Estos seis skills son la etapa de ingesta. Falta, y es trabajo posterior:

1. Los seis skills de **mapeo** sección → destino de especificación (las tablas de la
   Parte 3 del documento fuente).
2. `7cs-spec-compose` — ensambla los fragmentos y deduplica entre canvases.
3. `7cs-spec-audit` — métricas de cobertura (C), ambigüedad (A), contaminación técnica (T)
   y verificabilidad (V).
4. El **Automation Canvas (7)**, que no tiene plantilla conocida ni aparece en el corpus.

## Advertencia sobre la resolución de entrada

El documento fuente reporta que las imágenes del corpus original son de 5.894×3.621 px, y
que en ellas el texto chico mide 12–14 px. Los PNG de `docs/canvasv1/` son de 2.563×1.560:
menos de la mitad en cada eje. La lectura funciona a esa resolución en los tableros
actuales, pero con poco margen. Si un tablero se llena más, conviene reexportarlo desde
Miro a mayor resolución antes de extraerlo — o el `unreadable[]` empezará a crecer.
