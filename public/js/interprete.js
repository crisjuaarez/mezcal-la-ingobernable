/* ───────── 5. Intérprete: de la frase al pedido ─────────
   `interpreta(texto)` cambia la frase por símbolos (@oro, @caja, números, §texto) y los lee en renglones.
   No conoce el pedido actual: los cambios sobre lo que ya se lleva están en cambios.js.
   Regla de la casa: ante la duda se pregunta o se cobra de menos, nunca de más. */

/* ── de frase a símbolos: @plata @oro @rosa @caja @pers, números y conectores ── */
const simbolos = (s) =>
  cuentas(
    numeros(
      s
        /* «Santa Rosa», «Villa Oro»: es un lugar */
        .replace(/\b(santa|villa|colonia|col|barrio|rancho|fraccionamiento|fracc) (rosa|plata|oro)\b/g, ' $1 lugar ')
        /* «la caja de $2,100», «la de 800»: el precio dice cuál es */
        .replace(
          /\b(cajas?|botellas?|las?|una) (?:de|que cuesta|que vale) (?:\$ ?)?(\d{3,4})\b(?: pesos)?/g,
          (todo, que, $) => {
            const con = N.prod.filter((p) => p.$ == $);
            return con.length == 1 ? `${que == 'una' ? 1 : ''} @${con[0].id} ` : con.length ? `${que} ` : todo;
          },
        )
        .replace(/\b(\d+|una?|dos|tres|cuatro|cinco) (?:de|de a) (?:\$ ?)?(\d{3,4})\b/g, (todo, n, $) => {
          const con = N.prod.filter((p) => p.$ == $);
          return con.length == 1 ? `${n} @${con[0].id} ` : todo;
        })
        .replace(/\b(?:la|una) grabada\b|\bla (?:de|del|con) (?:el )?nombre\b/g, (todo) =>
          Pedido.cuenta('pers') ? todo : ' la @pers ',
        )
        .replace(/\bcajas? mas (?:car[ao]s?|complet[ao]s?|fin[ao]s?)\b/g, ' @pers ')
        .replace(/\bbotellas? mas (?:barat|economic)[ao]s?\b/g, ' @plata ')
        .replace(/^((?:(?:ok|va|bueno|mejor|no|si|entonces|,) )*)(?:la|las|el|una) de regalo\b/, '$1 caja ')
        .replace(/\bla (?:de con|que lleva|que trae|que es con) (?:el |mi |su |un )?(?:nombre|letras)\b/g, ' la @pers ')
        .replace(/\$ ?\d[\d,]*/g, ' ')
        .replace(/\b(\d+) ?x\b/g, ' $1 ')
        .replace(/\bx ?(\d+)\b/g, ' x $1 ')
        /* «$700», «en 700»: es un precio, no una cantidad */
        .replace(/\b(en|a|por) \d{3,4}\b(?! (?:botell|caj|piez|de |oro|plata|rosa))/g, ' ')
        /* «el normal, no el rosa» habla del oro */
        .replace(/\b(el|la|los|las|un|una|\d+) normal(es)?\b(?=.*\brosa)/g, (todo, n) =>
          /caja/.test(s) ? todo : `${n} oro`,
        )
        .replace(/\b(sin|no|nada de) (quiero )?per[sz]onali[sz]\w*/g, ' normal ')
        /* «una de 750» es el tamaño, no 750 botellas */
        .replace(/\bde (?:a )?750\b(?! ?pesos)/g, ' ')
        .replace(
          /\b\d+ ?(ml|mililitros|litros?|anos|ano|grados?|dias|horas|hrs|pesos|cm|km|minutos|semanas|meses)\b/g,
          ' ',
        )
        /* «la de 24K»: así se llama la Oro */
        .replace(/\b(la|el|una|1) (?:de )?(?:24|veinticuatro) ?(?:k|kilates|quilates)\b/g, '$1 oro ')
        .replace(/\b(24|veinticuatro) ?(k|kilates|quilates)\b/g, ' ')
        /* «una botella con caja y nombre» */
        .replace(/\bcaja (?:y|con|que lleve) (?:el |su |un )?nombre\b(?! §)/g, 'caja personalizada')
        .replace(
          /\b(cajas?|estuches?|regalos?|paquetes?)( de regalo)?( de madera)?( esas?| la| que es| extra| adicional| mas| aparte)? ?(per[sz]onali[sz]ad[ao]s?|con (?:la |una )?placa|con (el |mi |su |un |tu )?(nombres?|letras?|iniciales)|grabad[ao]s?)\b/g,
          ' @pers ',
        )
        .replace(/\bper[sz]onali[sz]\w*\b/g, ' @pers ')
        .replace(/\b(oros? (de )?rosas?|oro rosad[ao]s?|rosas?|rosad[ao]s?|rose( gold)?)\b/g, ' @rosa ')
        .replace(/\b(platas?|platead[ao]s?|platta|plta|silver)\b/g, ' @plata ')
        .replace(/\b(oros?|dorad[ao]s?|amarill[ao]s?|gold|orro)\b/g, ' @oro ')
        .replace(/\b(cajas?|estuches?)( de regalo)?( de madera)?( normal(es)?| sencillas?| sin nombre)?\b/g, ' @caja ')
        .replace(/\b(por|a|quiero|mejor|dame) las? de regalo\b/g, ' $1 @caja ')
        .replace(/@texto/g, ' con ')
        .replace(/@ +(?=@)/g, ''),
    )
      .replace(/\b1 de cada(?: +una| +uno| +1)? *,? *(?=(?:de )?@(?:plata|oro|rosa) +(?:y|,))/g, '')
      .replace(
        /\b(\d+)(?: botellas?)? de cada( una| uno| 1| edicion)?\b|\bcada una de las (3|ediciones)\b/g,
        (_, n) => ` ${n || 1} de @plata + ${n || 1} de @oro + ${n || 1} de @rosa `,
      )
      /* «las 3» son las tres ediciones, salvo que ya lleve algo: entonces habla de lo suyo */
      .replace(
        /\b(las|los) 3( botellas?| ediciones| versiones| mezcales)?(?= *($|[,;+]| a | para | por ))/g,
        (todo, _, que) =>
          ((Pedido.piezas() || cotizadas() == 3) && !/edicion|version/.test(que || '')) ||
          /\bpor (las|los) 3|\b(son|doy|dejas?|ofrezco|para|a|desde|hasta) (las|los) 3|\b\d{3,}\b/.test(s)
            ? todo
            : ' 1 @plata + 1 @oro + 1 @rosa ',
      )
      .replace(/\s+/g, ' ')
      .trim(),
  );

