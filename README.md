# Mezcal La Ingobernable

Landing conversacional para vender mezcal artesanal de Zihuaquio, Guerrero, a todo México. El chat es la página principal: Brava, la asistente, cotiza, explica el proceso y deja el pedido escrito en WhatsApp.

Sitio estático: HTML, CSS y JavaScript, sin dependencias en producción. El código vive en `public/` y así mismo abre; para publicarlo, `npm run build` junta los scripts y los estilos en un archivo cada uno, con su huella en el nombre, y los deja en `dist/`.

```bash
npx serve public      # verlo en local (con doble clic también abre, pero sin el movimiento de cámara)
npm test              # Brava sin navegador: pláticas completas con su pedido, su total y lo que contesta
npm ci && npm run test:pagina  # recorrido en un navegador real, en siete tamaños
npm run revisa        # ESLint y Prettier
npm run build         # dist/: lo que se publica
PUBLICO=dist npm run test:pagina  # el mismo recorrido sobre lo que se publica
```

Netlify corre `npm run build` y publica `dist/` en cada push a `main` (ver `netlify.toml`).

## Dónde está cada cosa

| Archivo | Qué hace |
|---|---|
| `public/js/datos.js` | Objeto `N`: WhatsApp, precios, envío y datos por confirmar |
| `public/js/texto.js` | Limpia la frase y le saca números, ciudades, dirección y fecha. No sabe de pedidos |
| `public/js/grabado.js` | Lo que va escrito en la caja: separa el texto de las indicaciones, reconoce nombres y los reparte entre varias cajas |
| `public/js/sentido.js` | Decide si una frase es para pedir o solo platica, y si contestó que sí a un precio |
| `public/js/pedido.js` | `Pedido`: botellas, cajas y total. Sin interfaz |
| `public/js/interprete.js` | `interpreta(frase)`: qué productos, cuántos y con qué nombre |
| `public/js/marco.js` | `leeMarco(frase)`: el pedido completo leído de una vez, en cualquier orden («3 cajas con nombre: Ana con Oro, Luis…»). Si algo no cuadra devuelve `null` y sigue la lectura por partes |
| `public/js/partes.js` | Mensajes largos: separa la plática del pedido, junta lo que se pide en varias oraciones y contesta las preguntas que vengan de paso |
| `public/js/cambios.js` | `cambia(p, frase)`: corregir lo que ya se lleva («quita la Plata», «una que sea Oro») |
| `public/js/cajas.js` | Cambios a las cajas que ya se llevan: «la de regalo con Plata y la otra con Oro», «hazla personalizada», «otra igual para Luis» |
| `public/js/directos.js` | Cambios que se entienden de una sola lectura: «ponlas en cajas», «una que diga Mamá», «regresa la Plata». Una función por regla |
| `public/js/temas.js` | Qué preguntan y qué se contesta |
| `public/js/charla.js` | Lo que no es venta: esperar, quejarse, pedir una foto, agradecer |
| `public/js/cuentas.js` | Todo lo que lleva dinero en la respuesta: cotizar, confirmar una pieza, cerrar con el total |
| `public/js/reparto.js` | Varios nombres para varias cajas: se cuentan antes de anotar y no se tira ninguno |
| `public/js/hilo.js` | Memoria de la plática: qué se estaba viendo y qué contesta un «sí», «la otra» o «esa» |
| `public/js/llano.js` | Pasa la frase a su forma directa antes de leerla: quita cortesía, correcciones y rodeos («se me fue el dedo, es 1») |
| `public/js/corrige.js` | «no, mejor…», «la de Ana cámbiala», «cancela la otra»: pasa las maneras de corregirse a una sola y recuerda de quién es cada caja |
| `public/js/cuidado.js` | Revisa cada turno contra el pedido anterior: acomoda lo que quedó suelto y, si la lectura no cuadra, no anota: pregunta «¿es esto?» |
| `public/js/adivina.js` | Última lectura de un cambio que ninguna regla entendió: arma cómo quedaría y siempre pide un «sí» antes de tocar el pedido |
| `public/js/clara.js` | Gramática corta y estricta: ¿la frase se lee de una sola manera? Si no, `brava.js` lee el pedido de vuelta y espera un «sí» |
| `public/js/senala.js` | «a la del abuelo ponle Oro», «ponle nombre a una»: cambios que señalan una sola caja de varias |
| `public/js/lector.js` | Segunda lectura, independiente de todo lo anterior: parte la frase en fichas, arma las cosas que nombra y dice cómo quedaría el pedido |
| `public/js/entrega.js` | Lo primero que se lee: aparta a dónde va, quién recibe, teléfono y fecha, para que «calle Allende 45» no sean 45 botellas. Con varios destinos guarda lo que dijo con sus palabras |
| `public/js/cambia.js` | Cambios sobre lo que ya lleva: «quita a Mary y pon a Mimi», «las 6 en caja», «¿y sin las platas?», «no, agrega una Rosa» |
| `public/js/encamina.js`, `recapacita.js` | Lo que se dice de mil maneras y es una sola cosa, y arrepentirse: deletrear, «siempre sí», «ya nada más 2» |
| `public/js/brava.js` | Entrada (`responder`), orden en que se atiende una frase (`TURNO`) y qué se hace cuando las dos lecturas no coinciden (`compara`) |
| `public/js/mensaje.js` | El mensaje de WhatsApp y la revisión del grabado (`textoPedido`) |
| `public/js/interfaz.js` | Plática, tarjetas, edición del pedido, teclado móvil y restauración al recargar |
| `public/js/escena.js` | Seis tomas con profundidad real (WebGL), videos de la jima, la tahona, la fermentación y el llenado, fuego, humo, hojuelas y etiquetas |
| `public/js/datos3d.js` | Generado por Blender: miniaturas y coordenadas proyectadas |
| `public/js/juego.js` | Minijuego «Vuelo ingobernable» |
| `tests/brava.test.mjs` | Tabla de pedidos y tabla de respuestas |
| `tests/pedidos.test.mjs` | Formas de pedir, corregir, grabar un nombre y dar un domicilio, y lo que debe quedar |
| `tests/conversacion.test.mjs`, `conversacion.json` | Cientos de frases de chat que no deben mover el pedido, dichas en seis momentos de la compra; formas de decir que sí, y pláticas completas |
| `tests/platicas.test.mjs`, `platicas.json` | Pláticas de punta a punta con su resultado revisado a mano, reglas generales y precios de `index.html` contra `datos.js` |
| `tests/formas.test.mjs`, `formas.json` | 54 situaciones de compra y cientos de maneras de decir cada una, con lo que debe quedar en el pedido |
| `tests/preguntas.test.mjs`, `preguntas.json` | Preguntas de clientes: que conteste de lo que le preguntan, o nombre el dato que falta |
| `tests/frases.test.mjs` | 720 primeras frases armadas al azar (saludo, piezas, para quién, qué va grabado, ciudad y fecha, en cualquier orden): el pedido tiene que quedar como se dijo |
| `tests/simulacion.test.mjs` | 600 compras al azar de siete turnos contra un modelo de referencia: pedido y total tienen que coincidir en cada turno |
| `tests/acuerdos.test.mjs` | Lo que Brava propone y lo que cuenta como sí o como no |
| `tests/senala.test.mjs` | Pedidos con varias cajas: cambiar una sin tocar las demás, aceptar una cotización con un cambio, cerrar el pedido |
| `tests/lectura.test.mjs` | Leer de vuelta: qué se anota directo, qué se pregunta, y qué pasa si el cliente dice que sí, que no, corrige, pregunta otra cosa o sigue como si nada |
| `tests/compras.test.mjs`, `compras.json` | 1,910 pláticas de compra en diez bancos, escritas por alguien que no vio el código, con lo que debe quedar en cada turno. Mide cuántas salen exactas y cuántas anotan otra cosa sin preguntar |
| `tests/cambios.test.mjs`, `cambios.txt` | Cambios de opinión escritos por quien no vio el código: el pedido final, y que un «no» o un «ah, ok» nunca aplique lo propuesto |
| `tests/entrega.test.mjs`, `entrega.json` | Domicilios, ciudades, quién recibe, teléfonos y fechas; que nada se pierda en el mensaje de WhatsApp |
| `tests/pagina.mjs` | Con Playwright: portada, pasos, etiquetas, pausa, pedido, recarga, cierre por WhatsApp, muchas cajas, deshacer y venta sin la escena |
| `herramientas/junta.mjs` | El build: `public/` → `dist/` |
| `blender/` | Fuentes 3D de todas las imágenes ([cómo se hacen](blender/LEEME.md)) |

