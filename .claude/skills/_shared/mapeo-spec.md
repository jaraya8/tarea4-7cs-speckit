# Contrato común de mapeo — COM → fragmento de especificación

SSOT del contrato que comparten los seis skills `7cs-*-map`, más `7cs-spec-compose` y
`7cs-spec-audit`. Si una regla de esta página cambia, cambia acá, no en los ocho archivos.

Origen: *De canvas 7Cs a especificaciones ejecutables con Spec Kit* (DCC, Diploma de
Postítulo en Ingeniería de Software), pasos 4 a 9. **Las divergencias respecto de ese
documento están marcadas como tales y justificadas en §9**: se verificaron contra las
plantillas reales de Spec Kit v0.15.2 instaladas en `.specify/templates/`, que en varios
puntos no coinciden con las que el documento asume.

La capa anterior es la de extracción (`../_shared/extraccion-com.md`), que emite los COM.

---

## 1. Qué hace esta capa y qué no

Un skill de mapeo toma **un** COM y emite un **fragmento de prompt** en Markdown, más su
tabla de trazas y su lista de dudas. No escribe archivos de Spec Kit.

**Regla de oro: acá sí se interpreta, pero solo según tabla.** Cada sección del canvas
tiene exactamente un destino declarado y una regla de reescritura que la gobierna. Si un
post-it no cae en ninguna regla, no se improvisa: se emite una duda.

Estos skills, en consecuencia, **no** vuelven a mirar la imagen, **no** eligen
arquitectura, **no** priorizan y **no** rellenan lo que el canvas no dice.

### Por qué el producto es un prompt y no un `spec.md`

Spec Kit no se alimenta pegando archivos. Se le pasa una descripción en lenguaje natural a
`/speckit-specify`, y es él quien redacta `spec.md` con su plantilla. El pipeline produce
esa descripción. Los destinos de §3 no son rutas de archivo: son **el lugar de la
plantilla donde ese contenido tiene que terminar**, y el fragmento se redacta para que
`/speckit-specify` lo deposite ahí.

---

## 2. Contrato del skill — siete campos

Los seis skills de mapeo son este mismo contrato con distinto disparador y distinta tabla.

| Campo | Contenido |
|---|---|
| `name` | `7cs-{canvas}-map` |
| `when_to_use` | Condición sobre el dato: `com.canvas == "{tipo}"`. No una intención del usuario. |
| `inputs` | `com` (única fuente de verdad) · `delivery_id` · en `functional`, además `instance` y la tabla de prefijos del Structural |
| `outputs` | `fragment` · `traces[]` · `clarifications[]` · `counters` |
| `procedure` | El de §6 |
| `guardrails` | Los de §7 |
| `acceptance` | Los de §8 |

**Aislamiento.** Un skill de mapeo ve solo el COM de su tipo de canvas. Así una lectura
errónea del Structural no puede corromper los requisitos funcionales. La única excepción
declarada es la tabla de prefijos que `functional` recibe del Structural, que es un dato,
no el COM completo.

**Idempotencia.** Dos corridas sobre el mismo COM producen el mismo fragmento, con los
mismos identificadores. Los correlativos se asignan en orden de lectura del COM, nunca por
orden de aparición en el razonamiento.

---

## 3. Vocabulario cerrado de destinos

Un destino identifica una sección **real** de una plantilla real. Ningún skill puede
escribir en un destino ausente de esta tabla, ni dejar una sección de canvas sin destino.

### `constitution.md` — plantilla `.specify/templates/constitution-template.md`

| Destino | Sección de la plantilla |
|---|---|
| `CONST/principles` | `## Core Principles` → un `### ` por principio |
| `CONST/constraints` | Sección 2 (límites no negociables) |
| `CONST/governance` | `## Governance` |

### `spec.md` — plantilla `.specify/templates/spec-template.md`

