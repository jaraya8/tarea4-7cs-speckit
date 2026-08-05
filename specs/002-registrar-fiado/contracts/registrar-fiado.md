# Contrato · Registrar fiado

Único punto de entrada del corte. Implementa `FR-API-018` —recepción por contrato— y dispara
`FR-API-022` —crear o actualizar la cuenta—.

**Traza:** `D1-fiados-cobranza-AIN-01` · "Registrar fiado vecino + monto (desde el frontend)" y
`D1-fiados-cobranza-EH-01` · "Al registrar fiado crea/actualiza la cuenta".

El estilo de contrato —**API REST**— es dado por el tablero, no elegido acá.

```text
POST /fiados
```

## Entrada

```json
{
  "vecino": {
    "nombre": "Rosa Pérez",
    "telefono": "+56911111111",
    "correo": "rosa@correo.cl",
    "direccion": "Los Aromos 123"
  },
  "monto": 5000,
  "autor": "dueño"
}
```

| Campo | Obligatorio | Regla |
|---|---|---|
| `vecino.nombre` | **sí** | no vacío (`Q1`) |
| `vecino.telefono` | **sí** | no vacío (`Q1`) |
| `vecino.correo` | **sí** | no vacío (`Q1`) |
| `vecino.direccion` | no | (`Q1`) |
| `monto` | **sí** | entero mayor que cero, en pesos, **sin tope** (`Q4`, `D4`) |
| `autor` | **sí** | se registra tal cual, no se verifica (`Q3`) |

**No se acepta la fecha**: la fija el servidor (`D5`). **No se acepta un identificador de vecino**:
la identidad se resuelve por el par correo + teléfono (`Q5.1`).

## Respuesta cuando se acepta · `201`

```json
{
  "fiado": {
    "id": "6f2a...",
    "monto": 5000,
    "fecha": "2026-08-04T14:32:10.000Z",
    "tipo": "deuda"
  },
  "vecino": { "id": "9c81...", "nombre": "Rosa Pérez", "creado": true },
  "cuenta": { "id": "4be0...", "saldo": 5000 }
}
```

`vecino.creado` distingue los dos caminos de `Q5`: `true` cuando el vecino se creó en esta misma
operación, `false` cuando ya estaba registrado y solo se le agregó el movimiento.

`cuenta.saldo` es **calculado**, nunca leído de una columna (`Q2`).

## Respuestas cuando se rechaza

Todo rechazo cumple dos condiciones, y las pruebas las verifican:

1. **Cero efectos.** Ni vecino, ni cuenta, ni movimiento, ni saldo alterado (`SC-003`, `Q4`).
2. **Mensaje en lenguaje llano**, sin una sola palabra técnica (principio VII de la constitución).

### Dato faltante o inválido · `400`

```json
{ "mensaje": "Falta el correo del vecino.", "dato": "vecino.correo" }
```

| Causa | `mensaje` |
|---|---|
| Falta el nombre | `Falta el nombre del vecino.` |
| Falta el teléfono | `Falta el teléfono del vecino.` |
| Falta el correo | `Falta el correo del vecino.` |
| Falta el autor | `Falta indicar quién registra el fiado.` |
| Monto cero o negativo | `El monto tiene que ser mayor que cero.` |
| Monto que no es un número | `El monto tiene que ser un número.` |
| Monto con decimales | `El monto tiene que ser un número entero de pesos.` |

`dato` nombra el campo para que el frontend pueda marcarlo. **`mensaje` es lo único pensado para
mostrarse a una persona**, y es lo que la compuerta del principio VII revisa.

### Conflicto de identidad · `409`

Coincidencia parcial: el teléfono corresponde a un vecino ya registrado y el correo no, o al revés
(`Q5.1`).

```json
{
  "mensaje": "Ya hay un vecino registrado con ese teléfono, pero con otro correo. Revisa los datos.",
  "dato": "vecino.correo"
}
```

| Causa | `mensaje` |
|---|---|
| Mismo teléfono, otro correo | `Ya hay un vecino registrado con ese teléfono, pero con otro correo. Revisa los datos.` |
| Mismo correo, otro teléfono | `Ya hay un vecino registrado con ese correo, pero con otro teléfono. Revisa los datos.` |

**Este rechazo es la decisión derivada de la sesión, no una respuesta del patrocinador**, y está
marcada como vetable en el spec. La alternativa —crear un segundo vecino— partiría la deuda de una
persona en dos registros.

## Los ocho escenarios del spec, contra este contrato

| # | Escenario | Resultado esperado |
|---|---|---|
| 1 | Vecino identificado y monto válido | `201`, deuda a su nombre |
| 2 | Vecino no registrado | `201`, `vecino.creado: true`, `saldo` = monto |
| 3 | Vecino con deuda vigente, otro fiado | `201`, `saldo` = suma de sus movimientos |
| 4 | Correo y teléfono coinciden con uno registrado | `201`, `vecino.creado: false`, **sin vecino nuevo** |
| 5 | Coincidencia parcial de identidad | `409`, cero efectos |
| 6 | Monto cero, negativo o no numérico | `400`, cero efectos |
| 7 | Falta nombre, teléfono o correo | `400`, cero efectos |
| 8 | Monto inusualmente alto pero válido | `201`, **sin advertencia**: no hay límite de crédito |

## Lo que este punto de entrada NO hace

No consulta saldos, no registra abonos, no prepara recordatorios, no calcula antigüedad de deuda, no
corrige datos de un vecino y no anula movimientos. Cada una de esas capacidades tiene su requisito en
la tabla de "Fuera" del spec, o —para corregir y anular— **ningún post-it que la declare**.
