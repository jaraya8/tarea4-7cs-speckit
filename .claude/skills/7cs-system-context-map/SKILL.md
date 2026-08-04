---
name: 7cs-system-context-map
description: Mapea el COM de un System Context Canvas 7Cs a los requisitos funcionales de frontera de Spec Kit, con prefijo INT, escenarios Given/When/Then y una traza por post-it. Cada fila poblada de la matriz es una arista de integración con dirección declarada, y lo que no aparece queda fuera de alcance por complemento. Consume el JSON del skill de extracción, nunca la imagen. Úsalo cuando exista un COM con canvas "system_context". Triggers "mapear el system context", "fragmento del system canvas", "requisitos de frontera", "integraciones a spec", "/7cs-system-context-map".
---

# 7Cs · System Context COM → fragmento de especificación

**Lee primero `../_shared/mapeo-spec.md`.** Ahí están el vocabulario de destinos, las
reglas R1–R7, la forma canónica de cada artefacto, el procedimiento, los guardrails y los
criterios de aceptación. Este archivo solo aporta lo propio de este canvas.

## Activación

`com.canvas == "system_context"`. Este canvas **define el alcance del sistema**: es el que
más FR aporta después del Functional.

Si el COM es de otro canvas, detente y reporta. No proceses.

## Entradas

- `com` — el COM emitido por `7cs-system-context-extract`. Única fuente de verdad.
- `delivery_id` — heredado del COM.

## Lectura estructural: la fila es la unidad

El canvas es una matriz de 4 clases de contraparte × 4 columnas (origen · entrada · salida
· destino). **Cada fila poblada es una arista de la frontera**, y cada arista se convierte
en un requisito de integración con dirección declarada.

Los FR de este canvas llevan el prefijo fijo **`INT`** (`FR-INT-001`), porque describen la
frontera, no un bundle.

## Tabla de mapeo — 16 secciones

| Sección del canvas | Destino | Qué produce |
|---|---|---|
| `Source users` | `SPEC/user-stories` | Actor que **inicia** el escenario |
| `User data input interfaces` | `SPEC/fr` (R2) | FR de entrada por interfaz humana, con escenario feliz y de error |
| `User data output interfaces` | `SPEC/fr` (R2) | FR de salida visible |
| `Target users` | `SPEC/user-stories` | Actor que **recibe** en el escenario |
| `Source systems` | `SPEC/assumptions` | Sistemas externos de los que se depende, uno por post-it |
| `System data input interfaces` | `SPEC/fr` (R3/R4) | Contrato por integración de entrada, con dirección y contraparte |
| `System data output interfaces` | `SPEC/fr` (R3) | Contrato por integración de salida |
| `Target systems` | `SPEC/fr` (R3) | Consumidores del contenido |
| `Source repositories` | `SPEC/assumptions` | Orígenes de persistencia declarados |
| `Repository data input interfaces` | `SPEC/fr` (R3) | Requisitos de persistencia **observables** |
| `Repository data output interfaces` | `SPEC/fr` (R3) | Requisitos de lectura observables |
| `Target repositories` | `SPEC/assumptions` | Destinos de persistencia declarados |
| `Source devices` | `SPEC/assumptions` | Dispositivos que originan datos |
| `Device data input interfaces` | `SPEC/fr` (R3) | Canales de entrada soportados |
| `Device data output interfaces` | `SPEC/fr` (R3) | Canales de salida soportados |
| `Target devices` | `SPEC/assumptions` + `SPEC/edge-cases` | Canales soportados y su NFR de responsividad |

## R-A · regla de completitud de arista

Si una fila tiene **origen sin interfaz**, o **interfaz sin origen ni destino**, emite:

```
[NEEDS CLARIFICATION: integración declarada sin contrato — {fila}]
```

Es un hallazgo esperable: en el corpus del documento fuente las filas de repositorios
suelen venir incompletas. No lo rellenes.

## El alcance se define por complemento

Emite siempre, en `SPEC/assumptions`, una declaración explícita de lo que queda fuera:

> Todo intercambio que no aparezca como arista en el System Context Canvas queda fuera de
> alcance.

**La lista negativa es tan importante como los requisitos.** Sin ella, `/speckit-plan`
inventa integraciones que nadie pidió.

## Notas propias de este canvas

- **Un post-it de entrada de datos produce dos escenarios**: camino feliz y camino de
  error. El canvas rara vez declara el error; esa asimetría queda como duda, no como
  invención.
- **Un actor en columna 1 y en columna 4 no es un duplicado.** Quien entrega y recibe datos
  aparece en ambas, con dos IDs distintos y dos trazas distintas.
- **Filas enteras vacías son decisiones de alcance**, no omisiones. Repórtalas agrupadas
  por fila, con una sola duda por causa, no una por celda.
- **Nombres de producto fuera.** Aplica R-T: en `SPEC/` va `sistema institucional de
  identidad`; `u-pasaporte` vive en `PLAN/technical-context`.
- **Periodicidad y esquema de datos casi nunca están.** Un post-it que describe una
  consulta programada exige `[NEEDS CLARIFICATION: periodicidad no declarada]` (R4). Un
  agente sin este guardrail habría escrito "cada 5 minutos", y eso se descubre en
  producción.

## Salida

`pipeline/spec/{delivery_id}.system_context.fragment.md` y su `.traces.tsv`.