| Destino | Sección de la plantilla |
|---|---|
| `SPEC/preamble` | El texto de `**Input**: User description`. Contexto de negocio y alcance. No es un encabezado. |
| `SPEC/user-stories` | `## User Scenarios & Testing` → `### User Story N` |
| `SPEC/acceptance` | `**Acceptance Scenarios**` dentro de una historia |
| `SPEC/edge-cases` | `### Edge Cases` |
| `SPEC/fr` | `## Requirements` → `### Functional Requirements` |
| `SPEC/entities` | `## Requirements` → `### Key Entities` |
| `SPEC/sc` | `## Success Criteria` → `### Measurable Outcomes` |
| `SPEC/assumptions` | `## Assumptions`. Recibe restricciones, dependencias y fuera de alcance. |

### `plan.md` — plantilla `.specify/templates/plan-template.md`

| Destino | Sección de la plantilla |
|---|---|
| `PLAN/summary` | `## Summary` |
| `PLAN/technical-context` | `## Technical Context` (Language/Version, Storage, Target Platform, Constraints…) |
| `PLAN/structure` | `## Project Structure` → `**Structure Decision**` |

**La frontera que no se cruza.** Nada que nombre una tecnología concreta entra en un
destino `SPEC/`. Los canvas Structural y Deployment escriben casi todo en `PLAN/`, y lo que
asciende a `SPEC/` lo hace anonimizado (regla R6 y R-T de §4).

---

## 4. Las siete reglas de reescritura

Se aplican **en orden**. La primera que coincide decide el destino del post-it. Ninguna
regla puede agregar información que no esté en el canvas.

**`R-N` va primero y gana siempre**: se evalúa antes que R1 y antes que la tabla de destinos
del skill, porque un post-it que declara una ausencia no puede producir el artefacto que su
sección esperaba.

| Regla | Patrón detectado | Produce |
|---|---|---|
| **R-N** | El post-it **declara la ausencia** de lo que su sección esperaba (`No aplica`, `No aplica — componente de backend`, `No se gestiona directamente — delegado al proveedor`) | Declaración de **alcance negativo** en `SPEC/assumptions`, con el texto literal. **Nunca un FR, nunca una entidad**, cualquiera sea la sección de origen |
| **R1** | Sustantivo de dominio (`Publicaciones científicas (Papers)`) | Entidad en `SPEC/entities`, **con atributos abiertos** |
| **R2** | Verbo de acción + objeto (`Redactar entradas de blog`) | FR en `SPEC/fr` + escenario feliz y de error en `SPEC/acceptance` |
| **R3** | Nombre de interfaz o endpoint (`Auth Callback Endpoint`) | FR de integración con dirección y contraparte; el nombre del producto se traslada a `PLAN/technical-context` |
| **R4** | Tarea programada (`Consulta automatizada a API u-noticias`) | FR con disparador temporal + `[NEEDS CLARIFICATION: periodicidad no declarada]` |
| **R5** | Verbo de mejora sin métrica (`Reducir duplicidad`) | Criterio en `SPEC/sc` + duda de métrica. **Nunca un FR.** |
| **R6** | Tecnología nombrada (`Proxy Nginx`, `PostgreSQL`) | `PLAN/technical-context` + límite en `CONST/constraints`. **Fuera de `SPEC/`.** |
| **R7** | Imposibilidad o límite externo (`Sistema u-papers no expone API`) | Restricción en `SPEC/assumptions` + FR compensatorio explícito, con la causa citada |

> **Por qué `R-N` existe.** El contrato de extracción distingue a propósito una celda
> **vacía** de una que **dice** "No aplica" (§6 de `extraccion-com.md`): la primera va a
> `empty_sections`, la segunda es un sticky normal. Esa distinción separa decisión de olvido y
> hay que preservarla aguas abajo. Pero varias secciones cuya tabla apunta a `SPEC/fr` reciben
> justamente esas declaraciones, y ahí las dos salidas obvias son malas: forzar un FR desde un
> "No aplica" **inventa comportamiento**, y dejar el post-it sin destino **rompe la cobertura**,
> que es una igualdad y bloquea la corrida. `R-N` es la tercera salida.
>
> El alcance negativo no es relleno: es la lista de lo que el sistema **no** hace, y sin ella
> `/speckit-plan` inventa integraciones que nadie pidió. Se descubrió al correr la entrega D1,
> donde 19 de 231 post-its son declaraciones de ausencia; ver
> `docs/Hallazgos_Primera_Corrida_D1.md` §2.1.

