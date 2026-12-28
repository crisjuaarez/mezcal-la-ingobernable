/* ───────── 4. Brava: qué contesta ─────────
   Motor local, sin red. Para conectar un modelo, sustituye `responder()` y conserva su forma de salida:
   { t: [párrafos HTML], c: [tarjetas], q: [sugerencias], d: [texto después de las tarjetas] }
   Todo lo que venga del cliente pasa por esc() antes de entrar a un párrafo. */
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const $ = (n) => '$' + n.toLocaleString('es-MX');
const falta = (nombre) => `<mark class="falta">[${nombre}]</mark>`;
const dato = (clave, nombre) => (N[clave] ? esc(N[clave]) : falta(nombre));
const px = (p, n = 1) => $(p.$ * n);
const waURL = (t) => `https://wa.me/${N.wa}?text=${encodeURIComponent(t)}`;
const lista = (...l) =>
  `<ul>${l
    .filter(Boolean)
    .map((x) => `<li>${x}</li>`)
    .join('')}</ul>`;

/* datos de quien compra; se quedan en el navegador hasta que manda el WhatsApp */
let datos = { nombre: '', ciudad: '', fecha: '', mayor: false };
let bloqueo = false; // dijo ser menor de edad

/* varias formas de decir «no lo sé», para que no suene a disco rayado */
const NO_SE = [
  'Ese dato no lo tengo y no te lo voy a inventar.',
  'Eso todavía no me lo confirman.',
  'Prefiero que te lo conteste quien lo hace.',
  'Eso no lo tengo por escrito.',
];
let vueltas = 0;
const noSe = () => NO_SE[vueltas++ % NO_SE.length];
const pidelo = (clave, resto) => (N[clave] ? '' : ` ${noSe()} ${resto}`);
const pregunta = (...claves) => (claves.every((k) => N[k]) ? [] : ['pregunta']);

/* ── edad: solo cuenta si habla de sí mismo ── */
const esMenor = (s) =>
  /\bsoy (un |una )?menor( de edad| de 18)?( |$)(?!que|a )/.test(s + ' ') ||
  /\btengo (1[0-7]|[6-9]) anos?\b(?! (de |con |casad|trabaj|viviendo|tom))/.test(s) ||
  /\b(todavia )?no (tengo|cumplo) (los )?18\b/.test(s);
const esMayor = (s) =>
  /\bsoy (ya )?mayor\b|\bmayor de (edad|18)\b|\btengo (1[89]|[2-9]\d) anos?\b|me equivoque|fue (un )?error|era broma/.test(
    s,
  );

/* ── temas, en orden de prioridad ── */
const TEMAS = [
  ['juego', /\bjueg[oa]s?\b(?! de )|\bjugar\b|\bjugamos\b|minijuego|aburrid/],
  [
    'salud',
    /embaraz|lactan|medicament|pastilla|antibiot|diabet|hipertens|presion alta|\bcruda\b|\bresaca\b|cura (la|el)|para la salud|alcoholi[cs]|adicci/,
  ],
  [
    'comestible',
    /(comestible|se comen?\b|tragar|hacen? dano|hacerme dano|toxic|venen|grado alimen|metal pesado|peligros|es segur|son segur).*(oro|plata|hojuela|metal)|(oro|plata|hojuela|metal).*(comestible|se comen?\b|tragar|hacen? dano|hacerme dano|toxic|venen|grado alimen|se pueden? (comer|tomar|beber)|peligros|es segur|son segur)/,
  ],
  ['ingles', /\b(hello|how much|how many|do you|ship to|shipping|i want|price\?*|the)\b/],
  [
    'posventa',
    /\bya (pague|transferi|deposite|hice|compre|pedi|salio|enviaron|mandaron)|no me (contestan|responden|han)|me cobraron|\bmi (guia|rastreo|envio)\b|seguimiento|(donde|como) va mi/,
  ],
  [
    'paramenor',
    /\b(herman|hij|sobrin|amig|novi|prim|niet|nin)[ao]s?\b.*\b(tiene|de|cumple) (1[0-7]|[5-9])( anos)?\b|para (un |una )?(menor|nin[ao]|adolescente)\b/,
  ],
  ['manejar', /\bmanej(o|ar|ando)\b|conduci/],
  ['cuanto_tomar', /cuant[oa]s? (puedo|debo|se puede) (tomar|beber)|emborrach/],
  ['privacidad', /mis datos|privacidad|que hacen con mi/],
  ['nollega', /no (me )?llega|nunca llega|se pierde|extravi|si transfiero y|no (me )?lo mandan|no aparece/],
  [
    'confianza',
    /estafa|fraude|confia|confio|segur[oa] (comprar|pagar)|es real\b|son reales|existen de verdad|engan|me da miedo|opinion(es)?|resen|testimoni|quien me asegura|referencias/,
  ],
  ['redes', /instagram|\big\b|facebook|tiktok|redes sociales|pagina oficial|sitio web/],
  [
    'exterior',
    /estados unidos|\busa\b|\beu\b|\beeuu\b|extranjero|internacional|fuera (de mexico|del pais)|otro pais|canada|espana|europa|colombia|argentina|texas|california(?! sur)|chicago|los angeles|houston/,
  ],
  [
    'ubicacion',
    /donde (estan|se ubican|quedan|los encuentro)|ubicad|ubicacion|direccion|domicilio fiscal|tienda fisica|punto de venta|recoger|pasar por|visitar|sucursal/,
  ],
  ['horario', /horario|a que hora|abren|cierran|atienden|contestan/],
  [
    'contenido',
    /llavero|caballito|botana|que botella|(elegir|escoger|elijo|escojo).*botella|botella.*(elegir|escoger|elijo|escojo)|cacahuate|alerg|que (trae|traen|incluye|lleva|viene|contiene)|contenido/,
  ],
  ['hojuelas', /hojuela|laminilla|chispa|\bbrill/],
  [
    'documentos',
    /factur|document|certific|\brfc\b|denominacion|\bnom\b|\bnorma\b|\blote\b|permiso|legal|original|autentic|cofepris|registro|adulter|pirata|\bfals[oa]/,
  ],
  ['cancelar', /cancel|arrepient/],
  ['conservar', /caduc|se echa a perder|(cuanto|como).*(dura|conserv|guard)|una vez abierta/],
  ['existencia', /\bstock\b|disponib|existencia|agotad/],
  ['garantia', /garanti|\brot[ao]s?\b|quebr|devol|devuel|reembols|llega mal|se rompe|danad|abierta|reclam/],
  [
    'pago',
    /\bpag[oau]|pagar|transfer|tarjeta|efectivo|oxxo|paypal|mercado ?pago|meses|deposit|clabe|contra ?entrega|al recibir|\bcuenta\b/,
  ],
  [
    'entrega',
    /\benvi[oa]|\benvian|entreg|\bllega|paqueter|tarda|cuantos dias|mandan|a domicilio|cobertura|rastre|\bguia\b|mi ciudad/,
  ],
  [
    'proceso',
    /proceso|como (lo |se |los )?(hacen|hace|elabora|produce)|elabora|destil|ferment|\bhorno|molienda|\btina\b|alambique|paso a paso/,
  ],
  ['extremo', /\bmas (barat|economic|car[ao]|fin[ao])/],
  ['medida', /\bml\b|mililitro|\blitros?\b|cuanto (pesa|mide)|\bmide|\bpesa\b|tamano|medidas|\bde (375|500|1000)\b(?! pesos)/],
  ['pureza', /(oro|plata|hojuela).*(de verdad|pur[oa]|real(es)?\b)|(de verdad|pur[oa]|real(es)?) (oro|plata)|es (oro|plata) (de )?/],
  ['diferencia', /diferencia|en que (cambia|se distingue)|que cambia entre/],
  [
    'caro',
    /\bcar[oa]s?\b|carisim|por que (cuesta|vale) tanto|tan (car|alto)|mas barat|vale la pena|por que (comprar|elegir|deberia)|que tiene de especial|que l[oa]s? hace (especial|diferente)|otro mezcal|otra marca|competencia/,
  ],
  ['mayoreo', /mayoreo|mayorista|distribu|revend|evento|\bboda|restaurant|\bbar\b|descuento|promo|rebaja|volumen/],
  [
    'ia',
    /eres (un |una )?(bot|robot|persona|ia|humano|humana|maquina|inteligencia|programa|real)|hablo con (un|una)|quien eres|como te llamas|(que|quien) es brava/,
  ],
  [
    'quienes',
    /quien(es)? (son|los|hace|esta)|historia|de donde (son|es|viene)|origen|la marca|maestro|mezcalero|zihuaquio|ambiente|sustentab|sobre ustedes/,
  ],
  ['humano', /humano|asesor|hablar con|alguien|whats|telefono|llamar|contacto/],
  ['grados', /\bgrados?\b(?! alimen)|cuanto alcohol|graduacion|porcentaje|que tan fuerte/],
  [
    'sabor',
    /\bsabe\b|sabor|notas|ahumad|como (se )?(toma|sirve|tomo|tomarlo)|tomarlo|coctel|marid|naranja|suave|fuerte/,
  ],
  ['maguey', /cupreata|papalote|maguey|agave/],
  [
    'cual',
    /recomiend|recomendacion|cual (me conviene|elijo|compro|escojo|llevo)|cual es (la |el )?(mejor|mas)|no se cual|que me sugieres/,
  ],
  [
    'regalo',
    /regal|navidad|\breyes\b|cumple|aniversario|mi (papa|mama|novi[ao]|jef[ea]|espos[ao]|herman[ao]|amig[ao]|suegr[ao])\b|para un detalle/,
  ],
  ['comopido', /como (pido|compro|ordeno|hago (un|el|mi) pedido|se (pide|compra)|le hago|funciona)|hacer (un|mi) pedido/],
  ['precios', /precio|a como|cuanto|cuesta|\bvale|cotiz|costo|lista|catalogo|presentacion|que venden|productos|que tienen/],
  [
    'pedido',
    /mi pedido|carrito|me l[ao]s? llevo|l[ao]s? quiero$|eso es todo|^es todo|^nada mas$|cerramos|\btotal\b|comprar|ordenar|\bpedir\b|finaliz|cerrar|quiero (uno|una|mezcal|comprar)|cuanto (llevo|es|seria) (todo|en total)?/,
  ],
  ['queja', /no me (gusta|gusto|convence|sirve)|eres (muy |bien )?(lent|tont|mal)|no (me )?(entiendes|ayudas)|no sirves|pesimo/],
  ['gracias', /gracias|perfecto|\bok\b|excelente|\blisto\b|\bsale\b|\bva\b|genial/],
  ['hola', /^(hola|buen[ao]s|que tal|hey|ola|que onda|saludos)/],
];
/* temas que mandan sobre un producto mencionado de paso */
const DUROS =
  'comestible posventa nollega cancelar conservar existencia medida pureza extremo confianza redes exterior ubicacion documentos garantia pago proceso diferencia caro mayoreo ia quienes sabor humano grados maguey cual'.split(
    ' ',
  );

