# Fase 1 · Modelo de datos · Registrar fiado

Tres entidades, las tres declaradas como `Data objects` en el Functional Canvas del componente
Fiados y Cobranza. **Sus atributos no venían del tablero**: se decidieron en `Q1`, `Q2` y `Q3` de la
sesión del 2026-08-04, y cada uno cita de dónde sale.

---

## Vecino / Cliente

← `D1-fiados-cobranza-DO-03` · "Vecino / Cliente identificación y contacto"

| Campo | Tipo | Obligatorio | Origen |
|---|---|---|---|
| `id` | identificador único | sí, generado por el sistema | `D8` |
| `nombre` | texto | **sí** | `Q1` |
| `telefono` | texto | **sí** | `Q1` |
| `correo` | texto | **sí** | `Q1` |
| `direccion` | texto | no | `Q1` |

**Identidad:** el par `(correo, telefono)`. Dos registros con ese par idéntico son el mismo vecino
(`Q5.1`).

**Reglas de validación**

1. `nombre`, `telefono` y `correo` presentes y no vacíos tras quitar espacios. Falta cualquiera →
   rechazo con el nombre del dato que falta (`Q4`).
2. El par `(correo, telefono)` es único.
3. **Coincidencia parcial se rechaza:** si existe un vecino con ese `telefono` y otro `correo`, o con
   ese `correo` y otro `telefono`, el registro se rechaza nombrando el conflicto (`Q5.1`).
4. `nombre` y `direccion` **no se actualizan** cuando el vecino ya existe (`D7`).

**Lo que no lleva, y por qué:** ni número de documento de identidad, ni fecha de nacimiento, ni
apodo. Ningún post-it los declara, y la restricción 3 —datos sensibles bajo la ley 19.628— hace que
guardar un dato personal que nadie pidió sea un costo, no una previsión.

---

## Cuenta de Fiado

← `D1-fiados-cobranza-DO-01` · "Cuenta de Fiado vecino, saldo, historial"

| Campo | Tipo | Obligatorio | Origen |
|---|---|---|---|
| `id` | identificador único | sí, generado por el sistema | `D8` |
| `vecino_id` | referencia a Vecino | sí | `Q2` |

**Una cuenta por vecino** (`Q2`). La relación es de uno a uno.

**El saldo no es un campo.** Se deriva: es la suma de los movimientos de tipo `deuda` menos la suma
de los de tipo `abono` (`Q2`). No existe columna de saldo, y esa ausencia es la decisión: si no
existe, no puede quedar desincronizada del historial, y `SC-002` se cumple por construcción en vez
de por disciplina.

**El "historial" del tablero** es la colección de movimientos de la cuenta. No es un campo aparte.

---

## Movimiento de deuda / Abono

← `D1-fiados-cobranza-DO-02` · "Movimiento de deuda / Abono"

| Campo | Tipo | Obligatorio | Origen |
|---|---|---|---|
| `id` | identificador único | sí, generado por el sistema | `D8` |
| `cuenta_id` | referencia a Cuenta de Fiado | sí | `Q3` |
| `monto` | entero de pesos | sí | `Q3`, `D4` |
| `fecha` | instante | sí, lo fija el servidor | `Q3`, `D5` |
| `tipo` | `deuda` \| `abono` | sí | `Q3` |
| `autor` | texto | sí | `Q3` |

**Reglas de validación**

1. `monto` entero **mayor que cero**. Cero, negativo o no numérico → rechazo (`Q4`).
2. **Sin tope superior.** No hay límite de crédito: la política de fiado es informal y el sistema no
   la endurece (restricción 1 de la constitución).
3. `tipo` solo admite los dos valores que **nombra el tablero**: `deuda` y `abono`. En este corte
   solo se producen movimientos de tipo `deuda`.
4. `fecha` **no se acepta desde afuera** (`D5`).
5. `autor` se registra tal como llega. **No se verifica**: la autenticación está fuera de alcance
   (`Q3`).

**Inmutable.** No hay modificación ni anulación: ningún post-it de los 231 de la entrega declara esa
operación (`Q3`).

---

## Transición de estado, en un solo acto

Registrar un fiado es **una transacción de todo o nada** (`Q5`). Los tres pasos ocurren juntos o no
ocurre ninguno:

```text
Registro válido y vecino nuevo
  crear Vecino  →  crear Cuenta de Fiado  →  crear Movimiento (tipo deuda)
  saldo resultante = monto del fiado

Registro válido y vecino ya registrado (coincide correo + telefono)
  usar Vecino existente  →  usar su Cuenta  →  crear Movimiento (tipo deuda)
  saldo resultante = suma de sus movimientos
  nombre y direccion NO se tocan (D7)

Registro rechazado, por cualquier causa
  cero efectos: ni Vecino, ni Cuenta, ni Movimiento, ni saldo alterado
  es SC-003, y es lo que la transacción garantiza
```

---

## Esquema relacional

PostgreSQL, dado por el tablero. Se entrega en `backend/src/sql/001-esquema.sql`.

```sql
CREATE TABLE vecino (
  id         uuid PRIMARY KEY,
  nombre     text NOT NULL CHECK (btrim(nombre) <> ''),
  telefono   text NOT NULL CHECK (btrim(telefono) <> ''),
  correo     text NOT NULL CHECK (btrim(correo) <> ''),
  direccion  text,
  CONSTRAINT vecino_identidad UNIQUE (correo, telefono)
);

CREATE TABLE cuenta_fiado (
  id         uuid PRIMARY KEY,
  vecino_id  uuid NOT NULL UNIQUE REFERENCES vecino (id)
);

CREATE TABLE movimiento (
  id         uuid PRIMARY KEY,
  cuenta_id  uuid NOT NULL REFERENCES cuenta_fiado (id),
  monto      integer NOT NULL CHECK (monto > 0),
  fecha      timestamptz NOT NULL,
  tipo       text NOT NULL CHECK (tipo IN ('deuda', 'abono')),
  autor      text NOT NULL
);

CREATE INDEX movimiento_por_cuenta ON movimiento (cuenta_id);
```

**Tres cosas de este esquema son decisiones, no rutina:**

- **No hay columna `saldo`.** Es `Q2` hecho estructura. Que el saldo sea imposible de almacenar mal
  es más fuerte que recordar mantenerlo.
- **`UNIQUE (correo, telefono)`** es la identidad de `Q5.1` sostenida por el motor, no solo por el
  código. Impide que dos registros a la vez creen dos veces al mismo vecino.
- **`CHECK (monto > 0)`** y la **ausencia de cualquier tope superior**. Lo segundo es tan deliberado
  como lo primero: un `CHECK (monto < algo)` violaría la restricción 1 de la constitución.

**El saldo se consulta así**, y es la única forma en que existe:

```sql
SELECT COALESCE(SUM(CASE WHEN tipo = 'deuda' THEN monto ELSE -monto END), 0) AS saldo
FROM movimiento
WHERE cuenta_id = $1;
```

**Nota sobre las tres tablas y el resto del sistema.** El bundle de repositorio del censo es un
esquema relacional único que cubre "ventas, compras, fiados, abonos, caja y vecinos". Estas tres
tablas son **su parte de fiados**; las demás pertenecen a requisitos que están fuera de este corte.
