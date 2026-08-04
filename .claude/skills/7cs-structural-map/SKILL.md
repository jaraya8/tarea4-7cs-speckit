---
name: 7cs-structural-map
description: Mapea el COM de un Structural Canvas 7Cs al contexto técnico y la estructura de proyecto de plan.md en Spec Kit, y emite el censo de bundles con la tabla de prefijos que el resto del pipeline usa para numerar requisitos. Su contenido NO entra en spec.md: son decisiones de solución. Consume el JSON del skill de extracción, nunca la imagen. Úsalo cuando exista un COM con canvas "structural". Triggers "mapear el structural", "fragmento del structural canvas", "censo de bundles", "prefijos de bundle", "/7cs-structural-map".
---

# 7Cs · Structural COM → fragmento de plan

**Lee primero `../_shared/mapeo-spec.md`.** Ahí están el vocabulario de destinos, las
reglas R1–R7, la forma canónica de cada artefacto, el procedimiento, los guardrails y los
criterios de aceptación. Este archivo solo aporta lo propio de este canvas.

## Activación

`com.canvas == "structural"`. Debe ejecutarse **antes que `7cs-functional-map`**, porque
emite la tabla de prefijos que ese skill necesita.

Si el COM es de otro canvas, detente y reporta. No proceses.

## Entradas

- `com` — el COM emitido por `7cs-structural-extract`. Única fuente de verdad.
- `delivery_id` — heredado del COM.

## Este canvas no entra en `spec.md`

Decisión metodológica, no preferencia de estilo. Spec Kit pide describir **qué** y **por
qué** sin fijar el stack en la especificación. `PostgreSQL (Local)`, `Docker CLI` o `Nginx`
son decisiones de solución: si se escriben como requisitos, cualquier `/speckit-analyze`
posterior las tratará como obligaciones del negocio y bloqueará alternativas legítimas.

Todo lo de este canvas va a `PLAN/`, etiquetado **"dado por la organización"**.

## Tabla de mapeo — 16 secciones

| Sección del canvas | Destino | Qué produce |
|---|---|---|
| `Data input interfaces to frontend bundles` | `PLAN/technical-context` | Contrato de entrada de la capa de presentación |
| `Frontend bundles` | `PLAN/structure` | Componentes de presentación + qué perfil de usuario atiende cada uno |
| `Data output interfaces from frontend bundles` | `PLAN/technical-context` | Contrato de salida de presentación |
| `Data input interfaces to backend bundles` | `PLAN/technical-context` | Contrato de entrada de servicios |
| `Backend bundles` | `PLAN/structure` | Servicios y sus contratos |
| `Data output interfaces from backend bundles` | `PLAN/technical-context` | Contrato de salida de servicios |
| `Data input interfaces to repository bundles` | `PLAN/technical-context` | Modo de acceso de escritura |
| `Repository bundles` | `PLAN/structure` | Almacenes de datos y de archivos |
| `Data output interfaces from repository bundles` | `PLAN/technical-context` | Modo de acceso de lectura |
| `Data input interfaces to platform & infrastructure bundles` | `PLAN/technical-context` | Entradas de plataforma (red, CLI, consola) |
| `Platform & Infrastructure bundles` | `PLAN/structure` | Piezas de plataforma y su configuración declarada |
| `Data output interfaces from platform & infrastructure bundles` | `PLAN/technical-context` | Salidas de plataforma (tráfico, logs) |
| `Data input interfaces to device bundles` | `PLAN/technical-context` | Entradas de dispositivo |
| `Device bundles` | `PLAN/structure` | Software desplegado en dispositivo. Vacío → decisión, no omisión |
| `Data output interfaces from device bundles` | `PLAN/technical-context` | Salidas de dispositivo |
| `Constraints` | `CONST/constraints` + `PLAN/technical-context` | Restricciones de arquitectura |

## El censo de bundles es el producto principal

La columna central de las cinco capas es el **censo de bundles** de la entrega. Emítelo
como una tabla explícita, y de ella deriva los prefijos según §6 del contrato común:

```markdown
| Bundle | Capa | Prefijo |
|---|---|---|
| CMS Gestor API | backend | CMS |
| Ingestor Worker (u-papers) | backend | IW |
```

**Esta tabla es la única autoridad sobre prefijos.** `7cs-functional-map` la recibe; no la
recalcula.

## Dos chequeos cruzados que este skill debe reportar

1. **Un Functional Canvas por bundle.** El número de bundles del censo es cuántos
   Functional deberían existir en la entrega. Si hay menos, emite
   `[NEEDS CLARIFICATION: falta detalle funcional de los bundles {lista}]` **en lugar de
   imaginar pantallas o endpoints**. Es el hallazgo automático más valioso de este canvas.
2. **Contra el Architectural Context.** Si una restricción de `Constraints` contradice una
   de `Situational constraints` o `Business standards & policies`, **prevalece la del
   Architectural Context**. Reporta la discrepancia; no la resuelvas en silencio.

## Notas propias de este canvas

- **La columna del medio son bundles; las laterales, interfaces.** Un error de columna acá
  contamina el censo y, con él, los prefijos de todos los FR de la entrega.
- **Una fila de bundles vacía es una decisión.** `Device bundles` sin post-its se registra
  como "sin software desplegado en dispositivo", y las tres celdas de esa fila producen
  **una** duda agrupada por causa, no tres.
- El nombre del bundle se cita **literal** en la tabla del censo; el prefijo es derivado. No
  reescribas el nombre para que calce con el prefijo.

## Salida

`pipeline/spec/{delivery_id}.structural.fragment.md`, su `.traces.tsv`, y
`pipeline/spec/{delivery_id}.bundles.tsv` con el censo y los prefijos.