const deEdicion = (p) => (p.renglones.find((r) => METAL.includes(r.id)) || {}).id || 'oro';
const R = {
  menor: () => ({
    t: ['Aquí nos despedimos: vendemos solo a mayores de 18 años. Si fue un error, dime tu edad y seguimos.'],
  }),
  salud: () => ({
    t: [
      'De salud no doy consejo. El mezcal es una bebida fuerte, no una medicina: si hay embarazo, lactancia o tratamiento de por medio, mejor no lo tomes y pregúntale a tu médico.',
    ],
    q: ['Quiero regalarlo'],
  }),
  paramenor: () => ({
    t: ['Para un menor de edad, no: el mezcal es solo para mayores de 18 años. Si el regalo es para un adulto, aquí sigo.'],
  }),
  ingles: () => ({
    t: [
      `My English is short. Bottles are 750 ml: ${N.prod
        .filter((p) => METAL.includes(p.id))
        .map((p) => `${p.n} ${px(p)}`)
        .join(', ')} MXN. Shipping within Mexico is ${$(N.envio)} MXN. Shipping abroad: ${dato('extranjero', 'not confirmed')}.`,
      'For anything else, write to us on WhatsApp.',
    ],
    c: ['wa'],
  }),
  posventa: () => ({
    t: [
      'Desde aquí no veo pagos ni envíos, así que no te voy a decir que ya va en camino. Escribe por WhatsApp con tu nombre, la fecha y tu comprobante, desde el mismo número con el que pediste.',
    ],
    c: ['wa'],
    q: ['¿Y si no llega?', '¿Y si llega rota?'],
  }),
  medida: () => ({
    t: [
      `Las tres botellas son de <b>750 ml</b>. Peso y medidas: ${dato('medidas', 'peso y medidas de botella y caja')}.`,
    ],
    q: ['¿Cuánto cuesta?', '¿Qué trae la caja?'],
  }),
  pureza: () => ({
    t: [
      'La marca los vende así: hojuelas de oro de 24K en la Oro, de oro rosa de 24K en la Oro Rosa y de plata en la Plata.',
      `El documento que lo respalda: ${dato('fichaMetal', 'ficha del oro, la plata y el oro rosa')}.${pidelo('fichaMetal', 'Pídelo por WhatsApp antes de comprar.')}`,
    ],
    c: pregunta('fichaMetal'),
    q: ['¿Cómo son las hojuelas?', '¿Qué diferencia hay?'],
  }),
  cancelar: () => ({
    t: [
      'Aquí no se cobra nada: mientras no transfieras, puedes cambiar o vaciar tu pedido cuando quieras.',
      `Cancelar después de pagar: ${dato('cancelacion', 'política de cancelación')}.${pidelo('cancelacion', 'Pídela por escrito en WhatsApp antes de transferir.')}`,
    ],
    c: pregunta('cancelacion'),
    q: [Pedido.piezas() ? 'Ver mi pedido' : '¿Cuánto cuesta?', '¿Es seguro comprar?'],
  }),
  conservar: () => ({
    t: [
      'El mezcal no se echa a perder como un vino. Guárdala bien cerrada, parada y lejos del sol. Ya abierta, con los meses va perdiendo aroma.',
    ],
    q: ['¿A qué sabe?', '¿Cómo son las hojuelas?'],
  }),
  existencia: () => ({
    t: [`Piezas disponibles hoy: ${dato('existencia', 'existencias')}.${pidelo('existencia', 'Que te las confirmen por WhatsApp antes de transferir.')}`],
    c: pregunta('existencia'),
    q: ['¿Cuánto cuesta?', '¿Cuánto tarda el envío?'],
  }),
  extremo: (s) => {
    const deMas = /mas (car|fin)/.test(s);
    const orden = [...N.prod].sort((a, b) => a.$ - b.$);
    const p = deMas ? orden[orden.length - 1] : orden[0];
    return {
      t: [
        `La de ${deMas ? 'mayor' : 'menor'} precio es la <b>${p.n}</b>, ${px(p)}. ${p.d}`,
        deMas ? `En botella sola, la Oro 24K y la Oro Rosa, ${px(producto('oro'))} cada una.` : '',
      ],
      q: [`Quiero una ${p.n}`, '¿Qué diferencia hay?'],
    };
  },
  queja: () => ({
    t: ['Perdón. Dime qué buscas en pocas palabras, por ejemplo «2 Oro a Monterrey», o habla directo con el equipo.'],
    c: ['wa'],
    q: ['¿Cuánto cuesta?', '¿Hacen envíos?'],
  }),
  manejar: () => ({ t: ['Si manejas, no tomes. La botella no se echa a perder por esperarte.'] }),
  cuanto_tomar: () => ({
    t: [
      'No hay una cantidad que te pueda dar por segura: depende de tu cuerpo. Sorbos chicos, comida y agua a la mano, y si vas a manejar, nada.',
    ],
    q: ['¿Cómo se toma?'],
  }),
  comestible: () => ({
    t: [
      `Buena pregunta, y no la voy a contestar a la ligera. La ficha que diga si las hojuelas son de grado alimenticio: ${dato('fichaMetal', 'ficha del oro, la plata y el oro rosa')}.`,
      N.fichaMetal
        ? ''
        : 'Mientras no la tenga, no te puedo asegurar que sean aptas para tomarse. Pídela por WhatsApp antes de comprar.',
    ],
    c: pregunta('fichaMetal'),
    q: ['¿Cómo son las hojuelas?', '¿Cuánto cuesta?'],
  }),
  privacidad: () => ({
    t: [
      'Lo que escribes aquí se queda en tu navegador. Tu nombre y tu ciudad solo salen cuando tú mandas el mensaje de WhatsApp.',
    ],
    q: ['¿Cómo se paga?'],
  }),
  confianza: () => ({
    t: [
      'Haces bien en preguntar antes de transferir. Esto lo puedes comprobar tú:',
      lista(
        `Instagram de la marca: <a href="https://www.instagram.com/${N.instagram}" target="_blank" rel="noopener">@${N.instagram}</a>`,
        `WhatsApp de ventas: <b>${N.waTxt}</b>. La cuenta se da solo por ahí, nunca en esta página`,
        'En la etiqueta: Mezcal Artesanal, 100% agave cupreata y Denominación de Origen Protegida',
        `Certificado y lote: ${dato('certificado', 'número de certificado y lote')}`,
      ),
      'Antes de pagar, pide por WhatsApp una foto de tu botella con su número de lote. Si algo no te cuadra, no transfieras.',
    ],
    c: ['wa'],
    q: ['¿Y si no llega?', '¿Cómo se paga?', '¿Quiénes son?'],
  }),
  nollega: () => ({
    t: [
      `Si el paquete se pierde o no llega: ${dato('noLlega', 'qué hace la marca si no llega')}.${pidelo('noLlega', 'Pide esa respuesta por escrito en WhatsApp antes de transferir, junto con el número de guía de tu envío.')}`,
    ],
    c: pregunta('noLlega'),
    q: ['¿Es seguro comprar?', '¿Y si llega rota?'],
  }),
  redes: () => ({
    t: [
      `Estamos en Instagram como <a href="https://www.instagram.com/${N.instagram}" target="_blank" rel="noopener">@${N.instagram}</a>. Para pedidos, el WhatsApp es <b>${N.waTxt}</b>.`,
    ],
    q: ['¿Cuánto cuesta?', '¿Quiénes son?'],
  }),
  exterior: () => ({
    t: [
      `El envío que tengo confirmado es dentro de México, por ${$(N.envio)}. Fuera del país: ${dato('extranjero', 'si se envía al extranjero')}.${pidelo('extranjero', 'Te dejo la pregunta escrita.')}`,
    ],
    c: pregunta('extranjero'),
    q: ['¿Cuánto cuesta?'],
  }),
  ubicacion: () => ({
    t: [
      `Somos de Zihuaquio, Guerrero. Dirección o punto de venta para recoger: ${dato('puntoVenta', 'dirección o punto de venta')}.`,
      `Lo que sí tengo seguro es el envío a todo México, por <b>${$(N.envio)}</b>.`,
    ],
    c: pregunta('puntoVenta'),
    q: ['¿Hacen envíos?', '¿Quiénes son?'],
  }),
  horario: () => ({
    t: [`Yo contesto a cualquier hora. Horario de WhatsApp: ${dato('horario', 'horario de atención')}.`],
    c: ['wa'],
    q: ['¿Cuánto cuesta?'],
  }),
  contenido: (s) =>
    /alerg|cacahuate|nuez|gluten/.test(s)
      ? {
          t: [
            `Alérgenos de la botana: ${dato('alergenos', 'ingredientes y alérgenos')}.${pidelo('alergenos', 'Como es sorpresa, si la caja es para alguien con alergia pregunta antes de pedir.')}`,
          ],
          c: pregunta('alergenos'),
          q: ['¿Qué trae la caja?'],
        }
      : {
          t: [
            'Las dos cajas traen la botella que tú elijas, llavero y caballitos exclusivos de la marca, más una botana sorpresa. La personalizada lleva además nombre o letras especiales.',
            `Caballitos por caja: ${dato('caballitos', 'número de caballitos')}.`,
          ],
          c: ['regalo'],
          q: ['Quiero una caja personalizada', '¿Hacen envíos?'],
        },
  hojuelas: (s, p) => ({
    t: [
      'Son láminas delgadas y arrugadas que flotan en el mezcal. Con el reposo, la mayoría se asienta: agita con suavidad antes de servir para que caigan en el vaso.',
    ],
    c: ['hojuelas:' + deEdicion(p)],
    d: [
      `¿Grado alimenticio? ${dato('fichaMetal', 'ficha del oro, la plata y el oro rosa')}. ${N.fichaMetal ? '' : 'Pídela por WhatsApp antes de comprar.'}`,
    ],
    q: ['¿Cuánto cuesta?', '¿Cuál me recomiendas?'],
  }),
  documentos: (s) =>
    /factur|rfc/.test(s)
      ? {
          t: [
            `Factura: ${dato('factura', 'si se factura y qué datos piden')}.${pidelo('factura', 'Pregúntalo por WhatsApp antes de pagar.')}`,
          ],
          c: pregunta('factura'),
          q: ['¿Cómo se paga?', '¿Cuánto cuesta?'],
        }
      : {
          t: [
            'En la etiqueta puedes comprobar: Mezcal Artesanal, 100% agave cupreata, Denominación de Origen Protegida y hecho en el estado de Guerrero.',
            lista(
              `Certificado y lote: ${dato('certificado', 'número de certificado y lote')}`,
              `Factura: ${dato('factura', 'si se factura y qué datos piden')}`,
            ),
            N.factura && N.certificado
              ? ''
              : 'Lo que está entre corchetes no lo tengo. Pídelo por WhatsApp antes de pagar.',
          ],
          c: pregunta('factura', 'certificado'),
          q: ['¿Es seguro comprar?', '¿Cómo se paga?'],
        },
  garantia: (s) => ({
    t: [
      /me llego|ya llego|llego (rot|abiert|mal)/.test(s)
        ? 'Qué mala noticia. Tómale foto al paquete y a la botella antes de mover nada y mándalas por WhatsApp.'
        : '',
      `Si la botella llega rota o abierta: ${dato('garantia', 'política de cambio o reembolso')}.${pidelo('garantia', /me llego|ya llego/.test(s) ? 'Pídesela por escrito al equipo.' : 'Pídela por escrito en WhatsApp antes de pagar y, al recibir, toma foto del paquete antes de abrirlo.')}`,
    ],
    c: pregunta('garantia'),
    q: ['¿Y si no llega?', '¿Cómo se paga?'],
  }),
  pago: (s) => ({
    t: [
      (/tarjeta|efectivo|oxxo|paypal|mercado|meses|contra ?entrega|al recibir/.test(s)
        ? 'Por ahora solo por transferencia.'
        : 'Se paga por transferencia.') + ' La cuenta te la dan por WhatsApp, nunca en esta página.',
      `Antes de transferir, revisa que el número sea el <b>${N.waTxt}</b> y que el total coincida con tu pedido.`,
    ],
    q: Pedido.piezas() ? ['Ver mi pedido', '¿Dan factura?'] : ['¿Es seguro comprar?', '¿Dan factura?'],
  }),
  entrega: (s, p) => ({
    t: [
      `${p.ciudad ? `A ${esc(p.ciudad)} sí llega. ` : 'Enviamos a todo México. '}${/gratis/.test(s) ? 'No es gratis: el envío cuesta' : 'El envío cuesta'} <b>${$(N.envio)}</b>, uno solo por pedido.`,
      lista(
        `Tiempo de entrega: ${dato('entrega', 'días de entrega')}`,
        `Tiempo extra por personalizar la caja: ${dato('tiempoPers', 'días para poner el nombre')}`,
        `Paquetería: ${dato('paqueteria', 'paquetería y número de guía')}`,
      ),
      /\bhoy\b|(?<!pasado |la |las )\bmanana\b/.test(s)
        ? `Para hoy o mañana no te lo puedo prometer. Pregunta por WhatsApp antes de pagar.`
        : p.fecha
        ? `Anoté que lo necesitas para: <b>${esc(p.fecha)}</b>. Confírmalo por WhatsApp antes de pagar.`
        : 'Si es para una fecha exacta, dímela y la pongo en tu pedido.',
    ],
    q:
      p.ciudad || datos.ciudad
        ? ['¿Cuánto cuesta?', '¿Y si no llega?']
        : ['Soy de Guadalajara', '¿Cuánto cuesta?', '¿Y si no llega?'],
  }),
  proceso: () => ({
    t: ['Aquí lo tienes, en seis pasos. Puedes pausarlo o tocar el paso que quieras.'],
    c: ['proceso'],
    d: [
      `La animación enseña el método artesanal en general. De nuestra fábrica me falta: ${dato('horno', 'horas de horno')} y ${dato('molienda', 'equipo de molienda')}.`,
    ],
    q: ['¿A qué sabe?', '¿Cuál me recomiendas?', '¿Cuánto cuesta?'],
  }),
  diferencia: () => ({
    t: [
      'Cambian las hojuelas y el precio. Las tres son mezcal artesanal, 100% cupreata, en botella de 750 ml.',
      lista(
        ...N.prod
          .filter((p) => METAL.includes(p.id))
          .map(
            (p) =>
              `<b>${p.n}</b>, ${px(p)}: ${{ plata: 'hojuelas de plata, brillo blanco y frío', oro: 'hojuelas de oro de 24K, amarillo encendido', rosa: 'hojuelas de oro rosa de 24K, tono cobrizo' }[p.id]}`,
          ),
      ),
    ],
    c: ['hojuelas:plata'],
    q: ['Quiero una Plata', 'Quiero una Oro 24K', 'Quiero una Oro Rosa'],
  }),
  caro: () => ({
    t: [
      'No es un mezcal de diario, es uno para celebrar o para regalar. Lo que pagas:',
      lista(
        'Mezcal artesanal, 100% cupreata, el maguey de la sierra de Guerrero',
        'Hecho en Zihuaquio, con Denominación de Origen Protegida',
        'Hojuelas de plata, de oro de 24K o de oro rosa de 24K en cada botella',
      ),
      `La de mejor precio es la <b>Plata, ${px(producto('plata'))}</b>. Pidiendo varias, el envío sigue siendo uno solo.`,
    ],
    q: ['¿Cómo son las hojuelas?', '¿A qué sabe?', 'Quiero una Plata'],
  }),
  mayoreo: () => ({
    t: [
      `Precio de mayoreo o para eventos: ${dato('mayoreo', 'precio por volumen')}.${pidelo('mayoreo', 'Te dejo la pregunta escrita para WhatsApp.')}`,
    ],
    c: ['pregunta'],
    q: ['¿Cuánto cuesta?'],
  }),
  ia: () => ({
    t: [
      'Soy Brava, la asistente automática de La Ingobernable. No soy una persona. Si quieres hablar con alguien del equipo, está el WhatsApp.',
    ],
    c: ['wa'],
    q: ['¿Quiénes son?', '¿Cuánto cuesta?'],
  }),
  quienes: () => ({
    t: [
      'Somos La Ingobernable, mezcal de Zihuaquio hecho en Guerrero por manos mexicanas. Artesanal, de maguey cupreata, y con compromiso con el medio ambiente.',
      lista(
        `Maestro mezcalero: ${dato('maestro', 'nombre')}`,
        `Desde: ${dato('fundacion', 'año')}`,
        `Instagram: <a href="https://www.instagram.com/${N.instagram}" target="_blank" rel="noopener">@${N.instagram}</a>`,
      ),
    ],
    q: ['¿Cómo lo hacen?', '¿Cuál me recomiendas?'],
  }),
  humano: () => ({ t: [`Claro. Escribe al <b>${N.waTxt}</b>.`], c: ['wa'] }),
  grados: () => ({
    t: [
      `Graduación de cada edición: ${dato('grados', 'grados de alcohol de Plata, Oro y Oro Rosa')}.${pidelo('grados', 'Pídela por WhatsApp.')}`,
    ],
    c: pregunta('grados'),
    q: ['¿Cómo se toma?', '¿Cuánto cuesta?'],
  }),
  sabor: () => ({
    t: [
      'Sírvelo derecho, a sorbos chicos y con una rodaja de naranja. Es fuerte: ten agua a la mano y no lleves prisa.',
      `Notas de cata: ${dato('cata', 'notas del maestro mezcalero')}. ${N.cata ? '' : 'Esas prefiero que te las dé quien lo hizo.'}`,
    ],
    q: ['¿Cuál me recomiendas?', '¿Cómo lo hacen?'],
  }),
  maguey: () => ({
    t: [
      'Es 100% cupreata, un maguey de la sierra de Guerrero y Michoacán que allá llaman papalote, de papálotl, «mariposa» en náhuatl. Tiene pencas anchas y dientes color cobre: de ahí el nombre.',
    ],
    q: ['¿Cómo lo hacen?', '¿A qué sabe?'],
  }),
  cual: () => ({
    t: [
      'Depende de para quién es:',
      lista(
        `<b>Para empezar:</b> la Plata, ${px(producto('plata'))}, la de mejor precio.`,
        `<b>Para lucir la mesa:</b> la Oro 24K o la Oro Rosa, ${px(producto('oro'))} cada una. Las hojuelas se mueven al servir.`,
        `<b>Para regalar:</b> la caja personalizada, ${px(producto('pers'))}, con el nombre de quien la recibe.`,
      ),
    ],
    q: ['¿Qué diferencia hay?', 'Quiero una Plata', 'Quiero una caja personalizada'],
  }),
  regalo: (s, p) => ({
    t: [
      'Buen regalo. Hay dos cajas y las dos traen esto, con la botella que tú elijas. La personalizada lleva además nombre o letras especiales.',
      p.fecha
        ? `Anoté la fecha: <b>${esc(p.fecha)}</b>. La entrega tarda ${dato('entrega', 'días de entrega')} y la personalizada puede sumar ${dato('tiempoPers', 'días para poner el nombre')}. Confírmala por WhatsApp antes de pagar.`
        : `¿Es para una fecha? Dímela y la pongo en tu pedido. La entrega tarda ${dato('entrega', 'días de entrega')}; la personalizada puede sumar ${dato('tiempoPers', 'días para poner el nombre')}.`,
    ],
    c: ['regalo'],
    q: ['Quiero una caja personalizada', '¿Cuántos caballitos trae?', '¿Hacen envíos?'],
  }),
  comopido: () => ({
    t: [
      'Son tres pasos:',
      `<ol><li>Dime qué quieres y a qué ciudad, por ejemplo «2 Oro a Monterrey». También puedes sumar con los botones.</li><li>Revisa tu pedido y mándalo por WhatsApp, ya va escrito.</li><li>Ahí te dan la cuenta para la transferencia.</li></ol>`,
    ],
    c: ['precios'],
    q: ['¿Cuál me recomiendas?', '¿Es seguro comprar?'],
  }),
  precios: () => ({
    t: [`Estos son los precios. El envío cuesta ${$(N.envio)} a todo México. Suma lo que quieras y te hago la cuenta.`],
    c: ['precios'],
    q: ['¿Cómo son las hojuelas?', '¿Cuál me recomiendas?', '¿Cómo se paga?'],
  }),
  pedido: () =>
    Pedido.piezas()
      ? { t: ['Aquí está tu pedido. Revísalo y mándalo por WhatsApp.'], c: ['pedido'] }
      : { t: ['Todavía no llevas nada. Elige y te hago la cuenta.'], c: ['precios'], q: ['¿Cuál me recomiendas?'] },
  juego: (s) => ({
    t: [
      /premio|gano|descuento|regal/.test(s)
        ? 'El juego es por gusto: no da premios ni descuentos.'
        : 'Va. Elige quién vuela: murciélago, papalote, botella o mariposa. Junta hojuelas, esquiva las pencas y a ver cuántas botellas llenas.',
    ],
    c: ['juego'],
    q: ['¿Por qué papalote?', '¿Cuánto cuesta?'],
  }),
  gracias: () => ({
    t: [Pedido.piezas() ? 'A ti. Tu pedido sigue aquí, listo para WhatsApp.' : 'A ti. Aquí sigo si se te antoja algo.'],
    q: Pedido.piezas() ? ['Ver mi pedido', '¿Jugamos?'] : ['¿Cuánto cuesta?', '¿Jugamos?'],
  }),
  hola: () => ({
    t: ['Qué gusto. ¿El mezcal es para ti o para regalar?'],
    q: ['Para mí', 'Quiero regalarlo', '¿Cuánto cuesta?'],
  }),
  nada: () => ({
    t: [
      [
        'Eso no lo sé, y prefiero decírtelo a inventarte algo.',
        'De eso no sé: lo mío es el mezcal.',
        'Ahí no te puedo ayudar con seguridad.',
      ][vueltas++ % 3] + ' Si es sobre tu compra, te dejo la pregunta escrita para WhatsApp.',
    ],
    c: ['pregunta'],
    q: ['¿Cuánto cuesta?', '¿Cómo lo hacen?'],
  }),
};

