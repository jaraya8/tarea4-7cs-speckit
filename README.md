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
.specify/           plantillas, scripts y memoria de Spec Kit v0.15.2 — incluye la constitución
docs/canvasv1/      los seis tableros de ejemplo, en PNG
docs/               método, decisiones y guía de ejecución
pipeline/           la salida de los skills: COM, fragmentos, trazas, dudas y auditoría
specs/              lo que produjo Spec Kit a partir de esos prompts
backend/            el código del corte que llegó a implementación
```

Las salidas —`pipeline/com/` y `pipeline/spec/`— **se versionan a propósito**: son la
evidencia que permite reejecutar los skills sobre la misma entrada y comparar carácter a
carácter. No confundir `pipeline/spec/` con `specs/`, que lo crea Spec Kit.

## Los tres entregables de la Tarea 4

| | Entregable | Dónde |
|---|---|---|
| 1 | Los skills construidos | [`.claude/skills/`](.claude/skills/) — 15 skills: 1 ingest, 6 extract, 6 map, compose y audit |
| 2 | Las especificaciones que resultaron de usarlos | [`.specify/memory/constitution.md`](.specify/memory/constitution.md), [`specs/001-almacen-conectado/`](specs/001-almacen-conectado/) y [`specs/002-registrar-fiado/`](specs/002-registrar-fiado/), con la evidencia en [`pipeline/`](pipeline/) |
| 3 | El código de una funcionalidad de un bundle de backend | [`backend/`](backend/) — bundle `API`, post-it `D1-fiados-cobranza-AIN-01` |

**Las dos especificaciones no se repiten, se anidan.** `001-almacen-conectado` es el sistema
completo: 52 requisitos y **49 dudas abiertas**, que son su producto más valioso.
`002-registrar-fiado` es un **corte** de ese documento —un solo requisito— donde las cinco
dudas que lo bloqueaban se cerraron en una sesión de clarificación, porque es el único que
llega a plan, tareas y código. Los identificadores `FR-API-nnn` no se renumeran entre uno y
otro: esa continuidad es la traza.

## Estado

**El pipeline se ejecutó sobre la entrega D1** —los ocho tableros de
`docs/Tableros_7Cs_AlmacenConectado_v2.2.pdf`— y la auditoría está en
[`pipeline/spec/D1.auditoria.md`](pipeline/spec/D1.auditoria.md):

| | Meta | Obtenido |
|---|---|---|
| **C** cobertura | 1,00 · bloqueante | **1,00** — los 231 post-its tienen destino |
| **T** contaminación técnica | 0 · bloqueante | **0** — ninguna tecnología se coló en `spec.md` |
| **A** ambigüedad | sin meta | **0,942** — casi una duda por requisito |
| **V** verificabilidad | 1,00 | **1,00** — todo requisito de comportamiento tiene escenario |

Un `A` de 0,942 **no es un fracaso del pipeline: es la medición del tablero.** Dice que
casi cada requisito del sistema completo necesita una respuesta que los canvas no dan, y
esas 49 preguntas son lo que hay que llevarle al patrocinador antes de escribir más código.

**El corte `002-registrar-fiado` está implementado y verificado**: `POST /fiados`, cero
dependencias de ejecución y de desarrollo, **36 pruebas en verde**.

```bash
cd backend && node --test      # Node 22.18+; no hay nada que instalar ni que compilar
```

Cuatro de esas pruebas viven en
[`backend/tests/constitucion.test.ts`](backend/tests/constitucion.test.ts) y son las que le
dan valor al resto: convierten tres principios de la constitución —sin jerga técnica, sin
tope de crédito, sin datos personales en las trazas— en pruebas que fallan.

**La deuda que se declara en vez de disimularse:** el adaptador de PostgreSQL
(`backend/src/adaptadores/repositorio-postgres.ts`) **no está cubierto por pruebas**. En
este entorno no hay motor de base de datos, así que su SQL es revisable pero nadie lo ha
ejecutado. Todo lo verificado corre sobre el repositorio en memoria.

Y la verificación que importa de verdad no es que las pruebas pasen, sino que se pueda
seguir un post-it hasta una línea de código:

```text
D1-fiados-cobranza-AIN-01  ─▶  FR-API-018  ─▶  POST /fiados  ─▶  registrar-fiado.ts  ─▶  su prueba
        post-it                 requisito         contrato            código
```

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
