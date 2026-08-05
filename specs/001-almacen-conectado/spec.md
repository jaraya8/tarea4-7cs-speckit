# Feature Specification: Almacén Conectado

**Feature Branch**: `001-almacen-conectado`

**Created**: 2026-08-04

**Status**: Draft — con dudas abiertas por diseño. Ver Assumptions y la nota de trazabilidad.

**Input**: User description: "Almacén Conectado. Un almacén de barrio de una sola ubicación, en un sector residencial de Chile, sostiene dos líneas de negocio: la venta de abarrotes al detalle —productos de consumo diario para los vecinos— y el fiado, crédito informal que se otorga a clientes recurrentes como servicio al vecino. Hoy el fiado se anota en un cuaderno de papel y el control financiero no existe como práctica. El sistema se construye para sostener esas dos líneas sin convertir al almacenero en contador. Tiene exactamente tres áreas funcionales: control financiero (ingresos contra egresos, caja, utilidad), gestión de crédito y cobranza, y visibilidad analítica y reportería. Especificación derivada de los ocho tableros del framework 7Cs de la entrega D1 mediante el pipeline `7cs-*`; cada requisito es trazable a un post-it."

> **Nota de procedencia y trazabilidad.** Esta especificación no se redactó libremente: se derivó
> de 231 post-its de ocho tableros 7Cs, con una traza por post-it en
> `pipeline/spec/D1.anexo-trazas.tsv` y cobertura verificada de 1,00. Los identificadores
> `FR-INT-nnn` corresponden a requisitos de frontera y los `FR-API-nnn` al único bundle de
> backend declarado. La auditoría de la corrida está en `pipeline/spec/D1.auditoria.md`.
>
> **Los marcadores `[NEEDS CLARIFICATION]` son parte del entregable y no se resolvieron.** Son 49
> dudas, listadas y ordenadas por impacto en `pipeline/spec/D1.dudas.md`. La constitución del
> proyecto lo exige: cuando un tablero no declara una periodicidad, un esquema, un permiso o una
> métrica, el artefacto lleva el marcador explícito, porque elegir un valor por omisión dejaría
> la decisión en el código sin que nadie la haya tomado.

## User Scenarios & Testing *(mandatory)*

**Sobre las prioridades.** Las cuatro historias corresponden a los cuatro procesos de negocio
declarados en el Business Context Canvas. **Ninguna trae prioridad**: los canvas 7Cs no expresan
valor ni urgencia, y no se inventó una. La plantilla de Spec Kit exige P1/P2/P3; se emitió el
marcador de duda en su lugar. Consecuencia asumida: la planificación no puede ordenar fases hasta
que esa duda se cierre con el patrocinador.

### User Story 1 - Ciclo de ventas diarias (Priority: [NEEDS CLARIFICATION: prioridad no declarada en el canvas])

El almacenero atiende las ventas del día en el mostrador y necesita que queden registradas como
ingreso del negocio, sin que el registro le quite tiempo de atención.

**Why this priority**: [NEEDS CLARIFICATION: prioridad no declarada en el canvas]

**Independent Test**: registrar las ventas de una jornada completa y verificar que el ingreso del
día queda consolidado, sin tocar fiados ni compras.

**Acceptance Scenarios**:

1. **Given** un almacén con la jornada en curso, **When** el dueño o el operador registra la venta diaria con un monto válido, **Then** la venta queda registrada como ingreso del día.
2. **Given** un monto inválido o ausente, **When** se intenta registrar la venta, **Then** [NEEDS CLARIFICATION: comportamiento de error no declarado].
3. **Given** un ingreso consolidado ya registrado para la misma fecha, **When** llega otro, **Then** [NEEDS CLARIFICATION: no se declara si reemplaza, suma o se rechaza].

---

### User Story 2 - Otorgar y cobrar un fiado (Priority: [NEEDS CLARIFICATION: prioridad no declarada en el canvas])

El almacenero fía a un vecino conocido, registra la deuda, recibe abonos parciales a lo largo del
tiempo y necesita saber en todo momento quién le debe y cuánto, hasta que la deuda queda saldada.
El proceso declarado es registrar → abonar → saldar.

