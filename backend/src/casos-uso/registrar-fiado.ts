// Registrar un fiado. FR-API-018 y su manejador de evento FR-API-022.
//
// ← D1-fiados-cobranza-AIN-01 · "Registrar fiado vecino + monto (desde el frontend)"
// ← D1-fiados-cobranza-EH-01  · "Al registrar fiado crea/actualiza la cuenta"
//
// Es el unico punto de entrada de escritura del corte. No consulta saldos, no
// registra abonos, no prepara recordatorios, no calcula antiguedad de deuda, no
// corrige datos de un vecino y no anula movimientos.

import { validarDatosDelVecino } from '../dominio/vecino.ts'
import { validarMonto, validarAutor, type TipoDeMovimiento } from '../dominio/movimiento.ts'
import { rechazos } from '../dominio/errores.ts'
import type { RegistroHecho, RepositorioFiados } from '../puertos/repositorio-fiados.ts'

export type FiadoRegistrado = {
  readonly fiado: {
    readonly id: string
    readonly monto: number
    readonly fecha: string
    readonly tipo: TipoDeMovimiento
  }
  readonly vecino: {
    readonly id: string
    readonly nombre: string
    /** Distingue los dos caminos de Q5: se creo aca, o ya estaba registrado. */
    readonly creado: boolean
  }
  readonly cuenta: {
    readonly id: string
    /** Calculado, nunca leido de una columna (Q2). */
    readonly saldo: number
  }
}

export type RegistrarFiado = (solicitud: unknown) => Promise<FiadoRegistrado>

/**
 * @param repositorio  el puerto; en pruebas es el adaptador en memoria
 * @param ahora        la fecha la pone el sistema, nunca quien llama (D5). Es un
 *                     parametro para poder fijarla en una prueba, no para recibirla
 *                     desde afuera: el contrato no acepta el campo `fecha`.
 */
export function crearRegistrarFiado(
  repositorio: RepositorioFiados,
  ahora: () => Date = () => new Date(),
): RegistrarFiado {
  return async function registrarFiado(solicitud: unknown): Promise<FiadoRegistrado> {
    const fuente = (typeof solicitud === 'object' && solicitud !== null
      ? solicitud
      : {}) as Record<string, unknown>

    // Rechazo total antes de tocar nada (Q4). Si algo de esto falla, no hubo ni una
    // escritura, asi que SC-003 —cero efectos— se cumple sin necesidad de deshacer.
    const datos = validarDatosDelVecino(fuente['vecino'])
    const monto = validarMonto(fuente['monto'])
    const autor = validarAutor(fuente['autor'])

    const cargo = { monto, autor, fecha: ahora() }

    let hecho: RegistroHecho
    let creado: boolean

    const existente = await repositorio.buscarPorIdentidad(datos.correo, datos.telefono)

    if (existente) {
      // Coincide el par completo: es el mismo vecino. Se le agrega el cargo y NO se
      // tocan su nombre ni su direccion, aunque el registro traiga otros (D7).
      hecho = await repositorio.agregarCargo(existente.cuenta, cargo)
      creado = false
    } else {
      // Coincidencia PARCIAL: se rechaza nombrando el conflicto, en vez de crear un
      // segundo vecino en silencio y partirle la deuda en dos (Q5.1, principio IV).
      // Son dos consultas separadas porque el mensaje tiene que decir cual de los
      // dos datos choca (D6).
      if (await repositorio.buscarPorTelefono(datos.telefono)) throw rechazos.telefonoDeOtroVecino()
      if (await repositorio.buscarPorCorreo(datos.correo)) throw rechazos.correoDeOtroVecino()

      // Vecino nuevo: se crean vecino, cuenta y primer cargo en un solo acto (Q5).
      hecho = await repositorio.crearVecinoConPrimerFiado(datos, cargo)
      creado = true
    }

    const saldo = await repositorio.saldoDe(hecho.cuenta.id)

    return {
      fiado: {
        id: hecho.movimiento.id,
        monto: hecho.movimiento.monto,
        fecha: hecho.movimiento.fecha.toISOString(),
        tipo: hecho.movimiento.tipo,
      },
      vecino: { id: hecho.vecino.id, nombre: hecho.vecino.nombre, creado },
      cuenta: { id: hecho.cuenta.id, saldo },
    }
  }
}
