// Adaptador en memoria. Es el repositorio contra el que corren TODAS las pruebas.
//
// Existe porque en este entorno no hay motor de base de datos (decision D3): sin
// el, no habria ninguna prueba ejecutable del comportamiento y verificar el corte
// se reduciria a leer el codigo.
//
// Los datos se pierden al detener el proceso. Es deliberado, para que nadie
// confunda este modo con produccion.

import { crearVecino, mismaIdentidad, type DatosDelVecino, type Vecino } from '../dominio/vecino.ts'
import { crearCuenta, calcularSaldo, type CuentaFiado } from '../dominio/cuenta-fiado.ts'
import { crearCargo, type Movimiento } from '../dominio/movimiento.ts'
import { rechazos } from '../dominio/errores.ts'
import type {
  CargoNuevo,
  RegistroHecho,
  RepositorioFiados,
  VecinoConCuenta,
} from '../puertos/repositorio-fiados.ts'

export class RepositorioEnMemoria implements RepositorioFiados {
  #vecinos: Vecino[] = []
  #cuentas: CuentaFiado[] = []
  #movimientos: Movimiento[] = []

  async buscarPorIdentidad(correo: string, telefono: string): Promise<VecinoConCuenta | null> {
    const vecino = this.#vecinos.find((candidato) => mismaIdentidad(candidato, { correo, telefono }))
    if (!vecino) return null

    const cuenta = this.#cuentas.find((candidata) => candidata.vecinoId === vecino.id)
    if (!cuenta) throw rechazos.noSePudoRegistrar()

    return { vecino, cuenta }
  }

  async buscarPorCorreo(correo: string): Promise<Vecino | null> {
    return this.#vecinos.find((vecino) => vecino.correo === correo) ?? null
  }

  async buscarPorTelefono(telefono: string): Promise<Vecino | null> {
    return this.#vecinos.find((vecino) => vecino.telefono === telefono) ?? null
  }

  /**
   * Todo o nada (Q5). Las tres entidades se construyen primero y recien despues se
   * escriben, en un tramo sin `await` en el medio: no hay ningun instante en que
   * exista el vecino sin su cuenta, ni la cuenta sin su primer cargo.
   */
  async crearVecinoConPrimerFiado(datos: DatosDelVecino, cargo: CargoNuevo): Promise<RegistroHecho> {
    // El espejo de `UNIQUE (correo, telefono)` del esquema. El caso de uso ya lo
    // comprobo; esto es lo que atrapa el desacuerdo entre esa comprobacion y lo
    // que el almacen realmente tiene.
    const yaExiste = this.#vecinos.some((vecino) => mismaIdentidad(vecino, datos))
    if (yaExiste) throw rechazos.noSePudoRegistrar()

    const vecino = crearVecino(datos)
    const cuenta = crearCuenta(vecino.id)
    const movimiento = crearCargo(cuenta.id, cargo)

    this.#vecinos.push(vecino)
    this.#cuentas.push(cuenta)
    this.#movimientos.push(movimiento)

    return { vecino, cuenta, movimiento }
  }

  /** Agrega el cargo a una cuenta existente. No toca los datos del vecino (D7). */
  async agregarCargo(cuenta: CuentaFiado, cargo: CargoNuevo): Promise<RegistroHecho> {
    const vecino = this.#vecinos.find((candidato) => candidato.id === cuenta.vecinoId)
    if (!vecino || !this.#cuentas.some((candidata) => candidata.id === cuenta.id)) {
      throw rechazos.noSePudoRegistrar()
    }

    const movimiento = crearCargo(cuenta.id, cargo)
    this.#movimientos.push(movimiento)

    return { vecino, cuenta, movimiento }
  }

  async saldoDe(cuentaId: string): Promise<number> {
    return calcularSaldo(this.#movimientos.filter((movimiento) => movimiento.cuentaId === cuentaId))
  }

  // ── Lectura para las pruebas ────────────────────────────────────────────────
  // Estos tres no son parte del puerto: son lo que permite comprobar los CERO
  // EFECTOS que exige SC-003. Sin ellos, un rechazo que dejara basura pasaria
  // inadvertido. Devuelven copias para que nadie escriba a traves de ellos.

  vecinos(): readonly Vecino[] {
    return [...this.#vecinos]
  }

  cuentas(): readonly CuentaFiado[] {
    return [...this.#cuentas]
  }

  movimientos(): readonly Movimiento[] {
    return [...this.#movimientos]
  }
}
