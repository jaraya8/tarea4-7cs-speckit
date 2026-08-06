// Adaptador de PostgreSQL. SQL explicito, escrito a mano (decision D3).
//
// ┌──────────────────────────────────────────────────────────────────────────────┐
// │ ESTE ARCHIVO NO ESTA CUBIERTO POR PRUEBAS AUTOMATIZADAS.                      │
// │ En este entorno no hay motor de base de datos —no hay psql— y no esta         │
// │ disponible aprovisionar contenedores, asi que NADIE LO HA EJECUTADO. Su SQL   │
// │ es revisable y su esquema se entrega en src/sql/001-esquema.sql, pero es la   │
// │ deuda de verificacion mas grande del corte. Cerrarla exige una base de datos  │
// │ y una prueba de integracion contra ella. Ver quickstart.md.                   │
// └──────────────────────────────────────────────────────────────────────────────┘
//
// Por que SQL y no un mapeador objeto-relacional: el tablero declara "ORM o
// consultas SQL" como dos alternativas, asi que elegir es obligacion. Se elige SQL
// porque las dos decisiones mas delicadas del corte tienen que quedar VISIBLES —el
// saldo se calcula con una suma, y las tres escrituras ocurren en una transaccion—.
// Un mapeador esconde ambas y empuja el saldo hacia una columna almacenada, que es
// exactamente lo que Q2 descarto.
//
// Por que no importa ningun cliente de base de datos: lo recibe por parametro. Eso
// es lo que mantiene el corte en cero dependencias (D2). Para conectarlo de verdad:
//
//   import { Pool } from 'pg'                    // la unica dependencia, y es de quien lo despliega
//   const pool = new Pool({ connectionString: process.env.URL_BASE_DATOS })
//
//   const consultar = (sql, parametros) => pool.query(sql, parametros ? [...parametros] : [])
//   const enTransaccion = async (trabajo) => {
//     const conexion = await pool.connect()
//     try {
//       await conexion.query('BEGIN')
//       const resultado = await trabajo((sql, parametros) =>
//         conexion.query(sql, parametros ? [...parametros] : []))
//       await conexion.query('COMMIT')
//       return resultado
//     } catch (error) {
//       await conexion.query('ROLLBACK')
//       throw error
//     } finally {
//       conexion.release()
//     }
//   }
//
//   const repositorio = new RepositorioPostgres(consultar, enTransaccion)

import { randomUUID } from 'node:crypto'

import type { DatosDelVecino, Vecino } from '../dominio/vecino.ts'
import type { CuentaFiado } from '../dominio/cuenta-fiado.ts'
import type { Movimiento } from '../dominio/movimiento.ts'
import type {
  CargoNuevo,
  RegistroHecho,
  RepositorioFiados,
  VecinoConCuenta,
} from '../puertos/repositorio-fiados.ts'

type Fila = Record<string, unknown>

/** Ejecuta una consulta con parametros. La implementa quien despliega, no este corte. */
export type Consultar = (sql: string, parametros?: readonly unknown[]) => Promise<{ rows: Fila[] }>

/** Corre `trabajo` dentro de una transaccion, y deshace todo si algo falla. */
export type EnTransaccion = <T>(trabajo: (consultar: Consultar) => Promise<T>) => Promise<T>

function aVecino(fila: Fila): Vecino {
  return {
    id: String(fila['id']),
    nombre: String(fila['nombre']),
    telefono: String(fila['telefono']),
    correo: String(fila['correo']),
    direccion: fila['direccion'] === null ? undefined : String(fila['direccion']),
  }
}

export class RepositorioPostgres implements RepositorioFiados {
  #consultar: Consultar
  #enTransaccion: EnTransaccion

  constructor(consultar: Consultar, enTransaccion: EnTransaccion) {
    this.#consultar = consultar
    this.#enTransaccion = enTransaccion
  }

  async buscarPorIdentidad(correo: string, telefono: string): Promise<VecinoConCuenta | null> {
    const { rows } = await this.#consultar(
      `SELECT v.id, v.nombre, v.telefono, v.correo, v.direccion, c.id AS cuenta_id
         FROM vecino v
         JOIN cuenta_fiado c ON c.vecino_id = v.id
        WHERE v.correo = $1 AND v.telefono = $2`,
      [correo, telefono],
    )

