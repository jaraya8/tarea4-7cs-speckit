# Guía de ejecución — Pipeline 7Cs → Spec Kit

**Qué es este documento:** el manual de operación de la suite de quince skills. Explica
qué se corre, en qué orden, con qué entradas, qué produce cada paso y qué hacer cuando algo
falla.

**Qué no es:** ni el índice de la suite —eso es
[`.claude/skills/7cs-README.md`](../.claude/skills/7cs-README.md)— ni la justificación de
las decisiones de diseño —eso es
[`Decisiones_Skills_Extraccion_7Cs.md`](Decisiones_Skills_Extraccion_7Cs.md).

> **Advertencia de honestidad.** Al momento de escribir esta guía, **ninguno de los quince
> skills se ha ejecutado todavía**. Lo que sigue es el procedimiento prescrito por su
> diseño, no un registro de corridas reales. Espera fricción en la primera pasada, y
> corrige los skills —no esta guía— cuando la encuentres.

---

## 1. El flujo en una imagen

```
  docs/entrega.pdf               un PDF con varios tableros
         │
         ▼
  ┌──────────────────┐
  │ ETAPA 0          │   7cs-canvas-ingest      ← solo si la entrada es un PDF
  │ RUTEO            │   lee títulos, no post-its
  └──────────────────┘
         │  pipeline/com/D1.indice.json        ← página → canvas + fuera de alcance
         │
  docs/canvasv1/*.png  ─────────┐   (con PNG sueltos se entra acá, sin índice)
         │                      │
         ▼                      ▼
  ┌──────────────────┐
  │ ETAPA A          │   6 × 7cs-{canvas}-extract
  │ EXTRACCIÓN       │   copian, no interpretan
  └──────────────────┘
         │  pipeline/com/D1.{canvas}.com.json ← el COM, evidencia citable
         ▼
  ┌──────────────────┐
  │ ETAPA B          │   6 × 7cs-{canvas}-map
  │ MAPEO            │   interpretan, pero solo según tabla
  └──────────────────┘
         │  pipeline/spec/D1.{canvas}.fragment.md  +  .traces.tsv
         │  pipeline/spec/D1.bundles.tsv       ← censo, lo emite structural-map
         ▼
  ┌──────────────────┐
  │ ETAPA C          │   7cs-spec-compose  →  7cs-spec-audit
  │ CIERRE           │   ordenan, deduplican y miden
  └──────────────────┘
         │  pipeline/spec/D1.prompt-{constitution,specify,plan}.md
         │  pipeline/spec/D1.dudas.md · D1.anexo-trazas.tsv · D1.auditoria.md
         ▼
  ┌──────────────────┐
  │ ETAPA D          │   /speckit-constitution → specify → clarify → plan → tasks
  │ SPEC KIT         │
  └──────────────────┘
         │
         ▼
  specs/NNN-feature/spec.md · plan.md · tasks.md
```

**La idea que sostiene todo:** cada etapa tiene una entrada única y declarada, y ninguna
vuelve a mirar la anterior. Ruteo mira solo títulos; extracción mira la imagen; mapeo mira
solo el COM; compose mira solo los fragmentos. Así un error se localiza en una etapa en vez
de propagarse sin dejar rastro.

### ¿Necesito la Etapa 0?

| Tu entrada | Etapa 0 |
|---|---|
| Un PNG por tablero, como `docs/canvasv1/` | **No.** Los `extract` van directo |
| Un PDF y sabes en qué página está cada tablero | Opcional. Puedes pasar `archivo.pdf#p3` |
| Un PDF y **no** sabes qué hay en cada página | **Sí, obligatoria** |

Sin índice y sin `#p<n>`, un `extract` con `source` de PDF se detiene y te pide correr el
ingest. No escanea el PDF por su cuenta: eso es deliberado.

---

## 2. Antes de empezar

### Prerrequisitos

| Qué | Estado esperado | Cómo verificar |
|---|---|---|
| Skills cargados | 14 skills `7cs-*` visibles | Escribe `/7cs` y revisa el autocompletado |
| Spec Kit | v0.15.2 inicializado | `specify version` |
| Imágenes de tablero | 6 PNG legibles | `ls docs/canvasv1/` |
| Directorios de salida | `pipeline/` | Lo crean los skills; no hace falta prepararlo |

