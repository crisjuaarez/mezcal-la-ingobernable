# Mezcal La Ingobernable

Landing conversacional para vender mezcal artesanal de Zihuaquio, Guerrero, a todo México. El chat es la página principal: Brava, la asistente, cotiza, explica el proceso y deja el pedido escrito en WhatsApp.

Sitio estático: HTML, CSS y JavaScript, sin dependencias en producción ni paso de build. Todo lo que carga vive en `public/`.

```bash
npx serve public      # verlo en local (con doble clic también abre, pero sin el movimiento de cámara)
npm test              # batería de Brava: más de 300 pláticas con su pedido y su total
npm i && npm run test:pagina   # recorrido en un navegador real, en seis tamaños
```

Netlify publica `public/` en cada push a `main` (ver `netlify.toml`).

## Dónde está cada cosa

| Archivo | Qué hace |
|---|---|
| `public/js/datos.js` | Objeto `N`: WhatsApp, precios, envío y datos por confirmar |
| `public/js/pedido.js` | Modelo del pedido e intérprete de frases (`interpreta`, `Pedido`). Sin interfaz |
| `public/js/brava.js` | Temas, respuestas y mensaje de WhatsApp (`responder`, `textoPedido`). Sin interfaz |
| `public/js/interfaz.js` | Plática, tarjetas, edición del pedido, teclado móvil y restauración al recargar |
| `public/js/escena.js` | Seis tomas con profundidad real (WebGL), fuego, humo, burbujas, hojuelas y etiquetas |
| `public/js/datos3d.js` | Generado por Blender: miniaturas y coordenadas proyectadas |
| `public/js/juego.js` | Minijuego «Vuelo ingobernable» |
| `tests/brava.test.mjs` | Pruebas de pedidos y respuestas, sin navegador |
| `tests/pagina.mjs` | Portada, pasos, pausa, pedido, recarga y proceso en el chat, con Playwright |
| `blender/` | Fuentes 3D de todas las imágenes ([cómo se hacen](blender/LEEME.md)) |

### Cambiar precios o datos

Todo vive en `N`. Un valor en `null` se muestra entre corchetes y Brava dice que no lo sabe; al llenarlo, el corchete desaparece en toda la página.

```js
paqueteria: null            // «Paquetería: [paquetería y número de guía]»
paqueteria: 'texto real'    // «Paquetería: texto real»
```

### Cómo entiende un pedido

`interpreta('2 cajas personalizadas, una con oro para Ana y otra con plata para Luis')` devuelve renglones; `Pedido.aplica()` los suma, cambia o quita y dice qué hizo. `sigueElHilo()` recuerda el turno anterior: «¿cuánto cuesta la Oro?», «dame 2». Cada caja guarda su propia botella y su propio texto. Ante la duda se pregunta o se cobra de menos, nunca de más.

Si una frase real se entiende mal, agrégala a `PEDIDOS` en `tests/brava.test.mjs` con el resultado esperado y corrige hasta que pase.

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
