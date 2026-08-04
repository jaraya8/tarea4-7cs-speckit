---
name: 7cs-business-context-map
description: Mapea el COM de un Business Context Canvas 7Cs a un fragmento de especificación de Spec Kit, con una traza por post-it y una duda por cada vacío. Produce contexto, perfiles de usuario, entidades clave y el índice de áreas funcionales; no produce requisitos funcionales. Consume el JSON del skill de extracción, nunca la imagen. Úsalo cuando exista un COM con canvas "business_context". Triggers "mapear el business context", "fragmento del business canvas", "COM de negocio a spec", "/7cs-business-context-map".
---

# 7Cs · Business Context COM → fragmento de especificación

**Lee primero `../_shared/mapeo-spec.md`.** Ahí están el vocabulario de destinos, las
reglas R1–R7, la forma canónica de cada artefacto, el procedimiento, los guardrails y los
criterios de aceptación. Este archivo solo aporta lo propio de este canvas.

## Activación

`com.canvas == "business_context"`. Se ejecuta **antes** que cualquier otro skill de
mapeo: fija el contexto y el índice de áreas que los demás respetan.

Si el COM es de otro canvas, detente y reporta. No proceses.

## Entradas

- `com` — el COM emitido por `7cs-business-context-extract`. Única fuente de verdad.
- `delivery_id` — heredado del COM.

## Regla de oro de este canvas

**Describe el negocio, no el software.** Sus post-its **no son requisitos**. La única
sección que declara alcance del sistema es `System's functional areas`.

Confundir `Business processes` con requisitos funcionales es el error más frecuente y el
más caro: duplica requisitos que después reaparecen en el Functional Canvas y rompe el
conteo de cobertura.

## Tabla de mapeo — 10 secciones

Una fila por sección. El skill no puede escribir en un destino ausente de esta tabla ni
dejar una sección sin destino.

| Sección del canvas | Destino | Qué produce |
|---|---|---|
| `Business products & services` | `CONST/principles` + `SPEC/preamble` | Enunciado de propósito: qué sostiene el sistema |
| `Business units & actors` | `SPEC/preamble` | Actores organizacionales. Los agrupadores se conservan como jerarquía, no se aplanan |
| `Business roles` | `SPEC/preamble` | Perfiles de usuario. **Los permisos de cada perfil casi nunca están: emite una duda por perfil** |
| `Business objects` | `SPEC/entities` (R1) | Entidades clave, con atributos abiertos |
| `Business processes` | `SPEC/user-stories` | Un journey por proceso. **No un FR** |
| `Business functions` | `SPEC/user-stories` | Agrupadores de historias (épicas), no historias en sí |
| `Business infrastructure & equipment` | `SPEC/assumptions` | Canales y dispositivos de salida obligatorios |
| `Business locations` | `SPEC/assumptions` | Contexto de uso. Solo asciende si condiciona un comportamiento observable |
| `Business facilities` | `SPEC/assumptions` | Igual que el anterior |
| `System's functional areas` | `SPEC/preamble` (alcance) | **Índice de requisitos**: cada área es una subsección obligatoria que el resto del pipeline debe respetar |

## Qué NO produce este skill

**Ningún requisito funcional numerado.** Este canvas no aporta información suficiente para
escribir un criterio de aceptación: los FR nacen del System Context y del Functional.

Si te descubres emitiendo un `FR-` desde acá, la regla que aplicaste está mal.

## Notas propias de este canvas

- **El índice manda.** Las áreas de `System's functional areas` fijan la estructura de la
  sección de requisitos. Todo FR que emitan los demás skills debe caer en una de ellas o
  justificar una nueva. Emite el índice numerado y explícito en el fragmento.
- **Procesos y funciones se tratan distinto**, aunque ambos vayan a `SPEC/user-stories`:
  los procesos generan el journey; las funciones lo agrupan. No emitas una historia por
  función.
- **Los agrupadores sobreviven.** `Público general` compuesto por futuros estudiantes,
  prensa e industria se escribe como jerarquía, no como tres actores sueltos. El campo
  `parent` del COM es lo que lo permite.
- **La cabecera vacía es un dato.** Si `header.system` u `organization` son `null`, el
  artefacto no está identificado: emite una duda de procedencia. No inventes un nombre de
  sistema a partir del contenido.
- **Prioridad**: toda historia de usuario que emitas lleva el marcador de duda de
  prioridad. Ver la divergencia declarada en §5 del contrato común.

## Salida

`pipeline/spec/{delivery_id}.business_context.fragment.md` y su `.traces.tsv`.
