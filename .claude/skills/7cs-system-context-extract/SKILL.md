---
name: 7cs-system-context-extract
description: Extrae un System Context Canvas del framework 7Cs desde una imagen (PNG o página de PDF) y emite su Canvas Object Model (COM) en JSON, con texto literal, bbox y trazabilidad por post-it. Es una matriz 4x4 de contrapartes por interfaces. Copia, no interpreta. Úsalo cuando haya que leer un tablero cuyo título sea "System Context Canvas". Triggers "extraer el system context", "lee el tablero de contexto del sistema", "COM del system canvas", "/7cs-system-context-extract".
---

# 7Cs · System Context Canvas → COM

**Lee primero `../_shared/extraccion-com.md`.** Ahí está el esquema del COM, el esquema de
identificadores, el procedimiento de 8 pasos, los guardrails y los criterios de
aceptación. Este archivo solo aporta lo que es propio de este canvas.

## Activación

`canvas == "system_context"`, determinado por el título impreso en la esquina superior
izquierda: **`System Context Canvas`**.

Si el título es otro, detente y reporta. No proceses.

## Entradas

- `source` — ruta a un PNG, o a un PDF. Si es un PDF sin `#p<n>`, la página se resuelve
  desde `pipeline/com/{delivery_id}.indice.json`; ver el paso 0 del contrato común.
- `delivery_id` — opcional, por omisión `D1`.

## Vocabulario cerrado — 16 secciones

Matriz de 4 filas (clase de contraparte) × 4 columnas. Recorrer **fila por fila**, de
izquierda a derecha.

| # | Rótulo literal | Abrev. | Fila | Columna |
|---|---|---|---|---|
| 1 | `Source users` | `SU` | users | origen |
| 2 | `User data input interfaces` | `UII` | users | interfaz de entrada |
| 3 | `User data output interfaces` | `UOI` | users | interfaz de salida |
| 4 | `Target users` | `TU` | users | destino |
| 5 | `Source systems` | `SS` | systems | origen |
| 6 | `System data input interfaces` | `SII` | systems | interfaz de entrada |
| 7 | `System data output interfaces` | `SOI` | systems | interfaz de salida |
| 8 | `Target systems` | `TS` | systems | destino |
| 9 | `Source repositories` | `SR` | repositories | origen |
| 10 | `Repository data input interfaces` | `RII` | repositories | interfaz de entrada |
| 11 | `Repository data output interfaces` | `ROI` | repositories | interfaz de salida |
| 12 | `Target repositories` | `TR` | repositories | destino |
| 13 | `Source devices` | `SD` | devices | origen |
| 14 | `Device data input interfaces` | `DII` | devices | interfaz de entrada |
| 15 | `Device data output interfaces` | `DOI` | devices | interfaz de salida |
| 16 | `Target devices` | `TD` | devices | destino |

## Geometría

```
              origen          entrada           salida          destino
           ┌──────────────┬──────────────┬──────────────┬──────────────┐
users      │ Source users │ User data    │ User data    │ Target users │
           │              │ input if     │ output if    │              │
           ├──────────────┼──────────────┼──────────────┼──────────────┤
systems    │ Source       │ System data  │ System data  │ Target       │
           │ systems      │ input if     │ output if    │ systems      │
           ├──────────────┼──────────────┼──────────────┼──────────────┤
repos      │ Source       │ Repository   │ Repository   │ Target       │
           │ repositories │ data input   │ data output  │ repositories │
           ├──────────────┼──────────────┼──────────────┼──────────────┤
devices    │ Source       │ Device data  │ Device data  │ Target       │
           │ devices      │ input if     │ output if    │ devices      │
           └──────────────┴──────────────┴──────────────┴──────────────┘
             ←──────────────── el dato fluye hacia la derecha ────────────→
```

**El error de lectura más probable de este canvas:** confundir la columna 2 (*input*) con
la 3 (*output*). Los rótulos difieren en una sola palabra y las cajas son del mismo
tamaño. Verifica siempre la posición horizontal antes de asignar.

**Segundo error probable:** dar por duplicado a un mismo actor que aparece en la columna 1
y en la 4. No lo es. Un actor que entrega y recibe datos tiene que estar en ambas: son dos
post-its distintos con dos IDs distintos.

## Notas propias de este canvas

- **Las filas vacías son significativas.** Es normal y frecuente que las cuatro celdas de
  *repositories* o de *devices* estén vacías; eso puede ser una decisión de alcance
  deliberada. Van a `empty_sections` sin comentario interpretativo.
- Cuidado con la diferencia entre celda **vacía** y celda con un post-it que **dice** "No
  aplica". La segunda es un sticky normal, con su texto literal. La distinción es
  justamente lo que permite después separar decisión de omisión.
- Puede traer **agrupadores** en *Source users* y *Target users*. Aplica §4.
- Una fila con contraparte pero sin interfaz (o al revés) es una anomalía relevante aguas
  abajo. Acá no se marca como error: se extrae tal cual y el desbalance queda visible en
  el COM.

## Salida

`pipeline/com/{delivery_id}.system_context.com.json`, con `instance: null`.
