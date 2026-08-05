# Fase 0 · Investigación y decisiones · Registrar fiado

Este archivo existe para una sola cosa: **separar lo que los tableros declararon de lo que hubo que
decidir acá.** Cada decisión lleva su alternativa descartada, para que una revisión posterior pueda
volver sobre ella sin arqueología.

Las cinco dudas de negocio del corte se cerraron antes, en la sesión de clarificación del
2026-08-04, y están en la sección `Clarifications` de [spec.md](./spec.md). Lo que sigue son
decisiones **técnicas**, que es lo que corresponde a esta fase.

---

## D1 · Lenguaje: TypeScript, sin paso de compilación

- **Decisión:** TypeScript sobre Node.js 22, ejecutado directamente.
- **Por qué:** el tablero dice "Backend: Node.js" y **no fija lenguaje**. Se elige TypeScript por
  consistencia con el frontend, que sí quedó fijado en TypeScript por la decisión del 2026-08-04.
  Un solo lenguaje en el proyecto es una decisión de mantención, que es lo que pide la restricción 5.
- **El dato que la hace viable, verificado y no supuesto:** Node 22 ejecuta archivos `.ts` por
  eliminación de tipos. En este entorno, con Node **v22.22.2**, `node archivo.ts` corre y
  `node --test archivo.test.ts` corre. **No hace falta compilar, ni empaquetar, ni instalar nada.**
- **Alternativa descartada:** JavaScript. Evita cualquier discusión sobre tipos, pero pierde la
  verificación estática justo donde importa —los campos obligatorios del vecino y los dos valores
  del tipo de movimiento— y rompe la consistencia con el frontend.
- **Alternativa descartada:** TypeScript compilado con `tsc` a `dist/`. Agrega una herramienta, un
  paso de compilación y un directorio generado, para nada que este corte necesite.
- **Límite que se acepta:** la eliminación de tipos **no verifica tipos al ejecutar**. El chequeo
  estático queda a cargo del editor, vía `tsconfig.json`. Las pruebas verifican comportamiento, no
  tipos.

## D2 · Cero dependencias

- **Decisión:** ninguna dependencia de ejecución y ninguna de desarrollo. Servidor con `node:http`,
  pruebas con `node:test` y `node:assert`, identificadores con `node:crypto`.
- **Por qué:** la restricción 5 —bajo costo y baja mantención— es un límite declarado por la
  organización en dos tableros. Cada dependencia es superficie que hay que actualizar, auditar y
  explicar. Para un punto de entrada de escritura, la biblioteca estándar alcanza.
- **Alternativa descartada:** un marco de trabajo web. Aportaría enrutamiento y lectura del cuerpo
  de la petición, que acá son unas pocas líneas, a cambio de una dependencia y su cadena.
- **Alternativa descartada:** un corredor de pruebas externo. `node --test` ya corre TypeScript en
  esta versión de Node.
- **Consecuencia honesta:** el código de la capa de transporte es un poco más largo que con un
  marco de trabajo. Es el intercambio elegido, no un descuido.

## D3 · Acceso a datos: SQL explícito detrás de un puerto

- **Decisión:** consultas SQL escritas a mano, tras una interfaz —`RepositorioFiados`— con dos
  implementaciones: una en memoria para las pruebas y una de PostgreSQL para producción.
- **Por qué el SQL y no un mapeador objeto-relacional:** el tablero declara **"ORM o consultas
  SQL"** como dos alternativas, así que elegir es obligación de esta fase. Se elige SQL porque las
  dos decisiones más delicadas del corte tienen que quedar **visibles**: el saldo se calcula con una
  suma, y la creación de vecino, cuenta y movimiento ocurre en una sola transacción. Un mapeador
  esconde ambas, y además empuja el saldo hacia una columna almacenada, que es exactamente lo que
  `Q2` descartó.
- **Por qué el puerto:** en este entorno **no hay motor de base de datos** —no hay `psql`— y no está
  disponible aprovisionar contenedores. Sin el puerto no habría ninguna prueba ejecutable del
  comportamiento, y "verificar" el corte se reduciría a leer el código. Con él, el caso de uso se
  prueba completo, sin infraestructura.
- **Alternativa descartada:** acceso directo desde el caso de uso. Más corto, y deja el
  comportamiento sin cobertura mientras no exista una base de datos.
- **Límite declarado:** el adaptador de PostgreSQL **no queda cubierto por pruebas automatizadas**
  acá. Su SQL es revisable y su esquema se entrega, pero nadie lo ha ejecutado. Está anotado en
  [quickstart.md](./quickstart.md) y es la deuda de verificación más grande del corte.

## D4 · El monto es un entero de pesos, no un decimal

- **Decisión:** el monto se representa y se almacena como **entero**, en pesos chilenos sin
  fracción.
