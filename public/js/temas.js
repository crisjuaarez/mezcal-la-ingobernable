/* ───────── 7. Temas: de qué puede hablar Brava y qué contesta ─────────
   `TEMAS` reconoce el asunto con palabras clave, en orden de prioridad; `R` tiene la respuesta de cada uno.
   Una respuesta es { t: [párrafos HTML], c: [tarjetas], q: [sugerencias], d: [texto después de las tarjetas] }.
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
let datos = { nombre: '', ciudad: '', direccion: '', fecha: '', mayor: false };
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
  /^(solo )?tengo 1[0-7]$/.test(s) ||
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
    /(comestible|se comen?\b|tragar|hacen? dano|hacerme dano|toxic|venen|grado alimen|metal pesado|peligros|es segur|son segur).*(oro|plata|hojuela|metal)|(oro|plata|hojuela|metal).*(comestible|se comen?\b|tragar|hacen? dano|hacerme dano|toxic|venen|grado alimen|se pueden? (comer|tomar|beber)|peligros|es segur|son segur)|\b(puedo|puede|pueden|podemos) (comer|tomar|beber|ingerir|tragar)(me)? (el |la |las |los )?(oro|plata|hojuelas?|metal)/,
  ],
  ['ingles', /\b(hello|how much|how many|do you|ship to|shipping|i want|price\?*|the)\b/],
  [
    'posventa',
    /\bya (pague|transferi|deposite|hice|compre|pedi|salio|enviaron|mandaron)|no me (contestan|responden|han)|me cobraron|\bmi (guia|rastreo|envio)\b|seguimiento|(donde|como) (va|esta|viene|anda) mi (pedido|paquete|compra|orden)/,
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
    /donde (estan|se ubican|quedan|los encuentro)|ubicad|pas\w* (por (el|ella|ellos|mi pedido)|a recog\w*)|recog(er|erlo|erla|o)\b|ubicacion|direccion|domicilio fiscal|tienda fisica|punto de venta|recoger|pasar por|visitar|sucursal/,
  ],
  ['sin_envio', /sin (el |contar (el )?)?envio|\b(total|precio|eso|ya) (ya )?(incluy|llev|tra)\w* (el )?envio/],
  ['anticipo', /anticipo|\bmitad\b.*(ahora|despues|ahorita|antes)|abonos?\b|en partes|a plazos/],
  ['horario', /horario|a que hora|abren|cierran|atienden|contestan/],
  [
    'contenido',
    /llavero|caballito|vasit|tequilerit|botana|que botella|(elegir|escoger|elijo|escojo).*botella|botella.*(elegir|escoger|elijo|escojo)|cacahuate|alerg|que (mas )?(trae|traen|incluye|lleva|viene|contiene)|contenido/,
  ],
  ['hojuelas', /hojuela|laminilla|chispa|\bbrill/],
  [
    'documentos',
    /\bartesanal\b|factur|document|certific|\brfc\b|denominacion|\bnom\b|\bnorma\b|\blote\b|permiso|legal|original|autentic|cofepris|registro|adulter|pirata|\bfals[oa]/,
  ],
  [
    'renders',
    /\brenders?\b|\b3d\b|(son|es una?|mand\w*|tienen|ensen\w*|ver) (las )?fotos?\b( reales?)?( de verdad)?|fotos? reales?|fotos? (son|es) (de verdad|reales?)|son reales (las |esas |estas )?fotos|imagen(es)? reales?|hech[ao]s? con (ia|inteligencia)|foto del producto/,
  ],
  [
    'titular',
    /a nombre de quien|titular|quien recibe (el dinero|la transferencia|el pago)|nombre de la cuenta|que banco/,
  ],
  [
    'regateo',
    /dej\w*l[oa]s? (en|a|mas)|me l[oa]s? dejas?|lo menos( que)?|ultimo precio|(baj|rebaj)\w*l[eo]|\brebaja|haz\w* (un |buen )?(precio|descuento|paro|rebaja)|dej\w* (la |el |las |los )?(\w+ )?(en|a) \$? ?\d{2,4}\b|menos (de precio|lana)|mejor precio|me haces? (un )?(buen )?(descuento|precio)/,
  ],
  ['cancelar', /cancel|arrepient/],
  ['conservar', /caduc|se echa a perder|(cuanto|como).*(dura|conserv|guard)|una vez abierta/],
  ['existencia', /\bstock\b|disponib|existencia|agotad/],
  [
    'garantia',
    /garanti|\brot[ao]s?\b|quebr|devol|devuel|reembols|regres\w* (mi|el) (dinero|pago|lana)|llega mal|se rompe|danad|abierta|reclam/,
  ],
  [
    'pago',
    /\bpag[oau]|pagar|transfer|transfier|tarjeta|efectivo|oxxo|paypal|mercado ?pago|meses sin|a meses|\bmsi\b|deposit|clabe|contra ?entrega|al recibir|\bcuenta\b/,
  ],
  [
    'entrega',
    /\benvi[oa]|\benvian|entreg|\b(para|lo necesito|lo quiero|lo ocupo) (para )?(hoy|manana)\b|me urge|\burgente|alcanza a llegar|\bllega|paqueter|tarda|cuantos dias|mandan|a domicilio|cobertura|rastre|\bguia\b|mi ciudad/,
  ],
  [
    'proceso',
    /proceso|como (lo |se |los )?(hacen|hace|elabora|produce)|elabora|destil|ferment|\bhorno|molienda|\btina\b|alambique|paso a paso/,
  ],
  ['extremo', /\bmas (barat|economic|car[ao]|fin[ao])(?!\w* que)/],
  ['tequila', /tequila|raicilla|sotol|bacanora/],
  [
    'porque_oro',
    /(por que|para que|que caso|de que sirve|cual es el chiste).*(oro|plata|hojuel|metal)|(oro|plata|hojuelas?|metal) (para que|por que)/,
  ],
  [
    'clase',
    /\bes (un )?(mezcal )?(joven|reposad|anej|blanco|madurad)|(joven|reposado|anejo) o (joven|reposado|anejo)|que (clase|tipo) de mezcal|\breposo\b|cuanto reposa/,
  ],
  [
    'edad_maguey',
    /(anos|edad|tiempo|cuanto|tarda|crece|madura).*(maguey|magueyes|agave|planta|cupreata)|(maguey|magueyes|agave|planta|cupreata).*(anos|edad|tiempo|tarda|crece|madura)/,
  ],
  [
    'destila',
    /(destil|alambique|olla).*(cobre|barro|veces|vez)|(cobre|barro).*(destil|alambique|olla)|cuantas (veces|destil)|doble destil/,
  ],
  ['perlas', /\bperl(a|as|ea|ado|ita)/],
  ['gusano', /gusano/],
  ['acompana', /acompan|marid|con que (se )?(toma|come|va|combina|sirve)|botanear|que (botana|comida) (va|queda)/],
  [
    'incluye_botella',
    /caja.*(incluy\w*|incluid\w*|trae|viene con|lleva|sin|cuantas).*botella|(solo|solamente|nada mas) la caja|caja (sola|vacia)|botella.*(incluid\w*|aparte|viene en).*caja|cuantas botellas.*caja/,
  ],
  [
    'letras',
    /\bcabe\b.*\b(caja|placa)\b|\b(caja|placa)\b.*\bcabe\b|cuant[oa]s (letras|palabras|caracteres|nombres)|(letras|nombre|texto).*(caben|cabe|maximo|largo|limite)/,
  ],
  ['cambiar_nombre', /(cambi\w*|correg\w*|modific\w*|edit\w*).*(nombre|letras|texto)/],
  [
    'rinde',
    /\brinde|(\d+|cuantas|cuantos) (personas|invitados)|cuantas (botellas )?(necesito|ocupo|compro)|cuantos (caballitos|tragos|shots) (salen|rinde)|para una (fiesta|reunion|posada|cena)/,
  ],
  ['mi_telefono', /mi (numero|telefono|cel\w*|whats\w*) es/],
  ['material', /(caja|cajas).*(madera|material|carton|hech[ao]s?)|de que (es|son) (la|las) cajas?|que madera/],
  [
    'viene_en_caja',
    /(viene|vienen|llega|llegan|incluyen?|traen?|mandan|van) (en |con )?(su |una )?(caja|empaque|estuche)\b(?!.*regalo)|botella.* sin caja/,
  ],
  [
    'nombre_marca',
    /por que (se llama|ingobernable|le (pusieron|dicen))|(de donde|que) (sale|viene|significa) (el nombre|ingobernable|la ingobernable)|significado del nombre/,
  ],
  ['moneda', /dolar|\busd\b|en (pesos|euros)|tipo de cambio/],
  ['logo', /\blogo\w*\b.*(empresa|caja|botella|marca|negocio)|(empresa|negocio).*\blogo/],
  [
    'grabar_botella',
    /(nombre|grab\w*|letras|dedicatoria).*(en |a )?(la |una )?botella|botella.*(mi |su |con )(nombre|letras)|botella.*(grab\w*|personali\w*)/,
  ],
  [
    'dos_en_caja',
    /(misma|una sola|cada) caja.*\b(2|dos|tres|varias)\b|\b(2|dos|tres|varias) botellas.*(misma|una( sola)?) caja|caja.*(con|de|para|trae|traer) (2|dos|tres|varias) botellas|(oro|plata|rosa) y (una |la )?(oro|plata|rosa).*(misma|una sola) caja/,
  ],
  ['caja_o_botella', /(caja|botella).* o (la |el |una? )?(botella|caja)|conviene.*(caja|botella)/],
  [
    'cajas_dif',
    /cajas? (de regalo )?sin nombre|(diferencia|distingue|cambia|que tiene).*(caja|personalizada)|caja.*(diferencia)/,
  ],
  [
    'medida',
    /\bml\b|mililitro|\blitros?\b|cuanto (pesa|mide)|\bmide|\bpesa\b|tamano|medidas|\bde (375|500|1000)\b(?! pesos)/,
  ],
  [
    'pureza',
    /(neta|a poco|en serio|de veras|apoco).*(oro|plata)|(oro|plata|hojuela).*(de verdad|pur[oa]|real(es)?\b)|(de verdad|pur[oa]|real(es)?) (oro|plata)|es (oro|plata) (de )?/,
  ],
  ['diferencia', /diferencia|en que (cambia|se distingue)|que cambia entre/],
  [
    'caro',
    /\bcar[oa]s?\b(?! (con|y|para|en) )|carisim|por que (cuesta|vale) tanto|tan (car|alto)|mas barat|vale la pena|mas car[oa]s? que|por que (comprar|elegir|deberia)|que tiene de especial|que l[oa]s? hace (especial|diferente)|otro mezcal|otra marca|competencia|(oxxo|super|walmart|soriana|chedraui|costco|bodega|tienda)\b.*\b(hay|esta|estan|cuesta|vale|venden|lo dan)\b.*\b(de|a|en|por|menos|\$)\b/,
  ],
  [
    'mayoreo',
    /mayoreo|mayorista|distribu|revend|vender (su|tu|el|este) mezcal|(en|para) mi (tienda|negocio|bar|restaurante?|hotel)|evento|(?<!regalo de )\bboda|restaurant|\bbar\b|descuento|promo|volumen/,
  ],
  [
    'ia',
    /eres (un |una )?(bot|robot|persona|ia|humano|humana|maquina|inteligencia|programa|real)|hablo con (un|una)|quien eres|como te llamas|(que|quien) es brava/,
  ],
  [
    'quienes',
    /quien(es)? (son|los|(lo |la |las )?hacen?|esta|es (el |la )?(duen|fundador|propietari))|duen[oa]s?\b|historia|de donde (son|es|viene)|origen|la marca|maestro|mezcalero|zihuaquio|ambiente|sustentab|sobre ustedes|(cuanto tiempo|cuantos anos|desde cuando) (llevan|tienen|venden|existen)|llevan (cuanto|mucho|muchos)|son nuevos/,
  ],
  [
    'humano',
    /humano|marcar(me|les)?\b|llam(ada|en|enme|ame)\b|\b(el|su|tu|un) numero\b|asesor|hablar con|alguien|whats|telefono|llamar|contacto/,
  ],
  ['grados', /\bgrados?\b(?! alimen)|cuanto alcohol|graduacion|porcentaje|que tan fuerte/],
  [
    'sabor',
    /\bsabe\b|sabor|notas|ahumad|como (se )?(toma|sirve|tomo|tomarlo)|tomarlo|coctel|marid|naranja|suave|fuerte/,
  ],
  ['maguey', /cupreata|papalote|maguey|agave/],
  [
    'cual',
    /recomiend|recomendacion|cual (me conviene|elijo|compro|escojo|llevo)|cual es (la |el )?(mejor|mas)|se vende mas|no se cual|que me sugieres|\b(mas|mero) (chid[oa]|buen[oa]|ric[oa]|padre|perron\w*|chingon\w*|bonit[oa]|vendid[oa]|popular)|el mejor\b/,
  ],
  [
    'regalo',
    /regal|\b(paquete|combo|kit)\b|(con|que lleve|que tenga) su nombre|navidad|\breyes\b|cumple|aniversario|mi (papa|mama|novi[ao]|jef[ea]|espos[ao]|herman[ao]|amig[ao]|suegr[ao])\b|para un detalle/,
  ],
  [
    'comopido',
    /como (pido|compro|ordeno|hago (un|el|mi) pedido|se (pide|compra)|le hago|funciona)|hacer (un|mi) pedido/,
  ],
  [
    'precios',
    /precio|\ba como|cuanto|cuesta|\bvale|cotiz|costo|lista|catalogo|presentacion|que venden|productos|que tienen/,
  ],
  [
    'pedido',
    /\b(esta|todo) bien( asi)?$|^asi esta bien|\bes todo$|\bconfirm(o|ar|ado|amos)\b(?! (el envio|los))|mi pedido|carrito|me l[ao]s? llevo|l[ao]s? quiero$|eso es todo|^es todo|^nada mas$|cerramos|\btotal\b|comprar|ordenar|\bpedir\b|finaliz|cerrar|quiero (uno|una|mezcal|comprar)|cuanto (llevo|debo|te debo|es|seria|va|va a ser|seria todo)( todo| en total| por todo)?$|cuanto (llevo|es todo|debo)|que (llevo|traigo|pedi)$|mi cuenta$/,
  ],
  [
    'queja',
    /(?<!si )no me (gusta|gusto|convence|sirve)|eres (muy |bien )?(lent|tont|mal)|no (me )?(entiendes|ayudas)|no sirves|pesimo/,
  ],
  ['fiestas', /^(feliz|felices)\b/],
  [
    'informes',
    /^(quiero |quisiera |me (da|das|puede dar) |mas )?(info|informes?|informacion)( por favor| porfa)?$|me interesa(n)?$|^me interesa/,
  ],
  [
    'lo_pienso',
    /(dej\w*|voy a|tengo que) ?(me|lo)? ?(pensar|pienso|consult|chec|ver)|pensarlo|lo pienso|al rato|luego te (digo|escribo|confirmo)|esper\w*(me)?( un)? (tantito|momento|poco|rato)|^esperame/,
  ],
  [
    'gracias',
    /gracias|\badios\b|\bbye\b|hasta luego|nos vemos|perfecto|\bok\b|excelente|\blisto\b|\bsale\b|\bva\b|genial/,
  ],
  ['hola', /^(hola|buen[ao]s|que tal|hey|ola|que onda|saludos)/],
];
/* temas que mandan sobre un producto mencionado de paso */
const DUROS = `
  comestible posventa nollega renders titular regateo cancelar conservar existencia tequila porque_oro 
  clase edad_maguey destila perlas gusano acompana dos_en_caja caja_o_botella cajas_dif medida pureza 
  extremo confianza redes exterior ubicacion documentos garantia pago sin_envio sin_envio anticipo rinde 
  mi_telefono material viene_en_caja nombre_marca moneda fiestas letras cambiar_nombre logo 
  incluye_botella proceso caro mayoreo ia quienes sabor humano grados maguey cual`
  .trim()
  .split(/\s+/);

