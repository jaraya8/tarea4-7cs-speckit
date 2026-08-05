<!--
SYNC IMPACT REPORT
==================
Version change: TEMPLATE (sin versionar) → 1.0.0

Naturaleza del cambio: primera constitución concreta del proyecto. Reemplaza los
placeholders de la plantilla con los nueve principios y las seis restricciones
derivados de los tableros 7Cs de la entrega D1, vía el pipeline
7cs-architectural-context-map → 7cs-spec-compose.

Principios añadidos (9, ninguno renombrado porque no existían):
  I.    Reducir las fugas de dinero              ← ACC / Business strategy
  II.   Móvil simple y de bajo costo             ← ACC / IT strategy
  III.  Digitalizar el registro de fiados        ← ACC / IT strategy
  IV.   Confianza por sobre funcionalidad        ← ACC / Business principles
  V.    No convertir al almacenero en contador   ← ACC / Business principles
  VI.   Respetar el ritmo comunitario            ← ACC / Business principles
  VII.  Sin jerga técnica                        ← ACC / Technical principles
  VIII. Móvil primero, móvil único               ← ACC / Technical principles
  IX.   Ingreso de datos manual y simple         ← ACC / Technical principles

Secciones añadidas:
  - Restricciones No Negociables (6 límites; 2 consolidados desde dos tableros)
  - Validación y Trazabilidad
  - Governance

Secciones removidas: ninguna. La plantilla traía 5 slots de principio y se
usaron 9, según lo que declaran los tableros.

TODO diferidos:
  - TODO(RATIFICATION_DATE): el equipo no ha ratificado formalmente esta
    constitución. No se inventa una fecha de adopción.
  - TODO(GOVERNANCE_AMENDMENT): los canvas 7Cs no declaran quién enmienda la
    constitución ni con qué criterio. Es la duda 49 del grupo de gobierno en
    pipeline/spec/D1.dudas.md.

Trazabilidad: pipeline/spec/D1.architectural_context.traces.tsv y
pipeline/spec/D1.anexo-trazas.tsv. Cada principio y cada restricción cita el
post-it literal que lo origina.
-->

# Constitución de Almacén Conectado

Almacén Conectado es el sistema que digitaliza el control financiero y el fiado de un almacén
de barrio de una sola ubicación. El negocio sostiene dos líneas: la venta de abarrotes al
detalle y el **fiado** —crédito informal otorgado a vecinos recurrentes como servicio—, hoy
anotado en un cuaderno de papel.

Los nueve principios de esta constitución son transversales y condicionan toda especificación
posterior. Cada uno cita el post-it del tablero 7Cs que lo origina; esa traza es parte del
principio y no se elimina al reformular.

## Core Principles

### I. Reducir las fugas de dinero

Toda decisión de diseño MUST evaluarse contra un objetivo: recuperar el dinero que hoy se pierde
en fiados no cobrados, y permitir decidir con datos en lugar de por memoria. Una funcionalidad
que no contribuya a eso, directa o indirectamente, no entra en el alcance.

*Rationale:* es la estrategia de negocio declarada, y la razón por la que el sistema existe.
← Architectural Context / Business strategy / "Reducir fugas de dinero recuperar fiados y decidir con datos"

### II. Móvil simple y de bajo costo

La plataforma MUST mantenerse simple y económica. Se excluyen explícitamente los sistemas de
gestión empresarial y los sistemas de punto de venta complejos como base de la solución.

*Rationale:* el usuario es un microempresario con presupuesto acotado y baja disposición a pagar
por software. Una plataforma pesada vuelve el sistema inviable antes de ser útil.
← Architectural Context / IT strategy / "Móvil simple y de bajo costo sin ERP/POS complejo"

### III. Digitalizar el registro de fiados

El cuaderno de papel MUST pasar a la aplicación. Es el objetivo que ordena la prioridad del
resto: cualquier función que compita con esta por recursos cede.

*Rationale:* es el punto de dolor concreto que el negocio pidió resolver, y el origen de las
fugas de dinero del principio I.
← Architectural Context / IT strategy / "Digitalizar el registro de fiados el cuaderno pasa a la app"

### IV. Confianza por sobre funcionalidad

Ante un conflicto entre agregar funcionalidad y preservar la confianza del usuario, MUST ganar
la confianza. Una función que el usuario no entiende, o que lo hace dudar de sus propios datos,
es peor que su ausencia.

*Rationale:* el sistema reemplaza un cuaderno que el dueño entiende por completo. Si la versión
digital le genera dudas, vuelve al papel.
← Architectural Context / Business principles / "Confianza por sobre features"

### V. No convertir al almacenero en contador

El sistema MUST NOT trasladar al usuario trabajo contable ni vocabulario contable. Si una
función exige que el usuario aprenda contabilidad para usarla, la función está mal diseñada y se
rediseña, no se documenta.

*Rationale:* el usuario es almacenero, no contador, y no quiere serlo. Es también el criterio de
aceptación de las salidas financieras.
← Architectural Context / Business principles / "No convertir al almacenero en contador"

### VI. Respetar el ritmo comunitario

La cobranza y los avisos MUST respetar el ritmo de la relación de barrio. El sistema NO acelera
lo que dañaría el vínculo con el vecino, incluso cuando acelerar sea técnicamente trivial y
financieramente conveniente.

*Rationale:* el fiado es un servicio al vecino antes que un producto financiero. Una cobranza
eficiente que destruye la relación destruye también el negocio.
← Architectural Context / Business principles / "Respetar el ritmo comunitario"

### VII. Sin jerga técnica

