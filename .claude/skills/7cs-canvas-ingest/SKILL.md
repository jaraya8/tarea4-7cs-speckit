---
name: 7cs-canvas-ingest
description: Escanea un PDF de entrega 7Cs con varios tableros y emite el índice página → tipo de canvas, marcando las páginas fuera de alcance (nóminas, diagramas C4, hojas vacías) y contando cuántos Functional Canvas trae. Solo lee títulos; no lee post-its ni segmenta secciones. Es el paso previo obligatorio a los seis skills de extracción cuando la entrada es un PDF. Úsalo cuando haya que procesar un PDF con varios tableros, o cuando no se sepa en qué página está cada canvas. Triggers "indexar el PDF de la entrega", "qué tableros trae este PDF", "en qué página está cada canvas", "cuántos functional hay", "/7cs-canvas-ingest".
---

# 7Cs · Índice de una entrega en PDF

Este skill **rutea, no lee**. Determina qué hay en cada página de un PDF de entrega para que
los seis `7cs-*-extract` sepan dónde está su tablero. No toca el contenido de ningún
tablero: eso es trabajo exclusivo de la etapa de extracción.

## Activación

`source` es un **PDF** con varios tableros 7Cs, y no se sabe en qué página está cada uno.

**No hace falta** si trabajas con PNG sueltos, uno por tablero. En ese caso los `extract`
funcionan directo.

## Entradas

- `source` — ruta al PDF de la entrega.
- `delivery_id` — opcional, por omisión `D1`.

## Qué se lee de cada página, y qué no

**Se lee:** el título impreso en la esquina superior izquierda. Nada más.

**Extensión autorizada, la única:** en las páginas que resulten ser `Functional Canvas`, se
puede leer también el campo `Canvas` de la cabecera para capturar el tag de instancia. Es
barato y ahorra una ambigüedad aguas abajo.

**Prohibido leer:** post-its, secciones, cabecera completa, agrupadores. Si te descubres
mirando el contenido de un tablero, este skill se salió de su alcance.

## Vocabulario cerrado de títulos

| Título impreso | `canvas` | Instancias esperadas |
|---|---|---|
| `Business Context Canvas` | `business_context` | exactamente 1 |
| `Architectural Context Canvas` | `architectural_context` | exactamente 1 |
| `System Context Canvas` | `system_context` | exactamente 1 |
| `Structural Canvas` | `structural` | exactamente 1 |
| `Functional Canvas` | `functional` | **N** (una por bundle) |
| `Deployment Canvas` | `deployment` | exactamente 1 |

Cualquier otra cosa es `out_of_scope`. En el corpus del curso aparecen, y son legítimas:
nóminas del equipo, diagramas C4 de contexto y hojas en blanco.

## Procedimiento

1. **Contar las páginas** del PDF.
2. **Recorrerlas en orden**, leyendo solo el título de cada una.
3. **Clasificar** contra el vocabulario cerrado. Coincide → `canvas`. No coincide →
   `out_of_scope`, con una descripción breve de lo que se ve (`"nómina del equipo"`,
   `"diagrama C4 de contexto"`, `"hoja en blanco"`).
4. **En las páginas `functional`**, intentar el tag de instancia desde el campo `Canvas` de
   la cabecera. Si está vacío, `instance: null` y una nota: lo resolverá el `extract`.
5. **Contar los Functional** → `functional_count`.
6. **Verificar completitud** (§ siguiente).
7. **Emitir el índice** y nada más.

### Restricción operativa de lectura

Un PDF grande no se puede leer de una sola vez: hay que pedir rangos de páginas, con un
máximo de 20 por lectura. Los PDF de entrega del corpus son de 7 a 11 páginas, así que
entran en una. Si te toca uno más largo, itera por bloques y **no dejes páginas sin
clasificar**: el índice tiene que cubrir el PDF completo.

## Verificaciones de completitud

Se reportan siempre, en el propio índice y en el chat. **No detienen la emisión** —el
índice de un PDF incompleto sigue siendo útil—, pero sí condicionan lo que viene después.

