# Decisiones de diseño — Skills de extracción 7Cs → COM

**Proyecto:** 7ctospect · Taller de Software
**Fecha:** 3 de agosto de 2026
**Alcance de este documento:** registrar las decisiones tomadas al construir los seis
skills de `.claude/skills/`, con su justificación y sus consecuencias. No repite el contenido de
los skills: registra *por qué* son como son, que es lo que no se puede reconstruir
leyéndolos.

---

## 1. Fuentes y jerarquía de autoridad

Se trabajó con cuatro fuentes. Cuando se contradicen, manda la de más arriba.

| # | Fuente | Qué aporta | Autoridad |
|---|---|---|---|
| 1 | `docs/canvasv1/*.png` | Los seis tableros reales, plantilla 7Cs v1.1 June 2026 | **Máxima** para rótulos de sección y geometría |
| 2 | `De_canvas_7Cs_a_especificaciones_ejecutables_con_Spec_Kit.pdf` | Método, esquema COM, contrato de skill, reglas, métricas | Máxima para el método |
| 3 | `Tarea3_7Cs_Propuesta_Corregida.md` (v2.2) | Semántica de contenido por zona, trazabilidad entre tableros | Referencia de contenido, no de estructura |
| 4 | Apuntes del curso *Arquitectura de Software* (DCC) † | Teoría del framework, cardinalidad, contexto conceptual | Referencia conceptual |

† **No versionado en este repositorio.** Se consultó durante el diseño como
`Curso_Completo_Arquitectura_de_Software.html`, material del Diploma de Postítulo en
Ingeniería de Software del DCC. Se removió del repo —y de su historia— antes de publicarlo
al equipo, por peso y porque es material del curso, no del proyecto. Ninguna decisión de
esta página depende de poder abrirlo: su aporte fue conceptual y las decisiones que sí
citan un literal lo toman de las fuentes 1 y 2.

**Decisión.** El vocabulario cerrado de secciones se transcribió de (1), no de (2) ni (4).
Los apuntes de clase son una transcripción redactada y sus pies de foto no siempre
describen la imagen que acompañan; el PDF de método cita rótulos de pasada, no como
especificación. Solo los tableros traen el literal impreso.

**Verificación cruzada.** Los conteos de sección obtenidos de (1) coinciden con los que
(2) declara de forma independiente: Business 10, Architectural 10, System Context 16,
Structural 16, Deployment 15. El Functional no está numerado en (2); el conteo de 16 sale
solo de (1).

---

## 2. Ingesta distribuida en seis skills, no centralizada en uno

**Decisión.** Seis skills `7cs-<canvas>-extract`, cada uno imagen → COM de su canvas.

**Alternativa descartada.** La del PDF: un `7cs-canvas-ingest` único que separa páginas,
clasifica el tipo de canvas y produce todos los COM, y seis skills de mapeo que reciben
esos COM y emiten fragmentos de prompt.

**Por qué.** La entrada acordada es una imagen por tablero, no una entrega multipágina. El
clasificador central del PDF existe para separar las 11 páginas de un PDF de entrega, que
además incluye páginas fuera de alcance (nómina, diagrama C4). Con una imagen por tablero
no aporta y agrega un punto de falla.

**Mitigación.** Cada skill verifica el título impreso en la esquina superior izquierda y
se detiene si no corresponde. La clasificación no desaparece: se distribuye y se vuelve
una precondición verificable de cada skill.

**Consecuencia.** La capa de mapeo del PDF sigue siendo válida y se monta encima sin
rehacer nada: el COM es el mismo objeto en ambas descomposiciones.

### Revisión posterior — se recuperó el ingest, pero solo para rutear

La decisión de arriba **se mantiene** en lo que decidía, y se corrigió en lo que asumía.

**Qué cambió.** La premisa era *"la entrada acordada es una imagen por tablero, no una
entrega multipágina"*. Eso vale para `docs/canvasv1/`, pero no para el corpus real del
curso, que son PDF de 7 a 11 páginas con tableros mezclados con nóminas y diagramas C4.
Frente a un PDF así, ningún skill sabía en qué página estaba su tablero: el guardrail del
título detectaba la página equivocada, pero nadie buscaba la correcta.

