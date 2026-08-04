# Pipeline 7Cs → Spec Kit

Quince skills que convierten los tableros del framework 7Cs en los prompts que alimentan
Spec Kit, con una traza por post-it y una duda por cada vacío del tablero.

La tesis del método: **la conversión canvas → especificación no es interpretación libre, es
una tabla.** Un canvas, una vista, un skill, un destino.

> **¿Vas a correrlo?** Este archivo es la referencia de qué hace cada skill. El manual de
> operación —orden, verificaciones entre etapas, qué hacer cuando falla— es
> [`docs/Guia_Ejecucion_Pipeline_7Cs.md`](../../docs/Guia_Ejecucion_Pipeline_7Cs.md).

```
PDF ──▶ [ ingest ] ──▶ índice ─┐
                               ├──▶ [ 6 × extract ] ──▶ COM ──▶ [ 6 × map ] ──▶ fragmentos
PNG sueltos ───────────────────┘                                                     │
                                                                                     ▼
                       C · A · T · V ◀── [ audit ] ◀── prompts ◀── [ compose ] ◀──────┘
```

`ingest` solo hace falta cuando la entrada es un PDF con varios tableros. Con PNG sueltos
—el caso de `docs/canvasv1/`— se entra directo a `extract`.

---

## Etapa 0 · Ruteo (1 skill, condicional)

[`7cs-canvas-ingest`](7cs-canvas-ingest/SKILL.md) escanea un PDF de entrega y emite el
índice `página → canvas`, marcando las páginas fuera de alcance —nóminas, diagramas C4,
hojas en blanco— y contando cuántos `Functional Canvas` trae.

**Rutea, no lee.** Solo mira el título de cada página; el contenido es trabajo exclusivo de
la etapa A. Se corre **una vez**, antes de extraer, y su índice es un artefacto revisable:
es el punto más barato de la corrida para detectar que faltan tableros o que el PDF no es el
que creías.

Se salta si la entrada son PNG sueltos.

## Etapa A · Extracción (6 skills)

Cada uno lee **una imagen** de un tablero y emite su **Canvas Object Model (COM)**: el JSON
canónico con el contenido literal, post-it por post-it, con coordenadas.

**Copian; no interpretan.**

| Skill | Título del tablero que lo activa | Secciones | Instancias |
|---|---|---|---|
| [`7cs-business-context-extract`](7cs-business-context-extract/SKILL.md) | `Business Context Canvas` | 10 | 1 |
| [`7cs-architectural-context-extract`](7cs-architectural-context-extract/SKILL.md) | `Architectural Context Canvas` | 10 | 1 |
| [`7cs-system-context-extract`](7cs-system-context-extract/SKILL.md) | `System Context Canvas` | 16 | 1 |
| [`7cs-structural-extract`](7cs-structural-extract/SKILL.md) | `Structural Canvas` | 16 | 1 |
| [`7cs-functional-extract`](7cs-functional-extract/SKILL.md) | `Functional Canvas` | 16 | **N** (una por bundle) |
| [`7cs-deployment-extract`](7cs-deployment-extract/SKILL.md) | `Deployment Canvas` | 15 | 1 |

Contrato común: [`_shared/extraccion-com.md`](_shared/extraccion-com.md).

## Etapa B · Mapeo (6 skills)

Cada uno toma **un COM** y emite un fragmento de prompt, su tabla de trazas y sus dudas.
Acá sí se interpreta, pero solo según tabla: cada sección tiene exactamente un destino.

| Skill | Consume | Destino principal |
|---|---|---|
| [`7cs-business-context-map`](7cs-business-context-map/SKILL.md) | `business_context` | Contexto, perfiles, entidades, índice de áreas. **Ningún FR** |
| [`7cs-architectural-context-map`](7cs-architectural-context-map/SKILL.md) | `architectural_context` | Principios de `constitution.md`, criterios de éxito, restricciones |
| [`7cs-system-context-map`](7cs-system-context-map/SKILL.md) | `system_context` | FR de frontera con prefijo `INT`, alcance por complemento |
| [`7cs-structural-map`](7cs-structural-map/SKILL.md) | `structural` | `plan.md` + **el censo de bundles y sus prefijos** |
| [`7cs-functional-map`](7cs-functional-map/SKILL.md) | `functional` (×N) | FR por bundle, entidades, escenarios |
| [`7cs-deployment-map`](7cs-deployment-map/SKILL.md) | `deployment` | `plan.md` + los pocos NFR de operación que ascienden |

Contrato común: [`_shared/mapeo-spec.md`](_shared/mapeo-spec.md). Ahí viven el vocabulario
cerrado de destinos, las siete reglas de reescritura R1–R7, la forma canónica de cada
artefacto y **las divergencias declaradas** respecto del documento fuente.

**Orden obligatorio:** `structural-map` antes que `functional-map`, porque emite la tabla de
prefijos que este necesita.

## Etapa C · Cierre (2 skills)

