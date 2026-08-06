// Los mensajes de rechazo del corte. Origen: contracts/registrar-fiado.md (Q4, Q5.1).
//
// Los siete textos de la tabla del contrato se escriben ACA, literales, y son los
// unicos que el sistema emite. Que vivan en un solo archivo es lo que hace posible
// la compuerta del principio VII: tests/constitucion.test.ts recorre el catalogo
// completo y falla si alguno usa vocabulario tecnico.
//
// Por que un objeto plano y no una subclase de Error: un Error arrastra una pila de
// llamadas, y la pila es exactamente la clase de texto que el principio VII prohibe
// que llegue a una persona. Un objeto sin pila no se puede filtrar por descuido.

export type CausaDeRechazo =
  | 'dato_faltante'
  | 'monto_invalido'
  | 'conflicto_de_identidad'
  | 'registro_ilegible'
  | 'no_se_pudo_registrar'

export type RechazoDeRegistro = {
  readonly esRechazo: true
  readonly causa: CausaDeRechazo
  /** Lo unico pensado para mostrarse a una persona. Sin vocabulario tecnico. */
  readonly mensaje: string
  /** Nombra el campo para que el frontend pueda marcarlo. No siempre hay uno. */
  readonly dato?: string
}

function rechazo(causa: CausaDeRechazo, mensaje: string, dato?: string): RechazoDeRegistro {
  return Object.freeze({ esRechazo: true as const, causa, mensaje, dato })
}

/**
 * El catalogo completo. Cada entrada es una fila de la tabla del contrato.
 *
 * Las dos ultimas —`registroIlegible` y `noSePudoRegistrar`— NO estan en el
 * contrato: son los dos casos que el transporte tiene que poder responder y que
 * ningun documento previo cubrio. Se agregan acá, y no como texto suelto en la
 * capa http, para que queden bajo la misma compuerta que las demas.
 */
export const rechazos = {
  faltaNombre: () => rechazo('dato_faltante', 'Falta el nombre del vecino.', 'vecino.nombre'),
  faltaTelefono: () => rechazo('dato_faltante', 'Falta el teléfono del vecino.', 'vecino.telefono'),
  faltaCorreo: () => rechazo('dato_faltante', 'Falta el correo del vecino.', 'vecino.correo'),
  faltaAutor: () => rechazo('dato_faltante', 'Falta indicar quién registra el fiado.', 'autor'),

  montoNoPositivo: () => rechazo('monto_invalido', 'El monto tiene que ser mayor que cero.', 'monto'),
  montoNoNumerico: () => rechazo('monto_invalido', 'El monto tiene que ser un número.', 'monto'),
  montoConDecimales: () =>
    rechazo('monto_invalido', 'El monto tiene que ser un número entero de pesos.', 'monto'),

  telefonoDeOtroVecino: () =>
    rechazo(
      'conflicto_de_identidad',
      'Ya hay un vecino registrado con ese teléfono, pero con otro correo. Revisa los datos.',
      'vecino.correo',
    ),
  correoDeOtroVecino: () =>
    rechazo(
      'conflicto_de_identidad',
      'Ya hay un vecino registrado con ese correo, pero con otro teléfono. Revisa los datos.',
      'vecino.telefono',
    ),

  registroIlegible: () =>
    rechazo('registro_ilegible', 'No se pudo leer el registro del fiado. Revisa los datos.'),
  noSePudoRegistrar: () =>
    rechazo('no_se_pudo_registrar', 'No se pudo registrar el fiado. Vuelve a intentarlo.'),
} as const

/** Todos los rechazos que el sistema puede emitir. La compuerta del principio VII los recorre. */
export function todosLosRechazos(): RechazoDeRegistro[] {
  return Object.values(rechazos).map((crear) => crear())
}

export function esRechazo(valor: unknown): valor is RechazoDeRegistro {
  return typeof valor === 'object' && valor !== null && (valor as RechazoDeRegistro).esRechazo === true
}
