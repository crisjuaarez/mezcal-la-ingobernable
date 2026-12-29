/* ───────── 9. Charla: lo que la gente escribe en un chat y no es comprar ni preguntar por el mezcal ─────────
   Esperar, quejarse, pedir una foto, agradecer, probar si alguien contesta. Son pares [reconoce, contesta].
   `ANTES` se revisa primero, porque estas frases traen palabras que también son temas de venta («mándame una foto de la caja»).
   `DESPUES` es la red final, antes de decir «no te entendí». Ninguna de estas respuestas mueve el pedido. */

const verPedido = () => (Pedido.piezas() ? ['Ver mi pedido'] : ['¿Cuánto cuesta?', '¿Cómo lo hacen?']);
const conPedido = (si, no) => (Pedido.piezas() ? si : no);
let foco = null; // lo que estaba viendo en el turno anterior
const hayFoco = () => !!(foco && foco.renglones);
const otrasEdiciones = (id) => METAL.filter((k) => k != id).map(producto);

/* preguntas válidas cuyo dato todavía no confirma la marca: se nombra lo que falta en vez de un «no sé» a secas */
const POR_CONFIRMAR = [
  [
    /\bgramos?\b|\bcuant[oa]s? (?:oro|plata|metal|hojuelas?) (?:real |de verdad )?(?:trae|lleva|tiene|contiene|hay)|\bcantidad de (?:oro|plata|metal|hojuelas?)/,
    'Cuánto metal lleva cada botella',
    'gramosMetal',
    'gramos de hojuela por botella',
  ],
  [
    /\bpremi(?:o|os|ad[ao]s?)\b|\bmedallas?\b|reconocimient|\bconcurso/,
    'Premios o reconocimientos',
    'premios',
    'si han ganado y cuáles',
  ],
  [
    /\bcalori|\bazucar(?:es)?\b|carbohidrat|\bgluten\b|nutricional|\bketo\b/,
    'Calorías, azúcares y gluten',
    'nutricion',
    'información nutrimental',
  ],
  [
    /\bgranel\b|\bgarraf\w*|\bmaquila\w*|marca (?:propia|blanca)|\ba litro\b/,
    'Venta a granel, garrafas o maquila',
    'granel',
    'si lo manejan',
  ],
  [
    /\bcupon(?:es)?\b|codigo de descuento|primera compra|programa de puntos/,
    'Cupones o descuento de primera compra',
    'cupones',
    'si hay',
  ],
  [
    /\bsilvestre\b|\bcultivad[ao]s?\b|\breforest\w*|\bcomunidad(?:es)?\b/,
    'Si el maguey es silvestre o cultivado, y el trabajo con la comunidad',
    'origenMaguey',
    'cómo lo manejan',
  ],
  [
    /etiqueta.*\b(?:metal|papel|material|hecha)\b|reutiliz\w*/,
    'Material de la etiqueta y del envase',
    'etiqueta',
    'material y si se reutiliza',
  ],
  [
    /\bemojis?\b|\bsimbolos?\b|\bdibujos?\b|\bcorazon(?:es|cito)?\b/,
    'Símbolos o dibujos en la placa',
    'simbolos',
    'si se pueden grabar',
  ],
  [
    /\b(?:ver|mand\w*|ensen\w*|muestr\w*)\b.*\b(?:como queda|como quedaria|antes de (?:enviar|mandar))\b|como queda(?:ria)? antes/,
    'Ver el grabado antes del envío',
    'muestraGrabado',
    'si mandan foto antes de enviarlo',
  ],
  [
    /^a color(?:es)?$|\b(?:letras?|grabado|nombre|placa)\b.*\b(?:dorad|platead)[ao]s?\b(?!.*\bcaja)|\b(?:dorad|platead)[ao]s?\b.*\b(?:letras?|grabado|placa)\b|\bque color(?:es)? (?:es|son|va|van|lleva)\b.*\b(?:letra|grabado|nombre)|\b(?:letra|grabado|nombre)\w*\b.*\b(?:a color|que color|de color)|\b(?:que|cual) (?:tipo de )?letra\b|en que letra|tipografia|\blaser\b|a mano\b.*\bgrab|\bgrab\w* a mano\b/,
    'Tipo de letra y acabado de la placa',
    'acabadoPlaca',
    'cómo se graba y con qué letra',
  ],
  [
    /\bdiscret\w*|\bcomo (?:viene|va|llega) empacad\w*|\bempaque\b|bien protegid\w*/,
    'Cómo va empacada para el envío',
    'empaque',
    'empaque de envío',
  ],
];

