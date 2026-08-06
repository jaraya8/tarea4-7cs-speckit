// Cuenta de Fiado — la deuda de un vecino como cuenta corriente.
// ← D1-fiados-cobranza-DO-01 · "Cuenta de Fiado vecino, saldo, historial"
// Una por vecino y saldo derivado: Q2. Identificador: D8.

import { randomUUID } from 'node:crypto'

import type { Movimiento } from './movimiento.ts'

/**
 * Dos campos, y la ausencia del tercero es la decision.
 *
 * NO existe un campo `saldo`. Si no se puede almacenar, no puede quedar
 * desincronizado de su historial, y SC-002 —cero diferencias— se cumple por
 * construccion en vez de por disciplina de programacion. Es tambien lo que sostiene
 * el principio IV: no pueden existir dos verdades sobre cuanto debe un vecino.
 *
 * El "historial" que nombra el tablero tampoco es un campo: es la coleccion de
 * movimientos de la cuenta.
 */
export type CuentaFiado = {
  readonly id: string
  readonly vecinoId: string
}

export function crearCuenta(vecinoId: string): CuentaFiado {
  return { id: randomUUID(), vecinoId }
}

/**
 * La unica forma en que el saldo existe: la suma de los movimientos de tipo `deuda`
 * menos la de los de tipo `abono` (Q2).
 *
 * En este corte solo se producen movimientos de tipo `deuda`. El `abono` resta acá
 * igual, porque es el que le da el signo a cada termino de la suma, y omitirlo
 * dejaria la regla a medias esperando a un requisito que esta fuera de alcance.
 */
export function calcularSaldo(movimientos: readonly Movimiento[]): number {
  return movimientos.reduce(
    (saldo, movimiento) => saldo + (movimiento.tipo === 'deuda' ? movimiento.monto : -movimiento.monto),
    0,
  )
}