Ningún texto visible al usuario MUST usar vocabulario técnico. Aplica a etiquetas, mensajes de
error, confirmaciones y avisos.

*Rationale:* el usuario tiene baja sofisticación digital. La jerga es una barrera de entrada
que no aporta información.
← Architectural Context / Technical principles / "Sin jerga técnica"

### VIII. Móvil primero, móvil único

No hay versión de escritorio. El móvil MUST tratarse como el único destino, no como el
prioritario: no se diseñan pantallas que dependan de un ancho que el teléfono no tiene.

*Rationale:* el equipo disponible del negocio es el teléfono del dueño. Diseñar para escritorio
y adaptar produce interfaces que no sirven en el único dispositivo real.
← Architectural Context / Technical principles / "Móvil primero, móvil único"

### IX. Ingreso de datos manual y simple

Los formularios MUST ser acotados. Se excluyen explícitamente el reconocimiento óptico de
caracteres y la captura automática de documentos.

*Rationale:* la captura automática agrega costo, complejidad y modos de falla que el principio
II no admite, para un volumen de documentos que se registra a mano sin esfuerzo.
← Architectural Context / Technical principles / "Ingreso de datos manual y simple formularios acotados, sin OCR"

## Restricciones No Negociables

Seis límites dados por la organización. Dos están declarados en dos tableros distintos y se
consolidan citando ambas trazas.

1. **Política de fiado.** Quién recibe fiado y con qué límites es una decisión del negocio, hoy
   informal. El sistema MUST registrarla; MUST NOT sustituirla ni endurecerla imponiendo topes
   que el negocio no declaró.
   ← Architectural Context / Business standards & policies / "Política de fiado a quién se fía y límites informales"

2. **Confianza del barrio.** La cobranza MUST ejercerse sin dañar relaciones. Es un límite de
   diseño, no una preferencia de tono.
   ← Architectural Context / Business standards & policies / "Confianza del barrio cobrar sin dañar relaciones"

3. **Datos financieros sensibles.** El resguardo y la privacidad de los datos financieros son
   obligatorios, con la ley chilena 19.628 de protección de la vida privada como marco.
   ← Architectural Context / Technology standards & policies / "Datos financieros sensibles resguardo y privacidad — Ley 19.628"

4. **Requiere conectividad.** El sistema opera solo con conexión. NO se contempla modo sin
   conexión, y ninguna especificación puede asumirlo.
   ← Structural / Constraints / "Requiere conectividad sin modo offline" · Deployment / Constraints / "Requiere conectividad sin modo offline"

5. **Bajo costo y baja mantención.** La solución MUST sostenerse con costo y esfuerzo de
   mantención bajos.
   *Nota:* el umbral no está declarado en ningún tablero. Es una duda abierta y no se fija acá.
   ← Structural / Constraints / "Bajo costo y baja mantención" · Deployment / Constraints / "Bajo costo, baja mantención"

6. **Aplicación web.** La entrega es una aplicación web, bajo el principio "móvil primero, móvil
   único" del principio VIII.
   ← Structural / Constraints / "Web app principio “móvil primero, móvil único”"

## Validación y Trazabilidad

**Validación con usuarios reales.** La solución MUST validarse con usuarios reales, no solo con
el equipo.
← Architectural Context / Situational constraints / "Validación con usuarios reales"

**Trazabilidad de los requisitos.** Todo requisito de este proyecto proviene de un post-it de un
tablero 7Cs y MUST poder citarlo. La evidencia vive en `pipeline/spec/D1.anexo-trazas.tsv`, con
una fila por post-it de la entrega. Un requisito sin traza es un requisito inventado y se
rechaza en revisión.

**Las dudas no se resuelven por omisión.** Cuando un tablero no declara una periodicidad, un
esquema de datos, un permiso o una métrica, el artefacto MUST llevar un marcador
`[NEEDS CLARIFICATION]` explícito. Elegir un valor por defecto y seguir está prohibido: la
elección quedaría en el código sin que nadie la haya decidido y sin forma de distinguirla de las
decisiones reales. Las dudas abiertas de la entrega están en `pipeline/spec/D1.dudas.md`.

## Governance

Esta constitución **supersede** cualquier otra práctica del proyecto. Ante conflicto entre un
principio de acá y una decisión de especificación, plan o código, gana el principio.

**Verificación de cumplimiento.** Toda revisión de una especificación, un plan o un cambio de
código MUST verificar el cumplimiento de los nueve principios y de las seis restricciones. Las
violaciones se corrigen en el artefacto que las introdujo, no se documentan como excepción.

**Complejidad.** Toda complejidad añadida MUST justificarse contra los principios II y IV. En
ausencia de justificación, se elimina.

**Validación de la aceptación.** El **dueño / almacenero** es usuario principal y patrocinador, y
es quien valida la aceptación de los requisitos.
← Architectural Context / Stakeholders / "Dueño / almacenero usuario principal y patrocinador"

TODO(GOVERNANCE_AMENDMENT): los canvas 7Cs no declaran el procedimiento de enmienda —quién puede
enmendar esta constitución, con qué criterio de aprobación, ni qué plan de migración exige un
cambio incompatible—. No se inventa: hay que definirlo con el equipo. Registrado como duda de
gobierno en `pipeline/spec/D1.dudas.md`.

**Versionado.** Esta constitución usa versionado semántico: MAJOR para remociones o
redefiniciones incompatibles de principios, MINOR para principios o secciones nuevas o
materialmente ampliadas, PATCH para aclaraciones y correcciones sin efecto semántico.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): el equipo no ha ratificado formalmente esta constitución; no se inventa una fecha de adopción | **Last Amended**: 2026-08-04
