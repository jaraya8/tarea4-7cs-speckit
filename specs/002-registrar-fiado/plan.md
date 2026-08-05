# Implementation Plan: Registrar fiado

**Branch**: `002-registrar-fiado` | **Date**: 2026-08-04 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-registrar-fiado/spec.md`

## Summary

Registrar un fiado: el backend recibe por contrato el vecino y el monto, y deja la deuda anotada a
nombre de ese vecino. Es `FR-API-018` y su manejador de evento `FR-API-022`, del componente Fiados
y Cobranza del bundle `API`.

El enfoque técnico se apoya en tres decisiones que salen de las cinco dudas cerradas el 2026-08-04
y no de preferencias de estilo:

1. **El saldo no se almacena, se calcula** sumando los movimientos (`Q2`). Eso saca del código la
   posibilidad de que el saldo y su historial discrepen, y hace que `SC-002` se cumpla por
   construcción.
2. **Vecino, cuenta y movimiento se crean en una sola transacción de todo o nada** (`Q5`), que es
   lo que hace verificable `SC-003`: un registro rechazado no deja rastro.
3. **La identidad del vecino es el par correo + teléfono** (`Q5.1`), y una coincidencia parcial se
   rechaza en vez de duplicar al vecino.

**Alcance de código:** un solo punto de entrada de escritura. Ni consultas de saldo, ni abonos, ni
recordatorios, ni caja. La tabla de "Fuera" del spec enumera los 30 requisitos que quedan afuera.

## Technical Context

Todo lo marcado **(dado)** viene declarado en los tableros Structural, Deployment y en la columna
de stack de los Functional, vía `pipeline/spec/D1.prompt-plan.md`. Lo marcado **(decisión del
plan)** no está en ningún tablero y se elige acá, con su alternativa registrada en
[research.md](./research.md).

**Language/Version**: TypeScript sobre **Node.js 22** *(Node.js es **dado**; que el lenguaje sea
TypeScript es **decisión del plan**: el tablero dice "Backend: Node.js" sin fijar lenguaje)*.
Node 22 ejecuta TypeScript directamente por eliminación de tipos, **sin paso de compilación**.
Verificado en este entorno: `node archivo.ts` corre, y `node --test` corre archivos `.ts`.

**Primary Dependencies**: **ninguna**. Cero dependencias de ejecución y cero de desarrollo. El
servidor usa `node:http`, las pruebas usan `node:test` y `node:assert`, ambos de la biblioteca
estándar. *(Decisión del plan, sostenida por la restricción 5 —bajo costo y baja mantención—: cada
dependencia es superficie de mantención que este corte no necesita.)*

**Storage**: **PostgreSQL** *(dado)*, con **SQL explícito** y no un mapeador objeto-relacional
*(decisión del plan: el tablero declara "ORM o consultas SQL" como alternativas y hay que elegir
una)*. El acceso está detrás de un puerto, con dos adaptadores: uno en memoria y uno de PostgreSQL.

**Testing**: `node --test`, el corredor de la biblioteca estándar *(decisión del plan; ningún
tablero declara herramienta de pruebas)*.

**Target Platform**: servidor **Linux** *(dado)*. El corte no supone nada del dispositivo del
usuario porque no expone interfaz.

**Project Type**: servicio de backend, un componente de un **monolito modular** *(dado: el
Deployment declara de forma explícita que los componentes del backend **no son desplegables por
separado**)*.

**Performance Goals**: **no declarados en ninguno de los ocho tableros**, y no se inventa una
cifra. De los 231 post-its de la entrega, la única restricción cuantificada es "máximo 3 toques",
que pertenece a cobranza y queda fuera de este corte. No bloquea: el volumen de un almacén de
barrio de una sola ubicación no impone ninguna decisión de diseño en un registro de fiado. Queda
como pregunta para el patrocinador, no como supuesto silencioso.

**Constraints**: requiere conectividad, sin modo sin conexión *(dado)*. Datos financieros y
personales sensibles bajo la ley chilena **19.628** *(dado)*. Transporte cifrado **HTTPS/TLS**
*(dado; es del despliegue, fuera del código de este corte)*.

**Scale/Scope**: un almacén, una ubicación, uno o dos usuarios concurrentes *(dado por el Business
Context)*. Un punto de entrada, tres entidades, tres tablas.

## Constitution Check

*GATE: revisado antes de la Fase 0 y de nuevo después del diseño de la Fase 1.*

Nueve principios y seis restricciones. Se evalúan los que este corte puede violar; los que no
aplican se declaran, en vez de marcarse como cumplidos sin haber sido puestos a prueba.

| | Principio o restricción | Aplica | Compuerta verificable |
|---|---|---|---|
| I | Reducir las fugas de dinero | sí | El corte digitaliza el registro que hoy se pierde en papel. Es la razón del requisito. |
| II | Móvil simple y de bajo costo | sí | **Cero dependencias.** Sin marco de trabajo web, sin mapeador objeto-relacional, sin herramienta de compilación. |
| III | Digitalizar el registro de fiados | sí | Es exactamente esta funcionalidad. Sin ella el objetivo no existe. |
| IV | Confianza por sobre funcionalidad | sí | Saldo derivado —una sola verdad—, historial inmutable, y transacción de todo o nada. |
| V | No convertir al almacenero en contador | sí | El contrato pide 5 datos y ninguno es contable. El `tipo` del movimiento usa las palabras del tablero: `deuda`, `abono`. |
| VI | Respetar el ritmo comunitario | **no** | No hay cobranza ni avisos en este corte. |
| VII | Sin jerga técnica | sí | **Compuerta dura**: ningún mensaje de error puede contener vocabulario técnico. Ver la lista negra abajo. |
| VIII | Móvil primero, móvil único | **no** | El corte no expone interfaz; no hay pantallas que dimensionar. |
| IX | Ingreso de datos manual y simple | sí | Cinco campos, ninguna captura automática, sin reconocimiento de documentos. |
| R1 | Política de fiado informal | sí | **Compuerta dura**: no existe ninguna comprobación de tope de deuda en el código. |
| R2 | Confianza del barrio | **no** | No hay cobranza en este corte. |
| R3 | Datos sensibles · ley 19.628 | sí | **Compuerta dura**: ni un dato personal ni un monto en las trazas de operación. |
| R4 | Requiere conectividad | sí | Sin caché local, sin cola de reintento, sin estado en el cliente. |
| R5 | Bajo costo y baja mantención | sí | Cero dependencias es la forma más directa de cumplirla. |
| R6 | Aplicación web, móvil primero | **no** | Es del bundle de frontend, que está fuera de alcance. |

**La lista negra del principio VII**, que las pruebas comprueban sobre cada mensaje de error que
sale del punto de entrada: `null`, `undefined`, `NaN`, `constraint`, `foreign key`, `unique`,
`validation`, `exception`, `stack`, `SQL`, `query`, `parse`, `payload`, `request`, `timeout`,
`internal`, y cualquier código numérico de error. Un mensaje que contenga alguno **falla la
prueba**, no se documenta como excepción. Esta es la traducción operativa de "ningún texto visible
al usuario usa vocabulario técnico".

**Resultado de la primera pasada: pasa.** Una desviación que se justifica en Complexity Tracking.

**Resultado de la segunda pasada, tras el diseño de la Fase 1: pasa.** El diseño no introdujo
ninguna violación nueva. Lo que sí introdujo, y queda registrado: el adaptador de PostgreSQL
**no queda cubierto por pruebas automatizadas** en este entorno, porque no hay motor de base de
datos disponible. Ver la limitación declarada en [quickstart.md](./quickstart.md).

## Project Structure

### Documentation (this feature)

```text
specs/002-registrar-fiado/
├── spec.md              # La especificación del corte, con sus 5 dudas cerradas
├── plan.md              # Este archivo
├── research.md          # Fase 0: las decisiones que ningún tablero declara
├── data-model.md        # Fase 1: las 3 entidades y su esquema relacional
├── quickstart.md        # Fase 1: cómo correrlo y cómo verificarlo
├── contracts/
│   └── registrar-fiado.md   # Fase 1: el contrato del punto de entrada
├── checklists/
│   └── requirements.md
└── tasks.md             # Fase 2, la produce /speckit-tasks — no este comando
```

### Source Code (repository root)

```text
backend/
├── package.json
├── tsconfig.json                        # solo para el editor: Node no lo necesita
├── src/
│   ├── dominio/
│   │   ├── vecino.ts                    # entidad, campos obligatorios, identidad
│   │   ├── cuenta-fiado.ts              # saldo derivado de los movimientos
│   │   ├── movimiento.ts                # tipo deuda | abono, inmutable
│   │   └── errores.ts                   # errores con mensaje en lenguaje llano
│   ├── casos-uso/
│   │   └── registrar-fiado.ts           # FR-API-018 + FR-API-022
│   ├── puertos/
│   │   └── repositorio-fiados.ts        # la interfaz que el caso de uso necesita
│   ├── adaptadores/
│   │   ├── repositorio-memoria.ts       # implementación para pruebas
│   │   └── repositorio-postgres.ts      # implementación real, SQL explícito
│   ├── http/
│   │   ├── servidor.ts                  # node:http, sin marco de trabajo
│   │   └── ruta-registrar-fiado.ts      # traduce contrato ↔ caso de uso
│   └── sql/
│       └── 001-esquema.sql              # las tres tablas
└── tests/
    ├── dominio.test.ts                  # reglas de las entidades
    ├── registrar-fiado.test.ts          # el caso de uso, con el repositorio en memoria
    ├── contrato-http.test.ts            # el punto de entrada, contra un servidor real
    └── constitucion.test.ts             # las compuertas duras: jerga, tope, trazas
