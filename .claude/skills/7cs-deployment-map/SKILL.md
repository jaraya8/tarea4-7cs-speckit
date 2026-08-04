---
name: 7cs-deployment-map
description: Mapea el COM de un Deployment Canvas 7Cs al contexto técnico de plan.md en Spec Kit y a los pocos NFR de operación que sí ascienden a la especificación, con una traza por post-it. La mayoría de sus post-its son solución y se quedan en plan; solo asciende lo observable por la organización. Consume el JSON del skill de extracción, nunca la imagen. Úsalo cuando exista un COM con canvas "deployment". Triggers "mapear el deployment", "fragmento del deployment canvas", "NFR de operación", "/7cs-deployment-map".
---

# 7Cs · Deployment COM → fragmento de plan

**Lee primero `../_shared/mapeo-spec.md`.** Ahí están el vocabulario de destinos, las
reglas R1–R7, la forma canónica de cada artefacto, el procedimiento, los guardrails y los
criterios de aceptación. Este archivo solo aporta lo propio de este canvas.

## Activación

`com.canvas == "deployment"`. Junto con `7cs-structural-map`, alimenta `/speckit-plan`.

Si el COM es de otro canvas, detente y reporta. No proceses.

## Entradas

- `com` — el COM emitido por `7cs-deployment-extract`. Única fuente de verdad.
- `delivery_id` — heredado del COM.
- `bundles` — el censo que emitió `7cs-structural-map`, para el chequeo cruzado.

## Criterio para ascender un post-it a `spec.md`

Un post-it de este canvas sube a la especificación **solo si describe algo observable por
la organización**: instalar, operar, soportar. Todo lo demás —proxy, contenedores,
hardware, runtimes— es **solución** y se queda en `PLAN/`.

En el corpus del documento fuente la proporción fue 27 de 30 post-its a plan, 3 a spec. Si
tu corrida asciende muchos más, la regla se está aplicando mal.

## Tabla de mapeo — 15 secciones

| Sección del canvas | Destino | Qué produce |
|---|---|---|
| `Environments` | `SPEC/assumptions` | **NFR de operación**: qué entornos deben existir y qué se promueve entre ellos |
| `Constraints` | `CONST/constraints` + `PLAN/technical-context` | Autenticación institucional, licenciamiento, reutilización de plataforma, gobierno de la operación |
| `Bundles` | `PLAN/structure` | Unidades desplegables. **Se cotejan con el censo del Structural** |
| `Middleware` | `PLAN/technical-context` (R6) | Proxy, base de datos |
| `Runtime` | `PLAN/technical-context` (R6) | Runtimes por bundle |
| `Orchestration & scheduling` | `PLAN/technical-context` (R6) | Empaquetado y orquestación |
| `Container runtimes` | `PLAN/technical-context` (R6) | Contenedores |
| `Operating systems` | `PLAN/technical-context` + `SPEC/assumptions` | Se conserva "verificación en variantes de SO" como criterio de prueba |
| `Virtualization engines` | `PLAN/technical-context` (R6) | Virtualización |
| `Cloud abstractions` | `PLAN/technical-context` | Vacío → **coherente** con una restricción on-premise, no una omisión |
| `Hardware` | `PLAN/technical-context` | Topología: servidores propios |
| `Locations` | `PLAN/technical-context` | Topología: dependencias físicas |
| `Networks` | `PLAN/technical-context` | Topología: red interna, internet pública |
| `Installation` | `SPEC/assumptions` | **NFR de operación**: instalación reproducible y automatizada |
| `Operation` | `SPEC/assumptions` | **NFR de operación**: quién opera el sistema. Es un requisito, no un dato administrativo |

## Chequeo cruzado con el Structural

Las unidades desplegables de `Bundles` deben coincidir con el censo del Structural.
Cualquier bundle que aparezca en uno y no en el otro es una **inconsistencia reportable**.
No la resuelvas eligiendo un lado: repórtala con ambos nombres y deja que la cierre una
persona.

## Notas propias de este canvas

- **Quién opera importa.** Un post-it con un área organizacional en `Operation` es un
  requisito de operación —"la operación DEBE poder ejecutarla el área X sin dependencia del
  equipo de desarrollo"—, no un dato de contacto.
- **Nótese la ausencia.** Este canvas casi nunca declara respaldo, monitoreo ni
  disponibilidad. Repórtalo como **ausencia esperable**, para que alguien la pregunte, en
  vez de inventar un objetivo de disponibilidad. La lista de ausencias esperables es un
  entregable, igual que las dudas.
- **Un solo entorno declarado** es frecuente. Emite
  `[NEEDS CLARIFICATION: entornos de prueba no declarados]`; no asumas que existe un
  staging.
- **Capa vacía coherente ≠ capa vacía sospechosa.** `Cloud abstractions` vacío con una
  restricción on-premise declarada es coherente y se reporta como tal. Sin esa restricción,
  es una duda.

## Salida

`pipeline/spec/{delivery_id}.deployment.fragment.md` y su `.traces.tsv`.
