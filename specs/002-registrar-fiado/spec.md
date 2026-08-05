# Feature Specification: Registrar fiado

**Feature Branch**: `002-registrar-fiado`

**Created**: 2026-08-04

**Status**: Clarified — las cinco dudas del corte están cerradas (sesión del 2026-08-04). Listo para `/speckit-plan`.

**Input**: User description: "Una sola funcionalidad del bundle API Backend de Almacén Conectado: registrar un fiado a partir del vecino y el monto. Es el requisito `FR-API-018`, derivado del post-it `D1-fiados-cobranza-AIN-01` del Functional Canvas del componente Fiados y Cobranza. Es la funcionalidad que llega a código en la Tarea 4; todo el resto del sistema queda fuera de alcance de forma explícita."

> **Nota de procedencia.** Esta especificación es un **corte** de
> [`specs/001-almacen-conectado/spec.md`](../001-almacen-conectado/spec.md), que describe el
> sistema completo con sus 52 requisitos y sus 49 dudas abiertas. Acá se conserva un solo
> requisito de negocio y su consecuencia inmediata, y **las dudas que lo bloquean se cierran**,
> porque este corte sí llega a plan, tareas y código.
>
> Los identificadores `FR-API-nnn` **no se renumeran**: son los del sistema completo, y esa
> continuidad es la traza. Cada requisito y cada entidad cita el post-it del tablero 7Cs que lo
> origina, con la evidencia en `pipeline/spec/D1.anexo-trazas.tsv`.

## Alcance

**Dentro:** registrar un fiado. El dueño o el operador del almacén declara a qué vecino le fía y
por cuánto, y el sistema deja esa deuda registrada y consultable.

**Fuera, de forma explícita** — no son dudas abiertas, son decisiones de alcance de este corte:

| Fuera de alcance | Requisito del sistema completo |
|---|---|
| Registrar abonos y pagos, y recalcular el saldo | `FR-API-019`, `FR-API-023` |
| Consultar saldo e historial de un vecino | `FR-API-021`, `FR-API-024`, `FR-API-028` |
| Listado de deudores por antigüedad | `FR-API-025` |
| Recordatorios de cobro: preparación, envío y sugerencia | `FR-API-020`, `FR-API-026`, `FR-API-029`, `FR-API-030`, `FR-API-031` |
| Cálculo de antigüedad de la deuda | `FR-API-032` |
| Barrido programado de deudas vencidas | `FR-API-033` |
| Ventas, compras, caja, cierre y reportería | `FR-API-001` … `FR-API-017`, `FR-API-034` … `FR-API-047` |
| Notificaciones por mensajería o por aviso al dispositivo | `FR-API-026`, `FR-API-029` |
| Toda la interfaz de usuario | `FR-INT-001` … `FR-INT-008`, bundle `WAM` |
| Autenticación, perfiles y permisos por rol | dudas 40 a 44 de `pipeline/spec/D1.dudas.md` |

La interfaz de usuario queda fuera por una razón declarada en el tablero, no por conveniencia: el
COM del componente dice que **la validación y la búsqueda de vecino ocurren en el frontend**
(`AS-API-005`). Este corte es de backend, y recibe el fiado por contrato.

## Clarifications

Lo que se decide acá **no lo declaraban los tableros**. Se registra con su fecha para poder
distinguir, más adelante, lo que dijo el negocio de lo que se resolvió en esta sesión.

### Session 2026-08-04

- **Q1 · ¿Qué campos identifican a un Vecino / Cliente y cuáles son obligatorios?**
  El tablero solo decía "identificación y contacto", sin nombrar un campo.
  → **A:** cuatro campos: **nombre**, **teléfono** y **correo electrónico** obligatorios;
  **dirección** opcional.
  *Consecuencia asumida, advertida y confirmada:* exigir correo electrónico **impide registrar un
  fiado** a un vecino que no lo tiene o no lo recuerda en el mostrador. Ningún post-it de los 231
  de la entrega usa el correo —el canal de aviso declarado es la mensajería— así que el campo se
  incorpora por decisión de esta sesión, no por requisito del tablero.