const ANTES = [
  /* «¿se la mandan directo a mi hermano a Monterrey?» */
  [
    /\b(?:mand\w*|envi\w*|entreg\w*|lleg\w*|llev\w*)\b(?: \w+){0,3}? (?:directo |directamente )?(?:a|hasta|con) (?:(?:mi|un|una|su|la casa de|casa de) (?:\w+ )?(?:amig|herman|prim|ti[oa]\b|herman|mama|papa|jef|suegr|novi|espos|cunad|compadr|comadr|socio|abuel|hij|cliente|sobrin)\w*|otra (?:persona|direccion|casa|ciudad)|(?:el|ella|ellos)$|alguien mas)|\bse l[ao]s? (?:mandan|envian|pueden (?:mandar|enviar|entregar)) a (?:el|ella)\b/,
    (p) => {
      if (!p.pregunta && !/\b(?:se puede|pueden|podrian|se podra)\b/.test(p.s)) return null;
      if (
        /\b(?:cuanto|cuesta|precio|cuando|tarda\w*|dias?|foto|nota|tarjet\w*|recib\w*|usa|estados unidos|extranjero)\b/.test(
          p.s,
        ) ||
        p.renglones.length ||
        p.fecha
      )
        return null;
      if (Pedido.piezas() && p.ciudad) datos.ciudad = p.ciudad;
      return {
        t: [
          `Sí: el paquete va a la dirección que escribas en tu pedido, y puede ser la de otra persona${p.ciudad ? `, en ${esc(p.ciudad)}` : ''}. Pon el nombre de quien lo recibe y su dirección.`,
          `El envío cuesta ${$(N.envio)} por pedido, dentro de México.`,
        ],
        c: conPedido(['pedido'], []),
        q: conPedido([], ['¿Cuánto cuesta?', 'Quiero regalarlo']),
      };
    },
  ],
  /* se le propuso cómo quedaría y contesta «ya no, mejor así» */
  [
    /^(?:(?:no|ya no|mejor|nel|ah|bueno|entonces|,) )*(?:asi|asi (?:dejal\w*|esta bien|esta|como esta|nomas)|dejal[ao]s? asi|como esta|ya no|mejor no|no(?: ?,)? gracias|nel|nop)$/,
    () =>
      Pedido.piezas() && foco && foco.accion
        ? { t: [`Va, tu pedido sigue igual: ${esc(describe(cosasDe(Pedido.foto())))}.`], q: ['Ver mi pedido'] }
        : null,
  ],
  /* le preguntó cuál y contesta «¿cuál?» */
  [
    /^(?:y )?(?:cual|cuales)$/,
    () =>
      foco && foco.sueltas && !Pedido.piezas() && (hilo = { sueltas: foco.sueltas })
        ? {
            t: [
              `Son tres: Plata, ${$(producto('plata').$)}; Oro 24K, ${$(producto('oro').$)}, y Oro Rosa, ${$(producto('rosa').$)}. Dime cuál y la agrego.`,
            ],
            c: ['precios'],
            q: ['¿Qué diferencia hay?', '¿Cuál me recomiendas?'],
          }
        : null,
  ],
  /* «soy celíaca, ¿puedo tomarlo?» */
  [
    /\bceliac\w*|\bintoleran\w*|\balergic[oa]\b(?!.*\bcacahuate)/,
    () => ({
      t: [
        `No te lo puedo asegurar: me falta ${dato('nutricion', 'información nutrimental')} del mezcal e ${dato('alergenos', 'ingredientes y alérgenos')} de la botana. Pídelos por WhatsApp antes de comprar.`,
        'Con una alergia o una condición médica de por medio, pregúntale primero a tu médico.',
      ],
      c: pregunta('alergenos'),
      q: verPedido(),
    }),
  ],
  /* «¿cuánto cuestan las cajas?»: son dos */
  [
    /\b(?:cuanto (?:cuestan|valen|salen|son)|precios?(?: de)?) (?:las|tus|sus) (?:dos )?cajas\b(?!.*\b(?:de regalo|personaliz|con nombre|oro|plata|rosa|\d))/,
    () => ({
      t: [
        lista(
          `<b>Caja de regalo, ${$(producto('caja').$)}</b>: botella a tu elección, llavero, caballitos y botana sorpresa`,
          `<b>Caja personalizada, ${$(producto('pers').$)}</b>: lo mismo, y además lleva nombre o letras especiales`,
        ),
        `El envío cuesta ${$(N.envio)} por pedido.`,
      ],
      c: ['regalo'],
      q: ['Quiero una caja de regalo', 'Quiero una caja personalizada'],
    }),
  ],
  /* «¿por qué cuesta más que un mezcal normal?» */
  [
    /\bpor que\b.*\b(?:mas|tan) car[oa]s?\b|\bpor que\b.*\b(?:cuestan?|valen?|cobran?) (?:mas|tanto)\b/,
    () => R.caro(''),
  ],
  /* «¿hay una más chica?» */
  [
    /\b(?:hay|tienen|venden|manejan|existe)\b.*\b(?:mas (?:chic|pequen|grand)\w*|miniatura\w*|medio litro|de (?:a |un )?litro|otr[ao]s? (?:tamano|presentacion)\w*)|\botro tamano\b/,
    (p) =>
      Pedido.piezas() || /caja/.test(p.s)
        ? null
        : {
            t: ['Por ahora hay un solo tamaño: 750 ml, en las tres ediciones.'],
            c: ['precios'],
            q: ['¿Qué diferencia hay?', '¿Hacen envíos?'],
          },
  ],
  /* «¿a qué huele?», «¿es dulce o seco?» */
  [
    /\ba que huele\w*|\baroma\b|\b(?:es|son|sabe|esta) (?:muy |mas )?(?:dulce|sec[oa]|amarg[oa]|afrutad[oa]|herbal|citric[oa])\b/,
    (p) => (/caja|botana/.test(p.s) ? null : R.sabe(p.s)),
  ],
  /* «¿me cambia una por Oro Rosa?», con Plata y Oro en el pedido */
  [
    /\bcambi\w* una (?:de (?:ellas|esas) )?(?:por|a) (?:la |una )?(?:de )?(oro rosa|oro|plata|rosa)\b/,
    (p, m) => {
      const k = kEd(m[1]),
        l = METAL.filter((q) => Pedido.cuenta(q) && q != k);
      if (l.length < 2 || Pedido.cajas.length) return null;
      hilo = { cambiaPor: k };
      return {
        t: [`Sí. ¿Cuál cambio por la ${producto(k).n}?`],
        q: l.map((q) => `Cambia 1 ${producto(q).n} por ${producto(k).n}`),
      };
    },
  ],
  /* «a esa misma cámbiale la botella» */
  [
    /\bcambi\w* (?:de |la )?botella$/,
    () => {
      const c = Pedido.cajas.length == 1 ? Pedido.cajas[0] : Pedido.cajas.includes(cajaTocada) ? cajaTocada : null;
      if (!c || !c.texto) return null;
      hilo = { deLaCaja: c.texto };
      return {
        t: [`¿Con cuál botella va la caja de «${esc(c.texto)}»?`],
        q: METAL.filter((k) => k != c.botella).map((k) => `La de ${c.texto} con ${producto(k).n}`),
      };
    },
  ],
  /* «¿cuántas llevo?» */
  [
    /^(?:(?:y|entonces|ok|oye|a ver|,) )*(?:cuant[oa]s? (?:llevo|van|son|serian|(?:piezas|cosas|botellas) (?:llevo|van|son|tengo))|que (?:llevo|tengo)(?: pedido)?)(?: ya| ahorita| hasta ahorita| en total| pedid[oa]s?| entonces)*$/,
    () =>
      Pedido.piezas()
        ? {
            t: [
              `Llevas <b>${esc(describe(cosasDe(Pedido.foto())))}</b>${Pedido.piezas() > 1 ? `: ${Pedido.piezas()} piezas` : ''}. El total, ${conEnvio()}`,
            ],
            c: ['pedido'],
          }
        : null,
  ],
  ...POR_CONFIRMAR.map(([re, que, clave, falta_]) => [
    re,
    (p) =>
      p.pregunta && !p.renglones.some((r) => r.claro) && !p.textos.length
        ? {
            t: [`${que}: ${dato(clave, falta_)}.${pidelo(clave, 'Pregúntalo por WhatsApp.')}`],
            c: pregunta(clave),
            q: ['¿Cuánto cuesta?', '¿Cómo lo hacen?'],
          }
        : null,
  ]),
  /* «¿ya trae la botella?», «¿son 1,800 más 900?» */
  [
    /\b(?:trae|incluye|lleva|viene con|va con|cuenta con) (?:ya )?(?:la |el |una |su )?(?:botella|mezcal)\b|\b1800\b.*\b(?:mas|aparte)\b.*\b(?:900|800|botella)\b|\bbotella (?:va |es |se paga |se compra |se cobra )?(?:aparte|por separado|incluida)\b|\bmas (?:lo de )?la botella\b/,
    (p) =>
      (p.pregunta || /[?]/.test(p.limpio || '')) &&
      (!/\bcajas?\b/.test(p.s) || /\b(?:1800|2100|aparte|mas)\b/.test(p.s))
        ? {
            t: [
              `Sí, la caja ya incluye una botella de 750 ml a tu elección, y además llavero, caballitos exclusivos de la marca y botana sorpresa. La de regalo cuesta ${px(producto('caja'))} y la personalizada ${px(producto('pers'))}; la botella no se paga aparte.`,
            ],
            q: [...verPedido().slice(0, 1), '¿Qué más trae la caja?'],
          }
        : null,
  ],
  /* «¿cuánto tiempo se hornea?» */
  [
    /\bhorne\w*|\bcuanto (?:tiempo |dura )?(?:se |lo |dejan )?(?:cuece\w*|cocina\w*|coce\w*|fermenta\w*)|\bhoras de horno\b/,
    (p) => ({
      t: [
        /fermenta/.test(p.s)
          ? `El maguey molido se fermenta en tinas. Cuántos días en nuestra fábrica: ${falta('días de fermentación')}.`
          : `El maguey se cuece bajo tierra, sobre leña y piedra caliente. Cuánto tiempo en nuestra fábrica: ${dato('horno', 'horas de horno')}.`,
      ],
      c: pregunta('horno'),
      q: ['¿Cómo lo hacen?', '¿A qué sabe?'],
    }),
  ],
  /* «¿mandan a un rancho en la sierra?» */
  [
    /\b(?:mand|envi|lleg|entreg|viv)\w*\b.*\b(?:rancho|rancheria|ejido|sierra|zona rural|pueblit[oa]|pueblo chico|comunidad)\b/,
    (p) =>
      p.pregunta || /^(?:y )?(?:si )?viv/.test(p.s)
        ? {
            t: [
              `Enviamos a todo México por ${$(N.envio)}. A ranchos y lugares apartados: ${dato('zonas', 'si la paquetería entra hasta allá')}. Dime el lugar, lo dejo en tu pedido y te lo confirman por WhatsApp antes de que pagues.`,
            ],
            c: pregunta('zonas'),
            q: ['¿Cuánto cuesta el envío?', ...verPedido().slice(0, 1)],
          }
        : null,
  ],
  /* «¿y si pido 3 me sale gratis?» */
  [
    /\bsi (?:me |te )?(?:pido|llevo|compro|son|agarro)\b.*\bgratis\b|\bgratis\b.*\bsi (?:me |te )?(?:pido|llevo|compro|son|agarro)\b/,
    () => ({
      t: [
        `Gratis no: el envío cuesta ${$(N.envio)} por pedido. Lo bueno es que es uno solo, lleves una botella o varias.`,
      ],
      q: conPedido(['Ver mi pedido'], ['¿Cuánto cuesta?', '¿Hay precio por volumen?']),
    }),
  ],
  /* «tel. 443 123 4567» */
  [
    /^(?:(?:mi|el|numero|es|de|y) )*(?:tel|telefono|cel|celular|whatsapp|whats|numero|contacto)?(?: es)? ?:? ?(?:\+?52 ?)?(?:\d ?-?){10}$/,
    () => ({
      t: [
        'No hace falta que lo dejes aquí: el pedido sale desde tu propio WhatsApp, así que ahí ya les llega tu número.',
      ],
      q: verPedido(),
    }),
  ],
  /* «capital de Francia» */
  [
    /\bcapital de\b|\bpresidente\b|\bclima\b|\bque hora es\b|\braiz cuadrada\b|\btraduce\b|\btarea\b/,
    (p) =>
      p.renglones.some((r) => r.claro)
        ? null
        : {
            t: [
              'De eso no te sé decir. Yo sé de La Ingobernable: sus botellas, sus cajas, cómo se hace y cómo te llega.',
            ],
            q: verPedido(),
          },
  ],
  /* le recomendó varias y dice «ok, esa»: falta saber cuál */
  [
    /^(?:(?:ok|okay|va|bueno|sale|si|pues|entonces|,|dame|quiero|me llevo) )*(?:esa|ese|esa mera|esa misma)(?: porfa| por favor)?$/,
    (p) =>
      !Pedido.piezas() &&
      !hayFoco() &&
      !(foco && (foco.accion || foco.orden || foco.opciones || foco.sugiere || foco.cajas || foco.vio)) &&
      (hilo = { sueltas: 1 })
        ? {
            t: ['¿Cuál de ellas? Tócala y la agrego.'],
            q: ['Quiero 1 Plata', 'Quiero 1 Oro 24K', 'Quiero 1 Oro Rosa', 'Quiero 1 Caja de regalo'],
          }
        : null,
  ],
  /* «¿tienen sin alcohol?» */
  [
    /\bsin alcohol\b/,
    () => ({
      t: ['Todo lo que vendemos es mezcal, y el mezcal lleva alcohol. Es solo para mayores de 18.'],
      q: ['¿Cuántos grados tiene?', '¿Cuánto cuesta?'],
    }),
  ],
  /* «¿y si me equivoco en el nombre?» */
  [
    /\bsi (?:me equivoco|lo escribo mal|escribo mal|pongo mal)\b/,
    (p) => (/nombre|letra|texto|grab|escrib/.test(p.s) ? R.cambiar_nombre(p.s, p) : null),
  ],
  /* «¿puedo mandar a dos direcciones?» */
  [
    /\b(?:dos|varias|distintas|diferentes|otras|\d+) (?:direcciones|ciudades|lugares|domicilios|destinos|casas)\b/,
    (p) =>
      p.pregunta
        ? {
            t: [
              `Un pedido lleva un solo envío, de ${$(N.envio)}. A varias direcciones: ${dato('variosEnvios', 'costo con varios destinos')}.${pidelo('variosEnvios', 'Escríbelas y te lo confirman por WhatsApp.')}`,
            ],
            c: pregunta('variosEnvios'),
            q: verPedido(),
          }
        : null,
  ],
  /* «no me gusta la plata» */
  [
    /\b(?:no (?:me |nos |le )?(?:gusta\w*|convence\w*|late|agrada\w*|quiero nada de)|odio|detesto)\b.*@(plata|oro|rosa)|@(plata|oro|rosa) (?:esta|es|se ve|se me hace) (?:muy |bien |medio )?(?:fe[ao]|horribl\w*|corrient\w*|naco|naca)\b/,
    (p, m) => {
      if (/\bmejor\b/.test(p.x.slice(0, p.x.lastIndexOf('@')))) return null; // «no me convence, mejor la Plata»
      const id = m[1] || m[2],
        otras = otrasEdiciones(id);
      const t = `Va, la ${producto(id).n} no. Quedan la <b>${otras[0].n}</b>, ${px(otras[0])}, y la <b>${otras[1].n}</b>, ${px(otras[1])}.`;
      return Pedido.cuenta(id)
        ? { t: [t, '¿La cambio en tu pedido?'], q: otras.map((o) => `Cambia ${producto(id).n} por ${o.n}`) }
        : { t: [t], q: otras.map((o) => `Quiero una ${o.n}`) };
    },
  ],
  /* «dame un segundo», «al rato te digo», «lo consulto con mi esposa» */
  [
    /\b(?:dame|deme|me das|regalame|esper\w*|aguant\w*|permiteme) (?:me )?(?:un |1 |otr[oa] |unos |\d+ )?(?:segund\w*|minut\w*|moment\w*|chance|chanza|rat\w*|tantito)|^(?:(?:no|ay|oye|,) )*(?:esper|aguant)(?:a|ame|ate|en|enme)?(?: tantito| un poco)?$|\b(?:ahorita|orita|al rato|luego|despues|mas tarde|manana|otro dia|en un \w+|en \d+ minutos|a l[ao]s? \d+)\b.*\b(?:te|les|lo|la|veo|vemos|reviso|regreso|vuelvo|marco|hablo)\b|\bte (?:aviso|digo|escribo|marco|confirmo|hablo|busco)\b|\bdeja(?:me)? (?:le |lo |la )?(?:pregunt\w*|veo|ver|reviso|revisar|chec\w*|consult\w*|pienso|pensar\w*)|\bando en\b|\bvoy a (?:ver|pensar\w*|consult\w*|preguntar\w*|checar\w*)\b|\bmejor otro dia\b|\blo voy a (?:ver|pensar|platicar)|\bconsultarlo\b/,
    (p) => (/manej/.test(p.s) ? R.manejar() : R.lo_pienso()),
  ],
  /* «los nombres te los paso luego», «aún no sé qué va a decir» */
  [
    /\b(?:nombres?|letras|textos?|frase|que (?:va a decir|van a decir|ponerle|ponerles|diga))\b.*\b(?:luego|despues|al rato|manana|mas tarde|te l[oa]s? (?:paso|mando|digo|doy|confirmo))\b|\b(?:luego|despues|al rato|manana|mas tarde)\b.*\b(?:nombres?|letras|textos?|frase)\b|\b(?:todavia|aun) no (?:se|tengo|decid\w*|defin\w*)\b.*\b(?:nombres?|letras|textos?|frase|diga|poner\w*)\b/,
    (p) =>
      p.textos.length || (!Pedido.piezas() && !p.renglones.length) || p.renglones.length
        ? null
        : {
            t: [
              'Va, sin prisa. Cuando los tengas, escríbelos aquí o en la caja del pedido; también los puedes mandar por WhatsApp.',
            ],
            c: ['pedido'],
          },
  ],
  /* «¿se le puede poner la fecha también?» */
  [
    /\b(?:pued\w*|se le|lleva\w*|cabe\w*|tambien)\b.*\b(?:pon\w*|grab\w*|agreg\w*|llev\w*|cab\w*|escrib\w*)\b.*\b(?:fecha|ano|edad|apellidos?|iniciales)\b/,
    (p) => {
      if (!p.pregunta || p.renglones.length) return null;
      if (/\bfecha\b/.test(p.s) && Pedido.cajas.filter((c) => c.texto).length == 1) {
        hilo = { fechaEnCaja: true };
        return { t: ['Sí, junto al nombre. ¿Qué fecha? Escríbela tal como quieres que quede.'], q: [] };
      }
      return {
        t: [
          `Sí: en la caja personalizada va el texto que me digas, también con fecha o apellido. Largo máximo: ${dato('maxLetras', 'cuántas letras caben')}. Dímelo tal como quieres que quede.`,
        ],
        q: Pedido.cuenta('pers') ? ['Ver mi pedido'] : ['Quiero la personalizada'],
      };
    },
  ],
  /* «ponle un moño», «agrega una nota», «lo quiero envuelto» */
  [
    /\b(?:monos?|listones|liston|lazos?|tarjet(?:a|ita)|notas?(?! de (?:cata|sabor))|(?<!\b(?:en|la|a la) )carta|cartita|envolv\w*|envuelt\w*|envuelv\w*|papel de regalo|globos?|flores)\b(?!.*(?:credito|debito|pag))(?<!(?:con|aceptan|aceptas|acepta|reciben|recibes|cobran|manejan|por|la|de) tarjeta)|\b(?:agrega|pon|ponle|mand\w*|incluy\w*)\b.*\b(?:mensaje|dedicatoria|bolsa)\b/,
    (p) => {
      /* «una Oro Rosa y si se puede con un moño»: la botella también la pidió */
      const pide =
        /^(?:(?:quiero|dame|me das|necesito|serian?|solo|,) )*(\d+) (?:botellas? (?:de )?)?@(plata|oro|rosa|caja|pers)\b/.exec(
          p.x,
        );
      const pieza = pide && !Pedido.piezas() && +pide[1] <= TOPE && uno(pide[2], +pide[1]);
      if (pieza) hilo = { renglones: [pieza], cotizo: true };
      const suya = pieza && `${pieza.n} ${producto(pieza.id).n}`;
      return {
        t: [
          `Moño, tarjeta o envoltura: ${dato('envoltura', 'si agregan moño, tarjeta o envoltura')}. Lo que sí te confirmo es la caja personalizada, que lleva el nombre o las letras que quieras.`,
          pieza && `¿Agrego ${suya} a tu pedido mientras lo preguntas?`,
        ].filter(Boolean),
        c: pregunta('envoltura'),
        q: [pieza ? `Sí, agrega ${suya}` : 'Quiero la personalizada', ...conPedido(['Ver mi pedido'], [])],
      };
    },
  ],
  /* «la recibe el portero», «y si no estoy en casa» */
  [
    /\b(?:recib[aei]\w*|portero|vigilant\w*|vigilancia|caseta|timbre|de parte de|no (?:estoy|voy a estar|estare) en (?:mi |la )?casa|dejen\w*|dejarl[ao]|quien l[ao] recibe)\b(?!.*\b(?:dinero|pago|transferencia)\b)|\bque (?:llegue\w*|me avisen|no se note|toquen?)\b|\bdiscret\w*\b/,
    (p, m, orig) => {
      if (
        /\bpag\w*|efectivo|tarjeta|contra ?entrega/.test(p.s) ||
        p.fecha ||
        /\b(?:cuando|cuanto|tarda\w*|antes|tiempo)\b/.test(p.s)
      )
        return null;
      if (p.pregunta || !Pedido.piezas())
        return {
          t: [
            `Si no estás para recibir: ${dato('recibeOtro', 'si puede recibir otra persona')}. Escribe junto a tu dirección quién la recibe y a qué hora.`,
          ],
          c: pregunta('recibeOtro'),
          q: verPedido(),
        };
      datos.indica = orig.trim().replace(/\s+/g, ' ').slice(0, 90);
      return {
        t: [`Anotado para la entrega: «${esc(datos.indica)}». Va en el mensaje de tu pedido.`],
        c: ['pedido'],
        q: [],
      };
    },
  ],
  /* «mándame una foto de la caja» */
  [
    /\b(?:fotos?|fotografias?|imagen|imagenes|videos?|catalogo)\b(?!.*\b(?:reales?|de verdad|son de)\b)|\b(?:como se ve|me ensenas?|ensename|quiero ver|muestrame|me muestras?)\b.*(?:@|\bbotellas?\b)/,
    (p) => {
      const caja = p.renglones.some((r) => esCaja(r.id)) || /\bcajas?\b/.test(p.s);
      if (p.renglones.length == 1 && !p.renglones[0].quita)
        hilo = { renglones: [uno(p.renglones[0].id)], cotizo: true };
      return {
        t: [
          `Aquí ${caja ? 'están las cajas' : 'la tienes'}, en 3D y hecha${caja ? 's' : ''} a partir del producto. Las fotos reales están en Instagram, <b>@${N.instagram}</b>.`,
        ],
        c: [caja ? 'regalo' : 'hojuelas:' + deEdicion(p)],
        q: ['¿Cuánto cuesta?', '¿Qué trae la caja?'],
      };
    },
  ],
  /* «¿venden solo los caballitos?», «¿tienen gorras?» */
  [
    /\b(?:venden|vendes|tienen|hay|manejan)\b.*\b(?:camiset\w*|playera\w*|gorra\w*|sombrer\w*|cigar\w*|hielos?|refresc\w*|cervez\w*|ron|vodka|whisky|ginebra|vinos?|termos?|tazas?|naranjas?|sal)\b|\b(?:llavero|caballitos?|vasos?|botana)\b.*\b(?:aparte|suelt[ao]s?|sol[ao]s?|por separado)\b|\bvenden sol[ao]s? (?:el |los |las )?(?:llavero|caballitos?|vasos?|botana)/,
    () => ({
      t: [
        `Aquí solo hay mezcal: tres botellas y dos cajas de regalo. Llavero y caballitos por separado: ${dato('sueltos', 'si se venden aparte')}.`,
      ],
      c: pregunta('sueltos'),
      q: ['¿Qué trae la caja?', '¿Cuánto cuesta?'],
    }),
  ],
  /* «ah, pero sin acento», «con mayúscula» */
  [
    /^(?:(?:ah|pero|va|con|sin|y|en|ok|,) )*(?:sin|con|en) (?:el |la |los |las )?(?:acento|acentos|tilde|tildes|mayuscul\w*|minuscul\w*|h|z|s|k|c|doble \w+)$/,
    () => {
      const c = Pedido.cajas.filter((q) => q.tipo == 'pers' && q.texto).pop();
      return c
        ? {
            t: [`Se graba tal como está escrito: «${esc(c.texto)}». Si algo va distinto, corrígelo en la tarjeta.`],
            c: ['pedido'],
            q: [],
          }
        : null;
    },
  ],
  /* «mándalas a mi casa», «no, mejor todo a la mía» */
  [
    /^(?:(?:no|mejor|todo|todas|ok|va|,) )*a (?:la mia|mi casa|mi domicilio|mi direccion)$|\b(?:mand|envi|llev|traig|tra|dej|entreg)\w*\b.*\b(?:mi|la|nuestra) (?:casa|domicilio|direccion|trabajo|oficina|depa\w*|negocio)\b/,
    (p) =>
      !p.pregunta && !p.ciudad && !/@/.test(p.x)
        ? {
            t: ['Va. Escríbeme calle, número, colonia, ciudad y código postal, y lo pongo en tu pedido.'],
            c: ['pedido'],
            q: [],
          }
        : null,
  ],
  /* «al mismo domicilio» */
  [
    /\b(?:mism[oa]|misma) (?:domicilio|direccion|lugar)\b|\bdonde siempre\b|\bla (?:direccion )?de siempre\b/,
    (p) =>
      datos.direccion || p.direccion
        ? null
        : {
            t: ['No guardo pedidos anteriores. Escríbeme la dirección y la pongo en este.'],
            c: conPedido(['pedido'], []),
            q: [],
          },
  ],
  /* «cambio de opinión», «me arrepentí» */
  [
    /\bcambi\w* de (?:opinion|idea)\b|^(?:ya )?me arrepenti$/,
    () =>
      conPedido(
        {
          t: ['Va, sin problema. ¿Cambio algo o lo quito?'],
          c: ['pedido'],
          q: ['Vacía mi pedido', '¿Qué diferencia hay?'],
        },
        R.lo_pienso(),
      ),
  ],
  /* «no quiero caja», «solo la botella» */
  [
    /^(?:(?:no|yo|,) )*(?:no quiero (?:la |una |con )?caja|sin (?:la )?caja|(?:solo|nada mas|nomas|solamente) (?:quiero )?(?:la |las |una )?botellas?(?: sola)?)$/,
    () => {
      if (Pedido.piezas()) return null;
      hilo = { sueltas: 1 };
      return { t: ['Va, la botella sola. ¿Cuál?'], c: ['precios'], q: METAL.map((k) => `Quiero una ${producto(k).n}`) };
    },
  ],
  /* «bueno, mándenlo», sin haber dicho qué */
  [
    /^(?:(?:bueno|va|ok|si|pues|ya|entonces|,) )*(?:mand|envi)\w*(?: porfa| por favor)?$/,
    () => {
      if (Pedido.piezas()) return R.pedido();
      if (hayFoco()) return null;
      hilo = { sueltas: 1 };
      return { t: ['Va. ¿Cuál te mando?'], c: ['precios'], q: [] };
    },
  ],
  /* «mándame lo de siempre», «lo mismo que la vez pasada» */
  [
    /\blo de siempre\b|\blo mismo (?:que|de) (?:la (?:vez|ocasion) (?:pasada|anterior)|siempre|antes|la otra vez|ayer)\b|\bcomo la (?:vez pasada|otra vez)\b/,
    () => ({
      t: ['Aquí no guardo pedidos anteriores. Dime cuál y cuántas, y te hago la cuenta.'],
      c: ['precios'],
      q: [],
    }),
  ],
  /* «no no no» */
  [
    /^(?:no ?,? ?){2,}$/,
    () =>
      Pedido.piezas()
        ? { t: ['Va. ¿Qué cambio?'], c: ['pedido'], q: [] }
        : { t: ['Va, no agrego nada.'], q: ['¿Cuánto cuesta?'] },
  ],
  /* «¿y tú qué tomas?», «eres guapa» */
  [
    /\btu que (?:tomas|bebes|prefieres)\b|\bcual (?:tomas|te gusta)\b|\beres (?:muy |bien )?(?:guap|bonit|lind|hermos|simpatic|inteligent|amable|chid)[ao]\b|^(?:brava ?,? )?te (?:quiero|amo)$|\btienes novi[ao]\b/,
    (p) => ({
      t: [
        /tomas|bebes|prefieres|te gusta/.test(p.s)
          ? 'Soy un programa, así que no tomo. Si es tu primera, empieza por la Plata, la de mejor precio.'
          : 'Gracias. Soy un programa, pero el mezcal sí es de verdad. ¿Cuál te preparo?',
      ],
      c: [Pedido.piezas() ? 'pedido' : 'precios'],
      q: [],
    }),
  ],
  /* «¿y si quito las 4 Rosa?» → «déjalas» */
  [
    /^(?:(?:no|mejor|si|,) )*dej(?:a|al[ao]s?|em[oa]sl[ao]s?)(?: asi| como estan?)?$/,
    () => (Pedido.piezas() ? { t: ['Va, tu pedido sigue igual.'], c: ['pedido'], q: [] } : null),
  ],
  /* cambió algo y lo confirma: «hazlo», «así hazlo» */
  [
    /^(?:(?:si|ok|va|asi|por favor|,) )*(?:hazl[oa]|adelante|cambial[oa])(?: por favor| porfa| asi)?$/,
    (p) =>
      anterior && recienCambio && Pedido.piezas() && !Object.values(p.antes || {}).some(Boolean)
        ? { t: [`Ya está hecho. Tu pedido, ${conEnvio()}`], c: ['pedido'], q: [] }
        : null,
  ],
  /* «la otra así nomás», «las demás sin caja», «y la última sin nada» */
  [
    /^(?:y )?(?:la|las|el|los) (?:otr[ao]s?|demas|ultima) (?:va |van |que vaya |que vayan )?(?:asi|igual|suelt[ao]s?|normal(?:es)?|sin (?:caja|nombre|nada|letras))(?: nomas| nada mas| normal)?$/,
    (p) => (Pedido.piezas() ? { t: ['Va, así queda.'], c: ['pedido'], q: [] } : null),
  ],
  /* «bueno, confío» */
  [
    /^(?:(?:bueno|ok|va|esta bien|,) )*(?:te |les )?confio(?: en (?:ti|ustedes|tu palabra))?$/,
    () => ({ t: ['Gracias por la confianza. ¿Cuál te preparo?'], c: [Pedido.piezas() ? 'pedido' : 'precios'], q: [] }),
  ],
  /* «quiero la Rosa, pero mi novio dice que mejor Plata» */
  [
    /@(plata|oro|rosa)\b.*\bpero (?:mi \w+|el|ella|me) (?:dice\w*|quiere\w*|prefiere\w*|recomend\w*).*@(plata|oro|rosa)\b/,
    (p, m) => {
      if (m[1] == m[2]) return null;
      dosDudas = [m[1], m[2]];
      hilo = { sueltas: 1 };
      const [a, b] = dosDudas.map(producto);
      return {
        t: [
          `¿Cuál va: la <b>${a.n}</b>, ${px(a)}, o la <b>${b.n}</b>, ${px(b)}? Adentro cambian las hojuelas, no la botella.`,
        ],
        q: [`Quiero una ${a.n}`, `Quiero una ${b.n}`, 'Las dos'],
      };
    },
  ],
  /* «no, ¿sabes qué?, las dos» */
  [
    /^(?:(?:no|mejor|bueno|sabes que|sabe que|ok|va|dame|quiero|,) )*(?:las (?:dos|2)|ambas)(?: pues| entonces| mejor)?$/,
    (p) => {
      if (!dosDudas) return null;
      const faltan = dosDudas.filter((k) => !Pedido.cuenta(k));
      dosDudas = null;
      return faltan.length
        ? agrega(
            p,
            faltan.map((k) => uno(k)),
          )
        : null;
    },
  ],
  /* «hazme un favor» */
  [
    /^(?:oye )?(?:me haces|hazme|haz) (?:un |1 )?(?:favor|paro)$/,
    () => ({ t: ['Claro. ¿Qué necesitas?'], q: verPedido() }),
  ],
];

