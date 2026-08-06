# Tasks: Registrar fiado

**Input**: Documentos de diseño de `/specs/002-registrar-fiado/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md),
[data-model.md](./data-model.md), [contracts/registrar-fiado.md](./contracts/registrar-fiado.md),
[quickstart.md](./quickstart.md)

**Tests**: **sí se incluyen**, y no por costumbre. El plan declara cuatro archivos de prueba en su
estructura de proyecto, el quickstart dice *"no leas el código para darlo por bueno: córrelas"*, y
tres compuertas de la constitución —principio VII, restricción 1 y restricción 3— solo son
verificables como pruebas que fallan. Sin ellas, `SC-002` y `SC-003` quedan como afirmaciones.

**Organization**: una sola historia de usuario, `US1`. El corte tiene un único punto de entrada de
escritura, así que no hay paralelismo entre historias — el paralelismo real está dentro de `US1`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: puede correr en paralelo (archivo distinto, sin dependencias pendientes)
- **[Story]**: a qué historia pertenece la tarea (acá siempre `US1`)
- Cada tarea nombra su ruta exacta

## Path Conventions

Estructura de aplicación web con `backend/` a la raíz y **sin** `frontend/` — el frontend es el
bundle `WAM` del censo y está fuera de alcance. Rutas según la sección *Project Structure* de
[plan.md](./plan.md). Los nombres de archivo y de identificador van **en español**, igual que los
post-its que los originan.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: dejar el proyecto ejecutable. Es corto a propósito: **cero dependencias** (decisión
`D2`), así que no hay nada que instalar ni que compilar.

- [X] T001 Crear el árbol de directorios del backend: `backend/src/dominio/`, `backend/src/casos-uso/`, `backend/src/puertos/`, `backend/src/adaptadores/`, `backend/src/http/`, `backend/src/sql/` y `backend/tests/`
- [X] T002 Crear `backend/package.json` con `"type": "module"`, el script `"test": "node --test tests/"`, y **sin ninguna entrada en `dependencies` ni en `devDependencies`** — la ausencia es la decisión `D2`, no un olvido
- [X] T003 [P] Crear `backend/tsconfig.json` **solo para el editor**: `strict`, `noEmit`, `allowImportingTsExtensions`. Node 22 no lo lee — ejecuta TypeScript por eliminación de tipos (`D1`)

**Checkpoint**: `cd backend && node --test tests/` corre y reporta 0 pruebas, sin errores de arranque.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: las tres piezas que todo lo demás importa. Ninguna tiene lógica de negocio: son el
vocabulario de errores, el contrato con el almacenamiento y el esquema.

**⚠️ CRITICAL**: `US1` no puede empezar hasta que esta fase esté completa.

- [X] T004 Definir los errores de dominio en `backend/src/dominio/errores.ts`: un tipo por causa de rechazo (`DatoFaltante`, `MontoInvalido`, `ConflictoDeIdentidad`), cada uno con su `mensaje` en lenguaje llano y su `dato` según la tabla de [contracts/registrar-fiado.md](./contracts/registrar-fiado.md). **Los siete textos de rechazo se escriben acá, literales**, y son los únicos que el sistema emite (principio VII)
- [X] T005 [P] Declarar la interfaz `RepositorioFiados` en `backend/src/puertos/repositorio-fiados.ts`: buscar vecino por el par `(correo, telefono)`, buscar por `correo` solo y por `telefono` solo —las dos consultas que `D6` exige para detectar la coincidencia parcial—, y registrar vecino + cuenta + movimiento **en un solo acto de todo o nada**. La transacción es parte de la firma del puerto, no un detalle del adaptador
- [X] T006 [P] Escribir el esquema en `backend/src/sql/001-esquema.sql` con las tres tablas de [data-model.md](./data-model.md): `vecino` con `UNIQUE (correo, telefono)`, `cuenta_fiado` con `vecino_id` único, `movimiento` con `CHECK (monto > 0)` e índice por `cuenta_id`. **Sin columna `saldo`** (`Q2`) y **sin ningún `CHECK` de tope superior** (restricción 1)

**Checkpoint**: el vocabulario de errores y el puerto están fijados. Empieza `US1`.

---

## Phase 3: User Story 1 - Registrar un fiado a un vecino (Priority: P1) 🎯 MVP

**Goal**: que el almacenero deje anotada la deuda de un vecino con su monto — `FR-API-018` y su
manejador de evento `FR-API-022`. Si el vecino no existe, se crean vecino, cuenta y primer cargo en
un solo acto; si existe, se le agrega el cargo a su cuenta.

**Independent Test**: `POST /fiados` con un vecino y un monto válidos devuelve `201` y la deuda queda
asociada a ese vecino con ese monto. No requiere abonos, ni recordatorios, ni caja, ni interfaz.

### Tests for User Story 1 ⚠️

> **Escríbelas primero y confirma que FALLAN antes de implementar.** Las cuatro son independientes
> entre sí: archivos distintos, sin orden entre ellas.

- [X] T007 [P] [US1] Pruebas de las entidades en `backend/tests/dominio.test.ts`: obligatoriedad de `nombre`, `telefono` y `correo` (`Q1`); rechazo de monto cero, negativo, no numérico y con decimales (`Q4`, `D4`); aceptación de un monto alto sin tope; saldo derivado de la suma de movimientos con `deuda` sumando y `abono` restando (`Q2`)
- [X] T008 [P] [US1] Pruebas del caso de uso en `backend/tests/registrar-fiado.test.ts`, sobre el repositorio en memoria: **los ocho escenarios de aceptación** de [spec.md](./spec.md) — vecino nuevo con `creado: true` y saldo igual al monto; vecino existente con saldo acumulado; coincidencia exacta del par sin crear vecino nuevo; coincidencia parcial rechazada; monto inválido rechazado; dato obligatorio faltante rechazado; monto alto aceptado. Cada rechazo verifica **cero efectos** (`SC-003`): ni vecino, ni cuenta, ni movimiento
- [X] T009 [P] [US1] Pruebas del punto de entrada en `backend/tests/contrato-http.test.ts`, contra un servidor real en puerto efímero usando `fetch`: códigos `201` / `400` / `409` según [contracts/registrar-fiado.md](./contracts/registrar-fiado.md), forma exacta de la respuesta aceptada (`fiado`, `vecino.creado`, `cuenta.saldo`), y que **la fecha enviada por quien llama se ignora** (`D5`)
- [X] T010 [P] [US1] Pruebas de las compuertas duras en `backend/tests/constitucion.test.ts`: **(a)** recorre todos los mensajes de rechazo que el punto de entrada puede producir y falla si alguno contiene una palabra de la lista negra del plan —`null`, `undefined`, `NaN`, `constraint`, `foreign key`, `unique`, `validation`, `exception`, `stack`, `SQL`, `query`, `parse`, `payload`, `request`, `timeout`, `internal`— o un código numérico de error (principio VII); **(b)** registra un monto absurdamente alto y **exige que se acepte**, de modo que agregar un tope de crédito rompa la prueba (restricción 1); **(c)** comprueba que ni un dato personal ni un monto aparecen en las trazas de operación (restricción 3)

### Implementation for User Story 1

- [X] T011 [P] [US1] Implementar la entidad en `backend/src/dominio/vecino.ts`: los cuatro campos de `Q1` con `direccion` opcional, la validación de obligatorios contra vacío tras quitar espacios, y la identidad como el par `(correo, telefono)` (`Q5.1`). Identificador con `node:crypto` (`D8`)
- [X] T012 [P] [US1] Implementar la entidad en `backend/src/dominio/movimiento.ts`: `monto` entero mayor que cero **sin tope superior**, `tipo` restringido a `deuda | abono` —las dos palabras del tablero—, `fecha` fijada por el servidor y nunca aceptada desde afuera (`D5`), `autor` registrado tal como llega y **no verificado** (`Q3`). Inmutable: sin modificación ni anulación
- [X] T013 [US1] Implementar `backend/src/dominio/cuenta-fiado.ts` (depende de T012): una cuenta por vecino, y el **saldo como función** de sus movimientos —suma de `deuda` menos suma de `abono`—. No existe campo `saldo`, y esa ausencia es lo que hace que `SC-002` se cumpla por construcción
- [X] T014 [US1] Implementar `backend/src/adaptadores/repositorio-memoria.ts` (depende de T005, T011-T013): satisface `RepositorioFiados` con estructuras en memoria, y **respeta el todo-o-nada** — un fallo a mitad del registro no deja vecino ni cuenta a medio crear. Es el adaptador contra el que corren todas las pruebas
- [X] T015 [US1] Implementar el caso de uso en `backend/src/casos-uso/registrar-fiado.ts` (depende de T004, T005, T011-T013): valida la entrada, resuelve la identidad del vecino con las tres consultas de `D6`, **rechaza la coincidencia parcial** nombrando el conflicto (`Q5.1`), **no actualiza `nombre` ni `direccion`** cuando el vecino ya existe (`D7`), y ejecuta vecino + cuenta + movimiento en una sola transacción (`Q5`). Es `FR-API-018` y `FR-API-022`
- [X] T016 [US1] Implementar `backend/src/http/ruta-registrar-fiado.ts` (depende de T015): traduce `POST /fiados` ↔ caso de uso. Lee el cuerpo, arma la respuesta `201` con `fiado`, `vecino.creado` y `cuenta.saldo` **calculado**, y traduce cada error de dominio a `400` o `409` **sin agregar texto propio** — los mensajes son los de T004 y ningún otro
- [X] T017 [US1] Implementar `backend/src/http/servidor.ts` (depende de T016): servidor con `node:http`, sin marco de trabajo. Arranca con el **repositorio en memoria por omisión**, para poder probarlo a mano sin base de datos, y expone una forma de escuchar en puerto efímero para que T009 lo levante
- [X] T018 [US1] Implementar `backend/src/adaptadores/repositorio-postgres.ts` (depende de T005): SQL explícito, la suma del saldo como consulta y la transacción visible. **No importa ningún cliente de base de datos: recibe la función de ejecución de consultas por parámetro** — es lo que mantiene el corte en cero dependencias. Documentar en la cabecera cómo conectarlo y **que este archivo no está cubierto por pruebas**

**Checkpoint**: `US1` funciona de punta a punta sobre el repositorio en memoria. `node --test tests/` da `# fail 0`.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: verificar que lo entregado es lo que los documentos prometen. La tarea que más importa
de esta fase es T021, no las pruebas.