| Verificación | Si falla |
|---|---|
| Los cinco canvas únicos aparecen exactamente una vez | Lista en `missing_canvases`, o nota de duplicado |
| Hay al menos un `Functional Canvas` | Nota: la entrega no permitirá derivar FR por bundle |
| Toda página del PDF está en el índice | **Corrida inválida.** No emitas un índice parcial |

Un canvas único que aparezca **dos veces** es una anomalía seria: puede ser una corrección
que reemplaza a otra, o dos sistemas mezclados en un PDF. Regístralo y **pide confirmación
humana**; no elijas cuál vale.

## Esquema del índice

```json
{
  "source": "docs/entrega.pdf",
  "delivery_id": "D1",
  "page_count": 9,
  "pages": [
    { "p": 1, "canvas": "business_context", "title_read": "Business Context Canvas" },
    { "p": 2, "canvas": "architectural_context", "title_read": "Architectural Context Canvas" },
    { "p": 3, "canvas": "system_context", "title_read": "System Context Canvas" },
    { "p": 4, "canvas": null, "out_of_scope": "nómina del equipo" },
    { "p": 5, "canvas": null, "out_of_scope": "diagrama C4 de contexto" },
    { "p": 6, "canvas": "structural", "title_read": "Structural Canvas" },
    { "p": 7, "canvas": "functional", "title_read": "Functional Canvas", "instance": "etl" },
    { "p": 8, "canvas": "functional", "title_read": "Functional Canvas", "instance": null },
    { "p": 9, "canvas": "deployment", "title_read": "Deployment Canvas" }
  ],
  "functional_count": 2,
  "missing_canvases": [],
  "notes": []
}
```

`title_read` guarda el literal leído, no el normalizado. Si el tablero dice
`Functional Canvas ` con espacio de más, eso es lo que va: permite auditar la
clasificación sin reabrir el PDF.

## Guardrails

- **Prohibido leer post-its.** Este skill no extrae contenido.
- **Prohibido forzar un título al vocabulario.** Si un título se parece pero no coincide, no
  se mapea "al más parecido": va a `out_of_scope` con el literal leído y una nota pidiendo
  confirmación. Un canvas mal ruteado hace que el `extract` correcto no encuentre su página
  y que el equivocado se detenga — dos fallos por un atajo.
- **Prohibido inferir el canvas por la geometría o el contenido.** Solo el título manda. Dos
  tableros distintos pueden parecerse mucho de lejos.
- **Prohibido omitir una página.** Toda página del PDF aparece en `pages`, con `canvas` o
  con `out_of_scope`. Nunca con ambos, nunca con ninguno.
- **Prohibido inventar el motivo de `out_of_scope`.** Describe lo que se ve. Si no es
  reconocible, `"contenido no identificado"`.

## Criterios de aceptación

1. `pages.length == page_count`, y `page_count` es el número real de páginas del PDF.
2. Cada entrada tiene `canvas` **o** `out_of_scope`, nunca los dos ni ninguno.
3. `functional_count` es el número de entradas con `canvas == "functional"`.
4. Ningún `canvas` del vocabulario, salvo `functional`, aparece más de una vez sin que haya
   una nota que lo señale.
5. El JSON es válido y parsea.

Si falla 1 o 2, no se emite el archivo: se reporta el problema.

## Salida

`pipeline/com/{delivery_id}.indice.json`, más un resumen en el chat: páginas totales, cuántas son
tableros, cuántas fuera de alcance, cuántos Functional, y los canvas que falten.

## Qué hacer con el índice

Los seis `7cs-*-extract` lo consumen para resolver su página. El orden es:

```
/7cs-canvas-ingest  docs/entrega.pdf  D1     ← una vez
      ↓  pipeline/com/D1.indice.json
/7cs-business-context-extract  D1            ← resuelve su página sola
…
/7cs-functional-extract  D1                  ← ×functional_count
```

**Revisa el índice antes de extraer.** Es el punto más barato de la corrida para detectar
que faltan tableros, que sobran, o que el PDF no es el que creías.