| Skill | Qué hace |
|---|---|
| [`7cs-spec-compose`](7cs-spec-compose/SKILL.md) | Ordena los fragmentos, deduplica entre canvas por trazabilidad y emite tres prompts listos para pegar, más el anexo de trazas y las dudas ordenadas por impacto |
| [`7cs-spec-audit`](7cs-spec-audit/SKILL.md) | Calcula C, A, T y V, y **falla la corrida** si `C < 1` o `T > 0` |

---

## Encaje con Spec Kit

Spec Kit v0.15.2 está instalado en este workspace (`.specify/`, y los skills `speckit-*`).

| Prompt que emite el pipeline | Comando de Spec Kit |
|---|---|
| `prompt-constitution.md` | `/speckit-constitution` — una vez por proyecto |
| `prompt-specify.md` | `/speckit-specify` |
| `dudas.md` | `/speckit-clarify` |
| `prompt-plan.md` | `/speckit-plan` — **solo después de cerrar las dudas** |
| — | `/speckit-tasks`, `/speckit-analyze`, `/speckit-implement` |

**Regla de orden estricta:** nunca `/speckit-plan` con dudas abiertas. El agente elegirá por
omisión periodicidades, esquemas y permisos, y esas elecciones quedarán en el código sin que
nadie las haya decidido.

## Las métricas

| | Definición | Meta |
|---|---|---|
| **C** · cobertura | trazas / post-its | **1,00** — es una igualdad, y bloquea |
| **A** · ambigüedad | dudas / requisitos | sin meta; mide cuánto le falta al canvas |
| **T** · contaminación técnica | tecnologías en `spec` | **0** — bloquea |
| **V** · verificabilidad | FR con escenario / FR de comportamiento | 1,00 |

---

## Activación en Claude Code

Viven en `.claude/skills/`, que es la ruta de descubrimiento: Claude Code los carga solos.
Conviven acá con los diez skills `speckit-*` que instaló `specify init`.

`_shared/` no tiene `SKILL.md`, así que no se descubre como skill: es material que cada
`SKILL.md` referencia por ruta relativa.

## Procedencia

- **Plantilla:** 7Cs v1.1 June 2026, Apheleia SE / upstream-se · DCC Universidad de Chile,
  CC BY-SA 4.0. El vocabulario de secciones se transcribió de los rótulos impresos en los
  tableros de [`docs/canvasv1/`](../../docs/canvasv1/), que son esa plantilla.
- **Método:** *De canvas 7Cs a especificaciones ejecutables con Spec Kit* (DCC, Diploma de
  Postítulo en Ingeniería de Software) — esquema del COM (Fig. 3), tablas de mapeo (Parte 3),
  reglas R1–R7 (paso 6) y métricas (paso 9).
- **Plantillas de destino:** Spec Kit v0.15.2, en `.specify/templates/`. **No** las que el
  documento fuente asume; ver §10 de `_shared/mapeo-spec.md`.

## Decisiones de diseño que conviene conocer

- **Se centraliza el ruteo, no la lectura.** El documento fuente propone un
  `7cs-canvas-ingest` único que clasifica **y segmenta** todas las páginas. Acá la
  segmentación quedó distribuida en los seis `extract` —cada uno conoce la geometría de su
  tablero y sus errores de lectura característicos—, y solo la clasificación de páginas es
  central, porque escanear el mismo PDF seis veces no aporta y deja la decisión de "qué
  página es cuál" sin registro compartido.
- **El color no se registra.** No es semántico en este corpus y no hay convención declarada.
- **Identificadores por sección.** `{delivery_id}-{ABREV}-{nn}`, estable si se agrega un
  post-it en medio del tablero.
- **Vacío ≠ "No aplica".** Una sección sin post-its va a `empty_sections`; un post-it que
  *dice* "No aplica" es un sticky normal. La diferencia separa decisión de olvido.
- **Ilegible se declara, no se adivina.** Va a `unreadable[]` con su bbox.
- **El pipeline no prioriza.** La plantilla de Spec Kit exige P1/P2/P3; los canvas no
  expresan valor ni urgencia. Se emite
  `[NEEDS CLARIFICATION: prioridad no declarada en el canvas]`. Consecuencia asumida:
  `/speckit-plan` no ordena fases hasta que se cierre esa duda.

## Fuera de alcance

- El **Automation Canvas (7)**, que no tiene plantilla conocida ni aparece en el corpus.
- Correr el pipeline de punta a punta contra `docs/canvasv1/`. Los quince skills están
  escritos pero **no ejecutados**: hasta que se corran y se comparen las métricas contra un
  inventario hecho a mano, su calidad es una hipótesis.

## Advertencia sobre la resolución de entrada

El documento fuente reporta que las imágenes del corpus original son de 5.894×3.621 px, y
que en ellas el texto chico mide 12–14 px. Los PNG de `docs/canvasv1/` son de 2.563×1.560:
menos de la mitad en cada eje. La lectura funciona a esa resolución en los tableros
actuales, pero con poco margen. Si un tablero se llena más, conviene reexportarlo desde Miro
a mayor resolución — o `unreadable[]` empezará a crecer.
