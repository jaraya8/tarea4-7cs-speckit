---
name: 7cs-spec-compose
description: Ensambla los fragmentos que emitieron los seis skills 7cs-*-map en los prompts listos para pegar en Spec Kit, uno por comando (/speckit-constitution, /speckit-specify, /speckit-plan), resolviendo duplicados entre canvas por trazabilidad y consolidando el anexo de trazas y la lista de dudas de la entrega. No reescribe contenido ni inventa: solo ordena, deduplica y numera. Úsalo cuando existan los fragmentos de una entrega y haya que producir los prompts. Triggers "componer la especificación", "arma el prompt de speckit", "ensamblar los fragmentos", "prompt compuesto", "/7cs-spec-compose".
---

# 7Cs · Composición del prompt de Spec Kit

**Lee primero `../_shared/mapeo-spec.md`.** Ahí están el vocabulario de destinos, la forma
canónica de cada artefacto y el esquema de la tabla de trazas. Este archivo define el orden
de ensamblado y la deduplicación.

## Activación

Existen los fragmentos de una entrega en `pipeline/spec/{delivery_id}.*.fragment.md` y hay que
producir los prompts.

**Requisito de completitud:** deben estar los seis canvas, con N fragmentos de `functional`
según el censo de bundles. Si falta alguno, repórtalo y **no compongas**: un prompt
compuesto a partir de fragmentos incompletos parece completo y no lo es.

## Entradas

- Todos los `pipeline/spec/{delivery_id}.*.fragment.md` y sus `.traces.tsv`.
- `pipeline/spec/{delivery_id}.bundles.tsv` — el censo de bundles.

## Qué es este skill

**Deliberadamente delgado.** Ordena, deduplica y numera. **No reescribe contenido, no
mejora la redacción y no resuelve dudas.** Si un fragmento dice algo mal, se compone mal:
el defecto se corrige en la tabla del skill de mapeo que lo produjo, no acá.

## Salida: tres prompts, en este orden

### 1 · `prompt-constitution.md` → `/speckit-constitution`

Se ejecuta **una sola vez por proyecto**, antes de toda especificación.

Contenido: los principios numerados `P1`…`Pn` de `CONST/principles` y los límites no
negociables de `CONST/constraints`. Cada principio con su traza al canvas de origen.

Fuentes: `architectural_context` (mayoría) + `business_context` (propósito).

### 2 · `prompt-specify.md` → `/speckit-specify`

El prompt principal. Estructura fija:

```
{SPEC/preamble: qué se construye, en una frase}

CONTEXTO (BCC). {contexto de negocio}
PERFILES (BCC/Business roles). {perfiles} [NEEDS CLARIFICATION: …]
ALCANCE (BCC/System's functional areas + SCC). {áreas} Fuera de alcance: {complemento}
ENTIDADES (BCC + Functional/Data objects). {nombres}. Atributos por confirmar.
INTEGRACIONES (SCC). {aristas con dirección}
HISTORIAS DE USUARIO. {una por proceso, con su marcador de prioridad}
REQUISITOS. {FR-INT-nnn de frontera + FR-{PREFIJO}-nnn por bundle}
CRITERIOS DE ÉXITO (ACC/Business goals & drivers). {SC-nnn con sus dudas de métrica}
RESTRICCIONES (ACC/Situational constraints + Structural/Constraints).
NFR DE OPERACIÓN (Deployment). {los que ascendieron}

No nombres ninguna tecnología concreta en la especificación.
```

**Todo párrafo declara su canvas de origen entre paréntesis.** Es la trazabilidad mínima
legible: quien revise la especificación puede volver al tablero sin preguntar.

**La última línea es un guardrail** dirigido al propio agente de Spec Kit, en el punto
exacto donde se suele perder la separación qué/cómo.

### 3 · `prompt-plan.md` → `/speckit-plan`