- **Por qué:** el peso chileno no tiene subunidad en circulación, y un almacén de barrio fía montos
  redondos. Un entero elimina de raíz los errores de redondeo de la aritmética de punto flotante,
  que en un saldo de deuda se ven como centavos que nadie puede explicar —y el principio IV dice que
  la confianza gana—.
- **Lo que ningún tablero declara, y hay que decir que no está:** **la moneda no aparece en ninguno
  de los 231 post-its.** Se asume peso chileno porque el negocio es un almacén de barrio en Chile y
  la única norma citada en la entrega es la ley chilena 19.628. Es un supuesto de esta fase, no un
  dato del tablero, y se **confirmó explícitamente el 2026-08-04**: queda como supuesto aceptado, no
  como omisión que nadie miró.
- **Alternativa descartada:** decimal de precisión fija. Correcta para monedas con fracción, e
  innecesaria acá; agrega conversiones y una discusión de precisión que el negocio no tiene.
- **Alternativa descartada:** número de punto flotante. Es el error clásico en dinero.

## D5 · La fecha del movimiento la pone el sistema, no quien llama

- **Decisión:** la fecha del movimiento se fija en el servidor al registrar. **No se acepta como
  dato de entrada.**
- **Por qué:** aceptarla permitiría antedatar una deuda, y la antigüedad de la deuda es lo que
  gobierna toda la cobranza del sistema completo —`FR-API-032` y el umbral de `FR-API-030`—. Que un
  dato con esa consecuencia venga de afuera, sin nadie que lo valide, es una puerta abierta.
- **Alternativa descartada:** recibirla del cliente para registrar fiados de días anteriores. Es un
  caso de uso real —el cuaderno se pasa a la aplicación con atraso— pero **ningún post-it lo
  declara**, y habilitarlo sin regla de validación crea el problema de arriba. Queda como pregunta
  para el patrocinador.

## D6 · Identidad del vecino: el par correo + teléfono, garantizado por la base

- **Decisión:** `Q5.1` fijó que el mismo vecino es el que coincide en correo **y** teléfono. Se
  implementa con una **restricción de unicidad sobre el par** en la base de datos, además de la
  comprobación en el caso de uso.
- **Por qué en los dos lugares:** la comprobación en el caso de uso es la que produce el mensaje en
  lenguaje llano que exige el principio VII. La restricción en la base es la que impide que dos
  registros simultáneos creen dos veces al mismo vecino, que la comprobación sola no puede evitar.
- **Coincidencia parcial** —mismo teléfono con otro correo, o al revés—: se rechaza, según `Q5.1`.
  Se detecta con una consulta previa por cada uno de los dos campos.
- **Alternativa descartada:** confiar solo en la restricción de la base y traducir su error. El
  mensaje resultante nace de un error de motor de base de datos, y traducirlo a lenguaje llano sin
  perder el sentido es frágil: es la vía por la que se filtra la palabra "constraint" al usuario.

## D7 · Nombre y dirección no se actualizan al registrar un fiado

- **Decisión:** cuando el par correo + teléfono corresponde a un vecino ya registrado, se le agrega
  el movimiento y **los datos existentes no se modifican**, aunque el registro traiga un nombre o
  una dirección distintos. El fiado **se acepta**.
- **Por qué:** este corte no tiene operación de corrección de datos —ningún post-it la declara— así
  que sobrescribir sería inventar una. Y rechazar por una diferencia de tipeo en el nombre bloquearía
  el mostrador por algo que no afecta a la deuda.
- **Alternativa descartada:** actualizar los datos con lo último recibido. Es una operación de
  modificación encubierta, sin decisión de negocio detrás.
- **Alternativa descartada:** rechazar si el nombre difiere. Convierte un typo en un fiado no
  registrado, y el fiado no registrado es la fuga de dinero que el principio I busca cerrar.
- **Queda anotado como limitación** en el spec: un vecino que cambie de datos exige una operación
  que nadie ha especificado.

## D8 · Identificadores: generados por el sistema, no correlativos

- **Decisión:** identificadores universales únicos, generados con `node:crypto`.
- **Por qué:** no exponen cuántos vecinos ni cuántas deudas hay, lo que importa cuando el dato es
  financiero y sensible (restricción 3). Y no requieren dependencia alguna.
- **Alternativa descartada:** correlativo de la base de datos. Más corto de leer, y filtra volumen
  de negocio a quien vea un identificador.

## D9 · Sin objetivo de rendimiento

- **Estado:** **no declarado en ninguno de los ocho tableros.** No se fija una cifra.
- **Por qué no bloquea:** el corte es un registro de escritura para un almacén de una ubicación con
  uno o dos usuarios. Ningún objetivo plausible cambiaría el diseño.
- **Lo que no se hace:** inventar "menos de 200 ms" para llenar el casillero. De los 231 post-its de
  la entrega la única restricción cuantificada es "máximo 3 toques", que es de cobranza y está fuera
  de este corte. Queda como pregunta para el patrocinador.