**Why this priority**: [NEEDS CLARIFICATION: prioridad no declarada en el canvas]

**Independent Test**: crear una deuda, aplicar abonos parciales y verificar el saldo hasta llegar
a cero, sin depender del ciclo de ventas ni del de compras.

**Acceptance Scenarios**:

1. **Given** un vecino identificado, **When** el almacenero registra un fiado con vecino y monto, **Then** la deuda queda registrada a nombre de ese vecino y su saldo actualizado.
2. **Given** un vecino no registrado previamente, **When** se intenta registrar un fiado a su nombre, **Then** [NEEDS CLARIFICATION: no se declara si el vecino se crea al paso o debe existir antes].
3. **Given** un vecino con deuda vigente, **When** se registra un abono, **Then** el pago queda registrado y el saldo recalculado.
4. **Given** un abono mayor que la deuda vigente, **When** se intenta registrarlo, **Then** [NEEDS CLARIFICATION: comportamiento ante sobrepago no declarado].

---

### User Story 3 - Gestión de compras y pagos (Priority: [NEEDS CLARIFICATION: prioridad no declarada en el canvas])

El encargado de abastecer emite una orden de compra al distribuidor, recibe la mercadería,
registra la factura y paga, y necesita que ese egreso quede reflejado en el resultado del
negocio. El proceso declarado es orden de compra → recepción → factura → pago.

**Why this priority**: [NEEDS CLARIFICATION: prioridad no declarada en el canvas]

**Independent Test**: recorrer una compra completa desde la orden hasta el pago y verificar que el
egreso aparece en el resultado, sin registrar ninguna venta.

**Acceptance Scenarios**:

1. **Given** una compra recibida del distribuidor, **When** se registra la factura u orden de compra, **Then** el egreso queda registrado.
2. **Given** un documento con datos incompletos, **When** se intenta registrarlo, **Then** [NEEDS CLARIFICATION: comportamiento de error no declarado].

---

### User Story 4 - Cierre y cuadratura de caja (Priority: [NEEDS CLARIFICATION: prioridad no declarada en el canvas])

Al terminar la jornada el almacenero cierra la caja y necesita que lo registrado cuadre con lo que
hay, para empezar el día siguiente con un saldo confiable.

**Why this priority**: [NEEDS CLARIFICATION: prioridad no declarada en el canvas]

**Independent Test**: cerrar una jornada con movimientos de ingreso y egreso ya registrados y
verificar el saldo resultante.

**Acceptance Scenarios**:

1. **Given** una jornada con ingresos y egresos registrados, **When** ocurre el cierre, **Then** la caja queda consolidada.
2. **Given** una diferencia entre la caja registrada y la real, **When** el dueño registra un ajuste manual, **Then** el ajuste queda registrado.
3. **Given** que el cierre falla a mitad de camino, **When** se reintenta, **Then** [NEEDS CLARIFICATION: comportamiento ante consolidación parcial no declarado].

---

**Agrupadores de historias.** Las funciones de negocio declaradas —gestión de deudores, gestión de
proveedores y administración de precios— agrupan historias, no son historias.
[NEEDS CLARIFICATION: el canvas no declara qué proceso pertenece a qué función. "Administración de precios" no tiene proceso asociado, y los procesos de ventas diarias y de cierre de caja no caen bajo ninguna de las tres funciones]

### Edge Cases

- La salida del sistema llega a un teléfono inteligente, único receptor declarado de los avisos. [NEEDS CLARIFICATION: no se declara requisito de responsividad, tamaño mínimo de pantalla ni comportamiento con el dispositivo sin conexión al momento del despacho]
- Deuda que cruza el umbral de antigüedad. [NEEDS CLARIFICATION: qué ocurre si el aviso no se puede entregar, y si el umbral se re-evalúa después del primer aviso]
- Fin de jornada sin cierre efectivo, y solapamiento entre el cierre automatizado por fin de jornada y el cierre programado nocturno. [NEEDS CLARIFICATION: si el usuario puede reabrir una jornada ya cerrada]
- Integración con el punto de venta caída al momento de importar, y fallo de entrega del mensaje de cobro. [NEEDS CLARIFICATION: comportamiento no declarado en ninguno de los dos casos]
- Consulta de un tablero sobre una jornada sin ningún movimiento registrado. [NEEDS CLARIFICATION: comportamiento con conjunto vacío no declarado]
- Recepción duplicada del total de ventas del mismo día desde el punto de venta. [NEEDS CLARIFICATION: idempotencia no declarada]

