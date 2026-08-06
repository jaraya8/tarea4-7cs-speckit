// T007 · Reglas de las entidades.
// Verifica Q1 (campos obligatorios del vecino), Q4 y D4 (monto entero mayor que
// cero, sin tope) y Q2 (saldo derivado de los movimientos).

import test from 'node:test'
import assert from 'node:assert/strict'

import { validarDatosDelVecino, crearVecino, mismaIdentidad } from '../src/dominio/vecino.ts'
import { validarMonto, validarAutor, crearCargo } from '../src/dominio/movimiento.ts'
import { crearCuenta, calcularSaldo } from '../src/dominio/cuenta-fiado.ts'
import { rechazos, esRechazo, type RechazoDeRegistro } from '../src/dominio/errores.ts'

function rechazaCon(ejecutar: () => unknown, esperado: RechazoDeRegistro): void {
  try {
    ejecutar()
  } catch (error) {
    if (!esRechazo(error)) throw error
    assert.equal(error.mensaje, esperado.mensaje)
    assert.equal(error.dato, esperado.dato)
    return
  }
  assert.fail('se esperaba un rechazo y no hubo ninguno')
}

test('vecino · acepta los cuatro campos, con la direccion opcional', () => {
  const conDireccion = validarDatosDelVecino({
    nombre: 'Rosa Pérez',
    telefono: '+56911111111',
    correo: 'rosa@correo.cl',
    direccion: 'Los Aromos 123',
  })
  assert.equal(conDireccion.direccion, 'Los Aromos 123')

  const sinDireccion = validarDatosDelVecino({
    nombre: 'Rosa Pérez',
    telefono: '+56911111111',
    correo: 'rosa@correo.cl',
  })
  assert.equal(sinDireccion.direccion, undefined)
})

test('vecino · los tres obligatorios de Q1 se exigen, y el vacio no cuenta', () => {
  const completo = { nombre: 'Rosa', telefono: '+56911111111', correo: 'rosa@correo.cl' }

  rechazaCon(() => validarDatosDelVecino({ ...completo, nombre: undefined }), rechazos.faltaNombre())
  rechazaCon(() => validarDatosDelVecino({ ...completo, nombre: '   ' }), rechazos.faltaNombre())
  rechazaCon(() => validarDatosDelVecino({ ...completo, telefono: '' }), rechazos.faltaTelefono())
  rechazaCon(() => validarDatosDelVecino({ ...completo, correo: null }), rechazos.faltaCorreo())

  // Un vecino que no viene, o que no es un objeto, es un vecino sin ninguno de sus datos.
  rechazaCon(() => validarDatosDelVecino(undefined), rechazos.faltaNombre())
  rechazaCon(() => validarDatosDelVecino('Rosa'), rechazos.faltaNombre())
})

test('vecino · los datos se guardan sin espacios de sobra', () => {
  const datos = validarDatosDelVecino({
    nombre: '  Rosa Pérez  ',
    telefono: ' +56911111111 ',
    correo: ' rosa@correo.cl ',
  })
  assert.equal(datos.nombre, 'Rosa Pérez')
  assert.equal(datos.telefono, '+56911111111')
  assert.equal(datos.correo, 'rosa@correo.cl')
})

test('vecino · la identidad es el par correo + telefono (Q5.1)', () => {
  const rosa = { correo: 'rosa@correo.cl', telefono: '+56911111111' }

  assert.equal(mismaIdentidad(rosa, { ...rosa }), true)
  assert.equal(mismaIdentidad(rosa, { ...rosa, correo: 'otra@correo.cl' }), false)
  assert.equal(mismaIdentidad(rosa, { ...rosa, telefono: '+56922222222' }), false)
})

test('vecino · el identificador lo genera el sistema y no se repite (D8)', () => {
  const datos = validarDatosDelVecino({
    nombre: 'Rosa',
    telefono: '+56911111111',
    correo: 'rosa@correo.cl',
  })
  const uno = crearVecino(datos)
  const otro = crearVecino(datos)

  assert.notEqual(uno.id, otro.id)
  assert.equal(typeof uno.id, 'string')
})

test('monto · acepta un entero mayor que cero', () => {
  assert.equal(validarMonto(5000), 5000)
  assert.equal(validarMonto(1), 1)
})

test('monto · NO tiene tope superior (restriccion 1 de la constitucion)', () => {
  assert.equal(validarMonto(2_000_000_000), 2_000_000_000)
})

test('monto · rechaza cero y negativo (Q4)', () => {
  rechazaCon(() => validarMonto(0), rechazos.montoNoPositivo())
  rechazaCon(() => validarMonto(-500), rechazos.montoNoPositivo())
})

test('monto · rechaza lo que no es un numero (Q4)', () => {
  rechazaCon(() => validarMonto('5000'), rechazos.montoNoNumerico())
  rechazaCon(() => validarMonto(undefined), rechazos.montoNoNumerico())
  rechazaCon(() => validarMonto(Number.NaN), rechazos.montoNoNumerico())
  rechazaCon(() => validarMonto(Number.POSITIVE_INFINITY), rechazos.montoNoNumerico())
})

test('monto · rechaza decimales: es un entero de pesos (D4)', () => {
  rechazaCon(() => validarMonto(1500.5), rechazos.montoConDecimales())
  rechazaCon(() => validarMonto(-1.5), rechazos.montoConDecimales())
})

test('autor · es obligatorio y se registra tal como llega (Q3)', () => {
  assert.equal(validarAutor('dueño'), 'dueño')
  assert.equal(validarAutor('  operador  '), 'operador')

  rechazaCon(() => validarAutor(''), rechazos.faltaAutor())
  rechazaCon(() => validarAutor(undefined), rechazos.faltaAutor())
})

test('movimiento · un cargo nace de tipo deuda y conserva su fecha', () => {
  const fecha = new Date('2026-08-04T14:32:10.000Z')
  const cargo = crearCargo('cuenta-1', { monto: 5000, autor: 'dueño', fecha })

  assert.equal(cargo.tipo, 'deuda')
  assert.equal(cargo.monto, 5000)
  assert.equal(cargo.autor, 'dueño')
  assert.equal(cargo.cuentaId, 'cuenta-1')
  assert.equal(cargo.fecha.toISOString(), fecha.toISOString())
})

test('cuenta · el saldo se deriva de los movimientos, no se almacena (Q2)', () => {
  const cuenta = crearCuenta('vecino-1')
  const fecha = new Date('2026-08-04T14:32:10.000Z')

  assert.equal(calcularSaldo([]), 0)

  const dosDeudas = [
    crearCargo(cuenta.id, { monto: 5000, autor: 'dueño', fecha }),
    crearCargo(cuenta.id, { monto: 3000, autor: 'dueño', fecha }),
  ]
  assert.equal(calcularSaldo(dosDeudas), 8000)

  // El abono resta. En este corte no se producen abonos, pero el tipo existe porque
  // es el que le da el signo a cada termino de la suma.
  const conAbono = [...dosDeudas, { ...dosDeudas[0]!, id: 'otro', tipo: 'abono' as const, monto: 2000 }]
  assert.equal(calcularSaldo(conAbono), 6000)
})

test('cuenta · no tiene campo saldo, y esa ausencia es la decision', () => {
  const cuenta = crearCuenta('vecino-1')
  assert.equal('saldo' in cuenta, false)
})