/* ¿da tiempo para la fecha? cuenta los días y no promete */
function alcanza(fecha, s = '') {
  const n = fecha ? diasPara(fecha) : /\bmanana\b/.test(s) ? 1 : 0;
  const tarda = Math.max(...((N.entrega || '').match(/\d+/g) || [0]).map(Number));
  const cual = fecha ? `Para: <b>${esc(fecha)}</b>. ` : '';
  const pers =
    Pedido.cuenta('pers') || /personaliz|nombre/.test(s)
      ? ` La caja personalizada puede sumar ${dato('tiempoPers', 'días para poner el nombre')}.`
      : '';
  if (n == null || !tarda)
    return `${cual}La entrega tarda ${dato('entrega', 'días de entrega')}.${pers} Confírmalo por WhatsApp antes de pagar.`;
  if (n < tarda)
    return `${cual}${n < 2 ? 'Para hoy o mañana' : `Faltan ${n} días y la entrega tarda ${N.entrega}:`} no te lo puedo prometer. Pregunta por WhatsApp antes de pagar.`;
  return `${cual}Faltan ${n} días y la entrega tarda ${N.entrega}${n < tarda + 3 ? ': va justo, pide hoy' : ', así que da tiempo si no lo dejas al final'}.${pers} Confírmalo por WhatsApp antes de pagar.`;
}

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
    t: [
      'Para un menor de edad, no: el mezcal es solo para mayores de 18 años. Si el regalo es para un adulto, aquí sigo.',
    ],
  }),
  ingles: () => ({
    t: [
      `My English is short. Bottles are 750 ml: ${N.prod
        .filter((p) => METAL.includes(p.id))
        .map((p) => `${p.n} ${px(p)}`)
        .join(
          ', ',
        )} MXN. Shipping within Mexico is ${$(N.envio)} MXN. Shipping abroad: ${dato('extranjero', 'not confirmed')}.`,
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
  renders: () => ({
    t: [
      'Las imágenes de esta página son recreaciones en 3D hechas a partir del producto, no fotos.',
      `Fotos reales hay en Instagram: <a href="https://www.instagram.com/${N.instagram}" target="_blank" rel="noopener">@${N.instagram}</a>. También puedes pedir por WhatsApp una foto de tu botella antes de pagar.`,
    ],
    c: ['wa'],
    q: ['¿Es seguro comprar?', '¿Cuánto cuesta?'],
  }),
  titular: () => ({
    t: [
      `Titular y banco de la cuenta: ${dato('titular', 'nombre del titular y banco')}.${pidelo('titular', 'Pídelo por WhatsApp y revisa que coincida antes de transferir.')}`,
      `La cuenta te la dan solo en el <b>${N.waTxt}</b>. Si te llega de otro número, no transfieras.`,
    ],
    c: pregunta('titular'),
    q: ['¿Es seguro comprar?', '¿Y si no llega?'],
  }),
  regateo: () => ({
    t: [
      `Te entiendo, pero el precio no lo puedo mover: <b>${px(producto('plata'))}</b> la Plata y <b>${px(producto('oro'))}</b> la Oro 24K o la Oro Rosa.`,
      `Donde sí ahorras es en el envío: son ${$(N.envio)} por pedido, lleves una o varias. Precio por volumen: ${dato('mayoreo', 'precio por volumen')}.`,
    ],
    c: pregunta('mayoreo'),
    q: ['Quiero una Plata', '¿Por qué cuesta eso?'],
  }),
  tequila: () => ({
    t: [
      'El tequila se hace solo con agave azul; el mezcal, con muchos magueyes. Este es 100% cupreata, de la sierra de Guerrero.',
      'También cambia el horno: en el mezcal artesanal el maguey se cuece bajo tierra, sobre leña y piedra caliente. De ahí viene lo ahumado.',
    ],
    q: ['¿Cómo lo hacen?', '¿A qué sabe?', '¿Cuánto cuesta?'],
  }),
  porque_oro: () => ({
    t: [
      'Por lo que se ve: las hojuelas flotan, brillan y se mueven al servir. Es un mezcal pensado para brindar o regalar, no para esconderlo en la cantina.',
      `No le dan sabor. ¿Se pueden tomar? Grado alimenticio: ${dato('fichaMetal', 'ficha del oro, la plata y el oro rosa')}.${N.fichaMetal ? '' : ' Pídela por WhatsApp antes de comprar.'}`,
    ],
    c: ['hojuelas:oro'],
    q: ['¿Qué diferencia hay?', '¿Cuánto cuesta?'],
  }),
  clase: () => ({
    t: [
      `Clase de cada edición: ${dato('clase', 'si es joven, reposado o añejo')}.${pidelo('clase', 'Pregúntalo por WhatsApp.')} Lo que sí dice la etiqueta: Mezcal Artesanal, 100% agave cupreata.`,
    ],
    c: pregunta('clase'),
    q: ['¿Cuántos grados tiene?', '¿Cómo lo hacen?'],
  }),
  edad_maguey: () => ({
    t: [
      'El cupreata va lento: suele madurar entre los 5 y los 15 años, según el cerro y las lluvias. Florece una sola vez, por eso se corta antes.',
      `Edad de los magueyes que usa La Ingobernable: ${dato('edadMaguey', 'años del maguey al cortarlo')}.`,
    ],
    c: pregunta('edadMaguey'),
    q: ['¿Cómo lo hacen?', '¿Qué es el cupreata?'],
  }),
  destila: () => ({
    t: [
      `Equipo y número de destilaciones: ${dato('destilacion', 'cobre o barro, y cuántas veces')}.${pidelo('destilacion', 'Pregúntalo por WhatsApp.')} La animación enseña un alambique de cobre como ejemplo, no el nuestro.`,
    ],
    c: pregunta('destilacion'),
    q: ['¿Cómo lo hacen?', '¿Cuántos grados tiene?'],
  }),
  perlas: () => ({
    t: [
      'Son las burbujitas que se forman al servir o agitar el mezcal. Por tradición, el maestro las lee para saber si va bien de alcohol.',
      `Graduación de las nuestras: ${dato('grados', 'grados de alcohol de Plata, Oro y Oro Rosa')}.`,
    ],
    q: ['¿A qué sabe?', '¿Cómo lo hacen?'],
  }),
  gusano: () => ({
    t: [
      `Gusano: ${dato('gusano', 'si alguna edición lleva')}.${pidelo('gusano', 'Pregúntalo por WhatsApp.')} Lo que ves flotar son hojuelas de metal.`,
    ],
    c: pregunta('gusano'),
    q: ['¿Cómo son las hojuelas?', '¿Con qué se acompaña?'],
  }),
  acompana: () => ({
    t: [
      'Lo clásico es una rodaja de naranja con sal de gusano. También va con quesos, cacahuates, chocolate amargo o fruta. Y agua, siempre.',
      `Lo que recomienda el maestro para este: ${dato('cata', 'notas del maestro mezcalero')}.`,
    ],
    q: ['¿A qué sabe?', '¿Qué trae la caja?'],
  }),
  incluye_botella: (s) => {
    hilo = { cajas: true };
    return {
      t: [
        `Sí, el precio de la caja ya incluye una botella de 750 ml, la que tú elijas.`,
        /sin (la )?botella/.test(s)
          ? `Caja sola, sin botella: ${dato('cajaSola', 'si se vende y cuánto cuesta')}.`
          : '',
      ],
      c: ['regalo'],
      q: ['¿Qué diferencia hay entre las cajas?', '¿Hacen envíos?'],
    };
  },
  rinde: (s) => {
    const gente = +(s.match(/(\d+) (personas|invitados)/) || [])[1];
    const copas = 16; // caballitos de 45 ml que salen de 750 ml
    return {
      t: [
        `Una botella de 750 ml rinde unos ${copas} caballitos de 45 ml.${gente ? ` Para ${gente} personas, ${Math.ceil(gente / copas) == 1 ? 'una botella alcanza' : `${Math.ceil(gente / copas)} botellas alcanzan`} para uno por persona; ${Math.ceil((2 * gente) / copas)}, para dos.` : ''}`,
        'Se toma a sorbos y con agua a la mano. Quien maneje, no toma.',
      ],
      q: Pedido.piezas()
        ? ['Ver mi pedido', '¿Hay precio por volumen?']
        : ['¿Cuánto cuesta?', '¿Hay precio por volumen?'],
    };
  },
  mi_telefono: () => ({
    t: ['No hace falta que me lo des: cuando mandes el pedido por WhatsApp, el equipo ya ve tu número.'],
    q: [Pedido.piezas() ? 'Ver mi pedido' : '¿Cuánto cuesta?'],
  }),
  material: () => ({
    t: [
      `Material de la caja: ${dato('materialCaja', 'material de la caja')}. En las imágenes se ve de madera dorada, pero son recreaciones en 3D: que te lo confirmen por WhatsApp.`,
    ],
    c: ['regalo', ...pregunta('materialCaja')],
  }),
  viene_en_caja: () => ({
    t: [
      `La botella suelta no trae la caja de regalo. Con caja cuesta <b>${px(producto('caja'))}</b> e incluye la botella, llavero, caballitos y botana sorpresa.`,
      `Cómo va empacada para el envío: ${dato('empaque', 'empaque de envío')}.`,
    ],
    c: pregunta('empaque'),
    q: ['¿Qué trae la caja?', '¿Y si llega rota?'],
  }),
  nombre_marca: () => ({
    t: [
      `De dónde viene el nombre: ${dato('origenNombre', 'historia del nombre')}.${pidelo('origenNombre', 'Esa historia te la cuentan mejor por WhatsApp.')}`,
    ],
    c: pregunta('origenNombre'),
    q: ['¿Quiénes son?', '¿Cómo lo hacen?'],
  }),
  moneda: () => ({
    t: [
      `Los precios son en pesos mexicanos: Plata ${px(producto('plata'))}, Oro 24K y Oro Rosa ${px(producto('oro'))}. El tipo de cambio lo pone tu banco.`,
    ],
    q: ['¿Envían fuera de México?', '¿Cómo se paga?'],
  }),
  fiestas: () => ({
    t: ['Igualmente, y salud. ¿Buscas mezcal para brindar o para regalar?'],
    q: ['Para mí', 'Quiero regalarlo'],
  }),
  letras: () => ({
    t: [
      `Largo máximo del nombre o las letras: ${dato('maxLetras', 'cuántas letras caben')}.${pidelo('maxLetras', 'Si es una frase larga, mándala por WhatsApp y que te confirmen.')}`,
    ],
    c: pregunta('maxLetras'),
    q: [Pedido.cuenta('pers') ? 'Ver mi pedido' : 'Quiero la personalizada'],
  }),
  cambiar_nombre: () => ({
    t: [
      Pedido.cuenta('pers')
        ? 'Claro. Escríbelo en la tarjeta o dime, por ejemplo, «que diga Ana».'
        : 'Claro, el nombre lo puedes cambiar aquí hasta que mandes el pedido.',
    ],
    c: [Pedido.cuenta('pers') ? 'pedido' : 'regalo'],
  }),
  logo: () => ({
    t: [
      `En la caja personalizada van nombre o letras especiales. Un logo de empresa: ${dato('logo', 'si se puede grabar un logo')}.${pidelo('logo', 'Manda tu logo por WhatsApp y que te confirmen.')}`,
    ],
    c: pregunta('logo'),
    q: ['¿Hay precio por volumen?', '¿Qué trae la caja?'],
  }),
  grabar_botella: () => {
    hilo = { cajas: true };
    return {
      t: [
        `El nombre va en la placa de la caja personalizada, <b>${px(producto('pers'))}</b>, que ya incluye la botella. Grabar la botella: ${dato('grabarBotella', 'si se puede')}.`,
      ],
      c: ['regalo'],
      q: ['Quiero la personalizada', '¿Qué trae la caja?'],
    };
  },
  sin_envio: () => ({
    t: [
      Pedido.piezas()
        ? `Tus productos suman <b>${$(Pedido.subtotal())}</b>; con envío, <b>${$(Pedido.total())}</b>.`
        : `Los precios de la lista no llevan envío: se suman ${$(N.envio)} por pedido.`,
      `Recoger en persona: ${dato('puntoVenta', 'dirección o punto de venta')}.`,
    ],
    c: pregunta('puntoVenta'),
    q: [Pedido.piezas() ? 'Ver mi pedido' : '¿Cuánto cuesta?', '¿Hacen envíos?'],
  }),
  anticipo: () => ({
    t: [
      `Se paga por transferencia. Anticipo o pago en partes: ${dato('anticipo', 'si aceptan anticipo')}.${pidelo('anticipo', 'Pregúntalo por WhatsApp.')}`,
    ],
    c: pregunta('anticipo'),
    q: ['¿Cómo se paga?', '¿Es seguro comprar?'],
  }),
  dos_en_caja: () => {
    hilo = { cajas: true };
    return {
      t: [
        `Cada caja lleva una botella, la que tú elijas. Una caja para dos o más botellas: ${dato('cajaDoble', 'si se puede y cuánto cuesta')}.`,
        'Si quieres dos ediciones, pueden ser dos cajas o una caja y una botella suelta.',
      ],
      c: ['regalo', ...pregunta('cajaDoble')],
      q: ['Una caja de regalo con Oro 24K', '¿Hacen envíos?'],
    };
  },
  caja_o_botella: () => {
    hilo = { cajas: true };
    return {
      t: [
        `La caja ya incluye la botella en su precio. Lo que suma sobre la botella sola: llavero y caballitos de la marca, botana sorpresa y la presentación.`,
        lista(
          `<b>Para ti:</b> la botella sola, desde ${px(producto('plata'))}.`,
          `<b>Para regalar:</b> la caja, ${px(producto('caja'))}, o ${px(producto('pers'))} con nombre.`,
        ),
      ],
      c: ['regalo'],
      q: ['¿Qué diferencia hay entre las cajas?', 'Quiero una Plata'],
    };
  },
  cajas_dif: () => {
    hilo = { cajas: true };
    return {
      t: [
        `Una cosa: la personalizada lleva nombre o letras especiales y cuesta <b>${px(producto('pers'))}</b>. La de regalo va sin nombre y cuesta <b>${px(producto('caja'))}</b>.`,
        'Las dos traen lo mismo adentro: botella a elección, llavero, caballitos y botana sorpresa.',
      ],
      c: ['regalo'],
      q: ['Quiero la personalizada', 'Quiero la caja de regalo'],
    };
  },
  informes: () => ({
    t: [
      'Con gusto. Es mezcal artesanal de Zihuaquio, Guerrero, con hojuelas de plata, de oro de 24K o de oro rosa. ¿Es para ti o para regalar?',
    ],
    c: ['precios'],
    q: ['Para mí', 'Quiero regalarlo', '¿Cómo lo hacen?'],
  }),
  lo_pienso: () => ({
    t: [
      Pedido.piezas()
        ? 'Sin prisa. Tu pedido se queda aquí mientras no cierres esta pestaña.'
        : 'Sin prisa. Aquí sigo.',
    ],
    q: Pedido.piezas() ? ['Ver mi pedido', '¿Es seguro comprar?'] : ['¿Cuál me recomiendas?', '¿Es seguro comprar?'],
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
    t: [
      `Piezas disponibles hoy: ${dato('existencia', 'existencias')}.${pidelo('existencia', 'Que te las confirmen por WhatsApp antes de transferir.')}`,
    ],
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
      'Lo que escribes aquí se queda en tu navegador. Tu nombre, tu ciudad y tu dirección solo salen cuando tú mandas el mensaje de WhatsApp.',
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
      p.fecha || /\b(hoy|manana|urge|urgente)\b/.test(s)
        ? alcanza(p.fecha, s)
        : datos.fecha && /llega|tiempo|alcanza/.test(s)
          ? alcanza(datos.fecha, s)
          : '',
      `${p.ciudad && !p.varias ? `A ${esc(p.ciudad)} sí llega. ` : datos.ciudad && !p.ciudad && !/ y /.test(datos.ciudad) ? `A ${esc(datos.ciudad)} sí llega. ` : 'Enviamos a todo México. '}${/gratis|regal/.test(s) ? 'No es gratis: el envío cuesta' : 'El envío cuesta'} <b>${$(N.envio)}</b>, uno solo por pedido.`,
      lista(
        `Tiempo de entrega: ${dato('entrega', 'días de entrega')}`,
        `Tiempo extra por personalizar la caja: ${dato('tiempoPers', 'días para poner el nombre')}`,
        `Paquetería: ${dato('paqueteria', 'paquetería y número de guía')}`,
      ),
      p.fecha ? '' : 'Si es para una fecha exacta, dímela y la pongo en tu pedido.',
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
  humano: (s) =>
    Pedido.piezas() && /\b(manda\w*|mande\w*|envia\w*|envie\w*|pas\w*|hag\w*|cierr\w*|cerr\w*|seguimos)\b/.test(s)
      ? {
          t: ['El mensaje ya va escrito con tu pedido. Tócalo aquí y envíalo tú: ahí te contesta el equipo.'],
          c: ['pedido'],
          q: [],
        }
      : { t: [`Claro. Escribe al <b>${N.waTxt}</b>.`], c: ['wa'] },
  grados: () => ({
    t: [
      `Graduación de cada edición: ${dato('grados', 'grados de alcohol de Plata, Oro y Oro Rosa')}.${pidelo('grados', 'Pídela por WhatsApp.')}`,
    ],
    c: pregunta('grados'),
    q: ['¿Cómo se toma?', '¿Cuánto cuesta?'],
  }),
  sabor: (s) => ({
    t: [
      /ahumad|humo/.test(s)
        ? 'El maguey se cuece bajo tierra, sobre leña y piedra caliente: de ahí le viene lo ahumado al mezcal.'
        : '',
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
        ? alcanza(p.fecha, s)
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
  nada: (s, p) => ({
    t: [
      p && !p.pregunta
        ? 'No te entendí bien. Dímelo en corto, por ejemplo «2 Oro a Monterrey», o te dejo el mensaje escrito para WhatsApp.'
        : [
            'Eso no lo sé, y prefiero decírtelo a inventarte algo.',
            'De eso no tengo el dato.',
            'Eso no te lo puedo asegurar.',
          ][vueltas++ % 3] + ' Si es sobre tu compra, te dejo la pregunta escrita para WhatsApp.',
    ],
    c: ['pregunta'],
    q: ['¿Cuánto cuesta?', '¿Cómo lo hacen?'],
  }),
};
