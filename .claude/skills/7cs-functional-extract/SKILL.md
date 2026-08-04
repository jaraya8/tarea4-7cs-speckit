---
name: 7cs-functional-extract
description: Extrae un Functional Canvas del framework 7Cs desde una imagen (PNG o página de PDF) y emite su Canvas Object Model (COM) en JSON, con texto literal, bbox y trazabilidad por post-it. Hay una instancia por bundle, así que el skill itera y etiqueta cada COM con su bundle. Copia, no interpreta. Úsalo cuando haya que leer un tablero cuyo título sea "Functional Canvas". Triggers "extraer el functional", "lee el tablero funcional", "COM del functional canvas", "/7cs-functional-extract".
---

# 7Cs · Functional Canvas → COM

**Lee primero `../_shared/extraccion-com.md`.** Ahí está el esquema del COM, el esquema de
identificadores, el procedimiento de 8 pasos, los guardrails y los criterios de
aceptación. Este archivo solo aporta lo que es propio de este canvas.

## Activación

`canvas == "functional"`, determinado por el título impreso en la esquina superior
izquierda: **`Functional Canvas`**.

Si el título es otro, detente y reporta. No proceses.

## Entradas

- `source` — ruta a un PNG, o a un PDF. Si es un PDF sin `#p<n>`, las páginas se resuelven
  desde `pipeline/com/{delivery_id}.indice.json`; ver el paso 0 del contrato común. Este es el único
  canvas donde el índice puede devolver **varias** páginas: son `functional_count`, y se
  procesan una por invocación.
- `delivery_id` — opcional, por omisión `D1`.
- `instance` — opcional. Tag corto del bundle que describe este canvas.

## Este canvas es el único que se repite

Hay **un Functional Canvas por bundle de interés**, así que una entrega trae N. El skill
procesa **uno por invocación** y nunca promedia ni fusiona dos. Si recibe un PDF con
varias páginas de Functional, itera: una corrida y un COM por página.

### Cómo determinar `instance`

En este orden, la primera que resuelva:

1. El parámetro `instance`, si viene dado.
2. El campo `instance` que trae el índice para esta página, si `7cs-canvas-ingest` lo pudo
   leer.
3. El campo `Canvas` de la cabecera del tablero, si está lleno.
4. El bundle nombrado en la sección `Bundles & components`, si hay uno solo que sea
   claramente el sujeto del canvas.
5. Si ninguna resuelve: usa `p<n>` (el número de página o un correlativo), y **registra
   una nota** de que la instancia no está declarada en el tablero.

Nunca inventes un nombre de bundle descriptivo. El tag va normalizado a minúsculas y
guiones (`api-backend`, `etl`, `fiados`).

Los identificadores de sticky llevan la instancia intercalada:
`{delivery_id}-{instance}-{ABREV}-{nn}`. Sin ese prefijo, dos bundles que tocan la misma
entidad producen post-its indistinguibles aguas abajo.

## Vocabulario cerrado — 16 secciones

| # | Rótulo literal | Abrev. | Zona |
|---|---|---|---|
| 1 | `Bundles & components` | `BC` | columna izquierda, arriba |
| 2 | `Constraints` | `CON` | columna izquierda, abajo |
| 3 | `User inputs` | `UIN` | entradas |
| 4 | `UI-processing inputs` | `UPI` | entradas |
| 5 | `API inputs` | `AIN` | entradas |
| 6 | `Data imports` | `DIM` | entradas |
| 7 | `Event handlers` | `EH` | entradas |
| 8 | `Data objects` | `DO` | centro |
| 9 | `User visualizations, reports & notifications` | `UVR` | salidas |
| 10 | `UI-processing outputs` | `UPO` | salidas |
| 11 | `API outputs` | `AOUT` | salidas |
| 12 | `Data exports` | `DEX` | salidas |
| 13 | `Event triggers` | `ET` | salidas |
| 14 | `Helpers` | `HLP` | banda inferior |
| 15 | `Jobs` | `JOB` | banda inferior |
| 16 | `Technology stack` | `TST` | columna derecha |

## Geometría

```
┌──────────┬─────────────────┬──────────┬─────────────────────────┬──────────┐
│ Bundles  │ User inputs     │          │ User visualizations,    │ Techno-  │
│ &        ├─────────────────┤          │ reports & notifications │ logy     │
│ compo-   │ UI-processing   │  Data    ├─────────────────────────┤ stack    │
│ nents    │ inputs          │  objects │ UI-processing outputs   │          │
│          ├─────────────────┤          ├─────────────────────────┤          │
│          │ API inputs      │          │ API outputs             │          │
├──────────┼─────────────────┤          ├─────────────────────────┤          │
│ Cons-    │ Data imports    │          │ Data exports            │          │
│ traints  ├─────────────────┤          ├─────────────────────────┤          │
│          │ Event handlers  │          │ Event triggers          │          │
│          ├─────────────────┴──────────┼─────────────────────────┴──────────┤
│          │ Helpers                    │ Jobs                               │
└──────────┴────────────────────────────┴────────────────────────────────────┘
        ← entradas                             salidas →
```

**El error de lectura más probable de este canvas, y de largo:** los pares de entrada y
salida tienen nombres casi idénticos y están enfrentados a un lado y otro de *Data
objects*.

| Entrada (izquierda) | Salida (derecha) |
|---|---|
| `UI-processing inputs` | `UI-processing outputs` |
| `API inputs` | `API outputs` |
| `Data imports` | `Data exports` |
| `Event handlers` | `Event triggers` |
| `User inputs` | `User visualizations, reports & notifications` |

Cruzar cualquiera de estos cinco pares invierte la dirección del flujo y produce un COM
que valida y miente. **Antes de asignar cada post-it, confirma de qué lado de la columna
`Data objects` está.**

## Notas propias de este canvas

- `Data objects` es una columna alta y angosta al centro, no una banda. Sus post-its
  suelen estar dispersos verticalmente y con tamaños de fuente muy distintos; el tamaño no
  significa nada.
- Que `User inputs` y `UI-processing inputs` estén vacíos es **coherente**, no una
  omisión, cuando el canvas describe un bundle de backend sin interfaz humana. Van a
  `empty_sections` sin comentario.
- `Technology stack` y `Constraints` son secciones normales del COM. Que su contenido no
  pertenezca a una especificación se resuelve aguas abajo, no acá.

## Salida

`pipeline/com/{delivery_id}.functional.{instance}.com.json`, con `instance` poblado.