Tres reglas auxiliares que el documento fuente nombra aparte:

- **R-Q (cuantificación).** Todo post-it que empiece con un verbo de mejora —*reducir*,
  *mejorar*, *facilitar*, *optimizar*— es una **meta**, no un requisito. Va a `SPEC/sc` con
  su duda de métrica adjunta. Nunca se inventa un porcentaje.
- **R-C (causa raíz).** Una restricción situacional se traduce en requisito solo si implica
  comportamiento observable. El FR resultante cita la restricción que lo causa.
- **R-T (anonimización tecnológica).** En `SPEC/` se escribe la capacidad
  (`sistema institucional de identidad`), no el producto (`u-pasaporte`). El nombre concreto
  vive en `PLAN/`. Así la especificación sobrevive a un cambio de proveedor.

### Prohibiciones de la reescritura

- **No fusionar** post-its de secciones distintas, salvo que uno sea **condición de calidad**
  del otro. En ese caso se citan ambas trazas.
- **No partir** un post-it en dos FR. Si hiciera falta, el post-it es ambiguo → duda.
- **No completar sujetos.** Si el canvas no dice qué rol ejecuta la acción, el requisito
  dice `{rol}` y abre una duda. No se deduce del contexto.

---

## 5. Forma canónica de cada artefacto

### Requisito funcional

```markdown
- **FR-{PREFIJO}-{nnn}**: El sistema DEBE {verbo observable} {objeto} {condición}.
  ← {canvas} / {sección} / "{texto literal del post-it}"
```

Prohibidos como verbo único: *gestionar*, *manejar*, *soportar*, *administrar* sin objeto.
No son verificables.

El idioma del contenido es **español**; los encabezados de sección se mantienen en inglés
porque son los literales que la plantilla de Spec Kit espera. La plantilla ejemplifica con
`System MUST`; se emite `El sistema DEBE`, que es el equivalente y mantiene el proyecto en
un solo idioma.

### Escenario de aceptación

```markdown
1. **Given** {estado inicial}, **When** {acción}, **Then** {resultado esperado}
```

**Un post-it de entrada de datos produce dos escenarios**: camino feliz y camino de error.
El canvas casi nunca declara el error; esa asimetría se registra como duda, no se inventa.

### Entidad

```markdown
- **{Nombre}**: {qué representa}. Atributos por confirmar.
```

El canvas da nombres, no esquemas. **Inventar atributos es el error más caro del pipeline**,
porque `/speckit-plan` los convierte en tablas.

### Criterio de éxito

```markdown
- **SC-{nnn}**: {resultado medible}. [NEEDS CLARIFICATION: métrica y línea base]
```

### Artefactos de `PLAN/`, `CONST/constraints` y `SPEC/assumptions`

Los destinos que no producen `FR`, `SC`, entidades ni historias también necesitan
identificador, porque los fragmentos se citan entre sí y `spec-compose` los consolida.
La forma es:

```
{FAMILIA}-{CANVAS}-{nnn}
```

| Familia | Destino |
|---|---|
| `AS` | `SPEC/assumptions` — supuestos, dependencias, alcance negativo (R-N) |
| `CN` | `CONST/constraints` |
| `TC` | `PLAN/technical-context` |
| `ST` | `PLAN/structure` |
| `EC` | `SPEC/edge-cases` |

`{CANVAS}` es la abreviatura del canvas de origen: `BCC`, `ACC`, `SCC`, `STR`, `DEP`, y para
`functional` el **prefijo del bundle** del censo, que ya cumple esta forma (`ST-API-001`). El
correlativo es por familia y por canvas, de tres dígitos, partiendo en `001`.

**Sin el canvas en el identificador, los fragmentos colisionan.** No es hipotético: en la
entrega D1 aparecieron once colisiones —`AS-001` en tres canvas distintos con contenidos
distintos— y `spec-audit` las reporta como hallazgo estructural. `spec-compose` **no** puede
arreglarlo: su guardrail prohíbe reescribir fragmentos. Se arregla acá, en el origen. Ver
`docs/Hallazgos_Primera_Corrida_D1.md` §2.2.

