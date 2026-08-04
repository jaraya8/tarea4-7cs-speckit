---
name: 7cs-business-context-extract
description: Extrae un Business Context Canvas del framework 7Cs desde una imagen (PNG o página de PDF) y emite su Canvas Object Model (COM) en JSON, con texto literal, bbox y trazabilidad por post-it. Copia, no interpreta. Úsalo cuando haya que leer un tablero cuyo título sea "Business Context Canvas". Triggers "extraer el business context", "lee el tablero de negocio", "COM del business canvas", "/7cs-business-context-extract".
---

# 7Cs · Business Context Canvas → COM

**Lee primero `../_shared/extraccion-com.md`.** Ahí está el esquema del COM, el esquema de
identificadores, el procedimiento de 8 pasos, los guardrails y los criterios de
aceptación. Este archivo solo aporta lo que es propio de este canvas.

## Activación

`canvas == "business_context"`, determinado por el título impreso en la esquina superior
izquierda del tablero: **`Business Context Canvas`**.

Si el título es otro, detente y reporta. No proceses.

## Entradas

- `source` — ruta a un PNG, o a un PDF. Si es un PDF sin `#p<n>`, la página se resuelve
  desde `pipeline/com/{delivery_id}.indice.json`; ver el paso 0 del contrato común.
- `delivery_id` — opcional, por omisión `D1`.

## Vocabulario cerrado — 10 secciones

En este orden. Los rótulos son literales de la plantilla 7Cs v1.1 June 2026.

| # | Rótulo literal | Abrev. |
|---|---|---|
| 1 | `Business products & services` | `BPS` |
| 2 | `Business units & actors` | `BUA` |
| 3 | `Business roles` | `BR` |
| 4 | `Business objects` | `BO` |
| 5 | `Business processes` | `BP` |
| 6 | `Business functions` | `BF` |
| 7 | `Business infrastructure & equipment` | `BIE` |
| 8 | `Business locations` | `BL` |
| 9 | `Business facilities` | `BFC` |
| 10 | `System's functional areas` | `SFA` |

## Geometría

Bandas horizontales apiladas. Tres de ellas se parten en dos columnas:

```
┌───────────────────────────────────────────────┐
│ Business products & services                  │  full width
├──────────────────────┬────────────────────────┤
│ Business units       │ Business roles         │
│ & actors             │                        │
├──────────────────────┼────────────────────────┤
│                      │ Business processes     │
│ Business objects     ├────────────────────────┤
│                      │ Business functions     │
├──────────────────────┴────────────────────────┤
│ Business infrastructure & equipment           │  full width
├──────────────────────┬────────────────────────┤
│ Business locations   │ Business facilities    │
├──────────────────────┴────────────────────────┤
│ System's functional areas                     │  full width
└───────────────────────────────────────────────┘
```

**El error de lectura más probable de este canvas:** la banda de *Business objects* tiene
UNA sección a la izquierda y DOS apiladas a la derecha (*processes* arriba, *functions*
abajo). Es fácil volcar los post-its de funciones dentro de procesos. Guíate por el
rótulo impreso de cada caja, no por la altura de la banda.

## Notas propias de este canvas

- Es frecuente que traiga **agrupadores** en *Business units & actors* (p. ej. un
  rectángulo `Público general` encerrando varios actores). Aplica §4 del contrato común.
- Este canvas describe el **negocio**, no el software. Eso no cambia nada para la
  extracción —igual se copia literal— pero explica por qué a veces sus post-its parecen
  redundar con otros tableros: no es tu problema resolverlo acá.
- *System's functional areas* es la única sección que habla del sistema. Suele tener pocos
  post-its y suele estar poblada; si está vacía, vale una nota.

## Salida

`pipeline/com/{delivery_id}.business_context.com.json`, con `instance: null`.
