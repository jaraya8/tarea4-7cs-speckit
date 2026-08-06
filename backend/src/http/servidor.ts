// El servidor. node:http, sin marco de trabajo (decision D2).
//
// Un marco aportaria enrutamiento y lectura del cuerpo de la peticion, que aca son
// unas pocas lineas, a cambio de una dependencia y su cadena. El codigo de esta capa
// es un poco mas largo que con un marco: es el intercambio elegido, no un descuido.
//
//   node src/http/servidor.ts

import { createServer, type Server } from 'node:http'
import { pathToFileURL } from 'node:url'

import { RepositorioEnMemoria } from '../adaptadores/repositorio-memoria.ts'
import { crearRegistrarFiado } from '../casos-uso/registrar-fiado.ts'
import { crearManejadorDeRegistrarFiado } from './ruta-registrar-fiado.ts'
import type { RepositorioFiados } from '../puertos/repositorio-fiados.ts'

export function crearServidor(repositorio: RepositorioFiados): Server {
  const manejarRegistrarFiado = crearManejadorDeRegistrarFiado(crearRegistrarFiado(repositorio))

  return createServer((peticion, respuesta) => {
    const ruta = (peticion.url ?? '').split('?')[0]

    if (peticion.method === 'POST' && ruta === '/fiados') {
      void manejarRegistrarFiado(peticion, respuesta)
      return
    }

    // Cualquier otra cosa no existe, y se responde sin cuerpo a proposito: el
    // contrato declara un solo punto de entrada, y un texto aca seria un mensaje
    // inventado que ninguna compuerta reviso.
    respuesta.writeHead(404)
    respuesta.end()
  })
}

/**
 * Arranca con el repositorio EN MEMORIA por omision, para poder probarlo a mano sin
 * base de datos. Los datos se pierden al detenerlo: es deliberado.
 *
 * `puerto: 0` pide un puerto efimero, que es como lo levantan las pruebas.
 */
export async function escuchar(
  puerto = 3000,
  repositorio: RepositorioFiados = new RepositorioEnMemoria(),
): Promise<{ url: string; repositorio: RepositorioFiados; cerrar: () => Promise<void> }> {
  const servidor = crearServidor(repositorio)

  await new Promise<void>((resolver) => servidor.listen(puerto, '127.0.0.1', resolver))

  const direccion = servidor.address()
  const puertoReal = typeof direccion === 'object' && direccion !== null ? direccion.port : puerto

  return {
    url: `http://127.0.0.1:${puertoReal}`,
    repositorio,
    cerrar: () =>
      new Promise<void>((resolver, rechazar) => {
        servidor.close((error) => (error ? rechazar(error) : resolver()))
      }),
  }
}

// Solo cuando se ejecuta este archivo directamente, no cuando lo importa una prueba.
const ejecutadoDirectamente =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href

if (ejecutadoDirectamente) {
  const puerto = Number(process.env['PUERTO'] ?? 3000)
  const servidor = await escuchar(puerto)

  console.log(`Escuchando en ${servidor.url} — repositorio en memoria, los datos no se guardan.`)
}