/* ── cuentas dichas con palabras: «3 y 3», «la mitad y la mitad», «las demás», «una de regalo y una personalizada» ── */
const SEPARA = '(?: ?(?:,|;|y|\\+))+ ?';
const METAL_ = '@(?:plata|oro|rosa)';
const CON_ = '(?:(?:con|de|en|es|sean?|son|van?|la|el|lleva|llevan|botella) )*';
const RE_MITADES = new RegExp(
  `(?:(?:que )?(?:sea |sean |seria |serian )?(?:la )?mitad${SEPARA}(?:la )?mitad|(?:la )?mitad) ${CON_}(${METAL_})(?:${SEPARA}|(?= (?:la )?(?:otra )?mitad) )(?:la )?(?:otra )?(?:mitad )?${CON_}(${METAL_})`,
);
const RE_PAREJAS = new RegExp(`(\\d+)${SEPARA}(\\d+) ${CON_}(${METAL_})${SEPARA}${CON_}(${METAL_})`);
const RE_DEMAS = new RegExp(
  `(?:las demas|los demas|el resto|las otras|los otros|las que (?:faltan|quedan)|las? restantes?)(?: (\\d+))? ${CON_}(${METAL_})`,
);
const cotizadas = () => ((hilo.renglones || [])[0] || {}).n || 0; // lo último que preguntó cuánto cuesta
let porRepartir = 0; // piezas que ya dijo sin decir de cuál: «10 botellas» → «mitad y mitad»
function cuentas(x) {
  /* «una caja para Fernanda con su nombre» */
  if (/\bcon sus? nombres?\b/.test(x) && !/@pers/.test(x)) x = x.replace('@caja', '@pers');
  /* «una caja con oro, pero la caja que diga Papá»: es la misma caja */
  x = x.replace(
    /(\b\d+ |^)@(?:caja|pers)( con @\w+)? ?(?:(?:,|y|pero|;) ?)+(?:que )?(?:en )?la @(?:caja|pers) (?=(?:(?:que|con|diga|dice|lleve|texto) )*§)/,
    (_, n, con) => `${n}@pers${con || ''} `,
  );
  /* «agrega otra de cada una»: de las que ya lleva */
  if (/\botr[ao]s? (?:1 |una )?de cada (?:1|una|uno)\b/.test(x) && Pedido.piezas()) {
    const van = METAL.filter((k) => Pedido.cuenta(k));
    if (van.length)
      x = x.replace(/\botr[ao]s? (?:1 |una )?de cada (?:1|una|uno)\b/, van.map((k) => `1 @${k}`).join(' + '));
  }
  /* «somos 3, cada quien una caja» */
  x = x.replace(
    /\b(\d{1,2})\b([^@\d]*)\bcada (?:quien|1|uno|una|cual)(?: con| lleva| quiere)? (?:su |1 )?@(\w+)/,
    (_, n, medio, que) => `${medio.trim()} ${n} @${que}`,
  );
  /* «2 cajas, una con nombre y una sin nombre»: son esas dos */
  x = x.replace(
    /\b(\d+) @caja ?[,:]? ?(?:que sean? )?(\d+) (?:con (?:el |su |mi )?nombre|@pers) y (?:la |el )?(?:otra|(\d+)) (?:@caja|sin(?: nombre| nada)?|normal)$/,
    (todo, n, a, b) => (+a + (+b || 1) == +n ? `${a} @pers + ${+b || 1} @caja` : todo),
  );
  /* «¿y su nombre en la caja?», «¿y si lleva mi nombre la caja?» */
  if (
    /\b(?:su|mi|el|un) (?:nombre|apellido)\b/.test(x) &&
    /\b(?:en|lleva|llevar) (?:.*)?(?:la |una |1 )?@caja\b/.test(x) &&
    !/@pers|\bsin\b|\bno\b/.test(x)
  )
    x = x.replace('@caja', '@pers');
  /* «una caja con mi nombre y otra con el de mi esposa» */
  x = x.replace(
    /\b1 @pers( (?:de|del) (?:mi |su )?\w+)?(?: ,)? y (?:la )?otra con (?:el|la|su|1)(?: nombre)?(?: de (?:mi |su )?\w+)?/,
    '2 @pers',
  );
  const van = () =>
    +(x.match(/(\d+) @(?:caja|pers)/) || [])[1] ||
    (/@(caja|pers)/.test(x) ? 0 : Pedido.sinBotella().length) ||
    +(x.match(/(\d+) (?:botellas|mezcales|piezas)/) || [])[1] ||
    porRepartir;
  /* «Plata 2 Oro 1»: el número va después */
  if (/^(?:@\w+ \d+[ ,;+y]*){2,}$/.test(x)) return x.replace(/(@\w+) (\d+)/g, '$2 $1');
  return (
    x
      .replace(/\b(ambas|ambos)\b/g, 'las 2')
      .replace(RE_PAREJAS, '$1 $3 + $2 $4')
      .replace(RE_MITADES, (todo, a, b) => {
        const n = van();
        return n > 1 ? `${Math.ceil(n / 2)} de ${a} + ${Math.floor(n / 2)} de ${b}` : todo;
      })
      .replace(RE_DEMAS, (todo, n, a, i) => {
        /* «la de Ana con oro y las otras con plata»: eso lo reparte cambios.js */
        if (Pedido.cajas.some((c) => c.texto && ` ${x} `.includes(` ${limpia(c.texto)} `))) return todo;
        const dichas = [...x.slice(0, i).matchAll(/(\d+) (?:con |de |la )*@(?:plata|oro|rosa)/g)].reduce(
          (s, m) => s + +m[1],
          0,
        );
        const faltan = +n || van() - dichas;
        return faltan > 0 ? `${faltan} ${a}` : todo;
      })
      /* viendo la Oro Rosa: «quiero dos, una de ellas en caja de regalo» */
      .replace(
        /(\d+)(?: botellas?)? ?,? ?(?:y |pero )?(\d+) (?:de (?:ellas|esas) )?(?:en|con) (?:su |1 )?@(caja|pers)(?! con)/,
        (todo, n, k, tipo) => {
          const visto = (hilo.renglones || []).length == 1 ? hilo.renglones[0].id : '';
          return METAL.includes(visto) && +n > +k ? `${n - k} de @${visto} + ${k} @${tipo} con @${visto}` : todo;
        },
      )
      /* «la otra con plata», cuando quedan cajas sin botella */
      .replace(new RegExp(`\\b(?:la |el )?otr[ao] ${CON_}(${METAL_})`), (todo, a) =>
        !/@(caja|pers)/.test(x) && Pedido.sinBotella().length ? `1 ${a}` : todo,
      )
      .replace(/\b(\d+) (?:de regalo|normal(?:es)?|sencillas?|sin nombre)\b/g, (todo, n) =>
        /@(caja|pers)/.test(x) ? `${n} @caja` : todo,
      )
  );
}
/* «una de oro en caja de regalo» es una caja con Oro, no una botella y una caja */
const RE_EN_CAJA = new RegExp(
  `(?:(\\d+) )?(?:(?:botellas?|mezcal|de|la|el) )*@(plata|oro|rosa) (?:en|con|dentro de)( (?:su|sus|la|una|1))? @(caja|pers)(?! (?:(?:con|de|botella|la) )*${METAL_})`,
  'g',
);
const RE_CADA_CAJA = new RegExp(
  `^(.*${METAL_}.*?),? ?(?:cada (?:una|1)|las \\d+|todas|(?<=@plata \\+ \\d+ de @oro \\+ \\d+ de @rosa )) ?en (?:su |una |1 )?@(caja|pers)`,
);
const enSuCaja = (x) =>
  x
    /* «una caja de cada botella», «2 cajas de cada una» */
    .replace(
      /(?:(\d+) )?@(caja|pers) (?:de|con|para) cada (?:una|1|botella|edicion|mezcal|tipo|sabor|color)\b(?: de (?:botella|las (?:3|tres|botellas)|ellas|1 @plata \+ 1 @oro \+ 1 @rosa))?/,
      (_, n, tipo) => ['plata', 'oro', 'rosa'].map((k) => `${n || 1} @${tipo} con @${k}`).join(' , '),
    )
    /* «dos botellas, una Plata y una Rosa, en caja la Rosa» */
    .replace(
      /(\d+) (?:de )?@(plata|oro|rosa)\b(.*?) ?,? (?:y |pero )?(?:en (?:su |1 )?@(caja|pers) (?:la|el|esa) (?:de )?@\2|(?:la|el) (?:de )?@\2 (?:(?:que|la quiero|quiero|va|vaya|ponla|mandala|,) )*(?:en|con) (?:su |1 )?@(caja|pers))((?: ,)? texto § ?\d+)?$/,
      (todo, n, m, medio, a, b, dice) => (n == '1' ? `1 @${a || b} con @${m}${dice || ''}${medio}` : todo),
    )
    /* «caja personalizada, oro» */
    .replace(/@(caja|pers) , @(plata|oro|rosa)(?= |$)(?! \d)/, '@$1 con @$2')
    /* «1 caja oro» */
    .replace(/@(caja|pers) (?=@(?:plata|oro|rosa)\b)/g, '@$1 con ')
    .replace(/(@(?:plata|oro|rosa)) (?:normal|sencill[ao])\b/g, '$1')
    /* «una caja para la Rosa» */
    .replace(/@(caja|pers) (?:para|a) (?:la |el |mi )(?:botella )?(?:de )?(?=@(?:plata|oro|rosa)\b)/g, '@$1 con ')
    /* «la Plata entonces, en caja» */
    .replace(/(@(?:plata|oro|rosa)) (?:entonces|mejor|pues|pero) ?,? (?=en (?:su |una |1 )?@(?:caja|pers))/, '$1 ')
    /* «una rosa y una oro, en caja las dos» */
    .replace(/,? en (?:su |una |1 )?@(caja|pers) (?:l[ao]s \d+|tod[ao]s|cada (?:una|1))$/, ' todas en @$1')
    /* «una caja con nombre que lleve plata» */
    .replace(
      /(@(?:caja|pers)) (?:que )?(?:lleve|lleven|lleva|traiga|traigan|trae|tenga|incluya|sea|sean) (?:(?:la|una|1|botella|botellas|de|con|el) )*(?=@(?:plata|oro|rosa))/g,
      '$1 con ',
    )
    .replace(RE_CADA_CAJA, (_, antes, tipo) =>
      antes.replace(
        new RegExp(`(?:(\\d+) )?(?:de )?@(plata|oro|rosa)`, 'g'),
        (_q, n, m) => `${n || 1} @${tipo} con @${m}`,
      ),
    )
    .replace(RE_EN_CAJA, (todo, n, m, uno, tipo) =>
      +n > 1 && / (una|1)$/.test(uno || '') ? todo : `${n || ''} @${tipo} con @${m}`,
    )
    .replace(/\s+/g, ' ')
    .trim();