### Dónde quedan los archivos generados

Ningún directorio hay que crearlo: lo crea el skill que escribe en él. **Todas las rutas
son relativas a la raíz del repositorio**, nunca al directorio de la imagen de origen.

```
7ctospect/
├── pipeline/                  ← TODO lo que produce esta suite
│   ├── com/                       etapas 0 y A
│   │   ├── D1.indice.json                ingest (solo si la entrada es un PDF)
│   │   ├── D1.business_context.com.json  un COM por tablero
│   │   ├── D1.functional.etl.com.json    uno por bundle
│   │   └── …
│   │
│   └── spec/                      etapas B y C
│       ├── D1.{canvas}.fragment.md       fragmento por canvas
│       ├── D1.{canvas}.traces.tsv        trazas por canvas
│       ├── D1.bundles.tsv                censo, lo emite structural-map
│       ├── D1.prompt-constitution.md ┐
│       ├── D1.prompt-specify.md      ├─  lo que se pega en Spec Kit
│       ├── D1.prompt-plan.md         ┘
│       ├── D1.dudas.md                   insumo de /speckit-clarify
│       ├── D1.anexo-trazas.tsv           una fila por post-it de la entrega
│       └── D1.auditoria.md               veredicto C · A · T · V
│
└── specs/                     ← etapa D, lo escribe SPEC KIT, no esta suite
    └── 001-nombre-feature/
        ├── spec.md
        ├── plan.md
        └── tasks.md
```

> **`pipeline/` es de esta suite; `specs/` es de Spec Kit.** La separación es deliberada:
> antes ambos colgaban de la raíz como `spec/` y `specs/`, a una letra de distancia. Ningún
> skill de la suite escribe en `specs/` — ahí escribe Spec Kit a partir de los prompts que
> le pegas.

**Todo esto se versiona a propósito.** Los COM y los fragmentos son la evidencia: es lo que
permite reejecutar los skills sobre la misma entrada y comparar salidas carácter a carácter.
Un pipeline cuya salida no se conserva no es auditable.

Varias entregas conviven en los mismos directorios, separadas por su `delivery_id`.

### El `delivery_id`

Identifica una **entrega**: un juego completo de tableros de un mismo sistema, en un mismo
momento. Por omisión `D1`.

Se pasa a todos los skills y viaja embebido en cada identificador (`D1-BO-01`,
`FR-CMS-001`). Si vas a procesar más de una entrega, dales `D1`, `D2`… desde el principio:
renumerar después rompe las trazas.

### Cómo se invoca un skill

Dos formas equivalentes:

```
/7cs-business-context-extract
```

o describiendo la tarea, que es como se activan por su `description`:

```
Extrae el business context de docs/canvasv1/business.png con delivery_id D1
```

**Recomendación para la primera corrida:** usa la forma explícita con `/`. Es más fácil
saber qué falló cuando algo falla.

### Una rama por entrega

Spec Kit detecta la feature activa por la rama de Git. Si vas a procesar más de una entrega:

```bash
git switch -c entrega-d1
```

---

## 3. Etapa 0 · Ruteo del PDF

Una sola invocación, y solo si la entrada es un PDF con varios tableros.

```
/7cs-canvas-ingest   docs/entrega.pdf   D1
```

**Produce:** `pipeline/com/D1.indice.json` — una entrada por página, con su `canvas` o su
`out_of_scope`, más `functional_count`.

### Qué revisar, y por qué acá

Este es **el punto más barato de toda la corrida** para descubrir un problema. Un índice
malo cuesta un escaneo; descubrir lo mismo después de seis extracciones cuesta seis.

1. **`functional_count`** es cuántas veces vas a correr `/7cs-functional-extract`. Anótalo.
2. **`missing_canvases` vacío.** Si falta un canvas único, la entrega está incompleta y
   partes del pipeline no van a poder derivar nada. Mejor saberlo ahora.
3. **Las páginas `out_of_scope` tienen sentido.** Una nómina o un diagrama C4 descartados
   están bien. Un tablero que esperabas y aparece como fuera de alcance significa que su
   título no calzó: revísalo antes de seguir.
4. **Ningún canvas único aparece dos veces.** Si pasa, puede ser una corrección que
   reemplaza a otra o dos sistemas mezclados. El skill no elige: lo decides tú.

