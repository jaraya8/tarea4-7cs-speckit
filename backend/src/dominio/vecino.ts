// Vecino / Cliente — la persona a la que se fia.
// ← D1-fiados-cobranza-DO-03 · "Vecino / Cliente identificación y contacto"
// Atributos y obligatoriedad: Q1. Identidad: Q5.1. Identificador: D8.

import { randomUUID } from 'node:crypto'

import { rechazos } from './errores.ts'

export type Vecino = {
  readonly id: string
  readonly nombre: string
  readonly telefono: string
  readonly correo: string
  readonly direccion?: string
}

export type DatosDelVecino = {
  readonly nombre: string
  readonly telefono: string
  readonly correo: string
  readonly direccion?: string
}

/** La identidad del vecino: el par correo + telefono (Q5.1). */
export type Identidad = {
  readonly correo: string
  readonly telefono: string
}

function limpiar(valor: unknown): string {
  return typeof valor === 'string' ? valor.trim() : ''
}

/**
 * Comprueba los tres obligatorios de Q1 y devuelve los datos ya limpios.
 *
 * Quitar los espacios no es una regla nueva: es la misma que el esquema sostiene
 * con `CHECK (btrim(nombre) <> '')`. Guardar el valor sin limpiar dejaria que
 * " rosa@correo.cl " y "rosa@correo.cl" fueran dos vecinos distintos.
 *
 * Lo que NO hace, y hay que decirlo: no normaliza mayusculas ni minusculas del
 * correo. Ningun post-it ni ninguna de las cinco dudas cerradas lo declara, y
 * decidirlo aca seria resolver por omision lo que la constitucion manda preguntar.
 * Consecuencia: "Rosa@correo.cl" y "rosa@correo.cl" son hoy dos vecinos distintos.
 */
export function validarDatosDelVecino(bruto: unknown): DatosDelVecino {
  const fuente = (typeof bruto === 'object' && bruto !== null ? bruto : {}) as Record<string, unknown>

  const nombre = limpiar(fuente['nombre'])
  if (nombre === '') throw rechazos.faltaNombre()

  const telefono = limpiar(fuente['telefono'])
  if (telefono === '') throw rechazos.faltaTelefono()

  const correo = limpiar(fuente['correo'])
  if (correo === '') throw rechazos.faltaCorreo()

  const direccion = limpiar(fuente['direccion'])

  return { nombre, telefono, correo, direccion: direccion === '' ? undefined : direccion }
}

export function crearVecino(datos: DatosDelVecino): Vecino {
  return { id: randomUUID(), ...datos }
}

/** Dos registros con el par (correo, telefono) identico son el mismo vecino (Q5.1). */
export function mismaIdentidad(uno: Identidad, otro: Identidad): boolean {
  return uno.correo === otro.correo && uno.telefono === otro.telefono
}