/* se corrige a media frase: «5 de oro, mejor 4», «2 oro, no, mejor 3 plata» */
const DUDA =
  '(?: ,)?(?: (?:no|perdon|digo|bueno|ay|espera\\w*)(?: ,)?)*(?: (?:mejor|no|perdon|digo|espera\\w*))(?: ,)?(?: (?:que sean|solo|dicho))?';
const RE_CORRIGE_N = new RegExp(`(\\d+) ((?:de )?@\\w+)${DUDA} (\\d+)(?! *(?:de )?@)`);
const RE_CORRIGE_ED = new RegExp(
  `(?:\\d+ )?(?:de )?@(?:plata|oro|rosa)${DUDA} ((?:con )?(?:la |el |una )?(?:\\d+ )?(?:de )?@(?:plata|oro|rosa))`,
);
const corrige = (x) => {
  /* «el normal, no el rosa»: descarta, no corrige */
  if (/\bno (el|la|los|las) @\w+$/.test(x)) return x;
  if (/\b(no (quiero|me|le)|quita\w*|elimina\w*|borra\w*|cambia\w*|en (vez|lugar))\b/.test(x)) return x;
  /* «las rosas mejor que sean plata» habla de lo que ya lleva: lo resuelve cambios.js */
  if (
    Pedido.piezas() &&
    /^(?:(?:ok|va|y|si|pero|,) )*(?:la|las|el|los) (?:de )?@\w+ mejor (?:que )?(?:sean? |con |de |@)/.test(x)
  )
    return x;
  /* «5 de oro y 3 de plata, no, 4 de oro y 3 de plata»: vale lo último */
  /* «no eran 2 cajas, eran 2 botellas» */
  const noEran =
    !Pedido.piezas() &&
    x.match(/\bno (?:era|eran|son|quiero|queria) (?:\d+ )?@\w+ ?,? ?(?:sino )?((?:era|eran|son|quiero|queria|\d).*)$/);
  if (noEran) return noEran[1];
  const opcion = x.match(/^(.*@.*?) (?:, )?o (?:mejor|mas bien) (\d.*@.*)$/);
  if (opcion) return opcion[2];
  const vuelta = x.match(/^(.*@.*?) , (?:no|perdon|digo|mejor|mas bien)(?: ,)?(?: mejor)? (\d.*@.*)$/);
  const ids = (t) => [...new Set(t.match(/@\w+/g))];
  if (vuelta && ids(vuelta[1]).length > 1 && ids(vuelta[1]).every((id) => ids(vuelta[2]).includes(id)))
    return vuelta[2];
  return x.replace(RE_CORRIGE_N, '$3 $2').replace(RE_CORRIGE_ED, '$1');
};

