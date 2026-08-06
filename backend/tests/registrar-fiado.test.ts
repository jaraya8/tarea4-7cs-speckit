// T008 · El caso de uso completo, sobre el repositorio en memoria.
// Los OCHO escenarios de aceptacion de spec.md, y en cada rechazo la comprobacion
// de CERO EFECTOS que exige SC-003.

import test from 'node:test'
import assert from 'node:assert/strict'

import { RepositorioEnMemoria } from '../src/adaptadores/repositorio-memoria.ts'
import { crearRegistrarFiado } from '../src/casos-uso/registrar-fiado.ts'
import { rechazos, esRechazo, type RechazoDeRegistro } from '../src/dominio/errores.ts'

const ROSA = {
  nombre: 'Rosa Pérez',
  telefono: '+56911111111',
  correo: 'rosa@correo.cl',
  direccion: 'Los Aromos 123',
}

function conRepositorio() {
  const repositorio = new RepositorioEnMemoria()
  return { repositorio, registrarFiado: crearRegistrarFiado(repositorio) }
}

async function rechazaCon(
  ejecutar: () => Promise<unknown>,
  esperado: RechazoDeRegistro,
): Promise<void> {
  try {
    await ejecutar()
  } catch (error) {
    if (!esRechazo(error)) throw error
    assert.equal(error.mensaje, esperado.mensaje)
    assert.equal(error.dato, esperado.dato)
    return
  }
  assert.fail('se esperaba un rechazo y no hubo ninguno')
}

function sinNingunEfecto(repositorio: RepositorioEnMemoria): void {
  assert.deepEqual(repositorio.vecinos(), [], 'quedo un vecino de un registro rechazado')
  assert.deepEqual(repositorio.cuentas(), [], 'quedo una cuenta de un registro rechazado')
  assert.deepEqual(repositorio.movimientos(), [], 'quedo un movimiento de un registro rechazado')
}

// 1 ─────────────────────────────────────────────────────────────────────────────
test('1 · vecino identificado y monto valido: la deuda queda a su nombre', async () => {
  const { repositorio, registrarFiado } = conRepositorio()

  const resultado = await registrarFiado({ vecino: ROSA, monto: 5000, autor: 'dueño' })

  assert.equal(resultado.fiado.monto, 5000)
  assert.equal(resultado.fiado.tipo, 'deuda')
  assert.equal(resultado.vecino.nombre, 'Rosa Pérez')

  // SC-001: ningun cargo aceptado queda huerfano.
  const movimiento = repositorio.movimientos()[0]!
  assert.equal(movimiento.cuentaId, resultado.cuenta.id)
  assert.equal(repositorio.cuentas()[0]!.vecinoId, resultado.vecino.id)
})

// 2 ─────────────────────────────────────────────────────────────────────────────
test('2 · vecino no registrado: se crean vecino, cuenta y primer cargo en un acto', async () => {
  const { repositorio, registrarFiado } = conRepositorio()

  const resultado = await registrarFiado({ vecino: ROSA, monto: 5000, autor: 'dueño' })

  assert.equal(resultado.vecino.creado, true)
  assert.equal(resultado.cuenta.saldo, 5000)
  assert.equal(repositorio.vecinos().length, 1)
  assert.equal(repositorio.cuentas().length, 1)
  assert.equal(repositorio.movimientos().length, 1)
})

// 3 ─────────────────────────────────────────────────────────────────────────────
test('3 · vecino con deuda vigente: el saldo pasa a ser la suma de sus cargos', async () => {
  const { repositorio, registrarFiado } = conRepositorio()

  await registrarFiado({ vecino: ROSA, monto: 5000, autor: 'dueño' })
  const segundo = await registrarFiado({ vecino: ROSA, monto: 3000, autor: 'dueño' })

  assert.equal(segundo.cuenta.saldo, 8000)
  assert.equal(repositorio.cuentas().length, 1, 'una cuenta por vecino (Q2)')
  assert.equal(repositorio.movimientos().length, 2)
})

// 4 ─────────────────────────────────────────────────────────────────────────────
test('4 · correo y telefono coinciden: se le agrega el cargo y NO se crea otro vecino', async () => {
  const { repositorio, registrarFiado } = conRepositorio()

  const primero = await registrarFiado({ vecino: ROSA, monto: 5000, autor: 'dueño' })
  const segundo = await registrarFiado({ vecino: ROSA, monto: 2000, autor: 'operador' })

  assert.equal(primero.vecino.creado, true)
  assert.equal(segundo.vecino.creado, false)
  assert.equal(segundo.vecino.id, primero.vecino.id)
  assert.equal(repositorio.vecinos().length, 1)
})