Todo `PLAN/technical-context`, `PLAN/structure` y `PLAN/summary`, etiquetado **"dado por la
organización, no elegido"**.

Fuentes: `structural` + `deployment` + los `Technology stack` y `Constraints` de cada
`functional`.

> **Regla de orden estricta.** Nunca ejecutar `/speckit-plan` antes de haber cerrado las
> dudas con `/speckit-clarify`. Si el plan se genera con dudas abiertas, el agente elegirá
> por omisión periodicidades, esquemas y permisos, y esas elecciones quedarán fijadas en
> las tareas y en el código sin que nadie las haya decidido.

### Además

- `anexo-trazas.tsv` — la unión de todos los `.traces.tsv`, una fila por post-it de la
  entrega. Es el insumo de `7cs-spec-audit`.
- `dudas.md` — todas las `clarifications[]`, numeradas y **ordenadas por impacto en el
  plan** (primero las que bloquean decisiones de diseño: periodicidades, esquemas de datos,
  permisos por rol, métricas de las metas). Es el insumo de `/speckit-clarify`.

## Deduplicación entre canvas

Dos fragmentos pueden describir el mismo comportamiento desde canvas distintos. **La
duplicación se resuelve por trazabilidad, no borrando.**

| Caso | Qué hacer |
|---|---|
| Mismo comportamiento en System Context y en Functional | **Un** FR, con **las dos** trazas citadas. Gana el identificador del Functional, que es más específico |
| Restricción del Architectural que causa un FR del Functional | Un FR, citando la restricción como causa (R-C). No dos |
| Entidad nombrada en Business objects y en Data objects | Una entrada en `SPEC/entities`, con ambas trazas |
| Bundle en el censo del Structural y en Bundles del Deployment | Una entrada en `PLAN/structure`, ambas trazas. Si los nombres difieren, es una inconsistencia: repórtala, no elijas |
| Mismo texto de post-it en dos canvas, comportamientos distintos | **No son duplicados.** Dos artefactos, dos trazas |

**Prohibido fusionar dos artefactos cuyas trazas no se puedan citar juntas.** Si no sabes
justificar la fusión con ambos post-its, no fusiones.

## Numeración

- Los `FR` conservan el prefijo que les puso su skill de mapeo. Compose **no renumera**.
- Los `SC` se renumeran de forma correlativa sobre la entrega completa, en el orden en que
  aparecen los criterios.
- Las historias de usuario se numeran correlativas, y **todas** conservan su marcador de
  duda de prioridad.

## Guardrails

- **Prohibido reescribir** el texto de un fragmento, salvo la renumeración declarada arriba.
- **Prohibido resolver una duda** o quitarla porque "se deduce del contexto".
- **Prohibido componer con fragmentos faltantes.**
- **Prohibido dejar un post-it fuera del anexo de trazas.**
- **Prohibido nombrar tecnología** en `prompt-specify.md`. Es la condición que
  `7cs-spec-audit` mide como contaminación técnica, con meta 0.

## Criterios de aceptación

1. Los tres prompts existen y son autocontenidos: se pegan sin editar.
2. `anexo-trazas.tsv` tiene exactamente una fila por post-it de todos los COM de la entrega.
3. Ningún término de la lista negra de tecnologías aparece en `prompt-specify.md`.
4. Todo `FR` del prompt tiene al menos una traza en el anexo.
5. `dudas.md` está ordenado por impacto, no por orden de aparición.

## Salida

En `pipeline/spec/`, con el mismo prefijo plano `{delivery_id}.` que usan los fragmentos:

- `pipeline/spec/{delivery_id}.prompt-constitution.md`
- `pipeline/spec/{delivery_id}.prompt-specify.md`
- `pipeline/spec/{delivery_id}.prompt-plan.md`
- `pipeline/spec/{delivery_id}.anexo-trazas.tsv`
- `pipeline/spec/{delivery_id}.dudas.md`