## Requirements *(mandatory)*

### Functional Requirements

Cincuenta y dos requisitos, agrupados por las tres áreas funcionales declaradas. El prefijo `INT`
marca los de frontera; el prefijo `API` los del único bundle de backend.

**Área 1 · Control financiero**

- **FR-INT-001**: El sistema DEBE permitir registrar la venta diaria mediante un formulario de ingreso manual consolidado.
- **FR-INT-004**: El sistema DEBE permitir registrar una factura u orden de compra.
- **FR-API-003**: El sistema DEBE exponer un punto de recepción para las ventas provenientes del punto de venta del local. [NEEDS CLARIFICATION: periodicidad no declarada] [NEEDS CLARIFICATION: declarado preliminar; no se sabe si está comprometido]
- **FR-API-015**: El sistema DEBE reconocer el fin de jornada como disparador del cierre.
- **FR-API-034**: El sistema DEBE recibir el ingreso consolidado de las ventas del día.
- **FR-API-035**: El sistema DEBE registrar una factura u orden de compra como egreso.
- **FR-API-036**: El sistema DEBE permitir un ajuste manual de caja. [NEEDS CLARIFICATION: no se declara si el ajuste exige motivo ni si queda auditable]
- **FR-API-037**: El sistema DEBE incorporar las ventas importadas desde el punto de venta a través de su componente de integración. [NEEDS CLARIFICATION: declarado preliminar]
- **FR-API-038**: El sistema DEBE consolidar la caja cuando ocurre el cierre de jornada.
- **FR-API-044**: El sistema DEBE ejecutar el cierre de caja de forma automatizada al reconocer el fin de jornada.
- **FR-API-045**: El sistema DEBE calcular la utilidad simple como ventas menos compras.
- **FR-API-046**: El sistema DEBE agregar los movimientos en totales diarios y semanales. [NEEDS CLARIFICATION: día de inicio de la semana y zona horaria de corte no declarados]
- **FR-API-047**: El sistema DEBE ejecutar el cierre de caja de forma programada en horario nocturno. [NEEDS CLARIFICATION: periodicidad y hora exacta no declaradas] [NEEDS CLARIFICATION: comportamiento ante fallo no declarado] [NEEDS CLARIFICATION: cómo se resuelve el solapamiento con el cierre automatizado de FR-API-044]

**Área 2 · Gestión de crédito y cobranza**

