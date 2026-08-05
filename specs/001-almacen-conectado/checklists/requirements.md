# Specification Quality Checklist: Almacén Conectado

**Purpose**: Validate specification completeness and quality before proceeding to planning
**Created**: 2026-08-04
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

## Requirement Completeness

- [ ] **No [NEEDS CLARIFICATION] markers remain** — **FALLA A PROPÓSITO.** Ver nota 1.
- [x] Requirements are testable and unambiguous
- [ ] **Success criteria are measurable** — **FALLA.** Ver nota 2.
- [x] Success criteria are technology-agnostic (no implementation details)
- [x] All acceptance scenarios are defined
- [x] Edge cases are identified
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows
- [ ] **Feature meets measurable outcomes defined in Success Criteria** — **FALLA**, por la misma causa que la nota 2.
- [x] No implementation details leak into specification

## Notes

### 1 · Los 49 marcadores `[NEEDS CLARIFICATION]` no se resuelven, y eso es el entregable

El flujo de `/speckit-specify` fija un límite de **3 marcadores** y pide hacer conjeturas
informadas para el resto. **Se aplicó la regla contraria, deliberadamente**, por tres razones que
se dejan escritas para que la decisión sea auditable y no parezca un descuido:

1. **La constitución del proyecto lo prohíbe.** Su sección *Validación y Trazabilidad* dice que
   cuando un tablero no declara una periodicidad, un esquema, un permiso o una métrica, el
   artefacto MUST llevar el marcador explícito, y que elegir un valor por omisión está prohibido
   porque la elección quedaría en el código sin que nadie la haya decidido. La constitución
   supersede cualquier otra práctica del proyecto.
2. **El método del que sale esta especificación mide la ambigüedad, no la esconde.** El índice
   `A = dudas / requisitos` dio **0,942**, contra ≈0,62 del corpus de referencia. Bajarlo
   inventando respuestas es el fraude que el pipeline existe para impedir.
3. **Los docentes del curso autorizaron dejarlas abiertas** y cerrar solo las de la funcionalidad
   que llega a código, que se especifica aparte.

Las 49 dudas están numeradas y **ordenadas por impacto en el plan** en
`pipeline/spec/D1.dudas.md`: primero esquemas de datos, luego periodicidades, permisos por rol y
métricas. Las cinco marcadas `→ SLICE` son las que bloquean la funcionalidad elegida para el
entregable de código.

**Consecuencia asumida y obligatoria:** `/speckit-plan` **no debe ejecutarse sobre esta
especificación**. Con ocho entidades sin un solo atributo declarado, la planificación inventaría
el modelo de datos completo. El plan se genera aparte, sobre una especificación acotada y con sus
dudas cerradas.

### 2 · Los criterios de éxito no son medibles, y eso también es un hallazgo

Los cuatro `SC` llegan **sin una sola cifra**: ni plazo, ni monto, ni porcentaje, ni línea base.
No es un defecto de redacción de esta especificación: es lo que el tablero de contexto
arquitectónico declara. Las cuatro metas son verbos de mejora sin cuantificar —"asegurar y
acelerar", "visibilidad simple", "modernización respetuosa"—, y la regla de cuantificación del
método las convierte en criterio de éxito **con su duda de métrica adjunta**, nunca en un número
inventado.

De los 231 post-its de la entrega, **la única restricción cuantificada es "máximo 3 toques"**, y
ni siquiera declara su unidad.

Cerrar las dudas 36 a 39 con el patrocinador es lo que vuelve medibles estos cuatro criterios.

### 3 · Estado de validación

Se corrieron las tres iteraciones que el flujo permite. Los ítems que fallan **no se pueden
arreglar editando la especificación**: requieren decisiones de negocio que nadie ha tomado. Se
documentan acá, como el flujo indica para ese caso, en vez de simularlos.

Todo lo demás pasa: sin tecnología filtrada —verificado por máquina contra una lista negra
construida desde los propios tableros, con resultado 0—, requisitos testables, escenarios
definidos para los 52 requisitos, casos borde identificados y alcance acotado con lista negativa
explícita.
