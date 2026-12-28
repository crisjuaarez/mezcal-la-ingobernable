# Mezcal La Ingobernable

Landing conversacional para vender mezcal artesanal de Zihuaquio, Guerrero, a todo México. El chat es la página principal: Brava, la asistente, cotiza, explica el proceso y deja el pedido escrito en WhatsApp.

Sitio estático: HTML, CSS y JavaScript, sin dependencias en producción ni paso de build. Todo lo que carga vive en `public/`.

```bash
npx serve public      # verlo en local (con doble clic también abre, pero sin el movimiento de cámara)
npm test              # Brava sin navegador: pláticas completas con su pedido, su total y lo que contesta
npm ci && npm run test:pagina  # recorrido en un navegador real, en siete tamaños
npm run revisa        # ESLint y Prettier
```

Netlify publica `public/` en cada push a `main` (ver `netlify.toml`).

## Dónde está cada cosa

| Archivo | Qué hace |
|---|---|
| `public/js/datos.js` | Objeto `N`: WhatsApp, precios, envío y datos por confirmar |
| `public/js/texto.js` | Limpia la frase y le saca números, ciudades, dirección, fecha y nombres. No sabe de pedidos |
| `public/js/pedido.js` | `Pedido`: botellas, cajas y total. Sin interfaz |
| `public/js/interprete.js` | `interpreta(frase)`: qué productos, cuántos y con qué nombre |
| `public/js/cambios.js` | `cambia(p, frase)`: corregir lo que ya se lleva («quita la Plata», «una que sea Oro») |
| `public/js/temas.js` | Qué preguntan y qué se contesta |
| `public/js/brava.js` | Lleva la plática: memoria del turno anterior, deshacer y mensaje de WhatsApp (`responder`, `textoPedido`) |
| `public/js/interfaz.js` | Plática, tarjetas, edición del pedido, teclado móvil y restauración al recargar |
| `public/js/escena.js` | Seis tomas con profundidad real (WebGL), videos de la jima, la tahona y el llenado, fuego, humo, burbujas, hojuelas y etiquetas |
| `public/js/datos3d.js` | Generado por Blender: miniaturas y coordenadas proyectadas |
| `public/js/juego.js` | Minijuego «Vuelo ingobernable» |
| `tests/brava.test.mjs` | Tabla de pedidos y tabla de respuestas |
| `tests/pedidos.test.mjs` | Formas de pedir, corregir, grabar un nombre y dar un domicilio, y lo que debe quedar |
| `tests/platicas.test.mjs`, `platicas.json` | Pláticas de punta a punta con su resultado revisado a mano, reglas generales y precios de `index.html` contra `datos.js` |
| `tests/pagina.mjs` | Con Playwright: portada, pasos, etiquetas, pausa, pedido, recarga, cierre por WhatsApp, muchas cajas, deshacer y venta sin la escena |
| `blender/` | Fuentes 3D de todas las imágenes ([cómo se hacen](blender/LEEME.md)) |

### Cambiar precios o datos

Todo vive en `N`. Un valor en `null` se muestra entre corchetes y Brava dice que no lo sabe; al llenarlo, el corchete desaparece en toda la página.

```js
paqueteria: null            // «Paquetería: [paquetería y número de guía]»
paqueteria: 'texto real'    // «Paquetería: texto real»
```

### Cómo entiende un pedido

```
frase → texto.js → interprete.js → cambios.js (si corrige) o Pedido.aplica() (si agrega) → brava.js contesta
```

Tres reglas mandan sobre todo lo demás:

1. Una pregunta nunca cambia el pedido.
2. Un cambio solo se aplica si se entiende completo; si no, el pedido se queda igual y se pregunta.
3. Todo cambio se puede deshacer, también los que se hacen con botones.

Si una frase real se entiende mal, agrégala a `tests/platicas.json`, corrige y corre `ACTUALIZA=1 npm test`. Revisa el diff del archivo antes de guardarlo: es el contrato de lo que Brava cobra y dice.

### Conectar un modelo de IA

Brava responde con reglas locales, sin red. Para usar un modelo, sustituye `responder(texto)` y conserva su forma de salida:

```js
{ t: ['párrafos en HTML'], c: ['precios' | 'regalo' | 'pedido' | 'proceso' | 'hojuelas:oro' | 'pregunta' | 'wa'], q: ['sugerencias'], d: ['texto después de las tarjetas'] }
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