El ingest **solo lee títulos**. No abre post-its, no segmenta secciones. Si necesitas saber
qué dice un tablero, eso es la Etapa A.

---

## 4. Etapa A · Extracción

Seis invocaciones **independientes**. No hay orden obligatorio entre ellas y se pueden
correr en cualquier secuencia.

Si corriste la Etapa 0, no hace falta pasar rutas: cada skill resuelve su página desde el
índice. Basta el `delivery_id`.

| # | Skill | Entrada |
|---|---|---|
| 1 | `/7cs-business-context-extract` | `docs/canvasv1/business.png` |
| 2 | `/7cs-architectural-context-extract` | `docs/canvasv1/architectural.png` |
| 3 | `/7cs-system-context-extract` | `docs/canvasv1/system.png` |
| 4 | `/7cs-structural-extract` | `docs/canvasv1/structural.png` |
| 5 | `/7cs-functional-extract` | `docs/canvasv1/Functional.png` — **una vez por bundle** |
| 6 | `/7cs-deployment-extract` | `docs/canvasv1/deployment.png` |

**Produce:** `pipeline/com/D1.{canvas}.com.json`, y `pipeline/com/D1.functional.{instance}.com.json` para
cada bundle.

### Qué revisar antes de seguir

Cada skill informa un resumen por sección. Revisa tres cosas:

1. **El total de post-its por sección** cuadra con lo que ves en el tablero. Es el único
   control humano del pipeline y el más barato: hazlo.
2. **`unreadable[]` está vacío.** Si no, recorta la imagen en esa `bbox` y verifica el
   texto a mano. Un post-it adivinado se propaga hasta el código.
3. **`empty_sections`** tiene sentido. Una sección que sabes poblada y aparece vacía es un
   error de lectura de geometría, no una decisión del tablero.

### El caso especial: Functional

Es el único canvas con **N instancias**, una por bundle. El skill procesa **una por
invocación** y nunca fusiona dos.

Antes de correrlo necesitas saber cuántos bundles hay. Dos caminos:

- **Recomendado:** corre primero `/7cs-structural-extract` y mira su censo de bundles.
- Si el tablero Functional trae el bundle en el campo `Canvas` de la cabecera, el skill lo
  resuelve solo.

Si en `docs/canvasv1/` hay un solo PNG de Functional, la entrega describe un solo bundle —
o faltan tableros. **Esa diferencia la detecta la Etapa B**, no la A.

---

## 5. Etapa B · Mapeo

Aquí sí hay una dependencia dura.

```
7cs-structural-map  ──emite el censo y los prefijos──▶  7cs-functional-map
```

**`7cs-structural-map` va primero, siempre.** Emite `pipeline/spec/D1.bundles.tsv`, la tabla
`bundle → prefijo` que `functional-map` necesita para numerar sus FR. Sin ella, el skill
se detiene: son los prefijos los que evitan que dos bundles que tocan la misma entidad
produzcan requisitos indistinguibles.

Los otros cuatro son independientes entre sí.

### Orden sugerido

| Paso | Skill | Por qué en este lugar |
|---|---|---|
| 1 | `/7cs-structural-map` | Emite el censo del que dependen los prefijos |
| 2 | `/7cs-business-context-map` | Fija el índice de áreas funcionales que el resto respeta |
| 3 | `/7cs-architectural-context-map` | Principios y restricciones que condicionan lo demás |
| 4 | `/7cs-system-context-map` | FR de frontera (`INT`) |
| 5 | `/7cs-functional-map` × N | FR por bundle. **Una invocación por Functional** |
| 6 | `/7cs-deployment-map` | Contexto técnico y NFR de operación |

**Produce, por cada uno:** `pipeline/spec/D1.{canvas}.fragment.md` y `pipeline/spec/D1.{canvas}.traces.tsv`.

### Qué revisar antes de seguir

- **Trazas = post-its.** Cada skill reporta ambos números. Si no coinciden, hay post-its sin
  destino: para y averigua cuáles antes de componer.
- **El censo de bundles cuadra con cuántos Functional extrajiste.** Si `structural-map`
  cuenta ocho bundles y tienes tres Functional, va a emitir
  `[NEEDS CLARIFICATION: falta detalle funcional de los bundles …]`. **Eso es correcto** —
  es el hallazgo automático más valioso de la suite. No lo silencies inventando pantallas.
