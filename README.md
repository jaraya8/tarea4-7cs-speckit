# 7ctospect — de tableros 7Cs a especificaciones ejecutables

Una suite de **quince skills de Claude Code** que convierte los tableros del framework
**7Cs** en los prompts que alimentan **[Spec Kit](https://github.com/github/spec-kit)**, con
una traza por post-it y una duda explícita por cada vacío del tablero.

La tesis: **la conversión canvas → especificación no es interpretación libre, es una
tabla.** Un canvas, una vista, un skill, un destino.

```
PDF ──▶ [ ingest ] ──▶ índice ─┐
                               ├──▶ [ 6 × extract ] ──▶ COM ──▶ [ 6 × map ] ──▶ fragmentos
PNG sueltos ───────────────────┘                                                     │
                                                                                     ▼
                       C · A · T · V ◀── [ audit ] ◀── prompts ◀── [ compose ] ◀──────┘
```

## Por dónde empezar

| Si quieres… | Lee |
|---|---|
| **Correr el pipeline** | [`docs/Guia_Ejecucion_Pipeline_7Cs.md`](docs/Guia_Ejecucion_Pipeline_7Cs.md) — el manual de operación |
| Saber qué hace cada skill | [`.claude/skills/7cs-README.md`](.claude/skills/7cs-README.md) — el índice de la suite |
| Entender **por qué** son así | [`docs/Decisiones_Skills_Extraccion_7Cs.md`](docs/Decisiones_Skills_Extraccion_7Cs.md) — el registro de decisiones |

## Puesta en marcha

Los skills se descubren solos al abrir Claude Code en este directorio: viven en
`.claude/skills/`. No hay nada que instalar para usarlos.

Para la etapa final hace falta el CLI de Spec Kit, que ya está inicializado en el repo
(`.specify/`) pero cuyo binario es local de cada persona:

```bash
brew install uv
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git@v0.15.2
specify version
```

## Qué hay en el repo

```
.claude/skills/     los 15 skills 7cs-* + los 10 speckit-* que instaló specify init
.specify/           plantillas, scripts y memoria de Spec Kit v0.15.2
docs/canvasv1/      los seis tableros de ejemplo, en PNG
docs/               método, decisiones y guía de ejecución
```

Las salidas —`pipeline/com/` y `pipeline/spec/`— **se versionan a propósito**: son la
evidencia que permite reejecutar los skills sobre la misma entrada y comparar carácter a
carácter. No confundir `pipeline/spec/` con `specs/`, que lo crea Spec Kit.

## Estado

**Los quince skills están escritos y ninguno se ha ejecutado todavía.** Hasta que se corran
contra `docs/canvasv1/` y las métricas se contrasten con un inventario hecho a mano, su
calidad es una hipótesis. El pendiente está ordenado en §12 del documento de decisiones.

Si vas a tomar ese trabajo: la métrica que importa no es que el pipeline termine, sino
**C = 1,00 con T = 0**.

## Las cuatro métricas

| | Definición | Meta |
|---|---|---|
| **C** cobertura | trazas / post-its | **1,00** — bloquea la corrida |
| **A** ambigüedad | dudas / requisitos | sin meta; mide cuánto le falta al canvas |
| **T** contaminación técnica | tecnologías en la especificación | **0** — bloquea la corrida |
| **V** verificabilidad | FR con escenario / FR de comportamiento | 1,00 |

Un `A` alto no es un fracaso: es una medición honesta. Las dudas son el producto más
valioso de una corrida, porque son las preguntas que hay que hacer antes de escribir código.

## Procedencia

- **Framework 7Cs** v1.1 June 2026 — Apheleia SE / upstream-se · DCC Universidad de Chile,
  CC BY-SA 4.0.
- **Método** — *De canvas 7Cs a especificaciones ejecutables con Spec Kit*, Diploma de
  Postítulo en Ingeniería de Software, DCC Universidad de Chile.
- **Spec Kit** v0.15.2 — GitHub, MIT.

Las divergencias entre el método publicado y las plantillas reales de Spec Kit están
declaradas en §10 de [`_shared/mapeo-spec.md`](.claude/skills/_shared/mapeo-spec.md). No son
descuidos: son decisiones registradas.