- **Q2 · ¿Una Cuenta de Fiado por vecino o una por deuda? ¿El saldo se almacena o se deriva?**
  El tablero solo decía "vecino, saldo, historial".
  → **A:** **una cuenta por vecino**, como el renglón del cuaderno, y el **saldo se calcula** desde
  sus movimientos en lugar de almacenarse.
  *Efecto:* el saldo no puede desincronizarse de su historial, así que `SC-002` —cero diferencias—
  se cumple por construcción y no por disciplina de programación. Es también lo que sostiene el
  principio IV: no pueden existir dos verdades sobre cuánto debe un vecino.

- **Q3 · ¿Qué atributos lleva un Movimiento de deuda / Abono? ¿Se pueden anular?**
  El tablero solo nombraba la entidad.
  → **A:** **monto**, **fecha**, **tipo** y **autor** —quién lo registró—. **Sin anulación.**
  El tipo toma los dos valores que **nombra el propio tablero**: **deuda** o **abono**. Se usan
  esas palabras y no otras para no introducir vocabulario que el negocio no usa, que es lo que pide
  el principio V. En la prosa de este documento, "cargo" es sinónimo de un movimiento de tipo
  *deuda*.
  *Consecuencia asumida:* la autenticación y los permisos por rol están fuera de alcance (dudas 40
  a 44 del sistema completo), así que el autor **llega dado desde afuera y este componente no puede
  verificarlo**. Queda registrado como el dato que se recibió, no como una identidad probada.
  *Sobre la anulación:* queda fuera. No es solo por acotar el corte —que ya bastaría, porque el
  entregable pide una sola funcionalidad—: **ningún post-it de los 231 de la entrega declara una
  operación de anulación o corrección**, así que implementarla sería inventar alcance. El historial
  queda inmutable y una corrección exigirá una decisión de negocio que nadie ha tomado.

- **Q4 · ¿Qué hace el sistema ante un monto inválido o un vecino no identificable?**
  El tablero no declaraba comportamiento de rechazo.
  → **A:** **rechazo total, sin efectos parciales, y la respuesta dice en lenguaje llano qué dato
  falta o está mal.**
  Se considera inválido: monto **cero o negativo**, monto que **no es un número**, falta de
  **nombre**, **teléfono** o **correo electrónico** del vecino (los obligatorios de Q1), y vecino
  referido que **no existe** —lo que Q5 precisa—.
  *Efecto:* `SC-003` se cumple literalmente, y el mensaje respeta el principio VII, que prohíbe
  jerga técnica en todo texto visible al usuario. Un monto **alto** no es inválido: no hay límite de
  crédito, por la restricción 1 de la constitución.

- **Q5 · ¿El vecino se crea al registrar el fiado, o debe existir antes?**
  El tablero no lo declaraba, y el hallazgo que pesó en la decisión es que **ninguno de los 231
  post-its de la entrega declara una operación de alta de vecino**: existe la ficha como objeto de
  negocio y existe la búsqueda de vecino en el frontend, pero el alta no está en ninguna parte.
  → **A:** el vecino **se crea en la misma operación**. El registro trae sus datos; si ya está
  registrado se le agrega el cargo a su cuenta, y si es nuevo se crean vecino, cuenta y primer cargo
  **en un solo acto de todo o nada**.
  Exigir que existiera antes habría dejado al sistema sin ninguna forma declarada de fiarle a un
  vecino nuevo, y construir el alta aparte habría sido una segunda funcionalidad sin post-it de
  origen.