**Qué se hizo.** Se creó `7cs-canvas-ingest`, que escanea el PDF una vez y emite
`pipeline/com/{delivery_id}.indice.json` con `página → canvas`, las páginas fuera de alcance y el
`functional_count`. Los seis `extract` lo consultan en un paso 0 nuevo del contrato común.
Se activa solo cuando el `source` es un PDF; con PNG sueltos nada cambia.

**Qué NO se recuperó, y es lo importante.** El ingest del PDF fuente hacía dos cosas:
clasificar páginas **y** segmentar secciones para producir todos los COM. Solo se recuperó
la primera. La segmentación sigue distribuida, porque es ahí donde vive el conocimiento
específico —la geometría de cada tablero y su error de lectura característico— y donde un
punto central sí habría sido frágil.

Dicho de otro modo: **se centralizó el ruteo, no la lectura.** El argumento original contra
el ingest completo sigue en pie; lo que no resistió fue extenderlo a la clasificación de
páginas.

**Mitigación del punto de falla que esto reintroduce.** El índice puede equivocarse. Por eso
el paso 1 de cada `extract` —verificar el título— **no se eliminó**: se ejecuta igual aunque
la página venga del índice. Si índice y título discrepan, manda el título. El índice
propone, el skill confirma.

---

## 3. Extensiones al esquema COM de la Fig. 3

Se agregaron tres campos al esquema original. Todos quedan marcados como extensión en
`.claude/skills/_shared/extraccion-com.md`.

| Campo | Por qué |
|---|---|
| `delivery_id` | Los identificadores de sticky lo embeben (`D1-BO-01`). Si no está en el COM, el objeto no es autocontenido. |
| `instance` | El Functional Canvas se repite: hay uno por bundle. Sin este campo, dos COM de la misma entrega son indistinguibles. |
| `unreadable[]` | La lectura es visual y los PNG disponibles están a menos de la mitad de la resolución del corpus original. Declarar ilegible tiene que ser una salida legítima; si no lo es, el skill adivina. |

También se explicitaron los cinco campos de cabecera (`system`, `organization`, `canvas`,
`version`, `date`) donde la Fig. 3 muestra solo dos, porque la plantilla tiene cinco.

**Lo que no se agregó.** Un array de agrupadores. El PDF los resuelve con `parent` en cada
sticky y eso basta: el rótulo del agrupador se guarda ahí como literal. Un array aparte
duplicaría la información sin agregar capacidad.

---

## 4. Identificadores correlativos por sección

**Decisión.** `{delivery_id}-{ABREV_SECCIÓN}-{nn}`, correlativo dentro de cada sección.

**Inconsistencia resuelta.** El PDF usa dos convenciones en sus propios ejemplos:
`E1-BO-01`, `E1-BPS-01`, `E1-BUA-06`, `E1-BR-03`, `E1-BF-02`, `E1-SFA-04` (por sección) y
`E1-SCC-14` (correlativo por canvas completo).

**Por qué la primera.** Es la mayoritaria en sus ejemplos, y es la única estable: agregar
un post-it en medio de un tablero renumera toda la cola bajo la convención por canvas, y
las trazas ya emitidas dejan de apuntar a lo que apuntaban.

**Caso especial.** Para `functional` se intercala la instancia:
`{delivery_id}-{instance}-{ABREV}-{nn}`. Sin ese prefijo, dos bundles que tocan la misma
entidad generan post-its indistinguibles, y el PDF documenta que eso produce tareas
duplicadas aguas abajo.

Las abreviaturas de sección se fijaron en la tabla de cada skill. Las seis que el PDF ya
usaba (`BPS`, `BUA`, `BR`, `BO`, `BF`, `SFA`) se conservaron idénticas.

---

## 5. El color no se registra

**Decisión.** El COM no tiene campo de color y los skills tienen prohibido usarlo como
señal.