### Cambiar precios o datos

Todo vive en `N`. Un valor en `null` se muestra entre corchetes y Brava dice que no lo sabe; al llenarlo, el corchete desaparece en toda la página.

```js
paqueteria: null            // «Paquetería: [paquetería y número de guía]»
paqueteria: 'texto real'    // «Paquetería: texto real»
```

### Cómo entiende un pedido

```
frase → entrega.js (aparta a dónde va y para cuándo) → cambia.js (¿es un cambio que se puede señalar sin duda?)
      → partes.js (separa mensajes largos) → llano.js y corrige.js (la dejan directa) → texto.js y grabado.js → interprete.js, que intenta primero marco.js → sentido.js (¿habla de pedir?)
      → brava.js recorre TURNO y contesta el primero que sepa:
        cajas.js, directos.js y cambios.js (corrigen) · hilo.js (sigue lo anterior) · Pedido.aplica() (agrega) · temas.js y charla.js (responde)
      → cuidado.js compara el pedido de antes con el de después; si algo no cuadra, lo regresa y pregunta
        adivina.js propone cómo quedaría un cambio que nadie entendió
      → lector.js lee la misma frase por su cuenta y clara.js con una gramática mínima
        ¿coinciden? Se anota · ¿solo una la entendió? «Tu pedido quedaría así… ¿Lo dejo así?»
        ¿entendieron cosas distintas? «Te entendí de dos maneras», con las dos para escoger
```