const DESPUES = [
  /* «no quiero caja, solo botella» */
  [
    /\bsolo (?:la |una )?botella\b|\b(?:sin|no quiero) (?:la )?caja\b/,
    () => {
      if (Pedido.piezas()) return null;
      hilo = { sueltas: 1 };
      return {
        t: ['Va, la botella sola. ¿Cuál?'],
        c: ['precios'],
        q: METAL.map((k) => `Quiero una ${producto(k).n}`),
      };
    },
  ],
  /* «¿es para mujer?», «¿le gusta a los hombres?» */
  [
    /^(?:y )?(?:es|son|seria) (?:mas )?(?:para|de) (?:1 |una? |las? |los? )?(?:mujer|hombre|dama|caballero|senora|senor|viejit|joven)\w*$/,
    () => ({
      t: ['Es para quien la disfrute. Cambian las hojuelas, no para quién es.'],
      q: conPedido(['Ver mi pedido'], ['¿Qué diferencia hay?', '¿Cuánto cuesta?']),
    }),
  ],
  /* «¿y mañana?», después de preguntar por hoy */
  [/^(?:y )?(?:pasado )?manana$/, (p) => R.entrega('para manana', p)],
  /* «ni modo, va» */
  [/^(?:(?:bueno|va|ok|pues|dale|sale|,) ?){2,}$/, () => (Pedido.piezas() ? R.pedido() : null)],
  /* «se trabó tu página» */
  [
    /\b(?:se )?(?:trab(?:o|a|ad[ao]|ando)|congel(?:o|ad[ao])|cicl\w*)\b|no (?:carga|abre|funciona|jala|hace nada|(?:me |se |le )*(?:aparece|sale|deja\b|responde))|\bboton\b|(?:pagina|sitio)\b.*\b(?:lent[ao]|falla|error)/,
    () => ({
      t: [
        'Perdón por eso. Vuelve a cargar la página: tu pedido se queda guardado. Si sigue igual, escribe por WhatsApp.',
      ],
      c: ['wa'],
    }),
  ],
  /* «nadie me contesta», «llevo 2 días esperando» */
  [
    /\b(?:nadie|sin|no) (?:me |nos )?(?:contest\w*|respond\w*)|\bque me contesten\b|\b(?:dias?|horas?|hora|rato)\b.*\b(?:esperando|sin respu\w*|sin respond\w*|sin contest\w*)/,
    () => ({
      t: [
        'Qué pena la espera. Yo no veo los mensajes del equipo desde aquí; escríbeles otra vez con lo que necesitas.',
      ],
      c: ['caso'],
    }),
  ],
  /* «¿quién me responde?», «¿quién me atiende?» */
  [
    /\bquien (?:me |nos )?(?:respond\w*|contest\w*|atiend\w*|resuelv\w*|ayud\w*)|\bcon quien (?:me quejo|lo veo|hablo)/,
    (p) =>
      p.antes && p.antes.queja
        ? sigueQueja()
        : { t: [`Por aquí, yo. Una persona del equipo te contesta en el <b>${N.waTxt}</b>.`], c: ['wa'] },
  ],
  /* «no es eso», «lee bien» */
  [
    /\bno (?:me |te |le |lo )?(?:entiend\w*|entend\w*|ayud\w*)|\bno (?:es|era|fue) (?:eso|lo que|asi)|\bestas mal\b|\blee bien\b|\bequivocad[ao]\b/,
    () => R.queja(),
  ],
  /* «me equivoqué de chat», «es una prueba» */
  [
    /\bequivo\w* de (?:chat|numero|persona)|\bno era para ti\b|\bes una prueba\b|^(?:test|prueba|probando)$/,
    () => ({ t: ['No pasa nada. Aquí sigo si se te antoja un mezcal.'], q: verPedido() }),
  ],
  /* «quiero una cita», «vacantes», «hablar con el dueño» */
  [
    /\b(?:cita|correo|e?mail|vacantes?|trabaj\w* (?:con|para)|franquicia|invert\w*|proveedor\w*|explicacion|disculpa|respuesta|gerente|jefe|excepcion|oferta|encargad[ao])\b/,
    () => ({ t: [`Eso lo ve el equipo. Escribe al <b>${N.waTxt}</b>.`], c: ['pregunta'], q: verPedido() }),
  ],
  /* «quiero conocer el palenque», «¿hacen catas?» */
  [
    /\b(?:palenque|fabrica|vinata|recorrid\w*|tours?|visit\w*|catas?|degust\w*|muestras?|de prueba|conocer (?:el|la|como|donde))\b/,
    () => ({
      t: [
        `Visitas, catas o muestras: ${dato('visitas', 'si reciben visitas, hacen catas o dan muestras')}. Mientras, aquí puedes ver cómo se hace.`,
      ],
      c: ['proceso'],
      q: verPedido(),
    }),
  ],
  /* «son 3 personas», «somos 5» ya lo ve rinde; aquí va «es para otra persona» */
  [
    /\bes para (?:otra persona|alguien|un (?:amigo|cliente)|otr[ao])\b/,
    () => ({ t: ['¿Es regalo? Hay dos cajas, y la personalizada lleva su nombre.'], c: ['regalo'], q: [] }),
  ],
  /* «tengo otra duda», «necesito ayuda» */
  [
    /\b(?:dudas?|preguntas?|preguntar\w*|preguntita|consultas?|otra cosa|saber mas|mas informacion|informes|ayuda\w*|orient\w*|cuentame|platicame|una (?:idea|recomendacion|opinion)|un (?:consejo|ejemplo|correo|grito))\b/,
    () => ({
      t: ['Dime. De precios, envíos, cajas, pagos o de cómo se hace el mezcal: lo que quieras.'],
      q: conPedido(
        ['¿Cuándo llega?', '¿Cómo se paga?', 'Ver mi pedido'],
        ['¿Cuánto cuesta?', '¿Hacen envíos?', '¿Cuál me recomiendas?'],
      ),
    }),
  ],
  /* «eso», «correcto» */
  [/^(?:(?:si|ok|,) )*(?:eso|eso mero|eso es|asi es|asi mero|exacto|correcto|tal cual)$/, () => R.pedido()],
  /* «quedo atento» */
  [
    /\b(?:quedo|estoy|estare) (?:atent[ao]|al pendiente|pendiente|en espera)\b|\bespero (?:respuesta|su respuesta)\b/,
    () =>
      conPedido(
        { t: ['Falta un paso tuyo: manda el pedido por WhatsApp. Ahí te contesta el equipo.'], c: ['pedido'], q: [] },
        { t: ['Aquí sigo. ¿Qué te sirvo?'], q: verPedido() },
      ),
  ],
  /* «y ahora qué sigue», «¿ya quedó?», «así déjalo» */
  [
    /\b(?:que|y) (?:sigue|hago|procede)\b|\bahora que\b|\bya (?:quedo|esta|es todo)\b|\bcomo voy\b|\basi dejal\w*|\basi esta bien\b|^y (?:luego|entonces|ahora)$/,
    () =>
      conPedido(
        {
          t: ['Solo falta que lo revises y lo mandes por WhatsApp. Ahí te dan la cuenta para transferir.'],
          c: ['pedido'],
        },
        R.comopido(),
      ),
  ],
  /* «ahorita no», «solo preguntaba», «no estoy seguro» */
  [
    /\b(?:solo|nada mas|nomas|es|era)(?: estaba| estoy| ando)? (?:pregunt\w*|viendo|curios\w*|mirando|colecciono|checando)|\bcuriosidad\b|\b(?:ahorita|todavia|aun|por ahora) no\b|\bno se\b(?! (?:me|le|te|nos|les)\b)|\bno estoy segur\w*|\btal vez\b|\bquiza\w*|\ba lo mejor\b|\bya vere\b|\botras marcas?\b|\bno tomo\b/,
    () => ({
      t: [
        conPedido(
          'Sin compromiso. Tu pedido te espera aquí por si te decides.',
          'Sin compromiso. Mira lo que quieras y aquí sigo.',
        ),
      ],
      q: conPedido(['Ver mi pedido', '¿Cuál me recomiendas?'], ['¿Cuál me recomiendas?', '¿Cómo lo hacen?']),
    }),
  ],
  /* «¿me la guardas?», «apártamela hasta el viernes» */
  [
    /\b(?:guard|separ|apart(?!e\b))\w*(?!.*\b(?:refri\w*|congel\w*|frio|datos)\b)/,
    () => ({
      t: [
        `Apartar una pieza: ${dato('apartado', 'si apartan y por cuánto tiempo')}. Se aparta por WhatsApp, no desde aquí: manda tu pedido y pregúntalo ahí.`,
      ],
      c: [Pedido.piezas() ? 'pedido' : 'pregunta'],
      q: [],
    }),
  ],
  /* «le gusta el whisky» */
  [
    /\b(?:gust\w*|toma\w*|prefiere)\b.*\b(?:whisk\w*|tequila|ron|vino|cervez\w*|brandy|cognac|conac|vodka|ginebra)\b/,
    () => ({
      t: ['Entonces ya sabe tomar algo derecho. Este va a sorbos, sin prisa y sin hielo.', ...R.cual().t],
      q: ['Quiero una Plata', 'Quiero una caja personalizada'],
    }),
  ],
  /* «el que sea», «escoge tú» */
  [
    /\bcon (?:que|cual) (?:botella )?(?:se ve|queda|luce|combina|va)\w* mejor\b|\b(?:el|la|cualquiera)(?: botella| mezcal)? que (?:tu )?(?:sea|quieras|gustes|digas|prefieras|recomiendes)\b|^cualquiera$|\bsorprendeme\b|\b(?:tu )?(?:escoge|elige)(?:me)?(?: tu)?(?: una?| por mi)?$/,
    () => {
      if (Pedido.sinBotella().length) return R.cual('botella');
      hilo = { renglones: [uno('plata')], cotizo: true };
      return {
        t: [`Entonces empieza por la <b>Plata</b>, ${px(producto('plata'))}, la de mejor precio. ¿La agrego?`],
        q: ['Sí, agrega 1 Plata', '¿Qué diferencia hay?'],
      };
    },
  ],
  /* «no, mejor la otra» */
  [
    /^(?:(?:no|ah|mejor|bueno|,) )*(?:la|el) otr[ao]$/,
    () => {
      const lleva = Pedido.cajas.length ? Pedido.cajas.map((c) => c.botella) : METAL.filter((k) => Pedido.cuenta(k));
      return {
        t: ['¿Cuál de las otras?'],
        q: METAL.filter((k) => !lleva.includes(k)).map((k) =>
          Pedido.piezas() ? `Mejor ${producto(k).n}` : `Quiero una ${producto(k).n}`,
        ),
      };
    },
  ],
  /* «se me antojó» */
  [
    /\bantoj\w*|\bcon ganas\b|\bsed\b/,
    () => ({ t: ['Eso tiene remedio. ¿Cuál te sirvo?'], c: [Pedido.piezas() ? 'pedido' : 'precios'], q: [] }),
  ],
  /* «qué padre», «me gusta la página», «viva Guerrero» */
  [
    /\b(?:padr(?:e|es|isim\w*)|chid\w*|bonit\w*|hermos\w*|precios[ao]s?|wow|guau|genial|increibl\w*|(?<!no )me (?:gust[ao]|encant[ao]|late)|impresi\w*|viva|arriba|no manches|orale|amable|lind[ao]s?|abrazo|saludos|felicidades|bendiciones|musica)\b/,
    () => ({ t: ['Gracias, de parte de Zihuaquio. ¿Qué te sirvo?'], q: verPedido() }),
  ],
  /* «es mi primera compra» */
  [
    /\bprimera (?:vez|compra)\b/,
    () => ({ ...R.comopido(), t: ['Qué gusto que empieces por aquí.', ...R.comopido().t] }),
  ],
  /* «¿sigues ahí?», «otra vez yo» */
  [
    /\botra vez\b|\bsoy yo\b|\bsigues ahi\b|\bhay alguien\b|^(?:estas|bueno|hey|psst)$|\bya te (?:habia )?(?:escrib\w*|escrito)/,
    () => ({ t: ['Aquí sigo. ¿Qué te sirvo?'], q: verPedido() }),
  ],
  /* «ajá», «ya entendí», «en serio» */
  [
    /^(?:(?:ah|aja|si|claro|ok|ya|bueno|pues|a|ver|en|serio|de|veras|neta|poco|entiendo|entendi|entendido|veo|vi|que|como|mm+|hm+|eh|oh|y) ?){1,4}$/,
    () => ({ t: ['¿Te cuento algo más? Puedo hacerte la cuenta o explicarte cómo se hace.'], q: verPedido() }),
  ],
];
/* busca(ANTES, …) → la respuesta de la primera frase que encaje, o null */
const charla = (tabla, p, orig) => {
  foco = p.antes;
  if (p.direccion) return null;
  const s = p.s.replace(/ ?[,;+] ?/g, ' ').trim(),
    x = p.x.replace(/ ?[,;+] ?/g, ' ').trim();
  for (const [re, di] of tabla) {
    const m = re.exec(s) || re.exec(x);
    const r = m && di(p, m, orig);
    if (r) return r;
  }
  return null;
};
