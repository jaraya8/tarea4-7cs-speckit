# Hallazgos de la primera corrida real — entrega D1

**Proyecto:** 7ctospect · Taller de Software
**Fecha:** 4 de agosto de 2026
**Entrega:** D1 · `docs/Tableros_7Cs_AlmacenConectado_v2.2.pdf` · Almacén Conectado v2.2 · Grupo 3
**Alcance de este documento:** registrar lo que la primera ejecución del pipeline enseñó
**sobre los skills**, y las decisiones que se tomaron durante la corrida y que no quedan
registradas en ningún artefacto del pipeline.

**No repite** lo que los skills sí emiten: las dudas van a `pipeline/spec/D1.dudas.md`, las
trazas a `D1.anexo-trazas.tsv` y las métricas a `D1.auditoria.md`, los tres producidos por
`spec-compose` y `spec-audit`. Este documento es el complemento: lo que ningún skill iba a
capturar.

Complementa [`Decisiones_Skills_Extraccion_7Cs.md`](Decisiones_Skills_Extraccion_7Cs.md),
que registra por qué los skills son como son. Acá se registra qué pasó al usarlos.

---

## 1. Qué se corrió

| Etapa | Skill | Estado |
|---|---|---|
| 0 · Ruteo | `7cs-canvas-ingest` | Corrido, 1 vez |
| A · Extracción | los 6 `*-extract` | Corridos, 8 corridas (functional ×3) |
| B · Mapeo | los 6 `*-map` | Corridos, 8 corridas (functional ×3) |
| C · Cierre | `7cs-spec-compose` · `7cs-spec-audit` | **Pendientes** |

Trece de los quince skills ejecutados. La hipótesis de calidad que declaraba §12 del
documento de decisiones ya no está sin evidencia para la etapa A y B; sigue sin evidencia
para la C.

### Artefactos emitidos

`pipeline/com/` — el índice más 8 COM. `pipeline/spec/` — 8 fragmentos, 8 tablas de trazas
y el censo de bundles.

| | Post-its | Trazas |
|---|---|---|
| business_context | 34 | 34 |
| architectural_context | 26 | 26 |
| system_context | 25 | 25 |
| structural | 22 | 22 |
| functional · api-backend | 38 | 38 |
| functional · fiados-cobranza | 29 | 29 |
| functional · caja-finanzas | 28 | 28 |
| deployment | 29 | 29 |
| **Total** | **231** | **231** |

**Verificado por máquina** al cierre de la etapa B: cobertura C = 1,00 exacta, sin
post-its sin traza ni trazas apuntando a post-its inexistentes; 59 FR con identificador
único; identificadores únicos dentro de cada fragmento. Todos los JSON y TSV parsean.

Producido: 59 requisitos funcionales (12 `INT` + 47 `API`), 9 principios de constitución,
5 restricciones no negociables, 4 criterios de éxito, 21 entidades con atributos abiertos,
70 escenarios Given/When/Then, 55 dudas.

---

## 2. Hallazgos sobre los contratos

Los cinco son vacíos o tensiones de los skills, no de los tableros.

**Estado al 4 de agosto de 2026:** §2.1 y §2.2 están **arreglados en el contrato**, porque los
skills son un entregable evaluado y un contrato con vacíos conocidos es peor evidencia que uno
que los resuelve. §2.3, §2.4 y §2.5 quedan **documentados y sin arreglar**: las tres ya están
resueltas de forma consistente en los ocho fragmentos y ninguna cambia lo que Spec Kit
recibe.

### 2.1 Una celda que declara ausencia no tiene destino — **RESUELTO**

> **Arreglado el 4 de agosto de 2026.** Se agregó la regla **`R-N`** a §4 de
> `mapeo-spec.md`, con precedencia sobre R1–R7 y sobre la tabla de destinos de cada skill: el
> post-it que declara la ausencia de lo que su sección esperaba va a `SPEC/assumptions` como
> alcance negativo, y nunca produce FR ni entidad. Es exactamente la conducta que los ocho
> fragmentos ya implementaban; el contrato se puso al día. El diagnóstico original queda
> abajo, sin cambios.


