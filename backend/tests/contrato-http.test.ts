// T009 · El punto de entrada, contra un servidor real en un puerto efimero.
// Verifica contracts/registrar-fiado.md: codigos, forma de la respuesta y D5.

import test from 'node:test'
import assert from 'node:assert/strict'

import { escuchar } from '../src/http/servidor.ts'
import { RepositorioEnMemoria } from '../src/adaptadores/repositorio-memoria.ts'

const ROSA = {
  nombre: 'Rosa Pérez',
  telefono: '+56911111111',
  correo: 'rosa@correo.cl',
  direccion: 'Los Aromos 123',
}

async function conServidor<T>(
  prueba: (contexto: {
    registrar: (cuerpo: unknown) => Promise<{ estado: number; cuerpo: any }>
    pedir: (ruta: string, opciones?: RequestInit) => Promise<Response>
    repositorio: RepositorioEnMemoria
  }) => Promise<T>,
): Promise<T> {
  const repositorio = new RepositorioEnMemoria()
  const servidor = await escuchar(0, repositorio)

  const pedir = (ruta: string, opciones?: RequestInit) =>
    fetch(`${servidor.url}${ruta}`, opciones)

  const registrar = async (cuerpo: unknown) => {
    const respuesta = await pedir('/fiados', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo),
    })
    return { estado: respuesta.status, cuerpo: await respuesta.json() }
  }

  try {
    return await prueba({ registrar, pedir, repositorio })
  } finally {
    await servidor.cerrar()
  }
}

test('POST /fiados · 201 con la forma exacta del contrato', async () => {
  await conServidor(async ({ registrar }) => {
    const { estado, cuerpo } = await registrar({ vecino: ROSA, monto: 5000, autor: 'dueño' })

    assert.equal(estado, 201)
    assert.deepEqual(Object.keys(cuerpo).sort(), ['cuenta', 'fiado', 'vecino'])
    assert.deepEqual(Object.keys(cuerpo.fiado).sort(), ['fecha', 'id', 'monto', 'tipo'])
    assert.deepEqual(Object.keys(cuerpo.vecino).sort(), ['creado', 'id', 'nombre'])
    assert.deepEqual(Object.keys(cuerpo.cuenta).sort(), ['id', 'saldo'])

    assert.equal(cuerpo.fiado.monto, 5000)
    assert.equal(cuerpo.fiado.tipo, 'deuda')
    assert.equal(cuerpo.vecino.creado, true)
    assert.equal(cuerpo.cuenta.saldo, 5000)
  })
})

test('POST /fiados · el segundo fiado acumula y no crea otro vecino', async () => {
  await conServidor(async ({ registrar, repositorio }) => {
    await registrar({ vecino: ROSA, monto: 5000, autor: 'dueño' })
    const segundo = await registrar({ vecino: ROSA, monto: 3000, autor: 'dueño' })

    assert.equal(segundo.estado, 201)
    assert.equal(segundo.cuerpo.vecino.creado, false)
    assert.equal(segundo.cuerpo.cuenta.saldo, 8000)
    assert.equal(repositorio.vecinos().length, 1)
  })
})

test('POST /fiados · 400 con mensaje y dato cuando falta un obligatorio', async () => {
  await conServidor(async ({ registrar, repositorio }) => {
    const { estado, cuerpo } = await registrar({
      vecino: { ...ROSA, correo: '' },
      monto: 5000,
      autor: 'dueño',
    })

    assert.equal(estado, 400)
    assert.equal(cuerpo.mensaje, 'Falta el correo del vecino.')
    assert.equal(cuerpo.dato, 'vecino.correo')
    assert.deepEqual(repositorio.movimientos(), [], 'un rechazo no deja efectos (SC-003)')
  })
})

test('POST /fiados · 400 ante monto cero, negativo, no numerico y con decimales', async () => {
  await conServidor(async ({ registrar }) => {
    const casos: Array<[unknown, string]> = [
      [0, 'El monto tiene que ser mayor que cero.'],
      [-500, 'El monto tiene que ser mayor que cero.'],
      ['5000', 'El monto tiene que ser un número.'],
      [1500.5, 'El monto tiene que ser un número entero de pesos.'],
    ]

    for (const [monto, mensaje] of casos) {
      const { estado, cuerpo } = await registrar({ vecino: ROSA, monto, autor: 'dueño' })
      assert.equal(estado, 400)
      assert.equal(cuerpo.mensaje, mensaje)
      assert.equal(cuerpo.dato, 'monto')
    }
  })
})

test('POST /fiados · 409 ante coincidencia parcial de identidad (Q5.1)', async () => {
  await conServidor(async ({ registrar, repositorio }) => {
    await registrar({ vecino: ROSA, monto: 5000, autor: 'dueño' })

    const otroCorreo = await registrar({
      vecino: { ...ROSA, correo: 'otra@correo.cl' },
      monto: 3000,
      autor: 'dueño',
    })
    assert.equal(otroCorreo.estado, 409)
    assert.equal(
      otroCorreo.cuerpo.mensaje,
      'Ya hay un vecino registrado con ese teléfono, pero con otro correo. Revisa los datos.',
    )
    assert.equal(otroCorreo.cuerpo.dato, 'vecino.correo')

    const otroTelefono = await registrar({
      vecino: { ...ROSA, telefono: '+56922222222' },
      monto: 3000,
      autor: 'dueño',
    })
    assert.equal(otroTelefono.estado, 409)
    assert.equal(otroTelefono.cuerpo.dato, 'vecino.telefono')

    assert.equal(repositorio.vecinos().length, 1)
    assert.equal(repositorio.movimientos().length, 1, 'los dos rechazos no dejaron efectos')
  })
})

test('POST /fiados · la fecha enviada por quien llama se ignora (D5)', async () => {
  await conServidor(async ({ registrar }) => {
    const antes = Date.now()
    const { cuerpo } = await registrar({
      vecino: ROSA,
      monto: 5000,
      autor: 'dueño',
      fecha: '2000-01-01T00:00:00.000Z',
    })

    assert.ok(new Date(cuerpo.fiado.fecha).getTime() >= antes)
  })
})

test('POST /fiados · 400 en lenguaje llano cuando el registro no se puede leer', async () => {
  await conServidor(async ({ registrar }) => {
    const { estado, cuerpo } = await registrar('esto no es un registro')

    assert.equal(estado, 400)
    assert.equal(cuerpo.mensaje, 'No se pudo leer el registro del fiado. Revisa los datos.')
  })
})

test('el servidor solo atiende POST /fiados', async () => {
  await conServidor(async ({ pedir }) => {
    assert.equal((await pedir('/fiados')).status, 404)
    assert.equal((await pedir('/otra-cosa', { method: 'POST' })).status, 404)
  })
})
