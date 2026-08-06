-- Esquema de la parte de fiados. Origen: specs/002-registrar-fiado/data-model.md.
--
-- Tres tablas. El bundle de repositorio del censo es un esquema relacional unico
-- que cubre ventas, compras, fiados, abonos, caja y vecinos; estas tres son su
-- parte de fiados y las demas pertenecen a requisitos fuera de este corte.
--
--   psql "$URL_BASE_DATOS" -f src/sql/001-esquema.sql

CREATE TABLE vecino (
  id         uuid PRIMARY KEY,
  nombre     text NOT NULL CHECK (btrim(nombre) <> ''),
  telefono   text NOT NULL CHECK (btrim(telefono) <> ''),
  correo     text NOT NULL CHECK (btrim(correo) <> ''),
  direccion  text,
  -- La identidad de Q5.1 sostenida por el motor, no solo por el codigo: impide que
  -- dos registros simultaneos creen dos veces al mismo vecino, que la comprobacion
  -- del caso de uso por si sola no puede evitar (decision D6).
  CONSTRAINT vecino_identidad UNIQUE (correo, telefono)
);

-- Una cuenta por vecino (Q2). El UNIQUE sobre vecino_id es lo que hace que la
-- relacion sea de uno a uno y no de uno a muchos.
CREATE TABLE cuenta_fiado (
  id         uuid PRIMARY KEY,
  vecino_id  uuid NOT NULL UNIQUE REFERENCES vecino (id)
);

CREATE TABLE movimiento (
  id         uuid PRIMARY KEY,
  cuenta_id  uuid NOT NULL REFERENCES cuenta_fiado (id),
  -- Entero de pesos, no decimal (decision D4): el peso chileno no tiene subunidad
  -- en circulacion y un entero elimina de raiz el redondeo de punto flotante.
  monto      integer NOT NULL CHECK (monto > 0),
  fecha      timestamptz NOT NULL,
  tipo       text NOT NULL CHECK (tipo IN ('deuda', 'abono')),
  autor      text NOT NULL
);

CREATE INDEX movimiento_por_cuenta ON movimiento (cuenta_id);

-- Tres cosas de este esquema son decisiones, no rutina:
--
-- 1. NO hay columna `saldo`. Es Q2 hecho estructura: si el saldo no se puede
--    almacenar, no puede quedar desincronizado de su historial, y SC-002 se cumple
--    por construccion en vez de por disciplina. El saldo se consulta asi, y es la
--    unica forma en que existe:
--
--      SELECT COALESCE(SUM(CASE WHEN tipo = 'deuda' THEN monto ELSE -monto END), 0) AS saldo
--      FROM movimiento
--      WHERE cuenta_id = $1;
--
-- 2. UNIQUE (correo, telefono) es la identidad del vecino, garantizada por el motor.
--
-- 3. La AUSENCIA de cualquier tope superior sobre `monto` es tan deliberada como el
--    CHECK (monto > 0). Un CHECK (monto < algo) violaria la restriccion 1 de la
--    constitucion: la politica de fiado es informal y el sistema no la endurece.