    const fila = rows[0]
    if (!fila) return null

    return { vecino: aVecino(fila), cuenta: { id: String(fila['cuenta_id']), vecinoId: String(fila['id']) } }
  }

  async buscarPorCorreo(correo: string): Promise<Vecino | null> {
    const { rows } = await this.#consultar('SELECT * FROM vecino WHERE correo = $1', [correo])
    return rows[0] ? aVecino(rows[0]) : null
  }

  async buscarPorTelefono(telefono: string): Promise<Vecino | null> {
    const { rows } = await this.#consultar('SELECT * FROM vecino WHERE telefono = $1', [telefono])
    return rows[0] ? aVecino(rows[0]) : null
  }

  /**
   * Las tres escrituras, dentro de UNA transaccion (Q5). Si cualquiera falla, no
   * queda ni el vecino, ni la cuenta, ni el movimiento: es SC-003 sostenido por el
   * motor y no por el cuidado de quien escribe el codigo.
   */
  async crearVecinoConPrimerFiado(datos: DatosDelVecino, cargo: CargoNuevo): Promise<RegistroHecho> {
    return this.#enTransaccion(async (consultar) => {
      const vecino: Vecino = { id: randomUUID(), ...datos }
      const cuenta: CuentaFiado = { id: randomUUID(), vecinoId: vecino.id }
      const movimiento: Movimiento = {
        id: randomUUID(),
        cuentaId: cuenta.id,
        monto: cargo.monto,
        fecha: cargo.fecha,
        tipo: 'deuda',
        autor: cargo.autor,
      }

      await consultar(
        `INSERT INTO vecino (id, nombre, telefono, correo, direccion)
         VALUES ($1, $2, $3, $4, $5)`,
        [vecino.id, vecino.nombre, vecino.telefono, vecino.correo, vecino.direccion ?? null],
      )
      await consultar('INSERT INTO cuenta_fiado (id, vecino_id) VALUES ($1, $2)', [
        cuenta.id,
        cuenta.vecinoId,
      ])
      await consultar(
        `INSERT INTO movimiento (id, cuenta_id, monto, fecha, tipo, autor)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [movimiento.id, movimiento.cuentaId, movimiento.monto, movimiento.fecha, movimiento.tipo, movimiento.autor],
      )

      return { vecino, cuenta, movimiento }
    })
  }

  async agregarCargo(cuenta: CuentaFiado, cargo: CargoNuevo): Promise<RegistroHecho> {
    return this.#enTransaccion(async (consultar) => {
      const movimiento: Movimiento = {
        id: randomUUID(),
        cuentaId: cuenta.id,
        monto: cargo.monto,
        fecha: cargo.fecha,
        tipo: 'deuda',
        autor: cargo.autor,
      }

      await consultar(
        `INSERT INTO movimiento (id, cuenta_id, monto, fecha, tipo, autor)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [movimiento.id, movimiento.cuentaId, movimiento.monto, movimiento.fecha, movimiento.tipo, movimiento.autor],
      )

      // El vecino se relee, no se actualiza: registrar un fiado nunca modifica sus
      // datos, aunque el registro traiga otro nombre o direccion (D7).
      const { rows } = await consultar('SELECT * FROM vecino WHERE id = $1', [cuenta.vecinoId])
      const fila = rows[0]
      if (!fila) throw new Error('la cuenta apunta a un vecino que no esta')

      return { vecino: aVecino(fila), cuenta, movimiento }
    })
  }

  /**
   * La unica forma en que el saldo existe. No hay columna que leer: es Q2 escrito en
   * el idioma del motor, la misma regla que dominio/cuenta-fiado.ts aplica en memoria.
   */
  async saldoDe(cuentaId: string): Promise<number> {
    const { rows } = await this.#consultar(
      `SELECT COALESCE(SUM(CASE WHEN tipo = 'deuda' THEN monto ELSE -monto END), 0) AS saldo
         FROM movimiento
        WHERE cuenta_id = $1`,
      [cuentaId],
    )

    return Number(rows[0]?.['saldo'] ?? 0)
  }
}
