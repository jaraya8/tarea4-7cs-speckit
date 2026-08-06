// Traduce el contrato ↔ el caso de uso. POST /fiados, la recepcion de FR-API-018.
// Origen: contracts/registrar-fiado.md, con los codigos y mensajes de Q4 y Q5.1.
// El estilo REST es dado por el tablero, no elegido aca.
//
// Esta capa NO agrega texto propio: cada respuesta de rechazo sale del catalogo de
// dominio/errores.ts y de ningun otro lugar. Es lo que hace que la compuerta del
// principio VII pueda ser exhaustiva.

import type { IncomingMessage, ServerResponse } from 'node:http'

import { esRechazo, rechazos, type CausaDeRechazo } from '../dominio/errores.ts'
import type { RegistrarFiado } from '../casos-uso/registrar-fiado.ts'

const ESTADO_POR_CAUSA: Record<CausaDeRechazo, number> = {
  dato_faltante: 400,
  monto_invalido: 400,
  registro_ilegible: 400,
  conflicto_de_identidad: 409,
  no_se_pudo_registrar: 500,
}

function responder(respuesta: ServerResponse, estado: number, cuerpo: unknown): void {
  respuesta.writeHead(estado, { 'content-type': 'application/json; charset=utf-8' })
  respuesta.end(JSON.stringify(cuerpo))
}

async function leerRegistro(peticion: IncomingMessage): Promise<unknown> {
  const trozos: Buffer[] = []
  for await (const trozo of peticion) trozos.push(trozo as Buffer)

  try {
    return JSON.parse(Buffer.concat(trozos).toString('utf8'))
  } catch {
    // El error del lector no se traduce ni se reenvia: se descarta y se responde
    // con un mensaje del catalogo. Traducir un error de sistema a lenguaje llano
    // es la via por la que se filtra vocabulario tecnico al usuario.
    throw rechazos.registroIlegible()
  }
}

export function crearManejadorDeRegistrarFiado(registrarFiado: RegistrarFiado) {
  return async function manejar(peticion: IncomingMessage, respuesta: ServerResponse): Promise<void> {
    try {
      const registro = await leerRegistro(peticion)
      const resultado = await registrarFiado(registro)

      responder(respuesta, 201, resultado)
    } catch (error) {
      if (esRechazo(error)) {
        responder(respuesta, ESTADO_POR_CAUSA[error.causa], {
          mensaje: error.mensaje,
          dato: error.dato,
        })
        return
      }

      // Lo que no es un rechazo previsto es un defecto. Se anota SOLO el nombre del
      // error: ni el mensaje, ni el registro, ni el monto. La restriccion 3 —datos
      // financieros y personales bajo la ley 19.628— no admite que un dato del
      // vecino termine en una traza de operacion por conveniencia de depuracion.
      console.error('No se pudo registrar un fiado:', error instanceof Error ? error.name : 'desconocido')

      const rechazo = rechazos.noSePudoRegistrar()
      responder(respuesta, ESTADO_POR_CAUSA[rechazo.causa], { mensaje: rechazo.mensaje })
    }
  }
}