### Historia de usuario

```markdown
### User Story {n} - {título} (Priority: [NEEDS CLARIFICATION: prioridad no declarada en el canvas])

{journey en lenguaje llano}

**Why this priority**: [NEEDS CLARIFICATION: prioridad no declarada en el canvas]

**Independent Test**: {cómo se prueba de forma aislada}

**Acceptance Scenarios**:

1. **Given** …, **When** …, **Then** …
```

> **Divergencia declarada.** La plantilla de Spec Kit **exige** priorizar las historias
> (P1/P2/P3, cada una un MVP independiente). El documento fuente dice explícitamente que el
> pipeline *no prioriza*, porque los canvas 7Cs no expresan valor ni urgencia. Se resuelve
> emitiendo el marcador en lugar de un valor. Consecuencia asumida: `/speckit-plan` no
> podrá ordenar fases hasta que `/speckit-clarify` cierre esa duda. Es deliberado —
> priorizar sin evidencia sería exactamente la invención que el pipeline existe para evitar.

### Duda

```markdown
[NEEDS CLARIFICATION: {pregunta concreta}]
```

Va **dentro** del artefacto al que afecta, no en una lista aparte. Además se acumula en
`clarifications[]` para el prompt de `/speckit-clarify`.

---

## 6. Prefijos de bundle

Los FR llevan prefijo de bundle (`FR-ETL-001`, `FR-CMS-001`). Sin él, dos bundles que tocan
la misma entidad producen requisitos indistinguibles y `/speckit-tasks` genera trabajo
duplicado.

**El censo del Structural manda.** `7cs-structural-map` emite la tabla
`bundle → prefijo` y es la única autoridad; los demás skills la reciben, no la recalculan.

Regla de derivación, en orden:

1. Iniciales de las palabras significativas del nombre del bundle, en mayúsculas, 2 a 4
   letras. `CMS Gestor API` → `CMS`; `Ingestor Worker (u-papers)` → `IW`.
2. Se descartan artículos, preposiciones y palabras genéricas (*de*, *para*, *bundle*,
   *componente*).
3. Colisión → se agrega la siguiente consonante significativa; si persiste, sufijo numérico
   (`IW`, `IW2`).
4. Los FR que nacen del System Context Canvas —frontera, no bundle— usan el prefijo fijo
   `INT`.

El correlativo `{nnn}` es **por prefijo**, de tres dígitos, partiendo en `001`.

---

## 7. Procedimiento

1. **Verificar el COM.** `com.canvas` debe ser el de este skill. Si no, detenerse y
   reportar. No procesar.
2. **Verificar cobertura de secciones.** `sections[].name ∪ empty_sections` debe ser el
   vocabulario completo del canvas. Si falta alguna, es un COM inválido: detenerse.
3. **Recorrer las secciones en el orden de la tabla de mapeo**, y por cada una aplicar
   **su** regla. La tabla es cerrada: no se improvisa destino.
4. **Por cada post-it**, aplicar R1–R7 en orden y emitir el artefacto en su forma canónica.
5. **Emitir una traza por post-it.** Sin traza no hay salida.
6. **Registrar las secciones vacías.** Una sección vacía produce una entrada en
   `clarifications[]` **solo si** su ausencia impide derivar algo que el destino exige.
   Las vacías coherentes se reportan como tales, agrupadas por causa, no una por una.
7. **Emitir el fragmento**, la tabla de trazas, las dudas y los contadores. Nada más.

### Fila de la tabla de trazas

```
post_it_id | canvas | seccion | texto | regla | destino | id_req
```

Es el registro atómico de la evidencia. Permite responder *"¿de dónde salió este
requisito?"* y *"¿qué pasó con este post-it?"* en tiempo constante.

### Salida

Escribir `pipeline/spec/{delivery_id}.{canvas}[.{instance}].fragment.md` y
`pipeline/spec/{delivery_id}.{canvas}[.{instance}].traces.tsv`, e informar en el chat:
post-its leídos, trazas emitidas, artefactos por tipo y número de dudas.

