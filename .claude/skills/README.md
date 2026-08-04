# Skills de este proyecto

Cada skill es un directorio con un `SKILL.md` dentro:

```
.claude/skills/
  mi-skill/
    SKILL.md          # obligatorio
    references/       # opcional: material que se carga solo cuando hace falta
    scripts/          # opcional
```

El nombre del directorio es el que se usa como `/mi-skill`.

## Formato de SKILL.md

```markdown
---
name: mi-skill
description: Qué hace y CUÁNDO usarlo. Este texto es lo único que Claude ve
  antes de decidir si carga el skill, así que incluye los triggers explícitos.
  Triggers: 'frase 1', 'frase 2', '/mi-skill'.
allowed-tools: Read, Grep, Glob, Bash   # opcional; sin esta línea hereda todas
---

# Mi skill

Instrucciones en imperativo, dirigidas a Claude.
```

## Convenciones

- `name` en kebab-case y **igual** al nombre del directorio.
- La `description` decide si el skill se activa: describe el *cuándo*, no solo el *qué*,
  y lista los triggers literales.
- Mantén el `SKILL.md` corto. Lo extenso va en `references/*.md` y se referencia desde
  el cuerpo, para que se cargue bajo demanda.
- Este README **no** es un skill (no se llama `SKILL.md`), así que no se descubre.

## Qué hay acá

- `7cs-canvas-ingest/` — indexa un PDF con varios tableros. Solo si la entrada es un PDF.
- `7cs-*-extract/` (6) — leen un tablero 7Cs y emiten su COM.
- `7cs-*-map/` (6) — convierten un COM en un fragmento de especificación.
- `7cs-spec-compose/` y `7cs-spec-audit/` — cierre del pipeline: prompts y métricas.
- `_shared/` — los dos contratos comunes (`extraccion-com.md` y `mapeo-spec.md`). No tiene
  `SKILL.md`, así que no se descubre como skill.
- `speckit-*/` (10) — los que instaló `specify init`. No editar a mano: los regenera
  `specify` al actualizar.

El índice del pipeline 7Cs, su orden de ejecución y sus decisiones de diseño están en
[`7cs-README.md`](7cs-README.md).

## Nota

`.claude/skills/` es la única ruta de descubrimiento de Claude Code en este proyecto. Un
directorio sin `SKILL.md` dentro se ignora, y este README tampoco se descubre.