**El más importante.** 19 de los 231 post-its de esta entrega no son contenido: son
declaraciones de que no hay contenido — `No aplica`, `No aplica — componente de backend`,
`No se gestiona directamente — delegado al proveedor cloud`, `Ver canvases por componente`.

El contrato de extracción sí previó el caso: §6 de `extraccion-com.md` distingue vacío de
"No aplica" y obliga a registrarlos como stickies. **El de mapeo no.** Varias de esas celdas
caen en secciones cuya tabla las destina a `SPEC/fr`, y un post-it que declara la ausencia
de algo no puede producir un requisito:

- forzar un FR desde un "No aplica" **inventa comportamiento**, que es justo lo que el
  pipeline existe para evitar;
- dejarlo sin destino **rompe la cobertura**, que es una igualdad y bloquea la corrida.

**Resuelto en la corrida** emitiéndolos como declaraciones de alcance en `SPEC/assumptions`
bajo R7, con la desviación anotada en los tres fragmentos afectados (`system_context`,
`functional.api-backend`, y los otros dos functional).

**Arreglo propuesto:** una fila de destino explícita en `mapeo-spec.md` para el post-it que
declara ausencia, con su propia regla — `R-N`, por ejemplo — que lo mande a
`SPEC/assumptions` como alcance negativo, cualquiera sea la sección de origen. Es preferible
a parchear la tabla de cada uno de los seis skills.

Nótese que el skill de `functional` **casi** lo tiene: anticipa que `User inputs` esté
*vacío* en un bundle de backend y dice que eso es coherente. Lo que no anticipa es que el
equipo escriba "No aplica — componente de backend" en la celda, que es lo que hicieron.

### 2.2 Los identificadores locales colisionan entre fragmentos — **RESUELTO**

> **Arreglado el 4 de agosto de 2026, y no donde se pensó.** La intención inicial era
> resolverlo al componer, pero **`spec-compose` no puede hacerlo**: su guardrail prohíbe
> reescribir el texto de un fragmento y su §Numeración solo autoriza renumerar `SC` e
> historias de usuario. Renombrar identificadores ahí habría violado el contrato.
>
> Se arregló **en el origen**, que además es la regla del método —el defecto se corrige en el
> skill de mapeo, no en compose—: §5 de `mapeo-spec.md` ahora declara la forma canónica
> `{FAMILIA}-{CANVAS}-{nnn}` para las familias `AS`, `CN`, `TC`, `ST` y `EC`, y se
> normalizaron los cuatro fragmentos afectados con sus tablas de trazas: 46 identificadores
> en `business_context`, `architectural_context`, `system_context` y `structural`, más las dos
> referencias cruzadas que el fragmento de `deployment` hacía a ellos.
>
> **Verificado tras el cambio:** 231 trazas intactas, C = 1,00, cero colisiones entre
> fragmentos y ningún identificador sin namespace. El único id que aparece dos veces es
> `AS-DEP-004`, que nace de dos post-its a propósito —las dos familias de sistema operativo— y
> es un artefacto con dos trazas, no una colisión.
>
> El diagnóstico original queda abajo, sin cambios.


El criterio de aceptación §9.6 exige unicidad **dentro** del fragmento, y se cumple. Pero
los fragmentos usan familias de identificadores locales para los destinos que el contrato no
numera —`AS-`, `CN-`, `TC-`, `ST-`— y esas familias se repiten entre canvas con contenidos
distintos:

| Identificador | Aparece en |
|---|---|
| `AS-001` … `AS-004` | architectural_context, business_context, system_context |
| `AS-005` … `AS-007` | business_context, system_context |
| `CN-001`, `CN-002`, `TC-001`, `TC-002` | architectural_context, structural |