- **Ningún `FR-` salió del business context.** Ese canvas describe el negocio, no el
  software. Si ves requisitos numerados en su fragmento, una regla se aplicó mal.

---

## 6. Etapa C · Cierre

### `/7cs-spec-compose`

Requiere **todos** los fragmentos, con N de `functional` según el censo. Si falta alguno, se
detiene: un prompt compuesto a partir de fragmentos incompletos parece completo y no lo es.

Produce cinco archivos:

| Archivo | Para qué |
|---|---|
| `pipeline/spec/D1.prompt-constitution.md` | Se pega en `/speckit-constitution` |
| `pipeline/spec/D1.prompt-specify.md` | Se pega en `/speckit-specify` |
| `pipeline/spec/D1.prompt-plan.md` | Se pega en `/speckit-plan`, **después** de clarify |
| `pipeline/spec/D1.dudas.md` | Insumo de `/speckit-clarify`, ordenado por impacto |
| `pipeline/spec/D1.anexo-trazas.tsv` | Una fila por post-it. Insumo de la auditoría |

Compose **no reescribe contenido**. Ordena, deduplica y numera. Si un fragmento dice algo
mal, se compone mal: el defecto se corrige en la tabla del skill de mapeo que lo produjo.

### `/7cs-spec-audit`

Produce `pipeline/spec/D1.auditoria.md` con las cuatro métricas y un veredicto.

| Métrica | Qué mide | Meta | ¿Bloquea? |
|---|---|---|---|
| **C** cobertura | trazas / post-its | **1,00** | **Sí** |
| **A** ambigüedad | dudas / requisitos | sin meta | No |
| **T** contaminación técnica | tecnologías en el prompt de specify | **0** | **Sí** |
| **V** verificabilidad | FR con escenario / FR de comportamiento | 1,00 | No |

**No sigas a la Etapa D con un veredicto `INVÁLIDA`.** Los dos bloqueos existen porque
ninguno de los dos problemas se arregla aguas abajo: `C < 1` significa que el pipeline
perdió evidencia; `T > 0`, que contaminó la especificación con decisiones de solución.

**Un `A` alto no es un fracaso.** En el corpus del documento fuente fue ≈ 0,62 — veintiuna
dudas sobre treinta y cuatro requisitos. Mide cuánto le falta al canvas para ser
desarrollable, y esas dudas son el producto más valioso de toda la corrida: son las
preguntas que hay que hacerle al cliente antes de escribir una línea de código.

---

## 7. Etapa D · Spec Kit

Ahora sí se pegan los prompts. **El orden importa.**

| # | Comando | Qué se le pega |
|---|---|---|
| 1 | `/speckit-constitution` | `D1.prompt-constitution.md`. **Una sola vez por proyecto** |
| 2 | `/speckit-specify` | `D1.prompt-specify.md` |
| 3 | `/speckit-clarify` | Las dudas de `D1.dudas.md`, respondidas con el cliente |
| 4 | `/speckit-plan` | `D1.prompt-plan.md` |
| 5 | `/speckit-tasks` | — (deriva de spec + plan) |
| 6 | `/speckit-analyze` | — (consistencia entre artefactos) |
| 7 | `/speckit-implement` | — |

> ### La regla de orden estricta
>
> **Nunca ejecutes `/speckit-plan` con dudas abiertas.**
>
> Si el plan se genera antes del `clarify`, el agente elegirá por omisión periodicidades,
> esquemas de datos y permisos por rol. Esas elecciones quedarán fijadas en las tareas y
> en el código **sin que nadie las haya decidido**, y no habrá manera de distinguirlas de
> las que sí se decidieron.
>
> Es el punto exacto donde el pipeline entero se vuelve inútil si te lo saltas.

### Cómo se le pasa el prompt: pégalo, no lo referencies

**Spec Kit no lee la ruta.** El skill `speckit-specify` lo dice en su outline: *"el texto que
el usuario escribió después de `/speckit-specify` **es** la descripción del feature"*.

Si escribes:

```
/speckit-specify pipeline/spec/D1.prompt-specify.md      ← ❌
```