- [X] T019 Correr la suite completa con `cd backend && node --test tests/` y confirmar `# fail 0`. Si alguna de las tres compuertas de T010 falla, **se corrige el código, no la prueba** — la constitución manda corregir en el artefacto que introdujo la violación
- [X] T020 Validar [quickstart.md](./quickstart.md) a mano: levantar el servidor, correr los dos `curl` —el que registra y el que rechaza con monto negativo— y confirmar `201` con `creado: true` / `saldo: 5000`, y `400` con `El monto tiene que ser mayor que cero.` **sin efecto en el saldo**
- [X] T021 [P] Verificar la traza post-it → código: que cada archivo de `backend/src/` cite en su cabecera el requisito o la decisión que lo origina (`FR-API-018`, `FR-API-022`, `Q1`…`Q5.1`, `D1`…`D9`), de modo que el recorrido `D1-fiados-cobranza-AIN-01 → FR-API-018 → POST /fiados → casos-uso/registrar-fiado.ts → tests/registrar-fiado.test.ts` se pueda seguir sin diccionario. **Es lo que la Tarea 4 pide demostrar**
- [X] T022 [P] Revisar el código final contra lo que el plan declaró que NO tendría: cero entradas en `package.json`, ninguna columna `saldo`, ninguna comprobación de tope de deuda, ningún dato personal ni monto en trazas de operación, y ninguna palabra de la lista negra en los textos de `errores.ts`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: sin dependencias
- **Foundational (Phase 2)**: depende de Phase 1 — **bloquea `US1`**
- **User Story 1 (Phase 3)**: depende de Phase 2
- **Polish (Phase 4)**: depende de Phase 3

