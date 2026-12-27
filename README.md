# Mezcal La Ingobernable

Landing conversacional para vender mezcal artesanal de Zihuaquio, Guerrero, a todo México. El chat es la página principal: Brava, la asistente, cotiza, explica el proceso y deja el pedido escrito en WhatsApp.

Es un solo archivo, `public/index.html`, sin dependencias ni paso de build. Las tipografías cargan de Google Fonts.

## Correrla en local

```bash
npx serve public
```

También abre directo con doble clic en `public/index.html`.

## Despliegue

Netlify publica solo la carpeta `public/` (ver `netlify.toml`). No hay comando de build.

## Cómo está organizado `public/index.html`

| Bloque | Qué hace |
|---|---|
| `1. Datos del negocio` | Objeto `N`: WhatsApp, precios, envío y datos por confirmar |
| `2. La escena` | `crearEscena()`: corte transversal en SVG, seis pasos, con pausa y navegación |
| `3. Brava` | `leerProductos()`, `TEMAS`, `R` y `responder()`: entiende el mensaje, arma el pedido y contesta |
| `4. Interfaz` | Mensajes, tarjetas, pedido, vitrina de hojuelas y manejo del teclado móvil |
| `5. Minijuego` | `Juego`: canvas, un solo botón, cuatro personajes a elegir (`PERS`, solo cambia el dibujo), 8 hojuelas llenan una botella. Pide confirmar mayoría de edad y no da premios |

### Cambiar precios o datos

Todo vive en `N`. Un valor en `null` se muestra entre corchetes y Brava dice que no lo sabe; al llenarlo, el corchete desaparece en toda la página.

```js
entrega: null            // «Tiempo de entrega: [días de entrega]»
entrega: 'texto real'    // «Tiempo de entrega: texto real»
```

### Conectar un modelo de IA

Brava responde con reglas locales, sin red. Para usar un modelo, sustituye `responder(texto)` y conserva su forma de salida:

```js
{ t: ['párrafos en HTML'], c: ['precios' | 'regalo' | 'pedido' | 'proceso' | 'hojuelas:oro' | 'pregunta' | 'wa'], q: ['sugerencias'], d: ['texto después de las tarjetas'] }
```

`t` y `d` se insertan como HTML: escapa con `esc()` todo lo que venga del modelo o del cliente. La llave del modelo va en un backend, nunca en este archivo.

## Catálogo vigente

| Producto | Precio (MXN) |
|---|---|
| Plata, 750 ml | $800 |
| Oro 24K, 750 ml | $900 |
| Oro Rosa, 750 ml | $900 |
| Caja de regalo | $1,800 |
| Caja personalizada | $2,100 |
| Envío a todo México | $200 por pedido |

Las cajas llevan botella a elección, llavero y caballitos exclusivos de la marca, y botana sorpresa. Pago por transferencia.

## Pendientes antes de lanzar

- [ ] Días de entrega y paquetería
- [ ] Garantía si la botella llega rota
- [ ] Ficha de grado alimenticio de las hojuelas (oro, plata y oro rosa)
- [ ] Pureza de la plata
- [ ] Grados de alcohol de cada edición
- [ ] Número de caballitos por caja y alérgenos de la botana
- [ ] Factura, certificado y lote
- [ ] Precio de mayoreo
- [ ] Maestro mezcalero, año de fundación, notas de cata, horas de horno y equipo de molienda
- [ ] Validar con el maestro mezcalero que la escena corresponde a su proceso
- [ ] Cambiar el logo tipográfico y las botellas ilustradas por el logo en SVG y fotos propias
- [ ] Probar en un iPhone y un Android reales

## Accesibilidad

- Respeta `prefers-reduced-motion`: la escena queda fija y se navega por paso.
- Soporta de 320 px a escritorio, en horizontal y con el teclado abierto (`visualViewport`).
- El pedido pide confirmar mayoría de edad antes de abrir WhatsApp.

### Si Netlify bloquea un despliegue

El plan gratuito, con repositorio privado, solo construye commits de miembros verificados de la cuenta. Si aparece «Unrecognized Git contributor», revisa que tu cuenta de GitHub esté conectada en tu perfil de Netlify y ligada en **Manage Git contributors**. Mientras tanto, el dueño puede lanzarlo a mano en **Deploys → Trigger deploy**.