el skill toma **la ruta literal como si fuera la descripción**: generará un nombre de
feature a partir del nombre del archivo y escribirá esa cadena en el campo
`**Input**: User description` de `spec.md`.

Lo correcto es **pegar el contenido**:

```
/speckit-specify <contenido completo de D1.prompt-specify.md>      ← ✅
```

En la práctica también funciona pedirlo explícitamente —*"lee
`pipeline/spec/D1.prompt-specify.md` y usa su contenido como descripción del feature"*—
porque quien ejecuta el skill es Claude y tiene acceso al archivo. Pero eso depende de que
interprete la intención, **no es parte del contrato del skill**. Para una corrida que
quieras reproducible, pega el contenido.

Los prompts están escritos para ser autocontenidos justamente por esto: se pegan sin editar.

### La duda que siempre estará abierta

La prioridad de las historias de usuario. La plantilla de Spec Kit exige P1/P2/P3; los
canvas 7Cs no expresan valor ni urgencia. Ciérrala con el cliente en el paso 3.

---

## 8. Mapa de artefactos

Quién produce qué, y quién lo consume. Útil cuando algo no calza y hay que rastrear el
origen.

| Artefacto | Lo produce | Lo consume |
|---|---|---|
| `pipeline/com/D1.indice.json` | **`canvas-ingest`** | los seis `extract` |
| `pipeline/com/D1.{canvas}.com.json` | `{canvas}-extract` | `{canvas}-map` · `spec-audit` |
| `pipeline/spec/D1.{canvas}.fragment.md` | `{canvas}-map` | `spec-compose` |
| `pipeline/spec/D1.{canvas}.traces.tsv` | `{canvas}-map` | `spec-compose` |
| `pipeline/spec/D1.bundles.tsv` | **`structural-map`** | `functional-map` · `deployment-map` · `spec-audit` |
| `pipeline/spec/D1.prompt-*.md` | `spec-compose` | Spec Kit · `spec-audit` |
| `pipeline/spec/D1.anexo-trazas.tsv` | `spec-compose` | `spec-audit` |
| `pipeline/spec/D1.dudas.md` | `spec-compose` | `/speckit-clarify` |
| `pipeline/spec/D1.auditoria.md` | `spec-audit` | Una persona |

**Los tres únicos cruces entre skills** son `indice.json` (del ingest a los seis extract),
`bundles.tsv` (del structural al functional y al deployment) y el agregado que hace compose.
Todo lo demás está aislado a propósito: una lectura errónea del Structural no puede
corromper los requisitos funcionales.

Nota sobre el índice: es un cruce de **ruteo**, no de contenido. Le dice a cada `extract`
dónde mirar, no qué va a encontrar. Y el `extract` igual verifica el título por su cuenta:
si el índice se equivocó, manda el título y hay que reindexar.

---

## 9. Cuando algo falla

| Síntoma | Causa probable | Qué hacer |
|---|---|---|
| Un `extract` pide el índice | `source` es un PDF sin `#p<n>` y no hay índice | Corre `/7cs-canvas-ingest` primero, o pasa la página a mano |
| Un `extract` dice que su canvas no está en el índice | La entrega no trae ese tablero | Es un hallazgo, no un fallo. Revisa el `out_of_scope` del índice: quizá el título no calzó |
| El índice marca fuera de alcance un tablero que sí existe | Título con variación no prevista | Mira el `title_read` del índice. Si es una variante legítima de la plantilla, agrégala al vocabulario del ingest |
| Un canvas único aparece dos veces en el índice | Corrección superpuesta, o dos sistemas en un PDF | Decisión humana. El skill no elige por diseño |
| Un `extract` se detiene al arrancar | El título del tablero no corresponde al skill | Verifica que la imagen sea la que crees. No fuerces el skill |
| `unreadable[]` con entradas | Resolución insuficiente | Recorta la `bbox` y verifica a mano. Si se repite, reexporta desde Miro a mayor resolución |
| Una sección conocida aparece vacía | Error de geometría, no del tablero | Revisa el `SKILL.md` del canvas: cada uno documenta su error de lectura más probable |
| `functional-map` se detiene | Falta `bundles.tsv` | Corre `/7cs-structural-map` primero |
| `compose` se detiene | Faltan fragmentos | Revisa que estén los seis canvas y N functional |
| **`C < 1`** | Post-its sin destino | La auditoría lista los huérfanos. Falta una **decisión de mapeo**, no redacción: agrega la fila que falta en la tabla del skill |
| **`T > 0`** | Se coló una tecnología en `spec` | Encuentra el FR contaminado por su traza y aplica R-T: la capacidad en `spec`, el producto en `plan` |
| `V < 1` | FR sin escenario | Si es de comportamiento, falta el Given/When/Then. Si es de integración, márcalo como duda |
| `/speckit-analyze` reporta inconsistencias | Puede ser del canvas **o del mapeo** | Ver abajo |