### User Story Dependencies

`US1` es la única historia del corte. No hay dependencias entre historias que declarar, y eso no es
una simplificación: la tabla de *Fuera* de [spec.md](./spec.md) enumera los 30 requisitos que
quedaron afuera de forma explícita.

### Within User Story 1

- Las cuatro pruebas (T007-T010) se escriben **antes** y deben fallar
- Entidades (T011-T013) → adaptador en memoria (T014) → caso de uso (T015) → transporte (T016, T017)
- T018 —el adaptador de PostgreSQL— **no bloquea nada**: solo depende del puerto (T005) y ninguna
  prueba lo cubre, así que puede escribirse en cualquier momento después de Phase 2

### Parallel Opportunities

- T003 en paralelo con T001-T002 una vez creado el árbol
- T005 y T006 en paralelo entre sí (archivos distintos, sin dependencia)
- **T007, T008, T009 y T010 en paralelo**: cuatro archivos de prueba independientes
- T011 y T012 en paralelo; T013 espera a T012
- T018 en paralelo con toda la cadena T014 → T017
- T021 y T022 en paralelo

---

## Parallel Example: User Story 1

```bash
# Las cuatro pruebas, juntas (Phase 3, antes de implementar):
Task: "Pruebas de las entidades en backend/tests/dominio.test.ts"
Task: "Pruebas del caso de uso en backend/tests/registrar-fiado.test.ts"
Task: "Pruebas del punto de entrada en backend/tests/contrato-http.test.ts"
Task: "Pruebas de las compuertas duras en backend/tests/constitucion.test.ts"

# Las dos entidades sin dependencia entre sí:
Task: "Implementar la entidad en backend/src/dominio/vecino.ts"
Task: "Implementar la entidad en backend/src/dominio/movimiento.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

`US1` **es** el MVP: es la única historia del corte, y su alcance ya está recortado al mínimo que
tiene efecto observable. No hay un subconjunto más chico que siga siendo verificable — `FR-API-022`
no es una segunda funcionalidad, es el efecto de estado sin el cual `FR-API-018` no se puede probar.

1. Phase 1: Setup
2. Phase 2: Foundational (bloquea todo)
3. Phase 3: `US1`, con las pruebas primero
4. **PARAR Y VALIDAR**: `node --test tests/` en verde y el quickstart corrido a mano
5. Phase 4: verificar la traza

### Incremental Delivery

El único corte intermedio con sentido es **detenerse en T017**: ahí el sistema está completo y
verificado sobre el repositorio en memoria. T018 —PostgreSQL— es lo que lo vuelve persistente, y es
también la parte que **nadie ha ejecutado**.

### La deuda que se entrega declarada

El adaptador de PostgreSQL (T018) **no queda cubierto por pruebas automatizadas**: en este entorno no
hay motor de base de datos y no está disponible aprovisionar contenedores. Su SQL es revisable y su
esquema se entrega, pero nadie lo ha corrido. Es la deuda de verificación más grande del corte, está
declarada en [quickstart.md](./quickstart.md) y en la segunda pasada del *Constitution Check* de
[plan.md](./plan.md), y **no se disimula acá**. Cerrarla exige una base de datos y una prueba de
integración contra ella.

---

## Notes

- `[P]` = archivos distintos, sin dependencias pendientes
- Confirma que cada prueba falla antes de implementar lo que la hace pasar
- Committea por tarea o por grupo lógico
- Las tres compuertas de T010 no son pruebas de cortesía: son la única forma de que los principios
  VII, R1 y R3 dejen de ser declaraciones de intenciones
- Ninguna tarea introduce una dependencia. Si alguna parece necesitar una, es señal de que el
  alcance se corrió: revísalo contra la restricción 5 antes de agregarla