- **FR-INT-002**: El sistema DEBE permitir registrar un fiado indicando el vecino y el monto.
- **FR-INT-003**: El sistema DEBE permitir registrar un abono o pago contra la deuda de un vecino.
- **FR-INT-007**: El sistema DEBE permitir consultar la cuenta de un vecino, con su saldo y su historial.
- **FR-INT-008**: El sistema DEBE emitir avisos de cobro dirigidos al dueño.
- **FR-API-004**: El sistema DEBE actualizar la cuenta del vecino y recalcular su saldo cuando se registra un fiado o un abono.
- **FR-API-007**: El sistema DEBE presentar la consulta por vecino y el listado de deudores.
- **FR-API-008**: El sistema DEBE emitir el recordatorio de cobro por el canal de mensajería declarado y los avisos dirigidos al dueño.
- **FR-API-011**: El sistema DEBE emitir la orden de envío del mensaje de cobro hacia el servicio de mensajería externo, que es el canal por el que el vecino recibe el recordatorio.
- **FR-API-012**: El sistema DEBE emitir el aviso hacia el dispositivo del usuario.
- **FR-API-014**: El sistema DEBE detectar que la deuda de un vecino supera el umbral de antigüedad declarado y disparar el aviso correspondiente. [NEEDS CLARIFICATION: el umbral está declarado como "N días" sin valor de N]
- **FR-API-018**: El sistema DEBE registrar un fiado a partir del vecino y el monto recibidos. [NEEDS CLARIFICATION: comportamiento de rechazo ante monto inválido o vecino no identificable no declarado]
- **FR-API-019**: El sistema DEBE registrar un abono o pago contra la cuenta de un vecino. [NEEDS CLARIFICATION: comportamiento ante un abono sobre un vecino sin deuda vigente no declarado]
- **FR-API-020**: El sistema DEBE aceptar la orden de gatillar el recordatorio de cobro de un vecino.
- **FR-API-021**: El sistema DEBE responder la consulta de saldo e historial de un vecino.
- **FR-API-022**: El sistema DEBE crear la cuenta del vecino, o actualizarla si ya existe, cuando se registra un fiado.
- **FR-API-023**: El sistema DEBE recalcular el saldo de la cuenta cuando se registra un abono.
- **FR-API-024**: El sistema DEBE presentar la consulta de cuenta de un vecino.
- **FR-API-025**: El sistema DEBE presentar el listado de deudores ordenado por antigüedad de la deuda.
- **FR-API-026**: El sistema DEBE producir el mensaje de recordatorio de cobro listo para su envío por el canal de mensajería declarado.
- **FR-API-027**: El sistema DEBE entregar el saldo actualizado como dato de refresco de pantalla.
- **FR-API-028**: El sistema DEBE emitir el saldo y el historial de un vecino en formato de intercambio estructurado.
- **FR-API-029**: El sistema DEBE emitir la orden de envío del mensaje de cobro hacia su componente de notificaciones.
- **FR-API-030**: El sistema DEBE sugerir el envío del recordatorio cuando la deuda supera el umbral de antigüedad, sin enviarlo por su cuenta. [NEEDS CLARIFICATION: qué ocurre si el dueño ignora la sugerencia, y si se vuelve a sugerir]
- **FR-API-031**: El sistema DEBE dar formato al mensaje de cobro antes de su despacho, respetando el tono declarado.
- **FR-API-032**: El sistema DEBE calcular la antigüedad de cada deuda.
- **FR-API-033**: El sistema DEBE ejecutar un barrido de deudas vencidas con disparador temporal diario. [NEEDS CLARIFICATION: periodicidad no declarada — "diario" no fija hora ni ventana] [NEEDS CLARIFICATION: comportamiento ante fallo no declarado] [NEEDS CLARIFICATION: declarado preliminar]

**Área 3 · Visibilidad analítica y reportería**

- **FR-INT-005**: El sistema DEBE mostrar un tablero con el flujo de caja diario.
- **FR-INT-006**: El sistema DEBE mostrar un tablero financiero con la utilidad simple, calculada como ventas menos compras.
- **FR-API-006**: El sistema DEBE presentar tableros de flujo de caja y de utilidad simple.
- **FR-API-009**: El sistema DEBE entregar los datos de refresco de pantalla —saldos, totales y gráficos simples—. [NEEDS CLARIFICATION: no se declara si el refresco es automático o a solicitud del usuario]
- **FR-API-013**: El sistema DEBE permitir exportar el resumen financiero. [NEEDS CLARIFICATION: declarado "opcional"; no se sabe si entra en el alcance ni en qué formato]
- **FR-API-039**: El sistema DEBE presentar el resumen del flujo de caja diario.
- **FR-API-040**: El sistema DEBE presentar el tablero financiero con la utilidad simple, expresado sin vocabulario contable.
- **FR-API-041**: El sistema DEBE entregar gráficos simples y totales como datos de visualización.
- **FR-API-042**: El sistema DEBE emitir las métricas financieras en formato de intercambio estructurado.
- **FR-API-043**: El sistema DEBE permitir exportar el resumen. [NEEDS CLARIFICATION: declarado "opcional"]

**Transversales.** Tres requisitos de contrato que sirven a las tres áreas y no caen en una sola.
[NEEDS CLARIFICATION: el índice de áreas funcionales declarado tiene tres entradas y estos tres requisitos no caen en ninguna; ¿se acepta el grupo transversal o falta una cuarta área?]

- **FR-API-001**: El sistema DEBE aceptar, por contrato de escritura, el registro de venta diaria, fiado, abono, factura u orden de compra y ajuste de caja. [NEEDS CLARIFICATION: comportamiento de rechazo y forma del error no declarados]
- **FR-API-002**: El sistema DEBE responder, por contrato de lectura, consultas de saldos, historiales y métricas.
- **FR-API-010**: El sistema DEBE responder por su contrato de salida en formato de intercambio estructurado.