### El criterio de detención

Si las dudas ya están cerradas y `/speckit-analyze` **igual** reporta inconsistencias que se
explican por el mapeo y no por el canvas, eso es un **defecto de regla**.

Se corrige en la tabla del skill de mapeo correspondiente, **no improvisando en el prompt**.
Improvisar hace que la corrida siguiente repita el error y que nadie sepa por qué el
resultado cambió.

---

## 10. Corrida completa, condensada

```
# Etapa 0 — ruteo   (SOLO si la entrada es un PDF; con PNG sueltos, saltar)
/7cs-canvas-ingest                   docs/entrega.pdf                 D1

#   ✋ verifica: functional_count · missing_canvases vacío · out_of_scope con sentido

# Etapa A — extracción (orden libre; structural primero conviene)
#   Con índice basta el delivery_id; con PNG sueltos se pasa la ruta.
/7cs-structural-extract              docs/canvasv1/structural.png     D1
/7cs-business-context-extract        docs/canvasv1/business.png       D1
/7cs-architectural-context-extract   docs/canvasv1/architectural.png  D1
/7cs-system-context-extract          docs/canvasv1/system.png         D1
/7cs-functional-extract              docs/canvasv1/Functional.png     D1   ← ×functional_count
/7cs-deployment-extract              docs/canvasv1/deployment.png     D1

#   ✋ verifica: conteo por sección · unreadable vacío · empty_sections con sentido

# Etapa B — mapeo (structural-map SIEMPRE primero)
/7cs-structural-map          D1
/7cs-business-context-map    D1
/7cs-architectural-context-map D1
/7cs-system-context-map      D1
/7cs-functional-map          D1   ← ×N bundles
/7cs-deployment-map          D1

#   ✋ verifica: trazas == post-its en cada uno

# Etapa C — cierre
/7cs-spec-compose   D1
/7cs-spec-audit     D1

#   🛑 si el veredicto es INVÁLIDA, no sigas

# Etapa D — Spec Kit
/speckit-constitution   ← pega D1.prompt-constitution.md
/speckit-specify        ← pega D1.prompt-specify.md
/speckit-clarify        ← responde D1.dudas.md con el cliente
/speckit-plan           ← pega D1.prompt-plan.md   (¡solo después de clarify!)
/speckit-tasks
/speckit-analyze
/speckit-implement
```

---

## 11. Lo que este pipeline no hace

Conviene tenerlo presente para no pedirle lo que no puede dar.

- **No diseña.** No propone arquitecturas alternativas ni evalúa trade-offs. Eso sigue
  siendo trabajo de una persona en `/speckit-plan`.
- **No prioriza.** Los canvas no expresan valor ni urgencia. El orden de implementación lo
  decides tú.
- **No sustituye la conversación.** Su producto más valioso son las dudas: son preguntas
  para el cliente, y sin respuesta la especificación queda incompleta **por diseño**.
- **No cubre calidad no declarada.** Rendimiento, seguridad y accesibilidad casi no aparecen
  en los canvas. La auditoría los reporta como *ausencias esperables*, para que se pregunten
  explícitamente.
- **No corrige el canvas.** Es fiel a la fuente: si el tablero declara un actor que no
  existe, el requisito lo hereda. **Trazabilidad no es corrección del dominio.**
- **`C = 1,00` no significa "bien especificado".** Significa "todo post-it fue usado". Las
  métricas que importan para la calidad son `A` y `V`.

El valor del pipeline no es generar la especificación solo. Es hacer que la distancia entre
un tablero y una especificación desarrollable sea **medible, discutible y reproducible**, y
que ningún requisito aparezca sin poder señalar el post-it que lo justifica.