**Instrucción del usuario**, y además hay evidencia que la respalda: en los tableros de
Almacén Conectado hay cuatro post-its morados —`POS del local (preliminar)`,
`Integración POS (preliminar)`, `Cliente / vecino` en System Context y `Cliente/vecinos`
en Architectural— de los cuales dos dicen "preliminar" y dos no; más un celeste suelto
(`Broker de mensajería` en Deployment). No hay regla deducible.

**Consecuencia.** Si el equipo declara una convención de color más adelante, se agrega
como campo del COM y como regla en el contrato común. Hasta entonces, leerlo sería
inventar.

---

## 6. Vacío ≠ "No aplica"

**Decisión.** Una sección sin post-its va a `empty_sections`. Un post-it cuyo texto dice
"No aplica" es un sticky normal, con su ID, su texto literal y su bbox.

**Por qué.** Son cosas distintas: una es omisión, la otra es una decisión declarada. El
caso está vivo en el material: `system.png` tiene las cuatro zonas de repositorios
**vacías**, mientras la propuesta v2.2 pide que digan "No aplica". Si el COM las
colapsara, se perdería exactamente la información que permite detectar que el tablero está
desactualizado.

El PDF respalda la distinción: registra `empty_sections` y trata los vacíos como
"decisión explícita, no olvido" cuando son coherentes con una restricción declarada.

---

## 7. Ilegible se declara, no se adivina

**Decisión.** Un post-it que no se pueda leer con confianza va a `unreadable[]` con su
bbox y el motivo. Nunca se completa por plausibilidad.

**Por qué.** El PDF lo lista como la primera amenaza a la validez de construcción: los
post-its son imágenes y el texto chico mide 12–14 px en el original. Su mitigación es
guardar el bbox para que un auditor recorte y verifique. Un post-it inventado, en cambio,
es un error silencioso que se propaga hasta el código sin que nadie pueda señalarlo.

---

## 8. Alcance: solo ingesta

**Decisión.** Los seis skills cubren imagen → COM y nada más.

Queda fuera, como trabajo posterior:

1. Los seis skills de **mapeo** sección → destino de especificación (Parte 3 del PDF).
2. `7cs-spec-compose` — ensamblado y deduplicación entre canvases.
3. `7cs-spec-audit` — métricas C (cobertura, meta 1,00), A (ambigüedad), T (contaminación
   técnica, meta 0) y V (verificabilidad, meta 1,00).
4. El **Automation Canvas (7)**.

**Sobre el Automation Canvas.** No se construyó skill porque no existe plantilla ni datos:
el curso lo dejó explícitamente fuera de alcance por su cercanía con DevOps, y el corpus
de cuatro entregas del PDF tampoco lo incluye. Son **seis** canvases, no siete, y eso está
confirmado por dos fuentes independientes.

---

## 9. Inconsistencias detectadas en las fuentes

Se registran porque volverán a aparecer si alguien reconstruye este trabajo.

### En el PDF de método

- **Conteo de skills.** La página 2 dice ocho (6 de extracción + 1 de orquestación + 1 de
  verificación); la página 9 dibuja nueve al incluir `7cs-canvas-ingest`. La página 2 omite
  la ingesta.
- **Dos convenciones de identificador.** Resuelto en §4.

### En los apuntes del curso (HTML)

Los pies de foto describen zonas que la imagen no muestra. Al menos tres casos: línea 341
(rotula como "layout del System Context Canvas" lo que es la lámina de frecuencia de
elementos), línea 347 (rotula como Business Context una imagen del Architectural) y línea
592 (promete `Location`, `Installation`, `Operation` y `Constraints` en una lámina que solo
tiene `Environments`, capas y `Network`). Es un apunte redactado desde transcripción, no
una especificación.

### Entre los tableros y la propuesta v2.2

Los PNG de `canvasv1/` son **v1**; el documento `Tarea3_7Cs_Propuesta_Corregida.md` es
**v2.2** y declara él mismo que "las fotos actuales quedan desactualizadas". Divergencias
verificadas:

| Tablero | Estado en el PNG | Estado según v2.2 |
|---|---|---|
| Business | *products & services* con "Ciclo de ventas" y "Adm. de créditos"; las 5 *business functions* viejas; location "Almacén" | Los tres corregidos |
| Architectural | "Digitalizar fiados" en business goals; "Baja disposición a pagar" en standards; "Móvil primero" y "Sin jerga" duplicados | Reubicados |
| System Context | Zonas de repositorio vacías; "Pantalla táctil/teclado" y "Pantalla (dashboards)" presentes | "No aplica" explícito; ambos eliminados |
| Structural | 5 bundles "Servicio de…"; "Backend cloud" en platform; OS y browser en device | Un solo bundle `API Backend`; los otros dos eliminados |
| Functional | Existe **uno** (Fiados); tiene user inputs poblados y "Venta fiada desde módulo de ventas" | Tres canvases (6.1, 6.2, 6.3); esas entradas a "No aplica" |
| Deployment | "API REST/HTTP" y broker en Middleware; "Navegador Web" en OS; "AWS Fargate" en Virtualization | Middleware = PostgreSQL; browser solo runtime; virtualization delegado |

**No es un problema, es un activo.** Da un par (estado real, estado corregido) que sirve
como caso de prueba de la extracción y, más adelante, de la validación cruzada. Pero
implica que **el skill no puede asumir que el tablero refleja el documento**, y por eso
extrae literal y no corrige.

### En los tableros

Los cinco campos de cabecera (`System`, `Organization`, `Canvas`, `Version`, `Date`) están
**vacíos en los seis**. La propuesta v2.2 lo reconoce como pendiente. Consecuencia
operativa: el tablero no se autoidentifica, así que `delivery_id` tiene que venir como
parámetro y la cabecera vacía genera una nota de procedencia en el COM.

---

## 10. Riesgos conocidos

**Resolución de entrada.** El PDF reporta que las imágenes del corpus original son de
5.894×3.621 px. Los PNG de `canvasv1/` son de 2.563×1.560: menos de la mitad en cada eje.
La lectura funcionó en los seis tableros actuales, pero con poco margen; las fichas de tres
o cuatro líneas en fuente chica están al límite. Si un tablero se llena más, conviene
reexportarlo a mayor resolución antes de extraerlo, o `unreadable[]` empezará a crecer.

**El corpus de referencia no está en el repositorio.** El PDF cita
`DIS 2026_AS_Ejemplo 1.pdf` a `Ejemplo 4` (11, 8, 7 y 8 páginas) y reporta cifras contra
ellos: 263 post-its, 21 dudas, cobertura 1,00 en el Ejemplo 1. Esos archivos no están. Se
pueden construir los skills sin ellos, pero **no se pueden reproducir esas métricas ni usar
las cuatro entregas como conjunto de prueba**. La validación disponible es Almacén
Conectado: un solo caso, y con el desfase v1/v2.2 descrito arriba.

**Agrupadores no probados.** El COM los soporta vía `parent`, pero ninguno de los seis
tableros de Almacén Conectado tiene agrupadores. La capacidad está especificada y sin
ejercitar; el corpus del PDF sí los trae (`Público general`).

---

## 11. La capa de mapeo y el choque con las plantillas reales

Los seis skills `7cs-*-map`, más `7cs-spec-compose` y `7cs-spec-audit`, se construyeron
después, contra Spec Kit v0.15.2 ya instalado. Su contrato común es
`.claude/skills/_shared/mapeo-spec.md`.

**El hallazgo que obligó a rediseñar el mapeo:** las plantillas reales de Spec Kit no son
las que el PDF asume. `spec.md` no tiene §Contexto, §Perfiles, §Integraciones,
§Restricciones ni §Fuera de alcance; tiene `## User Scenarios & Testing`,
`## Requirements`, `## Success Criteria` y `## Assumptions`. Los criterios de éxito son
`SC-nnn`, no `CE-n`. Los comandos son `/speckit-specify` con guion, y para Claude Code son
skills, no slash commands. La tabla completa de divergencias está en §10 de
`mapeo-spec.md`.

Consecuencia de método: **el mapeo se ancló a las plantillas instaladas, no al PDF.** Si
`specify` las regenera en una actualización, esa tabla es lo primero que hay que revisar.

