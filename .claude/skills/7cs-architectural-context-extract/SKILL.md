---
name: 7cs-architectural-context-extract
description: Extrae un Architectural Context Canvas del framework 7Cs desde una imagen (PNG o página de PDF) y emite su Canvas Object Model (COM) en JSON, con texto literal, bbox y trazabilidad por post-it. Copia, no interpreta. Úsalo cuando haya que leer un tablero cuyo título sea "Architectural Context Canvas". Triggers "extraer el architectural context", "lee el tablero de contexto arquitectónico", "COM del architectural canvas", "/7cs-architectural-context-extract".
---

# 7Cs · Architectural Context Canvas → COM

**Lee primero `../_shared/extraccion-com.md`.** Ahí está el esquema del COM, el esquema de
identificadores, el procedimiento de 8 pasos, los guardrails y los criterios de
aceptación. Este archivo solo aporta lo que es propio de este canvas.

## Activación

`canvas == "architectural_context"`, determinado por el título impreso en la esquina
superior izquierda: **`Architectural Context Canvas`**.

Si el título es otro, detente y reporta. No proceses.

## Entradas

- `source` — ruta a un PNG, o a un PDF. Si es un PDF sin `#p<n>`, la página se resuelve
  desde `pipeline/com/{delivery_id}.indice.json`; ver el paso 0 del contrato común.
- `delivery_id` — opcional, por omisión `D1`.

## Vocabulario cerrado — 10 secciones

| # | Rótulo literal | Abrev. |
|---|---|---|
| 1 | `Stakeholders` | `STK` |
| 2 | `Business strategy` | `BST` |
| 3 | `IT strategy` | `ITS` |
| 4 | `Business goals & drivers` | `BGD` |
| 5 | `Technology goals & drivers` | `TGD` |
| 6 | `Business standards & policies` | `BSP` |
| 7 | `Technology standards & policies` | `TSP` |
| 8 | `Situational constraints` | `SC` |
| 9 | `Business principles` | `BPR` |
| 10 | `Technical principles` | `TPR` |

## Geometría

```
┌───────────────────────────────────────────────┐
│ Stakeholders                                  │  full width
├──────────────────────┬────────────────────────┤
│ Business strategy    │ IT strategy            │
├──────────────────────┼────────────────────────┤
│ Business goals       │ Technology goals       │
│ & drivers            │ & drivers              │
├──────────────────────┼────────────────────────┤
│ Business standards   │ Technology standards   │
│ & policies           │ & policies             │
├──────────────────────┴────────────────────────┤
│ Situational constraints                       │  full width
├──────────────────────┬────────────────────────┤
│ Business principles  │ Technical principles   │
└──────────────────────┴────────────────────────┘
```

**El error de lectura más probable de este canvas:** las cuatro bandas centrales son pares
simétricos negocio / TI con rótulos casi iguales. Cruzar la columna izquierda con la
derecha produce un COM que parsea, valida y está mal. Antes de cerrar cada banda,
confirma en qué mitad del ancho del tablero cae el post-it.

Ojo también con la asimetría de nomenclatura: la columna derecha dice `IT strategy` pero
`Technology goals & drivers` y `Technology standards & policies`, y la última fila dice
`Technical principles`, no `Technology principles`. Copia el literal de la tabla.

## Notas propias de este canvas

- Puede traer **agrupadores** en *Stakeholders*. Aplica §4 del contrato común.
- Muchos post-its de este tablero son metas sin número ("Reducir duplicidad") o
  tecnologías nombradas ("Proxy Nginx"). Esa distinción importa aguas abajo, no acá: el
  COM los copia igual, sin clasificar.

## Salida

`pipeline/com/{delivery_id}.architectural_context.com.json`, con `instance: null`.