```

**Structure Decision**: se adopta la estructura de aplicación web con `backend/` a la raíz, sin
`frontend/`, porque el frontend es otro bundle del censo (`WAM`) y está fuera de alcance. Dentro de
`backend/`, la separación en `dominio` / `casos-uso` / `puertos` / `adaptadores` / `http` no es
decorativa: es lo que permite probar el caso de uso **sin una base de datos**, que en este entorno
no existe. Los nombres de archivo y de identificador van **en español**, igual que los post-its que
los originan; eso hace que la traza del tablero al código se lea sin diccionario.

`backend/tests/constitucion.test.ts` es el archivo menos habitual de esta estructura y el más
deliberado: convierte tres compuertas de la constitución —jerga técnica, ausencia de tope de deuda,
y datos sensibles fuera de las trazas— en pruebas que fallan. Un principio que nadie puede violar
sin romper una prueba deja de ser una declaración de intenciones.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Puerto + dos adaptadores de repositorio, para un solo punto de entrada | Es lo único que permite probar el caso de uso sin un motor de base de datos. En este entorno no hay PostgreSQL —no hay `psql`— y aprovisionar contenedores no está disponible, así que sin el puerto **no habría ninguna prueba ejecutable** del comportamiento y la verificación del corte sería leer el código. | Acceso directo a la base desde el caso de uso: más corto de escribir, pero traslada toda la verificación a un entorno que no existe. Contra la restricción 5, además, exigiría un motor de base de datos corriendo para desarrollar. |
| Un archivo de pruebas dedicado a las compuertas de la constitución | Los principios VII, R1 y R3 son verificables mecánicamente, y la constitución manda corregir las violaciones en el artefacto que las introdujo en vez de documentarlas como excepción. | Revisión humana en cada cambio: se olvida. Un mensaje de error con la palabra "constraint" se filtra en el primer arreglo apurado. |

**Lo que se decidió NO agregar**, y por qué, para que la ausencia se lea como decisión:

- **Sin marco de trabajo web.** Un punto de entrada no lo necesita, y `node:http` alcanza.
- **Sin mapeador objeto-relacional.** Empujaría el saldo a ser una columna, que es exactamente lo
  que `Q2` descartó, y esconde la transacción que `Q5` exige que sea visible.
- **Sin migraciones automatizadas.** El esquema es un archivo `.sql` de tres tablas que se lee de
  corrido.
- **Sin capa de autenticación.** Los permisos por rol son las dudas 40 a 44 del sistema completo,
  abiertas a propósito. El `autor` del movimiento llega dado y el spec ya declara que no se
  verifica.
- **Sin registro de operación estructurado.** Ni monitoreo. Están declarados en el Deployment, pero
  como requisitos de operación del sistema, no de este corte.