const RE_NIEGA = /^(quita\w*|elimina\w*|borra\w*|cancela\w*|saca\w*|retira\w*)$/;
const RE_AFIRMA =
  /^(quiero|dame|agrega\w*|pon|ponme|ponle|anade\w*|deja\w*|manda\w*|solo|solamente|mejor|sino|pero|necesito|llevo|suma\w*)$/;

/* interpreta(texto) → { renglones, x, s, st, textos, texto, nombre, ciudad, varias, direccion, fecha, todas, sueltas, otra, ambiguo, faltan }
   x: la frase en símbolos · s: la frase limpia · st: la frase limpia sin nombres ni textos, para buscar el tema */
function interpreta(frase, piezas = 0) {
  porRepartir = piezas;
  const orig = frase.normalize('NFC');
  const casa = domicilio(
    orig
      /* «con oro para Ana que diga Ana»: es una caja, no dos */
      .replace(
        /(?<!\p{L})para\s+((?:\p{L}[\p{L}.&]*\s+){0,4}?\p{L}[\p{L}.]*)\s+(que\s+diga|con\s+el\s+nombre(?:\s+de)?)\s+\1(?!\p{L})/giu,
        '$2 $1',
      )
      /* «caja personalizada, oro, Ana» */
      .replace(
        /^([^,]*personali[sz]ada[^,]*(?:,[^,]*)?),\s*(\p{Lu}\p{Ll}+(?:\s\p{Lu}\p{Ll}+)*)\s*$/iu,
        (todo, caja, quien) =>
          /^\p{Lu}\p{Ll}/u.test(quien) &&
          !/\d|(?<!\p{L})(?:dos|tres|cuatro|cinco)(?!\p{L})/iu.test(caja) &&
          !esLugar(quien) &&
          !/^(?:Oro|Plata|Rosa)/.test(quien)
            ? `${caja} que diga ${quien}`
            : todo,
      ),
  );
  const { t: resto, textos, citas, nombre, sinTexto, nota, persona } = sacaTextos(casa.resto);
  const sinFecha = (y) => y.replace(RE_FECHA, (q) => ' '.repeat(q.length));
  const fecha = (resto.match(RE_FECHA) || [])[1];
  const t = fecha ? sinFecha(resto) : resto;
  const lugar = lugares(t);
  /* «mi vecino compró 2»: con acento, el que compra es otro */
  const x = corrige(
    simbolos(
      limpia(lugar.resto.replace(/(?<=(?:compr|llev|encarg|orden|tom|agarr|mand|regal))ó(?!\p{L})/giu, 'ó ajeno')),
    )
      /* «hasta Mérida», «antes del 10 de enero»: ya se tomaron la ciudad y la fecha */
      .replace(/ (?:hasta|antes(?: del?)?)(?= ?,| (?:que|con|para|y|a|en|es|por|§|texto)\b|$)/g, ''),
  );
  const s = limpia(orig);
  const sal = {
    renglones: [],
    x,
    s,
    st: limpia(t.replace(/@texto|§\d+/g, ' ')),
    limpio: lugares(sinFecha(casa.resto))
      .resto.replace(/\s+(?:a|para|en|hasta|desde|de)(?=\s{2,}|\s*$)/giu, ' ')
      .trim(), // como lo escribió, sin domicilio, ciudad ni fecha
    propios: nombresPropios(orig),
    sinTexto,
    nota,
    persona,
    textos,
    nombre: nombre || casa.nombre,
    ciudad: casa.ciudad || lugar.ciudad,
    varias: !casa.ciudad && lugar.varias,
    direccion: casa.direccion,
    cp: casa.cp,
    fecha: fecha && fecha.trim().replace(/^(\d+)$/, 'el día $1'),
    todas: /\b(digan|todas|todos|iguales|cada una|con el mismo|la misma)\b/.test(s),
    sueltas: 0,
    mitades: /\bmitad\b/.test(x) && RE_MITADES.test(x),
  };
  /* primero, el pedido completo de una vez; si algo no cuadra, palabra por palabra */
  const bien = escritura(casa.resto);
  let marco =
    (!Pedido.piezas() || M_SUMA.test(orig) || M_SUMA_DENTRO.test(orig)) &&
    leeMarco(
      bien,
      viendoCaja() || (Pedido.cajas.length ? (cajaTocada || Pedido.cajas[Pedido.cajas.length - 1]).tipo : undefined),
      lugares(bien.replace(RE_FECHA, (q) => ' '.repeat(q.length))).resto,
    );
  /* «caja de regalo» y un nombre suelto por ahí, «la parroquia de San Isidro»: ese nombre no se graba */
  const noSeGraba =
    marco &&
    marco.piezas.some((q) => q.dice) &&
    /cajas?\s+de\s+regalo/iu.test(orig) &&
    (SIN_GRABAR.test(s) ||
      !/personali|nombre|grab|diga|dice|digan|letras|texto|leyenda|inscrip|["“«:]/iu.test(
        orig.replace(/mi\s+nombre\s+es/iu, ' '),
      )) &&
    !/para\s+\p{Lu}/u.test(orig);
  if (noSeGraba && !Pedido.piezas()) marco = null;
  /* mensaje con varias cosas: solo la oración que pide */
  if (!Pedido.piezas() && !(marco && marco.cabeza && !marco.preguntando && marco.renglones.every((r) => r.claro)))
    marco = marcoDeParte(casa.resto) || marco;
  /* a su caja le falta botella y dice «con Rosa»: es para esa caja */
  const leFalta =
    marco &&
    Pedido.piezas() &&
    marco.piezas.some((p) => p.tipo == 'suelta') &&
    Pedido.sinBotella().length &&
    !/\b(?:suelt|aparte|extra|otra)/.test(s);
  /* cotizó «2 con caja» de Oro → «dame dos con caja»: la botella es la que venía viendo */
  const venia = (hilo.renglones || []).length == 1 && hilo.renglones[0];
  const faltaLaQueVeia =
    marco && venia && (METAL.includes(venia.id) || venia.botellas.length) && marco.piezas.some((p) => !p.ed);
  if (
    marco &&
    !faltaLaQueVeia &&
    (!Pedido.piezas() || esSuma(orig, marco)) &&
    marco.cabeza &&
    !marco.preguntando &&
    !leFalta &&
    marco.renglones.every((r) => r.claro)
  ) {
    /* «Con todo mi cariño, para la mejor mamá»: el texto completo, si lo que sobra no es del pedido */
    marco.renglones.forEach(
      (r) =>
        (r.textos = r.textos.map((q) => {
          const largo = textos.find((z) => z.length > q.length && z.startsWith(q));
          const sigue = largo ? limpia(largo.slice(q.length)) : '';
          return /^, (?:para|de|que|te|por) /.test(sigue) && !/\b(?:oro|plata|rosa|caja|botella|otra|una)\b/.test(sigue)
            ? largo
            : q;
        })),
    );
    const dicen = marco.piezas.map((p) => p.dice).filter(Boolean);
    if (Pedido.piezas()) marco.renglones.forEach((r) => (r.mas = true));
    return {
      ...sal,
      renglones: marco.renglones,
      marco,
      textos: dicen,
      nombre: dicen.some((q) => limpia(q) == limpia(sal.nombre || '')) ? '' : sal.nombre,
      cero: false,
      faltan: 0,
    };
  }
  const leida = leeRenglones(sal, enSuCaja(x), textos, citas);
  /* tres cajas y tres nombres, uno por uno */
  const varias = leida.renglones.find((r) => r.id == 'pers' && !r.quita && r.n > 1 && r.textos.length < r.n);
  if (varias) {
    /* «una que diga Ana, otra Luis» o, al final, «Ana, Luis» */
    const alFinal = /(?:^|\s)(\p{Lu}\p{Ll}+(?:\s*(?:,|y)\s*\p{Lu}\p{Ll}+)+)(?:\s+con\s+sus?\s+nombres?)?[.\s]*$/u.exec(
      sal.limpio,
    );
    const nombres = [textos.length ? unaPorNombre(sal.limpio) : [], alFinal ? parteNombres(alFinal[1]) : []].find(
      (l) => l.length == varias.n && l.every((q) => !/^(?:Oro|Plata|Rosa)$/.test(q)),
    );
    if (nombres) varias.textos = nombres;
  }
  return leida;
}

