---
name: 7cs-structural-extract
description: Extrae un Structural Canvas del framework 7Cs desde una imagen (PNG o página de PDF) y emite su Canvas Object Model (COM) en JSON, con texto literal, bbox y trazabilidad por post-it. Es una matriz de 5 capas de bundles por 3 columnas, más Constraints. Copia, no interpreta. Úsalo cuando haya que leer un tablero cuyo título sea "Structural Canvas". Triggers "extraer el structural", "lee el tablero estructural", "COM del structural canvas", "censo de bundles", "/7cs-structural-extract".
---

# 7Cs · Structural Canvas → COM

**Lee primero `../_shared/extraccion-com.md`.** Ahí está el esquema del COM, el esquema de
identificadores, el procedimiento de 8 pasos, los guardrails y los criterios de
aceptación. Este archivo solo aporta lo que es propio de este canvas.

## Activación

`canvas == "structural"`, determinado por el título impreso en la esquina superior
izquierda: **`Structural Canvas`**.

Si el título es otro, detente y reporta. No proceses.

## Entradas

- `source` — ruta a un PNG, o a un PDF. Si es un PDF sin `#p<n>`, la página se resuelve
  desde `pipeline/com/{delivery_id}.indice.json`; ver el paso 0 del contrato común.
- `delivery_id` — opcional, por omisión `D1`.

## Vocabulario cerrado — 16 secciones

Matriz de 5 filas (capa de bundle) × 3 columnas, más `Constraints` a lo ancho. Recorrer
**fila por fila**, de izquierda a derecha.

| # | Rótulo literal | Abrev. |
|---|---|---|
| 1 | `Data input interfaces to frontend bundles` | `FIN` |
| 2 | `Frontend bundles` | `FE` |
| 3 | `Data output interfaces from frontend bundles` | `FOUT` |
| 4 | `Data input interfaces to backend bundles` | `BIN` |
| 5 | `Backend bundles` | `BE` |
| 6 | `Data output interfaces from backend bundles` | `BOUT` |
| 7 | `Data input interfaces to repository bundles` | `RIN` |
| 8 | `Repository bundles` | `RE` |
| 9 | `Data output interfaces from repository bundles` | `ROUT` |
| 10 | `Data input interfaces to platform & infrastructure bundles` | `PIN` |
| 11 | `Platform & Infrastructure bundles` | `PL` |
| 12 | `Data output interfaces from platform & infrastructure bundles` | `POUT` |
| 13 | `Data input interfaces to device bundles` | `DIN` |
| 14 | `Device bundles` | `DV` |
| 15 | `Data output interfaces from device bundles` | `DOUT` |
| 16 | `Constraints` | `CON` |

> La plantilla capitaliza la fila central como `Platform & Infrastructure bundles` pero
> escribe `platform & infrastructure bundles` en minúscula dentro de los rótulos de
> interfaz. No unifiques: copia el literal de esta tabla.

## Geometría

```
       ┌─────────────────┬──────────────────┬─────────────────┐
front  │ Data input      │ Frontend         │ Data output     │
       │ interfaces to…  │ bundles          │ interfaces from…│
       ├─────────────────┼──────────────────┼─────────────────┤
back   │ …to backend     │ Backend bundles  │ …from backend   │
       ├─────────────────┼──────────────────┼─────────────────┤
repo   │ …to repository  │ Repository       │ …from repository│
       ├─────────────────┼──────────────────┼─────────────────┤
plat   │ …to platform &  │ Platform &       │ …from platform &│
       │ infrastructure  │ Infrastructure   │ infrastructure  │
       ├─────────────────┼──────────────────┼─────────────────┤
device │ …to device      │ Device bundles   │ …from device    │
       ├─────────────────┴──────────────────┴─────────────────┤
       │ Constraints                                          │
       └──────────────────────────────────────────────────────┘
```

**El error de lectura más probable de este canvas:** los rótulos de las columnas 1 y 3
difieren solo en `to … bundles` / `from … bundles` y son largos, así que la vista tiende a
saltárselos. La columna del medio son los **bundles**; las laterales son **interfaces**.
Confirma la posición horizontal en cada fila.

## Notas propias de este canvas

- La columna central de las cinco filas es el **censo de bundles** de la entrega. Es el
  dato que después se coteja contra el Deployment y contra cuántos Functional Canvas
  deberían existir. Extráela con especial cuidado: un bundle que se pierde acá se pierde
  en toda la cadena.
- Una fila de bundles vacía suele ser una decisión ("no hay software desplegado en
  dispositivo"), no un olvido. Va a `empty_sections` sin comentario.
- `Constraints` es una banda a lo ancho al pie, dentro del tablero. No la confundas con el
  pie de licencia de la plantilla, que está fuera del área de secciones y no se extrae.

## Salida

`pipeline/com/{delivery_id}.structural.com.json`, con `instance: null`.