**Las rutas son relativas a la raíz del repositorio.** Vale para los ocho skills de esta
capa, incluidos `spec-compose` y `spec-audit`.

> **`pipeline/` es de esta suite; `specs/` es de Spec Kit.** Todo lo que produce el pipeline
> cuelga de `pipeline/`: los COM en `pipeline/com/`, y los fragmentos, trazas, prompts y la
> auditoría en `pipeline/spec/`. `specs/NNN-feature/` lo crea Spec Kit y contiene `spec.md`,
> `plan.md` y `tasks.md`. **Ningún skill de esta suite escribe en `specs/`**: ahí escribe
> Spec Kit a partir de los prompts que le pegas.

---

## 8. Guardrails

- **Prohibido inventar** actores, cifras, tecnologías, atributos de entidad,
  periodicidades, permisos, métricas y umbrales.
- **Prohibido escribir stack en un destino `SPEC/`.** Ni nombres de producto, ni
  frameworks, ni motores de base de datos.
- **Prohibido emitir un artefacto sin traza.**
- **Prohibido priorizar.** Ver la divergencia declarada en §5.
- **Prohibido resolver una duda.** El skill la numera y la propaga; la cierra una persona
  vía `/speckit-clarify`.
- **Prohibido tratar una sección vacía como "no aplica".** Es un dato: o es coherente con
  una restricción declarada, o es una duda.
- **Prohibido citar un post-it que no exista en el COM**, o citarlo con texto alterado. El
  texto entre comillas de una traza es literal.
- **Prohibido corregir el canvas.** Si el tablero declara un actor que no existe, el
  requisito lo hereda. Trazabilidad no es corrección del dominio.

---

## 9. Criterios de aceptación

La corrida es inválida si alguno falla:

1. `traces.length == total_stickies` del COM. Cobertura 1,00 es una igualdad, no una
   estimación.
2. Toda sección del vocabulario tiene destino declarado en la tabla del skill.
3. Todo artefacto emitido tiene al menos una traza, y toda traza apunta a un `post_it_id`
   que existe en el COM.
4. Ningún destino `SPEC/` contiene un término de la lista negra de tecnologías, construida
   con los post-its de `Technology stack`, `Technology standards & policies` y las capas
   del Deployment de la propia entrega.
5. Todo FR de comportamiento tiene al menos un escenario Given/When/Then.
6. Los identificadores son únicos dentro del fragmento.

Si falla 1, 3 o 4, no se emite el fragmento: se reporta el problema.

---

## 10. Divergencias respecto del documento fuente

Se registran acá para que la diferencia sea auditable y no parezca un descuido.

| El documento asume | La realidad de Spec Kit v0.15.2 | Qué se hizo |
|---|---|---|
| Comandos `/speckit.specify` (punto) | Skills `/speckit-specify` (guion), en `.claude/skills/` | Se usa la sintaxis real |
| `spec.md` con §Contexto, §Perfiles, §Integraciones, §Restricciones, §Fuera de alcance | Ninguna existe | Contexto y perfiles → `SPEC/preamble`; integraciones → `SPEC/fr`; restricciones y fuera de alcance → `SPEC/assumptions` |
| Criterios de éxito `CE-1` | `## Success Criteria` con `SC-001` | Se adopta `SC-nnn` |
| `FR-001 El sistema DEBE …` | `- **FR-001**: System MUST …` | Se adopta el formato de lista con negrita, en español |
| Sin priorización | `## User Scenarios & Testing` exige P1/P2/P3 | Marcador de duda, ver §5 |
| `plan.md` §Arquitectura, §Infra | `## Summary`, `## Technical Context`, `## Project Structure` | Se remapeó a las secciones reales |
| No menciona `### Edge Cases` | Existe y es parte de la sección obligatoria | Destino nuevo `SPEC/edge-cases` |

**Nota de vigencia.** Estas plantillas son de Spec Kit v0.15.2. `specify` las regenera al
actualizar; si cambian, esta tabla y §3 son lo primero que hay que revisar.
