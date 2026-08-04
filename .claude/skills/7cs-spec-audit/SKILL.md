---
name: 7cs-spec-audit
description: Audita una corrida del pipeline 7Cs calculando las cuatro métricas del método —cobertura C, ambigüedad A, contaminación técnica T y verificabilidad V— sobre el anexo de trazas, y falla la corrida si algún post-it quedó sin destino o si se coló una tecnología en la especificación. Es el skill que hace medible el pipeline; también alimenta /speckit-clarify y /speckit-analyze. Úsalo después de componer los prompts, o cuando pidan verificar la cobertura de una entrega. Triggers "auditar la especificación", "métricas de cobertura", "verificar trazabilidad", "cuántos post-it quedaron sin destino", "/7cs-spec-audit".
---

# 7Cs · Auditoría de la corrida

**Lee primero `../_shared/mapeo-spec.md`.** Ahí están el esquema de la tabla de trazas y
los criterios de aceptación de cada skill de mapeo. Este archivo define las métricas y la
condición de bloqueo.

## Activación

Existe `pipeline/spec/{delivery_id}.anexo-trazas.tsv` y los prompts compuestos. Se ejecuta **al
cierre**, y también alimenta `/speckit-clarify` y `/speckit-analyze`.

## Entradas

- Todos los COM de la entrega — para el denominador de la cobertura.
- `anexo-trazas.tsv` y los tres prompts.
- `pipeline/spec/{delivery_id}.bundles.tsv`.

## Por qué existe este skill

Sin medición, "la especificación quedó bien" es una impresión. Las cuatro métricas
convierten la distancia entre un canvas y una especificación desarrollable en algo
**medible, discutible y reproducible**.

## Las cuatro métricas

### C · Cobertura

```
C = trazas / post-its totales de la entrega
```

**Meta: 1,00. Es una igualdad, no una estimación.** Si `C < 1`, hay post-its que no
llegaron a ningún artefacto: falta una decisión, no falta redacción.

Reporta la lista de post-its huérfanos con su ID, canvas y texto.

### A · Índice de ambigüedad

```
A = dudas / requisitos emitidos
```

**No tiene meta.** Un valor alto **no es un fracaso del pipeline**: es una medición honesta
de cuánto le falta al canvas para ser desarrollable. En el corpus del documento fuente fue
≈ 0,62 (21 dudas sobre 34 requisitos).

Bajar A inventando respuestas es exactamente el fraude que el pipeline existe para impedir.

### T · Contaminación técnica

```
T = menciones de producto o framework en prompt-specify.md
```

**Meta estricta: 0.** La lista negra se construye desde los propios canvas de la entrega:
todos los post-its de `Technology stack`, `Technology standards & policies` y las capas
`Middleware`, `Runtime`, `Container runtimes`, `Virtualization engines` y `Cloud
abstractions` del Deployment.

Construir la lista negra desde el corpus, y no desde un catálogo genérico, es lo que la
hace completa para esta entrega.

### V · Verificabilidad

```
V = FR con al menos un escenario Given/When/Then / total de FR de comportamiento
```

**Meta: 1,00** para los FR de comportamiento. Los FR de integración sin escenario derivable
se marcan como duda, no se cuentan como fallo.

## Condición de bloqueo

```
La corrida se declara INVÁLIDA si  C < 1  o  T > 0.
```

En ese caso **no se entregan los prompts**: se reporta el problema. `A` y `V` se informan
siempre y no bloquean.

Esto es deliberado. `C < 1` significa que el pipeline perdió evidencia; `T > 0` significa
que contaminó la especificación con solución. Ninguna de las dos se arregla aguas abajo.

## Chequeos estructurales adicionales

Además de las métricas, verifica y reporta:

| Chequeo | Hallazgo si falla |
|---|---|
| Un Functional Canvas por bundle del censo | `falta detalle funcional de los bundles {lista}` |
| `Bundles` del Deployment == censo del Structural | Inconsistencia, con ambos nombres |
| Todo FR cae en un área de `System's functional areas` | FR fuera del índice declarado |
| Toda traza apunta a un `post_it_id` que existe | Traza fantasma → corrida inválida |
| Todo texto citado entre comillas es literal del COM | Cita alterada → corrida inválida |
| Identificadores únicos en toda la entrega | Colisión de prefijos |

## Ausencias esperables

Reporta aparte, y **sin contarlas como error**, las áreas de calidad que los canvas 7Cs
casi nunca declaran: rendimiento, seguridad, accesibilidad, respaldo, monitoreo,
disponibilidad.

Existen para que alguien las pregunte, no para que el pipeline las invente. Es lo mismo que
hace el Deployment con "nótese la ausencia".

## Cuándo el defecto es del pipeline y no del canvas

**Criterio de detención del método.** Si con las dudas ya cerradas por el equipo
`/speckit-analyze` reporta inconsistencias que se explican por el **mapeo** y no por el
canvas, eso es un **defecto de regla**.

Se corrige en la tabla del skill de mapeo correspondiente, **no improvisando en el
prompt**. Registra el caso: es la única forma de que las tablas mejoren.

## Lo que esta auditoría no dice

- **Fidelidad no es completitud.** `C = 1,00` significa "todo post-it fue usado", no "el
  sistema está bien especificado". Las métricas que importan para eso son `A` y `V`.
- **El canvas puede estar equivocado.** El pipeline es fiel a la fuente: si el tablero
  declara un actor que no existe, el requisito lo hereda. Trazabilidad ≠ corrección del
  dominio.
- **No prioriza.** El marcador de prioridad de las historias es una duda abierta por
  diseño; la auditoría la cuenta en `A`, no la resuelve.

## Salida

`pipeline/spec/{delivery_id}.auditoria.md` con: la tabla de métricas por canvas (post-its, trazas,
dudas), los cuatro indicadores agregados, el veredicto (`VÁLIDA` / `INVÁLIDA` con la
causa), los hallazgos estructurales y las ausencias esperables.

Formato de la tabla por canvas, que es la de la p. 39 del documento fuente:

```markdown
| Canvas | Post-its | Trazas | Dudas |
|---|---|---|---|
| Business Context | 50 | 50 | 2 |
| … | | | |
| **Total** | **263** | **263** | **21** |
```