test('4b · el nombre y la direccion NO se actualizan al reconocer al vecino (D7)', async () => {
  const { repositorio, registrarFiado } = conRepositorio()

  await registrarFiado({ vecino: ROSA, monto: 5000, autor: 'dueño' })
  const segundo = await registrarFiado({
    vecino: { ...ROSA, nombre: 'Rosa P.', direccion: 'Otra calle 456' },
    monto: 2000,
    autor: 'dueño',
  })

  // El fiado SE ACEPTA —una diferencia de tipeo no bloquea el mostrador— y los
  // datos existentes quedan intactos: no hay operacion de correccion en este corte.
  assert.equal(segundo.cuenta.saldo, 7000)
  const guardado = repositorio.vecinos()[0]!
  assert.equal(guardado.nombre, 'Rosa Pérez')
  assert.equal(guardado.direccion, 'Los Aromos 123')
})

// 5 ─────────────────────────────────────────────────────────────────────────────
test('5 · coincidencia parcial de identidad: se rechaza sin efectos (Q5.1)', async () => {
  const mismoTelefono = conRepositorio()
  await mismoTelefono.registrarFiado({ vecino: ROSA, monto: 5000, autor: 'dueño' })
  const antesDelRechazo = mismoTelefono.repositorio.movimientos().length

  await rechazaCon(
    () =>
      mismoTelefono.registrarFiado({
        vecino: { ...ROSA, correo: 'otra@correo.cl' },
        monto: 3000,
        autor: 'dueño',
      }),
    rechazos.telefonoDeOtroVecino(),
  )
  assert.equal(mismoTelefono.repositorio.vecinos().length, 1)
  assert.equal(mismoTelefono.repositorio.movimientos().length, antesDelRechazo)

  const mismoCorreo = conRepositorio()
  await mismoCorreo.registrarFiado({ vecino: ROSA, monto: 5000, autor: 'dueño' })

  await rechazaCon(
    () =>
      mismoCorreo.registrarFiado({
        vecino: { ...ROSA, telefono: '+56922222222' },
        monto: 3000,
        autor: 'dueño',
      }),
    rechazos.correoDeOtroVecino(),
  )
  assert.equal(mismoCorreo.repositorio.vecinos().length, 1)
  assert.equal(mismoCorreo.repositorio.movimientos().length, 1)
})

// 6 ─────────────────────────────────────────────────────────────────────────────
test('6 · monto cero, negativo o no numerico: rechazo con cero efectos (Q4)', async () => {
  for (const [monto, esperado] of [
    [0, rechazos.montoNoPositivo()],
    [-500, rechazos.montoNoPositivo()],
    ['5000', rechazos.montoNoNumerico()],
    [undefined, rechazos.montoNoNumerico()],
    [1500.5, rechazos.montoConDecimales()],
  ] as const) {
    const { repositorio, registrarFiado } = conRepositorio()
    await rechazaCon(() => registrarFiado({ vecino: ROSA, monto, autor: 'dueño' }), esperado)
    sinNingunEfecto(repositorio)
  }
})

// 7 ─────────────────────────────────────────────────────────────────────────────
test('7 · falta nombre, telefono, correo o autor: rechazo con cero efectos (Q1, Q4)', async () => {
  for (const [solicitud, esperado] of [
    [{ vecino: { ...ROSA, nombre: '' }, monto: 5000, autor: 'dueño' }, rechazos.faltaNombre()],
    [{ vecino: { ...ROSA, telefono: '' }, monto: 5000, autor: 'dueño' }, rechazos.faltaTelefono()],
    [{ vecino: { ...ROSA, correo: '' }, monto: 5000, autor: 'dueño' }, rechazos.faltaCorreo()],
    [{ vecino: ROSA, monto: 5000, autor: '' }, rechazos.faltaAutor()],
  ] as const) {
    const { repositorio, registrarFiado } = conRepositorio()
    await rechazaCon(() => registrarFiado(solicitud), esperado)
    sinNingunEfecto(repositorio)
  }
})

// 8 ─────────────────────────────────────────────────────────────────────────────
test('8 · monto inusualmente alto pero valido: se registra sin advertencia', async () => {
  const { registrarFiado } = conRepositorio()

  const resultado = await registrarFiado({ vecino: ROSA, monto: 2_000_000_000, autor: 'dueño' })

  assert.equal(resultado.cuenta.saldo, 2_000_000_000)
  assert.equal(Object.keys(resultado).sort().join(','), 'cuenta,fiado,vecino')
})

// La fecha ────────────────────────────────────────────────────────────────────
test('la fecha la fija el servidor y no se acepta desde afuera (D5)', async () => {
  const { registrarFiado } = conRepositorio()
  const antes = Date.now()

  const resultado = await registrarFiado({
    vecino: ROSA,
    monto: 5000,
    autor: 'dueño',
    fecha: '2000-01-01T00:00:00.000Z',
  })

  const registrada = new Date(resultado.fiado.fecha).getTime()
  assert.ok(registrada >= antes, 'la fecha enviada por quien llama no debe usarse')
})