/* ── el hilo: de qué hablábamos en el turno anterior ──
   { renglones } algo que cotizó o miró · { sueltas } piezas sin elegir · { cajas } estaba viendo las cajas · { texto } falta el nombre */
let hilo = {};
const uno = (id, n = 1) => ({ id, n, claro: true, botellas: [], textos: [] });
const TOMALO =
  /^(ok|okay|si|va|dale|sale|bueno|perfecto|pues|entonces|y|,| )*(la|lo|las|los|esa|ese|eso|esas|esos)? ?(quiero|llevo|me l[ao]s? llevo|agregal[ao]s?|agrega|apuntal[ao]s?|ponl[ao]s?|dal[ao]s?|damel[ao]s?|esa|ese|eso)( (la|lo|esa|ese|eso|las|los))?( por favor| porfa| gracias)?$/;

function sigueElHilo(orig, s, p, tm, antes) {
  const l = p.renglones,
    pide = (renglones) => contestaPedido({ ...p, renglones, otra: 0, sueltas: 0, cambio: null, fija: 0 }, []),
    pregunta = /[¿?]/.test(orig) || /\b(cuanto|precio|cuesta|vale)\b/.test(s);
  if (pregunta) return null;

  /* «¿cuánto cuesta la Oro?» → «la quiero», «dame 2» */
  if (antes.renglones && !l.length) {
    if (TOMALO.test(s)) return pide(antes.renglones);
    const n = p.sueltas || p.otra || p.fija;
    if (n && antes.renglones.length == 1 && n <= TOPE) return pide([{ ...antes.renglones[0], n, claro: true }]);
  }
  /* «quiero 2 botellas» → «de oro» */
  if (antes.sueltas && l.length == 1 && METAL.includes(l[0].id) && !l[0].claro && !l[0].quita)
    return pide([uno(l[0].id, antes.sueltas)]);
  /* viendo las cajas → «la personalizada», «quiero una», «con oro» */
  if (antes.cajas && !tm.some((k) => DUROS.includes(k))) {
    if (l.length == 1 && esCaja(l[0].id) && !l[0].quita) return pide([{ ...l[0], claro: true }]);
    if (!l.length && (p.sueltas || p.otra || TOMALO.test(s))) {
      hilo = { cajas: true };
      return {
        t: ['¿Cuál de las dos?'],
        c: ['regalo'],
        q: ['Quiero la caja de regalo', 'Quiero la personalizada'],
      };
    }
    if (l.length == 1 && METAL.includes(l[0].id) && !l[0].claro && !Pedido.sinBotella().length) {
      const ed = producto(l[0].id).n;
      return {
        t: [`Con la ${ed}. ¿En qué caja?`],
        c: ['regalo'],
        q: [`Una caja de regalo con ${ed}`, `Una caja personalizada con ${ed}`],
      };
    }
  }

  const cierra = (dicho) => ({
    t: [`${dicho} El total de tu pedido, con envío${datos.ciudad ? ` a ${esc(datos.ciudad)}` : ''}, es <b>${$(Pedido.total())}</b>.`],
    c: ['pedido'],
    q: [],
  });
  if (!Pedido.piezas()) return null;
  const soloCajas = l.length == 1 && esCaja(l[0].id) && !l[0].claro && !l[0].quita && !l[0].mas;
  /* «la quiero en caja», «ponla en caja personalizada» */
  if (soloCajas && !l[0].botellas.length && /\b(la|lo|\w+l[ao]|sea|venga|vaya)\b.*\b(en|con) (una |la )?(caja|estuche)/.test(s)) {
    const ed = Pedido.metela(l[0].id);
    if (ed) return cierra(`Listo, la ${producto(ed).n} va en ${l[0].id == 'pers' ? 'caja personalizada' : 'caja de regalo'}.`);
  }
  /* «mejor personalizada», «mejor la normal» */
  const cambia = /\b(mejor|que sea|sea|cambia\w*|mas bien|prefiero)\b/.test(s);
  if (cambia && soloCajas && !l[0].botellas.length && !l[0].textos.length && Pedido.cambiaCaja(l[0].id))
    return cierra(`Listo, ahora es ${l[0].id == 'pers' ? 'la caja personalizada. ¿Qué nombre o letras lleva?' : 'la caja de regalo, sin nombre.'}`);
  if (cambia && !l.length && /\b(la )?(normal|sencilla|sin nombre)\b/.test(s) && Pedido.cambiaCaja('caja'))
    return cierra('Listo, ahora es la caja de regalo, sin nombre.');
  /* «una con oro y otra con plata», para cajas que esperan botella */
  const libres = Pedido.sinBotella();
  const van = l.flatMap((r) => Array(r.n).fill(r.id));
  if (l.length > 1 && l.every((r) => METAL.includes(r.id) && !r.quita) && van.length <= libres.length && /con @/.test(p.x) && !/\b(agrega|suma|quiero)/.test(s)) {
    van.forEach((id, i) => (libres[i].botella = id));
    return cierra('Listo, ya cada caja tiene su botella.');
  }
  /* contestó el nombre que va en la caja: «Ana», «para Ana», «Feliz cumpleaños, Ana» */
  const espera = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.texto);
  if (antes.texto && espera.length && !l.length && !p.texto && !p.ciudad && !p.fecha && !p.cambio && !p.fija && !p.otra) {
    const dicho = orig.trim().replace(/^(?:que diga|para|ponle|pon|es|dice|solo)\s+/i, '').replace(/[.!]+$/, '').trim();
    const corto = dicho.length <= 40 && dicho.split(/\s+/).length <= 5 && /\p{L}/u.test(dicho);
    const otraCosa = tm.some((k) => k != 'regalo') || /^(no|si|ok|nada|ninguno|todavia|aun|luego|despues|espera)\b/.test(s) || /\b(quiero|dame|agrega|quita|puedes?|como|donde|cuando|que)\b/.test(s);
    if (corto && !otraCosa) {
      const partes = espera.length > 1 ? dicho.split(/\s*,\s*(?:y\s+)?|\s+y\s+/) : [dicho];
      partes.slice(0, espera.length).forEach((x, i) => (espera[i].texto = x));
      return cierra(partes.length > 1 ? 'Listo, un nombre en cada caja.' : `Listo, la caja dice «${esc(dicho)}».`);
    }
  }
  /* solo dio su ciudad o su nombre */
  if (!l.length && !tm.length && p.ciudad && !p.fecha) return cierra(`Anotado, va a ${esc(p.ciudad)}. La entrega tarda ${dato('entrega', 'días de entrega')}.`);
  if (!l.length && !tm.length && p.nombre) return cierra(`Mucho gusto, ${esc(p.nombre)}. Tu nombre ya va en el pedido.`);
  return null;
}

