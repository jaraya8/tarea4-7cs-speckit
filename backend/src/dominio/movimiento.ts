// Movimiento de deuda / Abono — cada cargo o pago contra la cuenta.
// ← D1-fiados-cobranza-DO-02 · "Movimiento de deuda / Abono"
// Atributos: Q3. Monto entero de pesos: D4. Fecha del servidor: D5. Reglas: Q4.

import { randomUUID } from 'node:crypto'

import { rechazos } from './errores.ts'
import type { CargoNuevo } from '../puertos/repositorio-fiados.ts'

/** Los dos valores que NOMBRA el tablero. No se inventan otros (principio V). */
export type TipoDeMovimiento = 'deuda' | 'abono'

export type Movimiento = {
  readonly id: string
  readonly cuentaId: string
  readonly monto: number
  readonly fecha: Date
  readonly tipo: TipoDeMovimiento
  readonly autor: string
}

/**
 * Monto entero de pesos, mayor que cero (Q4, D4).
 *
 * El orden de las comprobaciones importa: un decimal es un decimal aunque sea
 * negativo, asi que -1,5 responde "tiene que ser un número entero de pesos" y no
 * "mayor que cero".
 *
 * NO hay tope superior, y esa ausencia es tan deliberada como el resto: la politica
 * de fiado es del negocio y hoy es informal, asi que el sistema la registra sin
 * endurecerla (restriccion 1 de la constitucion). tests/constitucion.test.ts lo
 * comprueba registrando un monto absurdo y exigiendo que se acepte.
 */
export function validarMonto(bruto: unknown): number {
  if (typeof bruto !== 'number' || !Number.isFinite(bruto)) throw rechazos.montoNoNumerico()
  if (!Number.isInteger(bruto)) throw rechazos.montoConDecimales()
  if (bruto <= 0) throw rechazos.montoNoPositivo()

  return bruto
}

/**
 * El autor se registra TAL COMO LLEGA y no se verifica: la autenticacion y los
 * permisos por rol estan fuera de alcance (dudas 40 a 44 del sistema completo).
 * Queda como el dato que se recibio, no como una identidad probada (Q3).
 */
export function validarAutor(bruto: unknown): string {
  const autor = typeof bruto === 'string' ? bruto.trim() : ''
  if (autor === '') throw rechazos.faltaAutor()

  return autor
}

/**
 * Un cargo nace de tipo `deuda`: en este corte no se producen abonos.
 * El movimiento es inmutable —no hay modificacion ni anulacion (Q3)—, y la fecha
 * viene ya fijada por el servidor, nunca por quien llama (D5).
 */
export function crearCargo(cuentaId: string, cargo: CargoNuevo): Movimiento {
  return {
    id: randomUUID(),
    cuentaId,
    monto: cargo.monto,
    fecha: cargo.fecha,
    tipo: 'deuda',
    autor: cargo.autor,
  }
}