Cinco reglas mandan sobre todo lo demás:

1. Platicar o preguntar nunca cambia el pedido. `sentido.js` no lista lo que no es un pedido, sino las pocas palabras que sí caben en uno: si sobra una, se pregunta.
2. Un cambio solo se aplica si se entiende completo; si no, el pedido se queda igual y se pregunta.
3. Dos lecturas que no se conocen tienen que coincidir. Si no, se lee de vuelta o se dan a escoger las dos, como hace quien vende por teléfono. Solo un «sí» claro acepta un cambio: ni un «ok, ya vi», ni la ciudad, ni un «no» seguido de otra cosa.
4. Todo cambio se puede deshacer, también los que se hacen con botones.
5. Antes de WhatsApp hacen falta la ciudad, lo que se graba en cada caja personalizada y que el cliente marque que revisó su pedido completo. Si algo cambia, se vuelve a revisar.

### Qué tan bien entiende

Las reglas no cubren todas las maneras de hablar. Cada banco de pláticas lo escribió alguien que no vio el código, y la cifra que cuenta es la de la primera corrida, antes de corregir nada:

| Banco | Cómo es | Exactas a la primera | Hoy |
|---|---|---|---|
| 1 | Compras comunes | 55 % | 100 % |
| 2 | Compras comunes | 58 % | 99 % |
| 3 | Difícil a propósito | 42 % | 95 % |
| 4 | Parecido a WhatsApp | 71 % | 100 % |
| 5 | Difícil: correcciones y varias personas | 54 % | 98 % |
| 6 | Difícil: mensajes largos | 60 % | 94 % |
| 7 | Parecido a WhatsApp | 67 % | 95 % |
| 8 | Parecido a WhatsApp, ya con lectura de vuelta | 75 % | 96 % |
| 9 | Escrito contra lo que peor se leía: arrepentirse, historias largas, «la de mi suegro» | 33 % | 69 % |
| 10 | Parecido a WhatsApp, ya con dos lecturas | 78 % | 92 % |

«Exacta» es la plática completa, turno por turno. La cifra que más importa es otra: cuántas anotan algo distinto **sin haberlo leído antes**. A la primera fueron 7 de cada 100 en el banco 7, 2 en el 8, 8 en el 9 y 2 en el 10; la versión anterior a la segunda lectura sacaba 4 en ese mismo décimo. Lo demás que falla se queda en una pregunta. Brava lee de vuelta 12 de cada 100 frases y da a escoger en 7; «2 Oro a Puebla» o «mejor con Plata» se anotan sin preguntar. La columna «Hoy» solo dice que no se ha roto nada.

Esto es lo que dan las reglas. De una plática nueva, una de cada cinco todavía necesita que el cliente repita algo o toque un botón; un modelo de lenguaje detrás lo bajaría (ver abajo).

Si una frase real se entiende mal, agrégala a `tests/conversacion.json` (o la plática completa a `tests/platicas.json`), corrige y corre `ACTUALIZA=1 npm test`. Revisa el diff del archivo antes de guardarlo: es el contrato de lo que Brava cobra y dice.

### Conectar un modelo de IA

Brava responde con reglas locales, sin red. Para usar un modelo, sustituye `responder(texto)` y conserva su forma de salida:

```js
{ t: ['párrafos en HTML'], c: ['precios' | 'regalo' | 'pedido' | 'proceso' | 'hojuelas:oro' | 'pregunta' | 'caso' | 'wa'], q: ['sugerencias'], d: ['texto después de las tarjetas'] }
```

`t` y `d` se insertan como HTML: escapa con `esc()` todo lo que venga del modelo o del cliente. La llave del modelo va en un backend, nunca en este sitio.

## Catálogo vigente

| Producto | Precio (MXN) |
|---|---|
| Plata, 750 ml | $800 |
| Oro 24K, 750 ml | $900 |
| Oro Rosa, 750 ml | $900 |
| Caja de regalo | $1,800 |
| Caja personalizada | $2,100 |
| Envío a todo México | $200 por pedido |

Las cajas llevan botella a elección, llavero y caballitos exclusivos de la marca, y botana sorpresa. Entrega de 2 a 3 días. Pago por transferencia.

## Accesibilidad y respaldo

- Respeta «reducir movimiento»: la escena no avanza sola y las tarjetas no se animan.
- Sin WebGL la escena se dibuja en 2D; si una imagen no carga, la compra sigue funcionando.
- La plática y el pedido se guardan solo en `sessionStorage` del navegador. Nada sale hasta que la persona manda el WhatsApp.

## Licencias

Tipografías Antonio y Hanken Grotesk: SIL Open Font License 1.1. Texturas de Poly Haven: CC0. El nombre, el logo y las etiquetas son de La Ingobernable.