- **Q5.1 · ¿Por qué dato reconoce el sistema a un vecino ya registrado?**
  → **A:** por **correo electrónico y teléfono juntos**. Es el mismo vecino cuando **coinciden los
  dos**.
  *Derivada de esta sesión, no respondida por el patrocinador — vetable:* cuando coincide **solo uno
  de los dos** —mismo teléfono con otro correo, o mismo correo con otro teléfono— el registro **se
  rechaza** y el mensaje nombra el conflicto. Se resuelve así por coherencia con Q4, que ya fijó
  rechazar y explicar, y porque la alternativa es crear un segundo vecino en silencio y partirle la
  deuda en dos, que es exactamente lo que prohíbe el principio IV. La operación no queda bloqueada:
  el operador corrige el dato y reintenta.
  *Limitación conocida:* este corte **no tiene operación para corregir los datos de un vecino ya
  registrado**, porque ningún post-it la declara. Un vecino que cambie de correo exigirá esa
  operación, y es una decisión de negocio pendiente.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Registrar un fiado a un vecino (Priority: P1)

El almacenero le fía a un vecino conocido: le entrega mercadería sin cobrarla en el momento y
necesita que quede anotado a nombre de ese vecino, con el monto, para no depender de su memoria ni
del cuaderno de papel. Hoy ese registro es un renglón escrito a mano.

**Why this priority**: es la única historia de este corte, y es el paso 1 del proceso de negocio
declarado —*registrar → abonar → saldar*—. Sin ella, los otros dos pasos no tienen sobre qué
operar.

> **Esta prioridad no resuelve la duda 45 del sistema completo.** `P1` acá significa "la única
> historia de esta feature", no "la funcionalidad más importante del sistema": el orden entre las
> cuatro historias de `specs/001-almacen-conectado/spec.md` sigue sin declararse en los tableros
> y sigue siendo una duda abierta para el patrocinador.

**Independent Test**: registrar un fiado con un vecino y un monto válidos, y verificar que la
deuda quedó asociada a ese vecino con ese monto. No requiere abonos, ni recordatorios, ni caja, ni
interfaz.

**Acceptance Scenarios**:

1. **Given** un vecino identificado y un monto válido, **When** llega el registro de fiado, **Then** el sistema deja la deuda registrada a nombre de ese vecino.
2. **Given** un vecino que no está registrado, **When** se le registra su primer fiado, **Then** el sistema crea el vecino, su cuenta y el primer cargo en un solo acto, y el saldo de la cuenta es igual al monto del fiado.
3. **Given** un vecino con cuenta y deuda vigente, **When** se le registra otro fiado, **Then** el sistema agrega el nuevo cargo a la cuenta existente y el saldo pasa a ser la suma de sus cargos.
4. **Given** un vecino cuyo correo y teléfono coinciden con uno ya registrado, **When** llega el registro de fiado, **Then** el sistema le agrega el cargo a ese vecino y **no** crea uno nuevo.
5. **Given** un registro cuyo teléfono coincide con un vecino registrado pero cuyo correo no, o al revés, **When** llega el registro de fiado, **Then** el sistema lo rechaza sin dejar efectos y el mensaje nombra el conflicto de datos.
6. **Given** un monto cero, negativo o que no es un número, **When** llega el registro de fiado, **Then** el sistema lo rechaza sin dejar ningún efecto y responde, en lenguaje llano, qué tiene de malo el monto.
7. **Given** un vecino al que le falta el nombre, el teléfono o el correo electrónico, **When** llega el registro de fiado, **Then** el sistema lo rechaza sin dejar ningún efecto y responde, en lenguaje llano, cuál de esos datos falta.
8. **Given** un monto inusualmente alto pero válido, **When** llega el registro de fiado, **Then** el sistema lo registra sin advertencia: no hay límite de crédito que oponer.

### Edge Cases