/* ── lee los símbolos de izquierda a derecha y arma renglones { id, n, claro, quita, mas, botellas, textos } ── */
function leeRenglones(sal, x, textos, citas) {
  const w = x.replace(/§ ?(\d+)/g, '§$1').split(' ');
  let num = null,
    quita = false,
    caja = null,
    liga = false,
    corte = false,
    otra = false,
    mas = /^(?:(?:ok|va|sale|si) ?,? )*(?:y|aparte|echa\w*|ademas|tambien) (?!mejor\b|si\b)/.test(x), // «y una Plata» se suma a las que ya lleva
    genericas = 0,
    cero = false,
    traY = false; // «2 cajas y 1 de plata»: la botella va aparte
  const L = sal.renglones;
  const nuevo = (id, n) => {
    const r = { id, n: n || 1, claro: !!n, quita, mas: mas || otra, botellas: [], textos: [] };
    L.push(r);
    return r;
  };
  /* lo que sigue hasta la próxima coma o «y» */
  const tramo = (i) => {
    const resto = w.slice(i + 1),
      fin = resto.findIndex((q) => /^(y|,|;|\+)$/.test(q));
    return fin < 0 ? resto : resto.slice(0, fin);
  };
  /* «3 cajas con oro: una para Ana, otra para Beto»: ya están contadas, solo dice para quién */
  const reparto = (i, n) => {
    const q = tramo(i);
    if (
      !caja ||
      quita ||
      !(caja.n > 1) ||
      q.some((z) => /^@/.test(z)) ||
      !q.some((z) => /^(para|es|va|lleva|dice|diga|sera)$/.test(z))
    )
      return false;
    caja.repartidas = (caja.repartidas || 0) + (n || 1);
    if (caja.repartidas > caja.n) caja.n = caja.repartidas;
    return true;
  };
  for (let i = 0; i < w.length; i++) {
    const k = w[i],
      sig = w[i + 1] || '';
    if (/^\d+$/.test(k)) {
      const ultimo = L[L.length - 1];
      /* «oro 3, plata 2» */
      if (
        ultimo &&
        !ultimo.claro &&
        /^@/.test(w[i - 1] || '') &&
        !/^(@|de$|con$|botellas?$|mas$)/.test(sig) &&
        !esCaja(ultimo.id)
      ) {
        ultimo.n = +k;
        ultimo.claro = true;
      } else if (+k == 0) cero = true;
      /* «¿tienen oro rosa? quiero dos» */ else if (
        !sig &&
        L.length == 1 &&
        !ultimo.claro &&
        METAL.includes(ultimo.id) &&
        RE_AFIRMA.test(w[i - 1] || '')
      ) {
        ultimo.n = +k;
        ultimo.claro = true;
      } else if (!reparto(i, +k)) num = +k;
    } else if (
      /^x$|^por$/.test(k) &&
      /^@/.test(w[i - 1] || '') &&
      /^\d+$/.test(sig) &&
      (k == 'x' || !/^@/.test(w[i + 2] || ''))
    ) {
      const ultimo = L[L.length - 1];
      if (ultimo && !ultimo.claro) {
        ultimo.n = +sig;
        ultimo.claro = true;
        i++;
      }
    } else if (
      RE_NIEGA.test(k) ||
      (k == 'no' && /^(quiero|me|le|agregues|pongas|@\w+)$/.test(sig)) ||
      (k == 'no' && /^(el|la|los|las)$/.test(sig) && /^@/.test(w[i + 2] || '')) ||
      (k == 'ya' && sig == 'no') ||
      (k == 'sin' && /^@|^la$|^el$/.test(sig)) ||
      (k == 'nada' && sig == 'de')
    ) {
      quita = true;
      caja = null;
      num = null;
      if (/^(no|ya)$/.test(k)) while (/^(no|quiero|me|le|agregues|pongas|des)$/.test(w[i + 1] || '')) i++;
    } else if (RE_AFIRMA.test(k)) {
      quita = false;
      if (/^(agrega|anade|suma)/.test(k)) mas = true;
    } else if (/^(mas|tambien|ademas)$/.test(k)) {
      const ultimo = L[L.length - 1];
      if (k == 'mas' && num && !/^(@|de$)/.test(sig) && !ultimo) {
        sal.otra = num;
        num = null;
      } else if (k == 'mas' && ultimo && !/^(@|\d)/.test(sig)) ultimo.mas = true;
      else mas = true;
      corte = true;
    } else if (/^otr[ao]s?$/.test(k)) {
      otra = true;
      num = num || (/^\d+$/.test(sig) ? null : 1);
      if (reparto(i, num)) {
        num = null;
        otra = false;
      } else if (caja && !quita && sig == 'para' && !tramo(i).some((q) => /^[@§]/.test(q))) {
        /* «una caja para mi mamá y otra para mi suegra» */
        caja = nuevo(caja.id, num);
        num = null;
        otra = false;
      }
    } else if (/^(y|e|,|;|\+)$/.test(k)) {
      corte = true;
      liga = false;
      traY = /^(y|e|\+)$/.test(k);
    } else if (/^(con|de|la|el|edicion|botellas?|mezcal(es)?|hojuelas)$/.test(k)) {
      if (k == 'con' || k == 'de' || /^botella/.test(k)) liga = k == 'con' ? 'con' : liga || k;
      if (/^(botellas?|mezcal(es)?)$/.test(k) && num) genericas = num;
    } else if (/^§\d+$/.test(k)) {
      const txt = textos[+k.slice(1)];
      if (caja) {
        caja.id = 'pers';
        caja.textos.push(txt);
        if (caja.textos.length > caja.n) caja.n = caja.textos.length;
      } else sal.texto = txt;
      num = null;
      otra = false;
      liga = false;
    } else if (/^@(caja|pers)$/.test(k)) {
      const id = k.slice(1);
      if (caja && !num && !otra && id == 'pers' && !corte) caja.id = 'pers';
      else caja = nuevo(id, num);
      caja.sinPieza = 0;
      traY = false;
      num = null;
      liga = false;
      corte = false;
      otra = false;
    } else if (
      /^@/.test(k) &&
      /\b(gusta|gustan|encanta|encantan|prefiere|fan)( mucho| mas)?( de)?( el| la| los| las)?$/.test(
        w.slice(0, i).join(' '),
      )
    ) {
      sal.gusta = k.slice(1);
    } else if (/^@(plata|oro|rosa)$/.test(k)) {
      const ed = k.slice(1);
      const libres = caja ? caja.n - caja.botellas.length : 0;
      const pega =
        caja &&
        !caja.quita &&
        !(num && traY && liga != 'con' && !caja.botellas.length) &&
        (num
          ? liga == 'con'
            ? true
            : liga && caja.n > 1 && num <= libres
          : liga ||
            (corte && caja.n > 1 && caja.reparte) ||
            /* «con las iniciales AB y oro»: es la botella de esa caja */
            (corte && !otra && !mas && caja.n == 1 && !caja.botellas.length && caja.textos.length));
      if (pega) {
        if (num) {
          if (num > libres) {
            if (otra || liga == 'con') caja.n += num - libres;
          }
          for (let j = 0; j < num && caja.botellas.length < caja.n; j++) caja.botellas.push(ed);
        } else if (caja.reparte && corte) {
          /* «2 cajas con oro y plata»: una de cada una */
          caja.reparte.push(ed);
          caja.botellas = caja.reparte.length == caja.n ? [...caja.reparte] : [];
        } else {
          caja.reparte = [ed];
          while (caja.botellas.length < caja.n) caja.botellas.push(ed);
        }
      } else {
        const r = nuevo(ed, num);
        if (genericas > 1 && num == genericas) r.generica = genericas;
        caja = null;
      }
      num = null;
      liga = false;
      corte = false;
      otra = false;
    } else if (/^(cambia\w*|mejor)$/.test(k)) corte = true;
  }
  for (const r of L) {
    /* «2 cajas para Ana y Luis»: un nombre en cada caja */
    if (r.n > 1 && r.textos.length == 1 && !citas.includes(r.textos[0])) {
      const partes = r.textos[0].split(/\s*,\s*(?:y\s+)?|\s+y\s+/);
      if (partes.length > 1 && (partes.length == r.n || (partes.length < r.n && !sal.todas && r.n < 7)))
        r.textos = partes;
    }
    /* «25 cajas que digan Grupo Altamira»: el mismo texto en todas */
    if (r.n > 1 && r.textos.length == 1 && (sal.todas || r.n > 6)) r.textos = Array(r.n).fill(r.textos[0]);
    /* «una caja personalizada para mi esposa. Se llama María José» */
    if (r.id == 'pers' && r.n == 1 && !r.textos.length && !r.quita && !sal.texto && sal.persona)
      r.textos.push(sal.persona);
    /* «se llama Rosa, quiero una caja personalizada» */
    if (
      r.id == 'pers' &&
      r.n == 1 &&
      !r.textos.length &&
      !r.quita &&
      sal.texto &&
      L.filter((q) => q.id == 'pers').length == 1
    )
      r.textos.push(sal.texto);
  }
  /* «dos cajas: una de regalo y una personalizada»: el 2 solo anuncia */
  const [anuncia, ...detalle] = L.filter((r) => !r.quita);
  if (
    anuncia &&
    detalle.length > 1 &&
    esCaja(anuncia.id) &&
    anuncia.n > 1 &&
    !anuncia.botellas.length &&
    !anuncia.textos.length
  ) {
    let suma = 0,
      k = 0;
    while (k < detalle.length && esCaja(detalle[k].id) && suma < anuncia.n) suma += detalle[k++].n;
    if (k > 1 && suma == anuncia.n) L.splice(L.indexOf(anuncia), 1);
  }
  /* «le gusta el oro, quiero una caja»: es la botella de esa caja */
  if (sal.gusta) {
    const cajas = L.filter((r) => esCaja(r.id) && !r.quita && !r.botellas.length);
    if (METAL.includes(sal.gusta) && cajas.length) cajas.forEach((r) => (r.botellas = Array(r.n).fill(sal.gusta)));
  }
  /* «3 botellas de oro y plata»: no se sabe cuántas de cada una */
  const g = L.findIndex((r) => r.generica);
  if (g >= 0 && L[g + 1] && !L[g + 1].claro && !esCaja(L[g + 1].id)) {
    sal.ambiguo = { n: L[g].generica, ids: L.slice(g).map((r) => r.id) };
    sal.renglones = [];
  }
  /* «1 caja y 1 botella»: falta saber cuál */
  if (L.length && L.every((r) => esCaja(r.id) && !r.quita))
    sal.faltan = +(x.match(/(?:y|,|\+|mas) (\d+) botellas?$/) || [])[1] || 0;
  /* «2 botellas, una de oro y una de plata»: el 2 solo anuncia */
  if (!L.length) {
    if (
      /\botr[ao]s?\b|\b(agrega|suma|anade)\w* (\d+ )?(mas|igual)/.test(x) &&
      (!/§/.test(x) || /\b(agrega\w*|suma\w*|igual|quiero|dame)\b|^y? ?otr/.test(x))
    )
      sal.otra = sal.otra || num || 1;
    else if (quita && (num || /\b(ultima|esa|eso|la)\b/.test(x))) sal.quitaUna = num || 1;
    else
      sal.sueltas =
        genericas ||
        +(x.match(/^(?:quiero |dame |necesito |ocupo )?(\d+) ,/) || [])[1] ||
        (num && /^\D*\d+\D*$/.test(x) ? num : 0);
  }
  sal.cero = cero || /\bfraccion\b|\bmedia botella\b|\bcopeo\b|\bpor copas?\b/.test(x);
  return sal;
}
