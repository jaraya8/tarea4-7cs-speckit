---
name: 7cs-architectural-context-map
description: Mapea el COM de un Architectural Context Canvas 7Cs a los principios de constitution.md y a los criterios de éxito y restricciones de la especificación de Spec Kit, con una traza por post-it. Convierte metas sin número en criterios medibles con su duda de métrica, y mantiene las tecnologías fuera de spec. Consume el JSON del skill de extracción, nunca la imagen. Úsalo cuando exista un COM con canvas "architectural_context". Triggers "mapear el architectural context", "fragmento del architectural canvas", "principios para la constitución", "/7cs-architectural-context-map".
---

# 7Cs · Architectural Context COM → fragmento de especificación

**Lee primero `../_shared/mapeo-spec.md`.** Ahí están el vocabulario de destinos, las
reglas R1–R7, la forma canónica de cada artefacto, el procedimiento, los guardrails y los
criterios de aceptación. Este archivo solo aporta lo propio de este canvas.

## Activación

`com.canvas == "architectural_context"`. Es el skill que alimenta `/speckit-constitution`,
que en Spec Kit se ejecuta **una sola vez por proyecto y antes de toda especificación**.

Si el COM es de otro canvas, detente y reporta. No proceses.

## Entradas

- `com` — el COM emitido por `7cs-architectural-context-extract`. Única fuente de verdad.
- `delivery_id` — heredado del COM.

## Por qué este canvas va primero a la constitución

Sus principios son reglas transversales del proyecto. Si se dejaran en `spec.md` se
repetirían en cada feature y se contradirían entre ramas. La constitución se declara antes
y condiciona a todas las especificaciones siguientes.

## Tabla de mapeo — 10 secciones

| Sección del canvas | Destino | Qué produce |
|---|---|---|
| `Stakeholders` | `SPEC/preamble` | Quién valida la aceptación de cada requisito |
| `Business strategy` | `CONST/principles` | Objetivos de la organización |
| `IT strategy` | `CONST/principles` | Principios de plataforma (centralización, control de la arquitectura) |
| `Business goals & drivers` | `SPEC/sc` (R5/R-Q) | **Criterios de éxito medibles**, cada uno con su duda de métrica |
| `Technology goals & drivers` | `SPEC/sc` + `PLAN/technical-context` | Objetivos de integración y estandarización; lo observable asciende, el resto queda en plan |
| `Business standards & policies` | `CONST/constraints` | Restricciones de proyecto (p. ej. solo software libre o académico) |
| `Technology standards & policies` | `PLAN/technical-context` (R6) | Contexto técnico dado. A `SPEC/` solo lo observable y **anonimizado** (R-T) |
| `Situational constraints` | `SPEC/assumptions` (R7) | Restricciones, más el FR compensatorio que cada una causa, con la causa citada |
| `Business principles` | `CONST/principles` | Principios de negocio |
| `Technical principles` | `CONST/principles` | Principios técnicos |

## Las tres reglas que dominan este canvas

**R-Q · cuantificación.** Todo post-it que empiece con un verbo de mejora —*reducir*,
*mejorar*, *facilitar*— es una **meta**, no un requisito. Va a `SPEC/sc` con
`[NEEDS CLARIFICATION: métrica y línea base]`. **Nunca inventes un porcentaje.**

**R-C · causa raíz.** Una restricción situacional se traduce en requisito solo si implica
comportamiento observable. `El sistema X no expone API` → restricción, más un FR que exige
carga manual, citando la causa. Ese FR reaparecerá en el Functional Canvas del bundle de
ingesta: **ahí se une por trazabilidad, no se duplica**.

**R-T · anonimización tecnológica.** En `SPEC/` se escribe la capacidad; el nombre del
producto vive en `PLAN/`. Así la especificación sigue siendo válida si la organización
cambia de proveedor.

## Notas propias de este canvas

- **La frontera fina de las tecnologías.** Los productos nombrados en
  `Technology standards & policies` suelen ser **restricciones impuestas**, no elecciones
  del equipo. Van a `PLAN/technical-context` como contexto dado y a `CONST/constraints`
  como límite no negociable. A `spec.md` no llegan.
- **Emite los principios numerados** (`P1`…`Pn`), cada uno con su traza a la sección de
  origen. La plantilla de constitución los espera como un `###` por principio.
- **Metas sin número son el hallazgo esperable**, no un fracaso del canvas. Un índice de
  ambigüedad alto en este tablero es una medición honesta de cuánto le falta para ser
  desarrollable.
- Puede traer **agrupadores** en `Stakeholders`. Consérvalos como jerarquía.

## Salida

`pipeline/spec/{delivery_id}.architectural_context.fragment.md` y su `.traces.tsv`.