Once colisiones en total. **`spec-compose` tiene que prefijar por canvas al consolidar** o
pisará contenido, y es el tipo de error que no falla ruidosamente: el prompt sale bien
formado y con una restricción sustituida por otra.

**Arreglo propuesto:** el contrato común define la forma canónica de `FR-`, `SC-` y las
entidades, pero no de los artefactos de `assumptions`, `constraints`, `technical-context` y
`structure`. Debería fijarla, con el canvas en el identificador —`AS-SYS-001`,
`CN-ARCH-001`— igual que ya hace con el prefijo de bundle en los FR. Durante esta corrida se
adoptó esa convención solo en los fragmentos `functional` (`ST-API-nnn`, `TC-API-nnn`), que
es lo que evitó que ahí también colisionaran.

### 2.3 Precedencia entre la tabla de sección y las reglas R1–R7

El procedimiento (§7 de `mapeo-spec.md`) manda recorrer secciones aplicando la regla de cada
una, y luego aplicar R1–R7 por post-it. Cuando ambas cosas apuntan a destinos distintos, el
contrato no dice cuál gana.

Ocurrió dos veces en esta entrega:

- `Business strategy` → `CONST/principles` por tabla, pero su post-it *"Reducir fugas de
  dinero"* empieza con verbo de mejora, y R-Q manda las metas a `SPEC/sc`.
- `Networks` → `PLAN/technical-context` por tabla, pero *"HTTPS / TLS, todo el tráfico
  cifrado"* es observable y defendible como requisito.

**Resuelto** haciendo prevalecer la tabla de sección, con la justificación anotada en cada
fragmento, y verificando que la exigencia de la regla no se perdiera por otra vía: la
contraparte medible de "Reducir fugas de dinero" existe como SC-001 con su duda de métrica,
y la obligación de proteger el dato financiero existe como CN-003, que es su versión no
tecnológica.

**Arreglo propuesto:** declarar la precedencia explícitamente en §4 del contrato. La regla
que se aplicó —*la tabla de sección fija el destino; R1–R7 gobiernan la forma de la
reescritura*— es coherente con que la tabla se declare "cerrada", pero hoy hay que
deducirla.

### 2.4 Un componente que no es bundle no tiene prefijo

Esta entrega trae **3 Functional Canvas para 1 solo bundle de backend**: uno del bundle y
dos que refinan componentes internos suyos, declarados como tales en la cabecera de cada
tablero. El censo del Structural es la única autoridad sobre prefijos y solo reconoce
bundles, así que los tres comparten el prefijo `API` y se reparten un único correlativo:
`001-017`, `018-033`, `034-047`.

**Consecuencia medible:** al menos tres pares de FR son el mismo post-it literal en dos
tableros —el barrido diario, el cierre nocturno y la consolidación al cierre—, y con prefijo
compartido se ven como requisitos distintos. Se emitieron los dos de cada par porque
`functional-map` no fusiona canvas por diseño; la deduplicación es de `spec-compose`, que
tiene los dos `post_it_id`. **El número de requisitos realmente distintos es menor que 59.**

Se dejó como duda abierta en vez de inventar prefijos de componente. **Arreglo propuesto:**
§6 del contrato debería contemplar el caso, ya sea habilitando un prefijo derivado
(`API.FC`, `API.CF`) o declarando explícitamente que los refinamientos de componente
comparten numeración y que la desambiguación vive en la traza.

### 2.6 Los identificadores de post-it colisionan entre COMs — **detectado al auditar**

El hallazgo que aparece **una capa más arriba** que §2.2, y por el mismo motivo: el
identificador no lleva el canvas.

`D1-CON-01` y `D1-CON-02` existen en dos COM a la vez. `structural` y `deployment` tienen ambos
una sección `Constraints`, con la misma abreviatura `CON` y correlativo por sección:

| Identificador | En `structural` | En `deployment` |
|---|---|---|
| `D1-CON-01` | "Requiere conectividad sin modo offline" | "Bajo costo, baja mantención" |
| `D1-CON-02` | "Bajo costo y baja mantención" | "Requiere conectividad sin modo offline" |

