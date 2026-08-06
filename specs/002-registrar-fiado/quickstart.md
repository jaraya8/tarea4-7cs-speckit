# Cómo correrlo y cómo verificarlo · Registrar fiado

## Requisitos previos

**Node.js 22.18 o superior.** Nada más. Verificado en este entorno con **v22.22.2**.

No hay que instalar dependencias —no existen—, no hay que compilar, y no hace falta una base de
datos para correr las pruebas.

```bash
node --version    # debe dar v22.18.0 o superior
```

La versión importa por una razón concreta: desde 22.18 Node ejecuta TypeScript directamente por
eliminación de tipos. En versiones anteriores hay que agregar `--experimental-strip-types`.

## Correr las pruebas

Es la forma de verificar el corte. **No leas el código para darlo por bueno: córrelas.**

```bash
cd backend
node --test
```

Salida esperada: **36 pruebas, `# fail 0`**.

> **Corregido durante la implementación.** Este documento decía `node --test tests/`, y
> **ese comando no funciona** en Node v22.22.2: el corredor intenta cargar `tests` como si
> fuera un módulo y falla con `Cannot find module`. `node --test` a secas descubre los
> archivos `*.test.ts` bajo el directorio actual y sí funciona; `node --test tests/*.test.ts`
> también, porque ahí el glob lo expande el intérprete de comandos. Se deja el primero, que
> no depende del intérprete.

Los cuatro archivos cubren cosas distintas, y el cuarto es el menos habitual:

| Archivo | Qué verifica |
|---|---|
`tests/dominio.test.ts` | Reglas de las entidades: campos obligatorios, monto entero mayor que cero, saldo derivado
`tests/registrar-fiado.test.ts` | El caso de uso completo, con el repositorio en memoria: los ocho escenarios del contrato
`tests/contrato-http.test.ts` | El punto de entrada contra un servidor real escuchando en un puerto efímero, con `fetch`
`tests/constitucion.test.ts` | Las tres compuertas duras de la constitución

**Qué hace `constitucion.test.ts`**, porque es el que da valor a lo demás:

- **Principio VII** — recorre **todos** los mensajes de rechazo que el punto de entrada puede
  producir y falla si alguno contiene una palabra de la lista negra: `null`, `undefined`, `NaN`,
  `constraint`, `unique`, `validation`, `exception`, `SQL`, `query`, `payload`, `timeout`, entre
  otras, o un código numérico de error.
- **Restricción 1** — registra un monto absurdamente alto y **exige que se acepte**. Si alguien
  agrega un tope de crédito, esta prueba falla. La política de fiado es informal y el sistema no la
  endurece.
- **Restricción 3** — comprueba que ni un dato personal ni un monto aparecen en las trazas de
  operación.

## Levantar el servidor

```bash
cd backend
node src/http/servidor.ts
```

Arranca con el **repositorio en memoria** por omisión, para poder probarlo a mano sin base de datos.
Los datos se pierden al detenerlo: es deliberado, para que nadie confunda este modo con producción.

Registrar un fiado a mano:

```bash
curl -s -X POST http://localhost:3000/fiados \
  -H 'content-type: application/json' \
  -d '{"vecino":{"nombre":"Rosa Pérez","telefono":"+56911111111","correo":"rosa@correo.cl"},
       "monto":5000,"autor":"dueño"}'
```

Respuesta esperada: `201` con `vecino.creado: true` y `cuenta.saldo: 5000`. Repetir el mismo comando
con otro monto devuelve `vecino.creado: false` y el saldo acumulado.

Probar un rechazo:

```bash
curl -s -X POST http://localhost:3000/fiados \
  -H 'content-type: application/json' \
  -d '{"vecino":{"nombre":"Rosa","telefono":"+56911111111","correo":"rosa@correo.cl"},
       "monto":-500,"autor":"dueño"}'
```

Respuesta esperada: `400` con `El monto tiene que ser mayor que cero.` y **ningún efecto** en el
saldo del vecino.

## Conectarlo a PostgreSQL

El esquema está en `backend/src/sql/001-esquema.sql`: tres tablas, sin columna de saldo, con la
restricción de unicidad sobre el par correo + teléfono.

```bash
psql "$URL_BASE_DATOS" -f src/sql/001-esquema.sql
```

El adaptador `src/adaptadores/repositorio-postgres.ts` no importa ningún cliente de base de datos:
**recibe una función de ejecución de consultas por parámetro**. Eso es lo que mantiene el corte en
cero dependencias. Para conectarlo de verdad hay que instalar un cliente de PostgreSQL y pasarle esa
función; el archivo lo documenta en su cabecera.

## La limitación que hay que decir

**El adaptador de PostgreSQL no está cubierto por pruebas automatizadas.** Su SQL es revisable y su
esquema se entrega, pero en este entorno no hay motor de base de datos —no hay `psql` instalado— y no
está disponible aprovisionar contenedores, así que **nadie lo ha ejecutado**.

Qué sí está verificado por pruebas: el dominio, el caso de uso completo con sus ocho escenarios, el
punto de entrada contra un servidor real, y las tres compuertas de la constitución. Todo eso corre
sobre el repositorio en memoria.

Es la deuda de verificación más grande del corte, y no se disimula: cerrar la brecha exige una base
de datos y una prueba de integración contra ella.

## La verificación que importa de verdad

No es que las pruebas pasen: es que se pueda seguir un post-it hasta la línea de código.

```text
D1-fiados-cobranza-AIN-01                        post-it del tablero
  "Registrar fiado vecino + monto (desde el frontend)"
        ↓  pipeline/spec/D1.anexo-trazas.tsv       traza
  FR-API-018                                      requisito
        ↓  specs/002-registrar-fiado/spec.md       especificación acotada
  POST /fiados                                    contrato
        ↓  contracts/registrar-fiado.md
  backend/src/casos-uso/registrar-fiado.ts        código
        ↓
  backend/tests/registrar-fiado.test.ts           prueba que lo verifica
```

Ese recorrido, y no el volumen de código, es lo que la Tarea 4 pide demostrar.