/* ── respuesta a un pedido ── */
function contestaPedido(p, tm) {
  const antes = Pedido.piezas();
  const hechos = Pedido.aplica(p);
  if (!hechos.length) return null;
  if (!Pedido.piezas())
    return { t: [hechos.map(esc).join(' '), p.vacia ? '' : 'Tu pedido quedó vacío.'], c: ['precios'] };
  const t = [
    `${hechos.map(esc).join(' ')} ${antes ? 'El total de tu pedido' : 'En total'}, con envío${datos.ciudad ? ` a ${esc(datos.ciudad)}` : ''}, es <b>${$(Pedido.total())}</b>.`,
  ];
  const sinBot = Pedido.sinBotella(),
    sinTexto = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.texto);
  if (sinBot.length)
    t.push(
      sinBot.length > 1
        ? '¿Qué botella quieres en cada caja? Elígela aquí abajo.'
        : '¿Qué botella quieres en la caja? Elígela aquí abajo.',
    );
  else if (sinTexto.length) t.push('¿Qué nombre o letras lleva la caja? Escríbelo abajo.');
  hilo = { texto: sinTexto.length > 0, sueltas: p.faltan || 0 };
  if (p.faltan) t.push(`¿Y ${p.faltan > 1 ? `las ${p.faltan} botellas sueltas` : 'la botella suelta'}? Hay Plata, Oro 24K y Oro Rosa.`);
  if (p.fecha)
    t.push(
      `Anoté que lo necesitas para: <b>${esc(p.fecha)}</b>. La entrega tarda ${dato('entrega', 'días de entrega')}${Pedido.cuenta('pers') ? ` y poner el nombre puede sumar ${dato('tiempoPers', 'días para poner el nombre')}` : ''}. Confirma la fecha por WhatsApp antes de pagar.`,
    );
  if (Pedido.piezas() > 5)
    t.push(`Por ser varias piezas, confirma el costo de envío y el mayoreo: ${dato('mayoreo', 'precio por volumen')}.`);
  const extra = tm.find((k) => DUROS.includes(k) && !['cual', 'maguey', 'diferencia'].includes(k));
  if (extra) t.push(...R[extra](p.s, p).t);
  return { t, c: ['pedido'], q: sinBot.length ? METAL.map((k) => 'Con ' + producto(k).n) : [] };
}
/* precio de algo concreto, sin tocar el pedido */
function cotiza(p) {
  const l = p.renglones.filter((r) => !r.quita),
    sub = l.reduce((a, r) => a + r.n * producto(r.id).$, 0);
  const solo = l.length == 1 && l[0].n == 1;
  hilo = { renglones: l.map((r) => ({ ...r, claro: true })) };
  return {
    t: [
      solo
        ? `<b>${producto(l[0].id).n}</b>: ${px(producto(l[0].id))}. ${producto(l[0].id).d}`
        : lista(...l.map((r) => `${r.n} × ${producto(r.id).n}: ${px(producto(r.id), r.n)}`)),
      `Con envío${p.ciudad ? ` a ${esc(p.ciudad)}` : ' a todo México'} (${$(N.envio)}): <b>${$(sub + N.envio)}</b>.`,
    ],
    q: [`Quiero ${l.map((r) => `${r.n} ${producto(r.id).n}`).join(' y ')}`, '¿Cómo se paga?'],
  };
}

