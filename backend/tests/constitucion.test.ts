// T010 · Las tres compuertas duras de la constitucion.
//
// Este es el archivo menos habitual del corte y el mas deliberado: convierte tres
// principios en pruebas que fallan. Un principio que nadie puede violar sin romper
// una prueba deja de ser una declaracion de intenciones.
//
// Si alguna de estas falla, se corrige EL CODIGO, no la prueba: la constitucion
// manda corregir las violaciones en el artefacto que las introdujo, en vez de
// documentarlas como excepcion.

import test from 'node:test'
import assert from 'node:assert/strict'

import { escuchar } from '../src/http/servidor.ts'
import { RepositorioEnMemoria } from '../src/adaptadores/repositorio-memoria.ts'
import { todosLosRechazos } from '../src/dominio/errores.ts'

/**
 * Principio VII, traducido a operacion. Ningun texto visible al usuario usa
 * vocabulario tecnico.
 */
const LISTA_NEGRA = [
  'null',
  'undefined',
  'NaN',
  'constraint',
  'foreign key',
  'unique',
  'validation',
  'exception',
  'stack',
  'SQL',
  'query',
  'parse',
  'payload',
  'request',
  'timeout',
  'internal',
]

const ROSA = {
  nombre: 'Rosa Pérez',
  telefono: '+56911111111',
  correo: 'rosa@correo.cl',
  direccion: 'Los Aromos 123',
}

function revisarJerga(mensaje: string): void {
  const enMinusculas = mensaje.toLowerCase()

  for (const palabra of LISTA_NEGRA) {
    assert.ok(
      !enMinusculas.includes(palabra.toLowerCase()),
      `el mensaje "${mensaje}" usa vocabulario tecnico: "${palabra}"`,
    )
  }

  // Ningun codigo numerico de error. Un mensaje para una persona no lleva cifras
  // de sistema.
  assert.ok(!/\d/.test(mensaje), `el mensaje "${mensaje}" incluye un codigo numerico`)
}

// Principio VII ──────────────────────────────────────────────────────────────
test('principio VII · ningun mensaje del catalogo usa vocabulario tecnico', () => {
  const rechazos = todosLosRechazos()
  assert.ok(rechazos.length > 0, 'el catalogo de rechazos no puede estar vacio')

  for (const rechazo of rechazos) revisarJerga(rechazo.mensaje)
})

test('principio VII · todo lo que responde el punto de entrada sale del catalogo', async () => {
  const servidor = await escuchar(0, new RepositorioEnMemoria())
  const permitidos = new Set(todosLosRechazos().map((rechazo) => rechazo.mensaje))

  // La bateria completa de entradas que el punto de entrada puede rechazar.
  const entradasMalas: unknown[] = [
    { vecino: { ...ROSA, nombre: '' }, monto: 5000, autor: 'dueño' },
    { vecino: { ...ROSA, telefono: '' }, monto: 5000, autor: 'dueño' },
    { vecino: { ...ROSA, correo: '' }, monto: 5000, autor: 'dueño' },
    { vecino: ROSA, monto: 5000, autor: '' },
    { vecino: ROSA, monto: 0, autor: 'dueño' },
    { vecino: ROSA, monto: -500, autor: 'dueño' },
    { vecino: ROSA, monto: '5000', autor: 'dueño' },
    { vecino: ROSA, monto: 1500.5, autor: 'dueño' },
    { vecino: ROSA, autor: 'dueño' },
    { monto: 5000, autor: 'dueño' },
    {},
    'esto no es un registro',
    '',
  ]

  try {
    for (const entrada of entradasMalas) {
      const respuesta = await fetch(`${servidor.url}/fiados`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: typeof entrada === 'string' ? entrada : JSON.stringify(entrada),
      })
      const cuerpo = await respuesta.json()

      assert.ok(respuesta.status >= 400, 'esta entrada tenia que rechazarse')
      revisarJerga(cuerpo.mensaje)
      assert.ok(
        permitidos.has(cuerpo.mensaje),
        `el mensaje "${cuerpo.mensaje}" no esta en el catalogo de errores.ts`,
      )
    }
  } finally {
    await servidor.cerrar()
  }
})

// Restriccion 1 ──────────────────────────────────────────────────────────────
test('restriccion 1 · NO hay tope de deuda: un monto absurdo se acepta', async () => {
  const servidor = await escuchar(0, new RepositorioEnMemoria())

  try {
    // Si alguien agrega un limite de credito, esta prueba falla. La politica de
    // fiado es del negocio, hoy informal, y el sistema la registra sin endurecerla.
    const respuesta = await fetch(`${servidor.url}/fiados`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ vecino: ROSA, monto: 2_000_000_000, autor: 'dueño' }),
    })
    const cuerpo = await respuesta.json()

    assert.equal(respuesta.status, 201, 'un monto alto no es motivo de rechazo')
    assert.equal(cuerpo.cuenta.saldo, 2_000_000_000)
    assert.equal('advertencia' in cuerpo, false, 'tampoco se advierte: no hay tope que oponer')
  } finally {
    await servidor.cerrar()
  }
})

// Restriccion 3 ──────────────────────────────────────────────────────────────
test('restriccion 3 · ni un dato personal ni un monto salen en las trazas', async () => {
  const servidor = await escuchar(0, new RepositorioEnMemoria())
  const capturado: string[] = []

  const originales = {
    log: console.log,
    info: console.info,
    warn: console.warn,
    error: console.error,
    debug: console.debug,
  }
  for (const nombre of Object.keys(originales) as Array<keyof typeof originales>) {
    console[nombre] = (...argumentos: unknown[]) => {
      capturado.push(argumentos.map((valor) => String(valor)).join(' '))
    }
  }

  try {
    const registrar = (cuerpo: unknown) =>
      fetch(`${servidor.url}/fiados`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(cuerpo),
      })

    await registrar({ vecino: ROSA, monto: 5000, autor: 'dueño' })
    await registrar({ vecino: { ...ROSA, correo: '' }, monto: 5000, autor: 'dueño' })
    await registrar({ vecino: { ...ROSA, correo: 'otra@correo.cl' }, monto: 7000, autor: 'dueño' })
  } finally {
    Object.assign(console, originales)
    await servidor.cerrar()
  }

  const trazas = capturado.join('\n')
  const sensibles = [ROSA.nombre, ROSA.telefono, ROSA.correo, ROSA.direccion, '5000', '7000']

  for (const dato of sensibles) {
    assert.ok(!trazas.includes(dato), `una traza de operacion expuso "${dato}"`)
  }
})
