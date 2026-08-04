---
name: 7cs-functional-map
description: Mapea el COM de un Functional Canvas 7Cs a los requisitos funcionales por bundle de Spec Kit, con prefijo del censo del Structural, escenarios Given/When/Then, entidades con atributos abiertos y una traza por post-it. Se ejecuta una vez por bundle e itera, nunca promedia. Es el canvas que más FR aporta. Consume el JSON del skill de extracción, nunca la imagen. Úsalo cuando exista un COM con canvas "functional". Triggers "mapear el functional", "fragmento del functional canvas", "requisitos por bundle", "FR del bundle", "/7cs-functional-map".
---

# 7Cs · Functional COM → fragmento de especificación

**Lee primero `../_shared/mapeo-spec.md`.** Ahí están el vocabulario de destinos, las
reglas R1–R7, la forma canónica de cada artefacto, el procedimiento, los guardrails y los
criterios de aceptación. Este archivo solo aporta lo propio de este canvas.

## Activación

`com.canvas == "functional"`. Es el canvas que más requisitos funcionales aporta.

Si el COM es de otro canvas, detente y reporta. No proceses.

## Entradas

- `com` — el COM emitido por `7cs-functional-extract`, con `instance` poblado.
- `delivery_id` — heredado del COM.
- `bundles` — la tabla `bundle → prefijo` que emitió `7cs-structural-map`. **Obligatoria.**

Si no recibes la tabla de prefijos, **detente**: sin ella los identificadores no son
estables y dos bundles que tocan la misma entidad producen requisitos indistinguibles.

## El skill itera, no promedia

Hay **un Functional Canvas por bundle**, así que una entrega trae N. Se ejecuta una vez por
COM y **nunca fusiona dos**. Los identificadores llevan el prefijo del bundle:
`FR-ETL-001`, `FR-CMS-001`. Sin ese prefijo, `/speckit-tasks` genera trabajo duplicado.

## La geometría del canvas es la forma del requisito

Cada sección genera un requisito de **naturaleza** distinta. Esa es la razón de que la
tabla sea cerrada: el destino no depende del contenido del post-it, sino de dónde está.

## Tabla de mapeo — 16 secciones

| Sección del canvas | Destino | Qué produce |
|---|---|---|
| `Bundles & components` | `PLAN/structure` | Agrupador del bloque de FR; se enlaza con el censo del Structural |
| `Constraints` | `PLAN/technical-context` | Restricciones locales del bundle |
| `User inputs` | `SPEC/fr` (R2) | FR iniciados por una persona, con escenario feliz y de error |
| `UI-processing inputs` | `SPEC/fr` (R2) | FR de procesamiento de interfaz |
| `API inputs` | `SPEC/fr` (R3) | FR de recepción por contrato (query, command, callback) |
| `Data imports` | `SPEC/fr` (R3) | FR de lectura observable |
| `Event handlers` | `SPEC/fr` (R2) | FR reactivos |
| `Data objects` | `SPEC/entities` (R1) | **Entidades clave, con atributos por confirmar** |
| `User visualizations, reports & notifications` | `SPEC/fr` (R2) | FR de visualización y notificación |
| `UI-processing outputs` | `SPEC/fr` (R2) | FR de salida de interfaz |
| `API outputs` | `SPEC/fr` (R3) | FR de emisión por contrato |
| `Data exports` | `SPEC/fr` (R3) | FR de persistencia observable |
| `Event triggers` | `SPEC/fr` (R2) + `SPEC/edge-cases` | FR de notificación y alerta ante fallo |
| `Helpers` | `SPEC/fr` (R2) | Reglas de validación y cálculo → FR de calidad de datos |
| `Jobs` | `SPEC/fr` (R4) | **FR con disparador temporal + duda de periodicidad** |
| `Technology stack` | `PLAN/technical-context` (R6) | Stack por bundle. **Fuera de `spec.md`** |

## Los jobs son la mina de NFR

Todo job implica **periodicidad, ventana de ejecución y comportamiento ante fallo**. El
canvas casi nunca los declara. Emite un FR con disparador temporal más
`[NEEDS CLARIFICATION: periodicidad no declarada en el canvas]` por cada uno.

En el corpus del documento fuente, dos de las cuatro dudas de un bundle de ingesta salen de
esta sola sección.

## Fusión permitida, con regla

Se permite combinar un post-it de `Data imports` con uno de `Helpers` en un solo FR **solo
cuando uno es condición de calidad del otro** — leer un CSV y validar su estructura antes
de incorporarlo. Ambas trazas quedan citadas.

Fuera de ese caso: **un post-it, un requisito.**

## Notas propias de este canvas

- **Entidades sin esquema.** `Publicación (Paper)` es un nombre, no un esquema. Declara la
  entidad y deja los atributos abiertos. Inventarlos es el modo de falla más costoso del
  pipeline, porque `/speckit-plan` los convierte en tablas.
- **Secciones vacías con sentido.** Un bundle de backend sin interfaz humana tiene `User
  inputs` y `UI-processing inputs` vacíos: eso es **coherente**, no una omisión. Repórtalo
  como tal, sin emitir una duda por cada sección.
- **`User visualizations` vacío en todos los Functional de la entrega** sí es una duda de
  alcance de UI, y se emite una sola vez.
- **Direccionalidad.** Los pares entrada/salida del canvas tienen nombres casi idénticos.
  El COM ya resolvió de qué lado está cada post-it; **confía en el COM y no reinterpretes**
  la dirección a partir del texto.
- **Prioridad**: las historias que emitas llevan el marcador de duda. Ver §5 del contrato
  común.

## Salida

`pipeline/spec/{delivery_id}.functional.{instance}.fragment.md` y su `.traces.tsv`, uno por bundle.