### Key Entities *(include if feature involves data)*

Ocho entidades nombradas en los tableros **sin esquema**. Los atributos quedan abiertos a
propósito: inventarlos es el error más costoso de este método, porque la planificación los
convierte en tablas.

- **Vecino / Cliente**: la persona a la que se fía; identificación y contacto. Atributos por confirmar.
- **Cuenta de Fiado**: la deuda de un vecino como cuenta corriente, con saldo e historial. Atributos por confirmar.
- **Movimiento de deuda / Abono**: cada cargo o pago contra una cuenta. Atributos por confirmar.
- **Venta Diaria**: el ingreso consolidado de una jornada, con monto y fecha. Atributos por confirmar.
- **Documento de Egreso**: la factura u orden de compra que respalda un egreso. Atributos por confirmar.
- **Movimiento de Caja**: cada entrada o salida de dinero de la caja. Atributos por confirmar.
- **Flujo de caja diario**: el movimiento de dinero de la jornada como agregado. Atributos por confirmar.
- **Utilidad simple**: ventas menos compras. Atributos por confirmar.

[NEEDS CLARIFICATION: atributos de las ocho entidades no declarados en ningún tablero. Es la duda de mayor impacto: sin ella, la planificación inventaría el modelo de datos completo]

## Success Criteria *(mandatory)*

### Measurable Outcomes

Cuatro metas declaradas por la organización, **ninguna con cifra**. Es el hallazgo esperable de
este tablero y no se rellenó con porcentajes inventados.

- **SC-001**: La cobranza de fiados se asegura y se acelera respecto de la práctica actual con cuaderno de papel. [NEEDS CLARIFICATION: métrica y línea base — no hay plazo, monto ni porcentaje declarado]
- **SC-002**: El dueño obtiene visibilidad analítica simple de su negocio. [NEEDS CLARIFICATION: métrica y línea base — no se declara qué se considera "simple" ni qué debe poder responder el dueño]
- **SC-003**: La modernización del negocio ocurre de forma respetuosa con su práctica actual. [NEEDS CLARIFICATION: métrica y línea base — "respetuosa" no es observable como está declarado]
- **SC-004**: El registro de ventas admite más de una vía de entrada, sin depender de una sola. [NEEDS CLARIFICATION: métrica y línea base; además no se sabe si ambas vías están comprometidas]

## Assumptions

### Perfiles y actores

Cuatro perfiles declarados: **administrador del negocio**, que decide compras, precios y a quién
se fía; **vendedor / cajero**; **cobrador de fiados**; y **comprador / abastecedor**. Dos actores
humanos operan el sistema: el **dueño / almacenero**, que administra y opera, y el **operador de
relevo** —cónyuge o hermano—. El **proveedor / distribuidor** es actor del negocio pero no usa el
sistema. Los **clientes / vecinos** son compradores y deudores; reciben efectos del sistema sin
operarlo.

- [NEEDS CLARIFICATION: permisos de cada uno de los cuatro perfiles no declarados]
- [NEEDS CLARIFICATION: ¿los cuatro perfiles son roles que asume la misma persona, o cuentas de usuario distintas? El canvas nombra cuatro perfiles y solo dos actores humanos operan el sistema]
- [NEEDS CLARIFICATION: el canvas no asigna cada formulario a un rol; el dueño declara ingresar los cuatro tipos y el operador de relevo solo ventas y cobros]
- [NEEDS CLARIFICATION: quién valida los requisitos que afectan al operador de relevo y a los vecinos deudores; el canvas solo declara patrocinador al dueño]

### Alcance e integraciones

Tres aristas de frontera, con dirección declarada: el **punto de venta del local → sistema**,
que entrega el total de ventas diarias y está declarado preliminar; el **sistema → servicio de
mensajería externo**, que entrega el mensaje de cobro al vecino; y el **sistema → dispositivo del
usuario**, que entrega avisos al teléfono. No hay integración de entrada desde el dispositivo ni
con repositorios externos.