Los textos están **cruzados**, así que una comparación ingenua entre el anexo de trazas y los COM
reporta dos "citas alteradas" que no lo son. Así se descubrió.

**No es una violación del contrato de extracción**, que solo exige unicidad *dentro* del COM (§3
de `extraccion-com.md`), y eso se cumple. Pero `spec-audit` verifica unicidad **en toda la
entrega**, y el anexo de trazas es un artefacto de entrega: 231 filas con 229 identificadores
distintos. La fila sigue siendo inequívoca porque el anexo trae la columna `canvas`; el
identificador por sí solo, no.

**No bloqueó la corrida** —`C` se calcula por canvas y da 1,00— pero cualquier herramienta que
indexe el anexo por `post_it_id` fusionaría dos post-its distintos en silencio.

**Arreglo propuesto, para la próxima entrega:** intercalar el canvas, igual que `functional` ya
intercala la instancia — `{delivery_id}-{CANVAS}-{ABREV}-{nn}`. Toca los 8 COM y los 8 traces, así
que es mecánico pero amplio, y rehacerlo sobre D1 invalidaría los identificadores ya citados en
tres prompts y una auditoría. Queda registrado y sin aplicar **a propósito**.

**Lección de método:** las dos colisiones —§2.2 en los fragmentos y esta en los COM— son el mismo
error de diseño en dos capas. El esquema de identificadores se pensó para ser estable *dentro* de
un artefacto y nadie verificó qué pasaba al unir artefactos. Es exactamente el tipo de defecto
que solo aparece al ejecutar.

### 2.5 La proporción de ascenso del Deployment no es la del corpus

`deployment-map` advierte que en el corpus del documento fuente ascendieron 3 de 30
post-its a `spec.md`, y que ascender muchos más significa aplicar mal la regla. En esta
corrida ascendieron **9 de 29**.

No es la regla mal aplicada: la tabla del propio skill destina **tres secciones completas**
—`Environments`, `Installation`, `Operation`— a `SPEC/assumptions` como NFR de operación, y
esta entrega las tiene poblodas con 8 post-its. El noveno es el criterio de prueba derivado
de `Operating systems`, que la tabla también manda ascender. Ninguno de los nueve nombra una
tecnología en `SPEC/`: los dos que lo hacían se anonimizaron por R-T.

**Arreglo propuesto:** la advertencia debería referirse a la proporción de post-its de las
*capas del stack* que ascienden —que acá fue 1 de 20— y no al total. Como está redactada,
un operador cuidadoso sospecha de una corrida correcta.

---

## 3. Decisiones tomadas durante la corrida

Quedan registradas en `notes[]` de cada artefacto; se listan acá porque son transversales.

### 3.1 Los COM de D1 admiten corrección post-extracción

**Decisión del usuario**, tomada el 4 de agosto de 2026 y aplicada: los COM reflejan el
**estado vigente**, no el literal del tablero, y cada divergencia se marca con una nota que
empieza por `CORRECCIÓN POST-EXTRACCIÓN`.

Al cierre hay tres, todas por la decisión de stack —backend Node, frontend TypeScript—:

| COM | Sticky | En el tablero | Vigente |
|---|---|---|---|
| functional · api-backend | `D1-api-backend-TST-01` | Backend: Node.js alternativa: Python, por definir | Backend: Node.js |
| deployment | `D1-RT-01` | Node.js o Python, por definir | Node.js |
| deployment | `D1-BND-01` | Front: web app React JS | Front: web app React + TypeScript |

**Consecuencia para la auditoría:** los COM ya no son copia literal del PDF en todos sus
stickies, así que una verificación de fidelidad contra la imagen debe excluir esos tres IDs.
La convención está declarada en las notas del índice, que es lo primero que se lee.

El PDF de origen no se modificó en ningún momento.

### 3.2 El rótulo impreso `Technology stack (preliminar)`