- **Vecino no registrado.** Se crea en la misma operación, junto con su cuenta y su primer cargo (Q5). No existe un paso previo de alta.
- **Coincidencia parcial de identidad.** Mismo teléfono con otro correo, o mismo correo con otro teléfono: **se rechaza** nombrando el conflicto, en vez de crear un vecino duplicado con la deuda partida (Q5.1).
- **Vecino que cambió de correo o de teléfono.** No hay operación para corregirlo en este corte: ningún post-it la declara. Queda como decisión de negocio pendiente.
- **Monto en el borde.** Cero y negativo **se rechazan** (Q4). Un monto alto se acepta: no hay tope.
- **Vecino sin correo electrónico.** El registro **se rechaza** con un mensaje que nombra el dato faltante: el correo es obligatorio por Q1. Es previsiblemente el caso más frecuente en el mostrador.
- **Sin límite de crédito.** El sistema **no impone un tope de deuda**. La restricción 1 de la constitución dice que la política de fiado —a quién se le fía y con qué límites— es una decisión del negocio, hoy **informal**, y que el sistema la registra sin sustituirla ni endurecerla. Inventar un límite de crédito contradiría esa restricción, así que este corte no lo implementa. ← Architectural Context / Business standards & policies / "Política de fiado a quién se fía y límites informales"
- **Registro rechazado.** Un registro que no se acepta no debe dejar efectos parciales: ni cuenta creada, ni saldo alterado.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-API-018**: El sistema DEBE registrar un fiado a partir del vecino y el monto recibidos desde el frontend. Ante un monto inválido —cero, negativo o no numérico— o un vecino con datos obligatorios incompletos, DEBE **rechazar el registro completo sin dejar efectos parciales** y responder, en lenguaje llano, cuál dato falta o está mal. Un monto alto no es motivo de rechazo. (Q4)
  ← functional/fiados-cobranza / API inputs / "Registrar fiado vecino + monto (desde el frontend)" · `D1-fiados-cobranza-AIN-01`

- **FR-API-022**: El sistema DEBE crear la cuenta del vecino, o actualizarla si ya existe, cuando se registra un fiado. Si el vecino tampoco está registrado, DEBE crearlo en la misma operación; reconoce a un vecino ya registrado cuando **coinciden su correo electrónico y su teléfono**, y rechaza el registro cuando coincide solo uno de los dos. Vecino, cuenta y movimiento se crean **en un solo acto de todo o nada**. (Q5, Q5.1)
  ← functional/fiados-cobranza / Event handlers / "Al registrar fiado crea/actualiza la cuenta" · `D1-fiados-cobranza-EH-01`

> **Por qué son dos requisitos y no uno.** El entregable pide implementar **una** funcionalidad, y
> es `D1-fiados-cobranza-AIN-01`. `FR-API-022` no es una segunda funcionalidad: es el efecto de
> estado que la primera provoca, declarado en su propio post-it porque el tablero separa la
> recepción por contrato del manejador de evento. Sin él, `FR-API-018` no tendría efecto
> observable y no sería verificable. Se implementa como parte del mismo corte.

### Key Entities *(include if feature involves data)*

- **Vecino / Cliente**: la persona a la que se fía. Atributos: **nombre** (obligatorio),
  **teléfono** (obligatorio), **correo electrónico** (obligatorio) y **dirección** (opcional).
  Los cuatro son la "identificación y contacto" que el tablero mencionaba sin detallar; la lista y
  su obligatoriedad son decisión de Q1. Su **identidad** es el par correo + teléfono (Q5.1): dos
  registros con ese par idéntico son el mismo vecino.
  ← functional/fiados-cobranza / Data objects / "Vecino / Cliente identificación y contacto"

- **Cuenta de Fiado**: la deuda de un vecino como cuenta corriente. **Una por vecino**, con su
  historial de movimientos. Su **saldo no es un atributo almacenado**: se deriva de la suma de sus
  movimientos, por decisión de Q2.
  ← functional/fiados-cobranza / Data objects / "Cuenta de Fiado vecino, saldo, historial"

- **Movimiento de deuda / Abono**: cada cargo o pago contra la cuenta. Atributos: **monto**,
  **fecha**, **tipo** —`deuda` o `abono`, los dos valores que nombra el tablero— y **autor**, por
  decisión de Q3. **No se anulan**: el historial es inmutable. En este corte solo se producen
  movimientos de tipo **deuda**; los abonos quedan fuera de alcance, y el tipo existe igual porque
  es el que da el signo a cada término de la suma del saldo.
  ← functional/fiados-cobranza / Data objects / "Movimiento de deuda / Abono"

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El 100% de los fiados aceptados queda asociado a la cuenta de su vecino y consultable
  a su nombre. Ningún cargo aceptado queda huérfano.
