# Specification Quality Checklist: Registrar fiado

**Purpose**: Validate specification completeness and quality before proceeding to planning
**Created**: 2026-08-04
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details (languages, frameworks, APIs)
- [x] Focused on user value and business needs
- [x] Written for non-technical stakeholders
- [x] All mandatory sections completed

## Requirement Completeness

- [x] **No [NEEDS CLARIFICATION] markers remain** — las cinco se cerraron el 2026-08-04. Ver nota 1.
- [x] Requirements are testable and unambiguous
- [x] Success criteria are measurable
- [x] Success criteria are technology-agnostic (no implementation details)
- [x] All acceptance scenarios are defined
- [x] Edge cases are identified
- [x] Scope is clearly bounded
- [x] Dependencies and assumptions identified

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows
- [x] Feature meets measurable outcomes defined in Success Criteria
- [x] No implementation details leak into specification

## Notes

### 1 · Las cinco dudas de este corte se cerraron

A diferencia de `specs/001-almacen-conectado/`, donde los 49 marcadores son el entregable, acá los
cinco marcadores eran **transitorios**: este corte llega a plan, tareas y código, y la constitución
prohíbe que el plan elija un valor por omisión. Se cerraron en la sesión del **2026-08-04**, una por
una, y cada respuesta quedó registrada en la sección `Clarifications` del `spec.md` con su fecha y
su consecuencia, para poder distinguirla siempre de lo que declararon los tableros.

Dos cosas quedaron anotadas ahí porque el plan y el código dependen de ellas, y ninguna sale de un
post-it:

- **`Q5.1`, la regla ante coincidencia parcial de identidad, es una decisión derivada de la sesión**,
  no una respuesta del patrocinador. Está marcada como vetable en el `spec.md`.
- **El campo `autor` del movimiento llega dado y no se puede verificar**, porque la autenticación
  está fuera de alcance. Se registra como dato recibido, no como identidad probada.

Y dos hallazgos sobre los tableros salieron de este cierre:

- **Ningún post-it de los 231 declara una operación de alta de vecino.** El tablero tiene la ficha
  como objeto de negocio y la búsqueda de vecino en el frontend, pero el alta no está. Es lo que
  llevó a crear el vecino dentro de la misma operación (`Q5`).
- **Tampoco hay operación de corrección ni de anulación.** El historial queda inmutable y un vecino
  que cambie de correo exigirá una decisión de negocio que nadie ha tomado.

### 2 · Los criterios de éxito de este corte sí son medibles

En el sistema completo fallan, porque cuantifican metas de negocio que el tablero declaró sin
cifras. Los cuatro de acá cuantifican el comportamiento de una funcionalidad —cero cargos
huérfanos, cero diferencias de saldo, cero efectos parciales tras un rechazo, cero vocabulario
contable en la entrada— y se verifican con pruebas, sin decidir nada que el negocio no haya
decidido.

### 3 · Lo que quedó fuera de alcance no es una duda

La tabla de "Fuera" del `spec.md` enumera 30 requisitos del sistema completo con su identificador.
Es una **lista negativa explícita**: sin ella, `/speckit-plan` inventa integraciones y trabajo que
nadie pidió. Las 44 dudas restantes del sistema completo caen todas dentro de esa lista, y por eso
no bloquean este corte.