**Fuera de alcance**, declarado explícitamente: la trastienda del local; el proveedor /
distribuidor como usuario; la operación en más de una ubicación; cualquier repositorio de datos
externo, porque la base del sistema es interna; los datos originados por sensores del
dispositivo; y **todo intercambio con el exterior que no aparezca entre las tres aristas
anteriores**. Esta última es una lista negativa deliberada: sin ella se inventan integraciones
que nadie pidió.

- [NEEDS CLARIFICATION: ¿está comprometida la integración con el punto de venta para esta entrega, o sigue preliminar? Afecta cuatro requisitos y un componente completo]
- [NEEDS CLARIFICATION: ¿entra en el alcance la variante de importación por archivo, declarada pendiente?]

### Restricciones del entorno y del usuario

- El usuario es de **baja sofisticación digital**. [NEEDS CLARIFICATION: condiciona comportamiento observable pero no hay umbral declarado; ¿qué criterio verificable de simplicidad debe cumplir la interfaz?]
- **Presupuesto acotado** del microempresario y **baja disposición a pagar por software**.
- La solución se **valida con usuarios reales**.
- El sistema **requiere conectividad**: no hay modo sin conexión.
- La solución debe ser de **bajo costo y baja mantención**. [NEEDS CLARIFICATION: no hay umbral declarado de costo ni de esfuerzo de mantención]
- El usuario opera desde un **teléfono inteligente propio**, con conexión de internet móvil.
- El **cuaderno de fiados en papel es la herramienta a reemplazar**: punto de partida, no integración.
- La atención ocurre en el **mostrador / caja**; el negocio opera en **una sola ubicación**.
- La cobranza está acotada a un **máximo de 3 toques**, con tono amable. Es la única restricción cuantificada de la entrega. [NEEDS CLARIFICATION: ¿el límite es por deuda, por vecino o por período? ¿el sistema debe impedir el cuarto envío o solo advertirlo?]
- Las salidas van **sin jerga contable** y las visualizaciones deben ser comprensibles sin conocimiento contable. [NEEDS CLARIFICATION: sin criterio verificable declarado]

### Requisitos de operación

- Deben existir tres entornos: **desarrollo, pruebas y producción**. [NEEDS CLARIFICATION: no se declara qué se promueve entre ellos, con qué criterio, ni quién autoriza el paso a producción]
- Del lado del usuario **no debe requerirse instalación** de ningún artefacto en su dispositivo.
- Del lado del servidor, el despliegue debe ser **reproducible y automatizado**. [NEEDS CLARIFICATION: el mecanismo está declarado preliminar]
- El sistema debe contar con **monitoreo básico**. [NEEDS CLARIFICATION: no se declara qué se monitorea, con qué umbrales, ni a quién se avisa]
- Debe haber **respaldos automáticos** de los datos. [NEEDS CLARIFICATION: frecuencia, retención y objetivo de punto de recuperación no declarados]
- El **escalado queda gestionado por el proveedor**, no por el equipo. [NEEDS CLARIFICATION: umbral de carga esperado y comportamiento si no alcanza]
- La solución debe **verificarse en las variantes de sistema operativo** declaradas para el dispositivo del usuario, que son dos familias distintas.
- [NEEDS CLARIFICATION: no se declara quién opera el sistema en producción ni si puede hacerlo alguien distinto del equipo de desarrollo]

### Vacíos de cobertura conocidos

No son supuestos sino huecos de la entrada, y están registrados para que no se confundan con
decisiones:

- **Cuatro de los cinco bundles declarados no tienen tablero funcional propio.** El más grave es
  la aplicación web de interfaz: es el único que atiende personas, y los ocho requisitos `FR-INT`
  de interfaz humana son lo único que cubre ese hueco, provenientes de la frontera y no del
  bundle.
- **Dos de los cuatro componentes del backend tampoco lo tienen**: notificaciones e integración
  con el punto de venta.
- **Tres requisitos describen el mismo cierre de caja desde tres ángulos** —reacción al evento,
  disparador automatizado y trabajo programado nocturno—. Están en secciones distintas del tablero
  y no se fusionaron, pero hay que confirmar que no son tres implementaciones.