function responder(orig) {
  const s = limpia(orig);
  if (esMenor(s) && !esMayor(s)) bloqueo = true;
  if (bloqueo) {
    if (!esMayor(s)) return R.menor();
    bloqueo = false;
    return {
      t: ['Gracias por aclararlo. Seguimos.'],
      q: Pedido.piezas() ? ['Ver mi pedido'] : ['¿Cuánto cuesta?', '¿Cómo lo hacen?'],
    };
  }
  const p = interpreta(orig);
  if (p.otra && !Pedido.ultimo && !p.renglones.length) p.sueltas = p.otra;
  if (p.ciudad) datos.ciudad = p.ciudad;
  if (p.fecha) datos.fecha = p.fecha;
  if (p.nombre) datos.nombre = p.nombre;
  let tm = TEMAS.filter(([, re]) => re.test(s)).map(([k]) => k);
  for (const f of ['ingles', 'posventa', 'salud', 'paramenor', 'manejar', 'cuanto_tomar', 'comestible', 'privacidad'])
    if (tm.includes(f)) return R[f](s, p);

  const l = p.renglones,
    claro = l.some((r) => r.claro),
    quita = l.some((r) => r.quita);
  const mira = /\bver\b|como (son|es|se ve)|ensena|muestra|detalle|\bfoto/.test(s);
  const compra =
    /\b(quiero|dame|agrega\w*|ponme|pon|anade\w*|llevo|mandame|pedir|compr\w+|cotiz\w*|suma\w*|ordenar|necesito|apart\w+|encarg\w+|seria\w*|me llevo)\b/.test(
      s,
    ) && !/\bpor que\b/.test(s);
  const precio = /\bcuanto\b|\bprecio|\bcuesta|\bvale\b|\bcosto/.test(s);
  const duro = tm.some((k) => DUROS.includes(k));

  const antes = hilo;
  hilo = {};
  if (p.vacia) return contestaPedido(p, tm);
  const sigue = sigueElHilo(orig, s, p, tm, antes);
  if (sigue) return sigue;
  if (l.some((r) => r.n > TOPE))
    return {
      t: [`Más de ${TOPE} piezas se cotizan aparte.`, ...R.mayoreo().t],
      c: ['pregunta'],
      q: ['¿Cuánto cuesta?'],
    };
  if (p.cambio && (Pedido.piezas() || compra) && !/\?/.test(orig)) {
    const r = contestaPedido(p, tm);
    if (r) return r;
  }
  if (p.ambiguo) {
    const [a, b] = p.ambiguo.ids.map((k) => producto(k).n),
      n = p.ambiguo.n;
    return {
      t: [`¿Cuántas de cada una? Son ${n} entre ${p.ambiguo.ids.map((k) => producto(k).n).join(' y ')}.`],
      c: ['precios'],
      q: p.ambiguo.ids.length == 2 && n < 5 ? [...Array(n - 1)].map((_, i) => `${n - 1 - i} ${a} y ${i + 1} ${b}`) : [],
    };
  }
  if (quita && (Pedido.piezas() || l.some((r) => !r.quita))) {
    const r = contestaPedido(p, []);
    if (r) return r;
  }
  if (p.texto && !l.length && !p.cambio && !duro) {
    if (Pedido.cuenta('pers')) return contestaPedido(p, []);
    if (/nombre|letras|iniciales|diga|caja/.test(s))
      return {
        t: [`Eso va en la caja personalizada, ${px(producto('pers'))}: ¿la quieres con «${esc(p.texto)}»?`],
        c: ['regalo'],
        q: [`Quiero una caja personalizada con el nombre "${p.texto}"`].map(esc),
      };
  }
  if (
    (p.otra || p.quitaUna || p.fija) &&
    !l.length &&
    Pedido.ultimo &&
    !(duro && !/^(otr|dame|pon|agrega|quita|una mas|mejor|que sean)/.test(s))
  ) {
    const r = contestaPedido(p, []);
    if (r) return r;
  }

  if (tm.includes('contenido') && !compra && !claro && (!l.length || l.some((r) => esCaja(r.id)))) {
    hilo = { cajas: true };
    return R.contenido(s);
  }
  tm = tm.filter((k) => k != 'contenido');
  if (tm.includes('diferencia')) return R.diferencia();
  if (/@\w+ o (la |de |una? )*@/.test(p.x) && !compra && !claro)
    return l.some((r) => esCaja(r.id)) ? R.contenido(s) : R.diferencia();
  const vistos = l.filter((r, i) => !r.quita && l.findIndex((q) => q.id == r.id) == i);
  if (vistos.length == 1) hilo = { renglones: [uno(vistos[0].id)] };
  if (tm.includes('hojuelas') && !(l.length && (compra || claro))) return R.hojuelas(s, p);
  if (mira && l.length && l.every((r) => METAL.includes(r.id)) && !claro && !compra) return R.hojuelas(s, p);
  if (tm.includes('juego') && !l.length) return R.juego(s);

  /* contestó cuál botella va en la caja */
  if (Pedido.sinBotella().length && l.length == 1 && METAL.includes(l[0].id) && !l[0].claro && !precio && !duro)
    return contestaPedido(p, []);
  const lleno = l.some((r) => r.botellas.length || r.textos.length);
  if (l.length && !quita) {
    if (precio && !/\b(quiero|dame|agrega\w*|ponme|mandame|cotiz\w*)\b/.test(s) && !duro) return cotiza(p);
    if (lleno || claro || (compra && !precio) || (p.ciudad && !duro)) {
      const r = contestaPedido(p, tm);
      if (r) return r;
    }
    if (!duro && !tm.some((k) => ['entrega', 'regalo', 'quienes'].includes(k)))
      return {
        t: vistos.map((r) => `<b>${producto(r.id).n}</b>: ${px(producto(r.id))}. ${producto(r.id).d}`),
        q: vistos
          .map((r) => `Quiero una ${producto(r.id).n}`)
          .concat('¿Hacen envíos?')
          .slice(0, 3),
      };
  }
  if (p.sueltas && !duro && !/gratis/.test(s) && !tm.includes('comopido') && (compra || p.otra || /^\d+$|botella|mezcal/.test(s))) {
    hilo = { sueltas: p.sueltas };
    return {
      t: [`¿${p.sueltas} de cuál? Elige y te hago la cuenta.`],
      c: ['precios'],
      q: [`${p.sueltas} Plata`, `${p.sueltas} Oro 24K`, `${p.sueltas} Oro Rosa`],
    };
  }
  if (/\b(quitar?|elimina\w*|borrar?|saca\w*)\b/.test(s) && !Pedido.piezas() && l.length) return R.pedido();
  if (/\btengo (1[89]|[2-9]\d) anos\b/.test(s) && !tm.some((k) => !['pedido', 'precios'].includes(k)))
    return { t: ['Sí, vendemos a mayores de 18 años.'], q: ['¿Cuánto cuesta?', '¿Cuál me recomiendas?'] };
  /* «tengo 2000 pesos», «$900», «¿qué me alcanza con 1,500?» */
  const tope = +(s.match(/\$ ?(\d{3,6})\b/) || s.match(/\b(\d{3,6}) pesos\b/) || (/alcanza|presupuesto|menos de|maximo|hasta/.test(s) && s.match(/\b(\d{3,6})\b/)) || [])[1];
  if (tope && !l.length && !duro && !N.prod.some((q) => q.$ == tope && !/alcanza|presupuesto|tengo/.test(s))) {
    const caben = N.prod.filter((q) => q.$ + N.envio <= tope);
    return caben.length
      ? {
          t: [
            `Con ${$(tope)}, ya con envío, te alcanza para:`,
            lista(
              ...caben.map((q) => {
                const n = Math.min(TOPE, Math.floor((tope - N.envio) / q.$));
                return `${n} × <b>${q.n}</b>: ${$(n * q.$ + N.envio)}`;
              }),
            ),
          ],
          q: caben.slice(0, 3).map((q) => `Quiero una ${q.n}`),
        }
      : { t: [`Lo de menor precio es la <b>Plata, ${px(producto('plata'))}</b>, más ${$(N.envio)} de envío.`], q: ['¿Cuánto cuesta?'] };
  }
  const caros = (s.match(/(?:\bde |\$ ?)(\d{3,4})\b/) || [])[1];
  if (caros && N.prod.filter((q) => q.$ == caros).length > 1 && !l.length)
    return {
      t: [`De ${$(+caros)} hay ${N.prod.filter((q) => q.$ == caros).length}. ¿Cuál quieres?`],
      c: ['precios'],
      q: N.prod.filter((q) => q.$ == caros).map((q) => `Quiero una ${q.n}`),
    };
  if (/^(es )?para mi$|\bes para mi$/.test(s)) return R.cual();
  if (/^(si|claro|dale|va|simon|sip|por favor)( por favor| quiero| gracias)?$/.test(s))
    return Pedido.sinBotella().length
      ? { t: ['¿Con qué botella va la caja?'], c: ['pedido'], q: METAL.map((k) => 'Con ' + producto(k).n) }
      : R.pedido();

  /* lo específico gana a lo general */
  const sin = (...k) => (tm = tm.filter((x) => !k.includes(x)));
  if (
    tm.some((k) =>
      [
        'entrega',
        'pago',
        'garantia',
        'cancelar',
        'conservar',
        'existencia',
        'medida',
        'pureza',
        'extremo',
        'mayoreo',
        'grados',
        'caro',
        'exterior',
        'nollega',
        'confianza',
        'regalo',
        'horario',
        'ubicacion',
      ].includes(k),
    )
  )
    sin('precios', 'gracias', 'pedido');
  if (tm.some((k) => ['nollega', 'garantia', 'exterior', 'ubicacion'].includes(k))) sin('entrega');
  if (tm.includes('extremo')) sin('caro', 'cual');
  if (tm.includes('conservar')) sin('garantia');
  if (tm.includes('cancelar')) sin('pago', 'garantia');
  if (Pedido.piezas() && tm.includes('pedido')) sin('precios');
  if (tm.includes('nollega')) sin('garantia', 'pago', 'confianza');
  if (tm.includes('confianza')) sin('pago', 'documentos', 'quienes', 'garantia');
  if (tm.includes('entrega')) sin('regalo');
  if (tm.includes('proceso')) sin('quienes', 'maguey', 'sabor');
  if (tm.includes('ia')) sin('quienes', 'humano');
  if (tm.includes('redes')) sin('quienes', 'humano');
  if (tm.includes('comopido')) sin('precios', 'pedido', 'pago');
  if (tm[0] == 'regalo') hilo = { cajas: true };
  if (tm.includes('regalo')) sin('cual');
  if (tm.length > 1) sin('hola', 'gracias');
  if (tm.length > 1) sin('humano');
  if (!tm.length && p.fecha)
    return {
      t: [`Anoté que lo necesitas para: <b>${esc(p.fecha)}</b>. Va en tu pedido.`],
      c: [Pedido.piezas() ? 'pedido' : 'regalo'],
    };
  if (!tm.length && p.nombre)
    return {
      t: [`Mucho gusto, ${esc(p.nombre)}. ¿El mezcal es para ti o para regalar?`],
      q: ['Para mí', 'Quiero regalarlo'],
    };
  if (!tm.length && p.ciudad) return R.entrega(s, p);
  if (!tm.length && /\b(joven(es)?|reposad\w*|anej\w*|espadin|tobala|tequila|raicilla|sotol|cerveza)\b/.test(s))
    return { t: ['Eso no lo tenemos. Las botellas son Plata, Oro 24K y Oro Rosa.'], c: ['precios'] };
  if (!tm.length && !/ /.test(s))
    return {
      t: ['No te entendí. Prueba con algo como «2 Oro a Monterrey» o hazme una pregunta.'],
      q: ['¿Cuánto cuesta?', '¿Cómo lo hacen?', '¿Hacen envíos?'],
    };
  if (!tm.length) return R.nada();
  const a = R[tm[0]](s, p);
  if (tm[1]) {
    const b = R[tm[1]](s, p);
    a.t = a.t.concat(b.t);
    a.d = (a.d || []).concat(b.d || []);
    a.c = [...new Set([...(a.c || []), ...(b.c || [])])];
    a.q = [...new Set([...(b.q || []), ...(a.q || [])])].slice(0, 3);
  }
  return a;
}

/* ── mensaje de WhatsApp ── */
function textoPedido() {
  return [
    'Hola, La Ingobernable. Quiero hacer este pedido:',
    '',
    ...Pedido.resumen().map((r) => `• ${r.n} × ${r.nombre}${r.detalle ? `, ${r.detalle}` : ''}: ${$(r.importe)}`),
    '',
    `Productos: ${$(Pedido.subtotal())}`,
    `Envío${datos.ciudad ? ' a ' + datos.ciudad : ''}: ${$(N.envio)}`,
    `Total: ${$(Pedido.total())} MXN`,
    '',
    `Nombre: ${datos.nombre || '(lo confirmo aquí)'}`,
    `Ciudad: ${datos.ciudad || '(la confirmo aquí)'}`,
    ...(datos.fecha ? [`Lo necesito para: ${datos.fecha}`] : []),
    'Pago: transferencia',
    ...(datos.mayor ? ['Soy mayor de 18 años.'] : []),
  ].join('\n');
}