**La decisión de la prioridad.** La plantilla de Spec Kit exige priorizar las historias de
usuario (P1/P2/P3, cada una un MVP independiente). El PDF dice explícitamente que el
pipeline no prioriza, porque los canvas no expresan valor ni urgencia. Se resolvió emitiendo
`[NEEDS CLARIFICATION: prioridad no declarada en el canvas]` en lugar de un valor.

Se evaluaron y descartaron dos alternativas: derivar la prioridad de alguna señal del canvas
—no hay ninguna, sería invención con apariencia de método— y poner todo en P1 —que es la
misma invención, disfrazada de default. La consecuencia asumida es que `/speckit-plan` no
puede ordenar fases hasta que `/speckit-clarify` cierre esa duda. Se prefirió un pipeline
que se detiene a uno que decide sin evidencia.

---

## 12. Estado

Construido: los quince skills, los dos contratos comunes y el índice, en `.claude/skills/`,
que es la ruta de descubrimiento de Claude Code. Se activan solos.

El manual de operación —orden, verificaciones entre etapas, qué hacer cuando falla— está en
[`Guia_Ejecucion_Pipeline_7Cs.md`](Guia_Ejecucion_Pipeline_7Cs.md).

### Actualización del 4 de agosto de 2026 — se ejecutaron

La afirmación original de esta sección era *"Ninguno se ha ejecutado todavía. Hasta que se
corran, su calidad es una hipótesis."* Dejó de ser cierta: se corrió el pipeline contra la
entrega **D1** (`docs/Tableros_7Cs_AlmacenConectado_v2.2.pdf`, no contra
`docs/canvasv1/`), y se completaron **trece de los quince skills**: el ruteo, los seis
`extract` —ocho corridas, porque el Functional se repite por bundle— y los seis `map`, otras
ocho. **`spec-compose` y `spec-audit` siguen pendientes**, así que la etapa C sigue siendo
una hipótesis.

Resultado: 231 post-its extraídos y 231 trazas emitidas, **C = 1,00 verificada por
máquina** al cierre de la etapa B, con 59 requisitos funcionales y 55 dudas.

Los vocabularios y las geometrías **aguantaron**: `unreadable[]` quedó en cero en los ocho
tableros y ninguna sección apareció con un rótulo fuera del vocabulario cerrado, salvo un
`(preliminar)` agregado en `Technology stack`. Lo que no aguantó del todo es el contrato de
**mapeo**: aparecieron cuatro vacíos y una advertencia mal calibrada.

**El detalle completo está en
[`Hallazgos_Primera_Corrida_D1.md`](Hallazgos_Primera_Corrida_D1.md)**, que registra lo que
la corrida enseñó sobre los skills y las decisiones transversales que se tomaron durante la
ejecución. El más importante de los hallazgos: **una celda que declara ausencia —"No aplica"—
no tiene destino en la tabla de mapeo**, y son 19 de los 231 post-its de esta entrega. La
etapa de extracción sí previó el caso (§6 de este documento); la de mapeo no.

Pendiente inmediato, en este orden:

1. ~~Correr los seis `extract`~~ y ~~los seis `map`~~. Hecho para D1; ver el documento de
   hallazgos.
2. Correr `spec-compose` y `spec-audit`. La métrica que importa no es que el pipeline
   termine, sino **C = 1,00 con T = 0**. C ya está verificada por fragmento.
3. Comparar el resultado contra un inventario de post-its hecho a mano, al menos en dos
   tableros. Sin ese contraste, la cobertura mide consistencia interna, no fidelidad. **Sigue
   pendiente y es la verificación que falta**: los 231 post-its se contaron con el mismo
   procedimiento que los extrajo.
4. Aplicar al contrato de mapeo los arreglos que propone §2 del documento de hallazgos, o
   registrar por qué no.
5. Pegar los prompts en Spec Kit y verificar que `/speckit-analyze` no reporte
   inconsistencias atribuibles al mapeo. Si las reporta, son defectos de regla y se corrigen
   en la tabla del skill, no improvisando en el prompt.