Los tres Functional traen esa sección rotulada con un `(preliminar)` que el vocabulario
cerrado no tiene. Registrarlo literal habría roto el criterio de aceptación 1 de la
extracción; forzarlo al vocabulario es lo que el guardrail prohíbe.

**Resuelto** registrando el literal del vocabulario y leyendo `(preliminar)` como anotación
de estado de las decisiones, no como identidad de sección — lectura que el usuario confirmó
al declarar el stack. Anotado en los tres COM.

### 3.3 Los bbox son estimaciones visuales

Se leyeron sobre la página renderizada a ~1647×1029 px. Localizan el post-it; no son
medición de píxel. **El usuario aceptó explícitamente esa precisión** el 4 de agosto de
2026. Si una auditoría futura los necesita exactos, hay que reextraer desde PNG de
resolución conocida.

Nótese que la advertencia de resolución de `7cs-README.md` aplica: el corpus original es de
5.894×3.621 px y estos renders son bastante menores. Con estos tableros la lectura funcionó
—`unreadable[]` quedó en 0 en los ocho— pero con poco margen.

### 3.4 Tags de instancia normalizados a guiones

El índice los emitió con guiones bajos (`bundle_api_backend`); `functional-extract` exige
minúsculas y guiones. Se normalizaron a `api-backend`, `fiados-cobranza`, `caja-finanzas`
**y se corrigió el índice** para que los dos artefactos coincidan. Los literales del campo
`Canvas` quedaron registrados en ambos.

---

## 4. Hallazgos de contenido sobre la entrega

No son problemas del pipeline; son lo que el pipeline encontró. Van completos y ordenados
por impacto a `D1.dudas.md`. Los tres estructurales:

1. **Cuatro de los cinco bundles del censo no tienen Functional Canvas.** Para el esquema de
   base de datos y las dos configuraciones de plataforma es discutible que tenga sentido;
   para `WAM` —la web app, el único bundle que atiende personas— la ausencia es grave: los
   FR de interfaz de usuario no tienen de dónde salir. Y dos de los cuatro componentes del
   backend, Notificaciones e Integración POS, tampoco tienen refinamiento.
2. **Tres inconsistencias entre el Deployment y el censo del Structural**: el frontend y el
   repositorio se llaman distinto en cada tablero, y las dos configuraciones de plataforma
   del censo no aparecen como unidades desplegables.
3. **Tres FR describen el mismo cierre de caja desde tres ángulos** —reacción al evento,
   disparador automatizado y trabajo programado nocturno—. Están en secciones distintas, así
   que no se fusionaron, pero alguien debe confirmar que no son tres implementaciones.

Sobre las métricas: **A va a ser alto**, 55 dudas para 59 FR, y eso es una medición honesta
de cuánto le falta a la entrega para ser desarrollable, no un fracaso de la lectura. Las
cuatro metas del Architectural Context llegan sin una sola cifra, y los umbrales que
importan —`N días` del recordatorio, las periodicidades de los cuatro jobs, el alcance de
los "3 toques"— no están declarados.

La única restricción cuantificada de los 231 post-its es *"Máximo 3 toques; tono amable"*.

---

## 5. Pendientes

1. Correr `7cs-spec-compose` y verificar que resuelve las dos cosas que la etapa B le dejó
   servidas: la deduplicación de los pares de FR idénticos y el prefijado de los
   identificadores locales colisionados (§2.2).
2. Correr `7cs-spec-audit`. **C = 1,00 y T = 0 son sus dos condiciones bloqueantes**; C ya
   está verificada por fragmento y T debería dar cero, porque las tecnologías quedaron todas
   en `PLAN/` y las tres menciones de producto que aparecían en destinos `SPEC/` se
   anonimizaron por R-T.
3. Decidir la duda de prefijos (§2.4) antes de que `/speckit-tasks` genere trabajo desde los
   47 FR con prefijo `API`.
4. Aplicar al contrato los arreglos de §2, o registrar por qué no.
