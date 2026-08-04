# Contrato común de extracción — Canvas Object Model (COM)

SSOT del contrato que comparten los seis skills `7cs-*-extract`. Si una regla de esta
página cambia, cambia acá, no en los seis archivos.

Origen: *De canvas 7Cs a especificaciones ejecutables con Spec Kit* (DCC, Diploma de
Postítulo en Ingeniería de Software), pasos 2 y 3 y Fig. 3. Las extensiones al esquema
original están marcadas como tales.

---

## 1. Qué es el COM y qué no es

El COM es la representación literal de **un** tablero 7Cs como estructura de datos. Es la
única entrada de todo lo que viene después (mapeo a especificación, composición,
auditoría); ningún consumidor vuelve a mirar la imagen.

**Regla de oro: el COM no interpreta.** Copia texto literal y coordenadas. Toda
interpretación ocurre aguas abajo, donde queda registrada y es auditable.

Estos skills, en consecuencia, **no** producen requisitos, **no** redactan prosa, **no**
proponen arquitectura y **no** corrigen el tablero.

---

## 2. Esquema del COM

```json
{
  "source": "docs/canvasv1/business.png",
  "delivery_id": "D1",
  "canvas": "business_context",
  "instance": null,
  "template": "7Cs v1.1 June 2026",
  "header": {
    "system": null,
    "organization": null,
    "canvas": null,
    "version": null,
    "date": null
  },
  "sections": [
    {
      "name": "Business objects",
      "stickies": [
        {
          "id": "D1-BO-01",
          "text": "Venta diaria",
          "bbox": [52, 585, 183, 650],
          "parent": null
        }
      ]
    }
  ],
  "empty_sections": ["Business facilities"],
  "unreadable": [],
  "notes": []
}
```

### Campos

| Campo | Tipo | Regla |
|---|---|---|
| `source` | string | Ruta del archivo leído. Para PDF, sufijo `#p<n>` con el número de página. |
| `delivery_id` | string | Identificador de la entrega. Parámetro de entrada; si no se entrega, `D1`. *(extensión)* |
| `canvas` | enum | `business_context` · `architectural_context` · `system_context` · `structural` · `functional` · `deployment` |
| `instance` | string \| null | Solo para `functional`: identifica de qué bundle es este canvas. `null` en los demás. *(extensión)* |
| `template` | string | Versión leída en el pie del tablero. Se espera `7Cs v1.1 June 2026`. |
| `header` | objeto | Los cinco campos literales de la cabecera. Vacío → `null`. |
| `sections[]` | array | Solo las secciones **con** post-its, en el orden fijo del vocabulario. |
| `sections[].name` | string | Rótulo literal del vocabulario cerrado. Nunca parafraseado. |
| `stickies[].id` | string | Ver §3. Único dentro del COM. |
| `stickies[].text` | string | Texto literal del post-it, con sus saltos de línea colapsados a espacio. |
| `stickies[].bbox` | `[x1,y1,x2,y2]` | Píxeles de la imagen origen, origen arriba-izquierda. Es la evidencia citable. |
| `stickies[].parent` | string \| null | Rótulo literal del agrupador que encierra al post-it (§4). |
| `empty_sections[]` | string[] | Secciones del vocabulario sin ningún post-it. |
| `unreadable[]` | objeto[] | Post-its detectados cuyo texto no se pudo leer con confianza. *(extensión)* |
| `notes[]` | string[] | Observaciones de procedencia y anomalías. No son interpretación del contenido. |

`unreadable[]` usa `{ "section": string, "bbox": [x1,y1,x2,y2], "reason": string }`.

Existe porque la lectura es visual: el documento fuente advierte que en el corpus
original el texto chico mide 12–14 px. **Adivinar es peor que declarar ilegible**: un
post-it en `unreadable` es una pregunta; un post-it inventado es un error silencioso que
se propaga hasta el código.

---

## 3. Esquema de identificadores

```
{delivery_id}-{ABREV_SECCIÓN}-{nn}
```

- `nn` es correlativo **por sección**, con dos dígitos, partiendo en `01`.
- El orden es de lectura dentro de la sección: izquierda a derecha, luego arriba a abajo.
- La abreviatura de cada sección la fija la tabla de vocabulario de cada skill.

Para `functional`, que tiene N instancias por entrega (una por bundle), se intercala el
tag de instancia:

```
{delivery_id}-{instance}-{ABREV_SECCIÓN}-{nn}
```

> **Nota de resolución.** El documento fuente usa dos convenciones distintas: `E1-BO-01`
> (correlativo por sección) y `E1-SCC-14` (correlativo por canvas). Se adopta la primera,
> que es la mayoritaria en sus ejemplos y la única estable si se agrega un post-it en
> medio del tablero.

---

## 4. Agrupadores

Un agrupador es un rectángulo con borde que encierra varios post-its bajo un rótulo
suelto (p. ej. `Público general` dentro de *Business units & actors*). Codifica una
relación de composición que se pierde si solo se leen los textos.

Cada post-it encerrado lleva en `parent` el **rótulo literal** del agrupador. El
agrupador en sí no genera un sticky.

Si hay una agrupación evidente por proximidad pero **sin** rectángulo ni rótulo, no se
infiere: se deja `parent: null` y se registra una nota.

---