- **SC-002**: El saldo de la cuenta refleja la suma de sus cargos en el 100% de los registros
  aceptados, sin diferencias.
- **SC-003**: Un registro rechazado deja **cero** efectos: ni cuenta creada, ni movimiento
  registrado, ni saldo alterado.
- **SC-004**: La operación no exige al usuario ningún dato de vocabulario contable. Medición: cero
  campos de entrada con términos de contabilidad. ← principio V de la constitución, "no convertir
  al almacenero en contador".

> **Estos criterios son medibles, a diferencia de los del sistema completo.** No es contradicción:
> los cuatro `SC` de `specs/001-almacen-conectado/spec.md` cuantifican **metas de negocio** que el
> tablero declaró sin cifras —"reducir fugas de dinero", "modernización respetuosa"— y por eso
> llevan su duda de métrica. Los de acá cuantifican el **comportamiento de una funcionalidad**, que
> sí se puede verificar sin decidir nada que el negocio no haya decidido.

## Assumptions

- **Este corte es de backend y recibe el fiado por contrato.** No expone interfaz humana:
  ← functional/fiados-cobranza / User inputs / "No aplica — componente de backend" · `AS-API-004`
- **La validación de formato y la búsqueda de vecino ocurren en el frontend**, que está fuera de
  alcance. Esto **no** exime al backend de validar lo que recibe: Q4 fija justamente qué hace este
  componente ante una entrada que no puede aceptar.
  ← functional/fiados-cobranza / UI-processing inputs / "No aplica — validación y búsqueda de vecino en el frontend" · `AS-API-005`
- **El autor del movimiento llega dado y no se verifica.** La autenticación y los permisos por rol
  están fuera de alcance, así que el campo `autor` de Q3 se registra como el dato recibido, no como
  una identidad probada. Cerrar las dudas 40 a 44 del sistema completo es lo que lo vuelve
  confiable.
- **El fiado nace únicamente del formulario de fiado.** No hay importación de datos ni carga
  masiva: no se migra el cuaderno de papel en este corte.
  ← functional/fiados-cobranza / Data imports / "No aplica — el fiado nace solo del formulario de fiado" · `AS-API-006`
- **Sin exportación de datos** en este componente. ← `AS-API-007`
- **El sistema requiere conectividad**; no hay modo sin conexión. Restricción 4 de la constitución,
  declarada en dos tableros.
- **El dueño / almacenero valida la aceptación** de este requisito. Es el patrocinador declarado.
  ← Architectural Context / Stakeholders / "Dueño / almacenero usuario principal y patrocinador"

## Dudas del corte — las cinco, cerradas

Ninguna se resolvió por omisión: cada una se decidió en la sesión de clarificación del 2026-08-04 y
quedó registrada, con su fecha y su consecuencia, en la sección `Clarifications` de este archivo.
**Este corte queda sin marcadores de duda pendientes, y por eso puede pasar a plan.**

| # | Duda | Estado |
|---|---|---|
| ~~1~~ | ~~Atributos de **Vecino / Cliente** y cuáles son obligatorios~~ | **CERRADA** en Q1 |
| ~~2~~ | ~~**Cuenta de Fiado**: una por vecino o una por deuda; saldo almacenado o derivado~~ | **CERRADA** en Q2 |
| ~~3~~ | ~~Atributos de **Movimiento de deuda / Abono**~~ | **CERRADA** en Q3 |
| ~~4~~ | ~~Comportamiento ante **monto inválido o vecino no identificable**~~ | **CERRADA** en Q4 |
| ~~5~~ | ~~¿El **vecino se crea al registrar el fiado**, o debe existir antes?~~ | **CERRADA** en Q5 y Q5.1 |

Son las cinco marcadas `→ SLICE` en `pipeline/spec/D1.dudas.md`. Las otras 44 dudas del sistema
completo **quedan abiertas a propósito** y no afectan este corte, porque todo lo que dependía de
ellas está en la lista de fuera de alcance.
