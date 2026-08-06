// El puerto: lo unico que el caso de uso sabe del almacenamiento.
// Origen: decision D3 de research.md.
//
// Existe por una razon concreta y no por gusto arquitectonico: en este entorno no
// hay motor de base de datos, asi que sin el puerto no habria ninguna prueba
// ejecutable del comportamiento y "verificar" el corte se reduciria a leer el codigo.
//
// Los imports son `import type`: se borran al ejecutar, asi que este archivo no
// depende en tiempo de ejecucion de ningun otro.

import type { Vecino, DatosDelVecino } from '../dominio/vecino.ts'
import type { CuentaFiado } from '../dominio/cuenta-fiado.ts'
import type { Movimiento } from '../dominio/movimiento.ts'

/** Lo que hay que anotar. La fecha la fija el servidor, nunca quien llama (D5). */
export type CargoNuevo = {
  readonly monto: number
  readonly autor: string
  readonly fecha: Date
}

export type VecinoConCuenta = {
  readonly vecino: Vecino
  readonly cuenta: CuentaFiado
}

export type RegistroHecho = {
  readonly vecino: Vecino
  readonly cuenta: CuentaFiado
  readonly movimiento: Movimiento
}

export interface RepositorioFiados {
  /** El vecino cuya identidad —el par correo + telefono— coincide por completo (Q5.1). */
  buscarPorIdentidad(correo: string, telefono: string): Promise<VecinoConCuenta | null>

  /**
   * Las dos consultas que D6 exige para detectar la coincidencia PARCIAL. Van
   * separadas a proposito: son las que producen el rechazo con mensaje en lenguaje
   * llano, en vez de traducir el error de una restriccion del motor —que es la via
   * por la que se filtra la palabra "constraint" al usuario—.
   */
  buscarPorCorreo(correo: string): Promise<Vecino | null>
  buscarPorTelefono(telefono: string): Promise<Vecino | null>

  /**
   * Crea vecino, cuenta y primer movimiento EN UN SOLO ACTO DE TODO O NADA (Q5).
   * La transaccion es parte de la firma del puerto, no un detalle del adaptador:
   * es lo que hace verificable SC-003 —un registro rechazado no deja rastro—.
   */
  crearVecinoConPrimerFiado(datos: DatosDelVecino, cargo: CargoNuevo): Promise<RegistroHecho>

  /** Agrega el cargo a una cuenta que ya existe. No toca los datos del vecino (D7). */
  agregarCargo(cuenta: CuentaFiado, cargo: CargoNuevo): Promise<RegistroHecho>

  /** El saldo se calcula, nunca se lee de una columna (Q2). No existe tal columna. */
  saldoDe(cuentaId: string): Promise<number>
}
