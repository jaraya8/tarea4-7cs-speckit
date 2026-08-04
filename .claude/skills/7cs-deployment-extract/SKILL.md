---
name: 7cs-deployment-extract
description: Extrae un Deployment Canvas del framework 7Cs desde una imagen (PNG o página de PDF) y emite su Canvas Object Model (COM) en JSON, con texto literal, bbox y trazabilidad por post-it. Las diez capas del stack van en orden fijo. Copia, no interpreta. Úsalo cuando haya que leer un tablero cuyo título sea "Deployment Canvas". Triggers "extraer el deployment", "lee el tablero de despliegue", "COM del deployment canvas", "/7cs-deployment-extract".
---

# 7Cs · Deployment Canvas → COM

**Lee primero `../_shared/extraccion-com.md`.** Ahí está el esquema del COM, el esquema de
identificadores, el procedimiento de 8 pasos, los guardrails y los criterios de
aceptación. Este archivo solo aporta lo que es propio de este canvas.

## Activación

`canvas == "deployment"`, determinado por el título impreso en la esquina superior
izquierda: **`Deployment Canvas`**.

Si el título es otro, detente y reporta. No proceses.

## Entradas

- `source` — ruta a un PNG, o a un PDF. Si es un PDF sin `#p<n>`, la página se resuelve
  desde `pipeline/com/{delivery_id}.indice.json`; ver el paso 0 del contrato común.
- `delivery_id` — opcional, por omisión `D1`.

## Vocabulario cerrado — 15 secciones

Las diez capas centrales van **en este orden**, que es el de la plantilla, de la unidad
desplegable hacia abajo hasta el fierro.

| # | Rótulo literal | Abrev. | Zona |
|---|---|---|---|
| 1 | `Environments` | `ENV` | columna izquierda, arriba |
| 2 | `Constraints` | `CON` | columna izquierda, abajo |
| 3 | `Bundles` | `BND` | capa 1 |
| 4 | `Middleware` | `MW` | capa 2 |
| 5 | `Runtime` | `RT` | capa 3 |
| 6 | `Orchestration & scheduling` | `ORC` | capa 4 |
| 7 | `Container runtimes` | `CRT` | capa 5 |
| 8 | `Operating systems` | `OS` | capa 6 |
| 9 | `Virtualization engines` | `VE` | capa 7 |
| 10 | `Cloud abstractions` | `CA` | capa 8 |
| 11 | `Hardware` | `HW` | capa 9 |
| 12 | `Locations` | `LOC` | capa 10 |
| 13 | `Networks` | `NET` | columna derecha |
| 14 | `Installation` | `INS` | columna derecha, arriba |
| 15 | `Operation` | `OPE` | columna derecha, abajo |

> Rótulos en plural que se suelen citar en singular: es `Networks`, `Container runtimes`,
> `Operating systems`, `Virtualization engines`, `Cloud abstractions`, `Locations`. Y la
> capa 4 es `Orchestration & scheduling`, con `scheduling` en minúscula.

## Geometría

```
┌────────────┬────────────────────────────────┬──────────┬──────────────┐
│ Environ-   │ Bundles                        │          │ Installation │
│ ments      ├────────────────────────────────┤          │              │
│            │ Middleware                     │          │              │
│            ├────────────────────────────────┤          │              │
│            │ Runtime                        │ Networks │              │
│            ├────────────────────────────────┤          │              │
│            │ Orchestration & scheduling     │          │              │
│            ├────────────────────────────────┤          │              │
│            │ Container runtimes             │          │              │
├────────────┼────────────────────────────────┤          ├──────────────┤
│ Cons-      │ Operating systems              │          │ Operation    │
│ traints    ├────────────────────────────────┤          │              │
│            │ Virtualization engines         │          │              │
│            ├────────────────────────────────┤          │              │
│            │ Cloud abstractions             │          │              │
│            ├────────────────────────────────┤          │              │
│            │ Hardware                       │          │              │
│            ├────────────────────────────────┤          │              │
│            │ Locations                      │          │              │
└────────────┴────────────────────────────────┴──────────┴──────────────┘
```

`Networks` es una columna alta: cualquier capa puede acceder a la red, por eso está al
costado y no como una fila más. Sus post-its pueden aparecer a cualquier altura.

**El error de lectura más probable de este canvas:** confundir capas vecinas del stack.
`Runtime` / `Container runtimes` y `Virtualization engines` / `Cloud abstractions` son
pares que la vista mezcla, sobre todo porque los post-its de una capa a veces se dibujan
desbordados hacia la de al lado. Ancla cada post-it a la caja cuyo rótulo tiene encima.

## Notas propias de este canvas

- La sección `Bundles` debería coincidir con el censo de bundles del Structural Canvas.
  **Ese cotejo no se hace acá**: se extrae lo que el tablero dice, aunque contradiga al
  Structural. La discrepancia es un hallazgo aguas abajo, y solo existe si el COM fue fiel.
- Capas vacías son normales y pueden ser coherentes con una restricción declarada (p. ej.
  `Cloud abstractions` vacío en un despliegue on-premise). Van a `empty_sections` sin
  interpretación.
- Un solo entorno declarado en `Environments` es frecuente. No es asunto del COM señalarlo.
- En este canvas los post-its de Miro suelen traer una etiqueta de autor minúscula en su
  esquina inferior izquierda. **No es parte del texto del post-it**: no se incluye en
  `text`.

## Salida

`pipeline/com/{delivery_id}.deployment.com.json`, con `instance: null`.