## 5. Procedimiento

0. **Resolver la página.** Según la forma de `source`:

   | `source` | Qué hacer |
   |---|---|
   | Un PNG | Usar esa imagen. No hace falta índice |
   | Un PDF con `#p<n>` | Usar esa página |
   | Un PDF **sin** `#p<n>` | Leer `pipeline/com/{delivery_id}.indice.json` y tomar la página cuyo `canvas` es el de este skill |

   Si `source` es un PDF sin `#p<n>` y **no existe el índice**, detenerse y pedir que se
   corra `7cs-canvas-ingest` primero. **No escanear el PDF por cuenta propia**: el ruteo
   está centralizado a propósito, para que la clasificación de páginas sea un artefacto
   único, revisable y compartido por los seis skills.

   Si el índice no registra ninguna página con el canvas de este skill, detenerse y
   reportarlo: la entrega no trae ese tablero. Es un hallazgo, no un error del skill.

   *(extensión: el documento fuente no contempla este paso.)*

1. **Verificar el tipo de canvas.** Leer el título en la esquina superior izquierda. Si
   no corresponde al canvas de este skill, **detenerse** y reportarlo. No procesar.

   Esta verificación se hace **siempre**, incluso cuando la página vino del índice. El
   índice rutea; el skill confirma. Si el índice dijo una cosa y el título dice otra, manda
   el título y hay que reindexar.
2. **Leer la cabecera** (System · Organization · Canvas · Version · Date). Los vacíos van
   como `null` y agregan una nota de procedencia: la cabecera vacía es un dato, no un
   descuido a completar.
3. **Leer el pie.** Confirmar `v1.1 June 2026`. Si difiere, registrarlo en `notes`: el
   vocabulario cerrado puede no aplicar y hay que confirmarlo con una persona.
4. **Recorrer las secciones en el orden fijo** del vocabulario de este skill, guiándose
   por los **rótulos impresos**, no por posiciones absolutas.
5. **Por cada sección**, listar sus post-its en orden de lectura: copiar el texto
   literal, registrar el bbox y asignar el ID.
6. **Resolver agrupadores** según §4.
7. **Secciones sin post-its** → `empty_sections`.
8. **Emitir el COM** y nada más.

### Salida

Escribir `pipeline/com/{delivery_id}.{canvas}[.{instance}].com.json`, e informar en el chat un
resumen de una línea por sección: nombre, número de post-its, y el total de secciones
vacías, ilegibles y notas.

**La ruta es relativa a la raíz del repositorio, no al directorio del archivo de origen.**
Todos los COM de todas las entregas conviven en un único `pipeline/com/`, distinguidos por su
`delivery_id`. Una entrega puede mezclar orígenes —unos PNG sueltos y un PDF— y los
consumidores aguas abajo tienen que encontrarlos en un solo lugar. El origen no se pierde:
queda en el campo `source` de cada COM.

---

## 6. Guardrails

Prohibiciones. Ninguna admite excepción por conveniencia.

- **Prohibido inventar.** Ni post-its, ni secciones, ni texto, ni valores de cabecera.
- **Prohibido normalizar.** No corregir ortografía, no expandir abreviaturas, no traducir,
  no reordenar palabras, no completar frases truncadas. Si el tablero dice
  `Selección/búsq ueda de vecino`, eso es lo que va.
- **Prohibido fusionar o dividir.** Un post-it del tablero es exactamente un sticky del
  COM.
- **Prohibido interpretar el color.** No es señal semántica en este corpus y no se
  registra.
- **Prohibido inferir importancia del tamaño de fuente.** Miro lo ajusta solo; no
  significa nada.
- **Prohibido forzar un rótulo al vocabulario.** Si una sección aparece con un nombre que
  no está en la tabla, no se mapea "al más parecido": se registra en `notes` y se pide
  confirmación humana.
- **Prohibido rellenar una sección vacía.** Vacío y "No aplica" no son lo mismo: si el
  tablero tiene un post-it que dice "No aplica", ese post-it se registra como sticky; si
  no hay nada, la sección va a `empty_sections`.
- **Prohibido adivinar texto ilegible.** Va a `unreadable`.

---

## 7. Criterios de aceptación

La corrida es inválida si alguno falla:

1. `sections[].name` ∪ `empty_sections` == el vocabulario completo del canvas, sin
   sobrantes ni faltantes, con el número exacto de secciones que declara el skill.
2. Todo sticky tiene `id`, `text` no vacío y `bbox` de cuatro enteros.
3. Los `id` son únicos dentro del COM.
4. `canvas` coincide con el título leído en el paso 1.
5. El JSON es válido y parsea.

Si falla 1 o 4, no se emite el archivo: se reporta el problema.

---

## 8. Alcance

Estos seis skills cubren la **lectura de un tablero**. Alrededor de ellos:

- **Antes**, y solo si la entrada es un PDF con varios tableros: `7cs-canvas-ingest`, que
  emite el índice `página → canvas` que el paso 0 consume.
- **Después**, los seis skills de **mapeo** sección → destino de especificación, más
  `7cs-spec-compose` (composición del prompt) y `7cs-spec-audit` (métricas C, A, T, V).
- **Fuera de todo**, el **Automation Canvas (7)**, que no existe en el corpus ni tiene
  plantilla conocida.
