/* Antes de las dos lecturas: frases que dependen de lo que se venía platicando, o que se dicen de mil maneras y son una sola cosa.
   encamina(orig, foto) → { orig } con la frase ya directa, { r } si ya hay respuesta, o null */
const E_NUM = '\\d{1,2}|una?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|doce|quince|veinte';
const E_METAL = { plata: 'plata', oro: 'oro', rosa: 'oro rosa' };
/* lo que ha cotizado en esta plática: «20 de Plata», luego «y 20 de Oro», luego «mándame las de Plata» */
let preciosVistos = {};
function recuerdaPrecio() {
  if (!hilo.cotizo || !(hilo.renglones || []).length) return;
  hilo.renglones.filter((x) => METAL.includes(x.id)).forEach((x) => (preciosVistos[x.id] = x.n || 1));
}
const E_SU_NOMBRE =
  /(?<!\p{L})(?:un(?:a|os|as)?|alg[uú]n|otr[oa])\s+(regal(?:o|ito)|detall(?:e|ito)|presente|recuerdo|botell(?:a|ita)|mezcal(?:ito)?)((?:(?!\s+(?:con|que|grabad))[^,.;?!¿¡]){0,45}?)\s+(?:con|que\s+(?:lleve|diga|tenga|traiga|vaya\s+con|le\s+pongan)|grabad[oa]\s+con|y\s+que\s+(?:lleve|diga))\s+(?:su|mi|el|tu|un|nuestros?|sus)\s+nombres?(?!\p{L})/iu;
const E_CADA_NOMBRE =
  /(?<=(?<!\p{L})cajas?(?!\p{L})[^.;:?!]{0,40}?)\s*,?\s*(?:cada\s+(?:una|uno|quien|caja)\s+)?(?:con|lleva|lleve|que\s+lleven?|que\s+digan?)\s+(?:su|el|un|los|sus)\s+(?:propio\s+)?nombres?\s*[:,]\s*(?=\p{L})/iu;
const E_DISTINTOS =
  /(?:cada\s+(?:una|uno|quien|caja)\s+)?(?:con|lleva|lleve|que\s+lleven?|que\s+digan?|y)\s+(?:un\s+|los\s+)?nombres?\s+(?:muy\s+)?(?:distint[oa]s?|diferentes?|de\s+cada\s+(?:una|uno|quien|empleado|persona)|aparte|individual(?:es)?|propios?)(?!\p{L})/iu;
const E_SIN_CAJA =
  /(?<!\p{L})(?<!(?:ya|siempre)\s+)(?:no\s*,?\s*(?:quiero\s+|necesito\s+|ocupo\s+|con\s+|la\s+quiero\s+(?:en|con)\s+|le\s+pongas?\s+|en\s+)?(?:la\s+|una\s+)?caj(?:a|as|ita)|sin\s+(?:la\s+)?caj(?:a|as|ita)|nada\s+de\s+cajas?)(?!\p{L})(?:\s*,?\s*no(?!\p{L}))?/iu;
const E_SOLO_BOTELLA =
  /(?<!\p{L})(?:solo|s[oó]lo|solamente|nom[aá]s|nada\s+m[aá]s|pura|[uú]nicamente)\s+(?:quiero\s+)?(?:la|las|una|el)?\s*(?:pura\s+)?(?:botell(?:a|as|ita)|mezcal)(?!\p{L})/iu;
const E_DESTINOS =
  /[\s,;:]*(?<!\p{L})(?:una?|1|la\s+mitad|\d+|dos|tres)\s+(?:es\s+)?(?:a|para|va\s+a|hasta)\s+(?=\p{Lu})[^,;.?!]{3,40}?\s*,?\s+y\s+(?:la\s+|las\s+)?(?:otr[ao]s?|una?|1|\d+|dos|tres)\s+(?:es\s+)?(?:a|para|va\s+a|hasta)\s+\p{Lu}[^,;.?!]{2,40}/u;

/* se dice de mil maneras y es una sola cosa */
const E_PULE = [
  [/\s+pero\s+tambi[eé]n\s+(?=(?:una?|dos|tres|otr[ao])\s)/giu, ' y '],
  /* «una de 24K» es la Oro; «una botella suelta de cada una», las tres */
  [
    /(?<!\p{L})(una?|otra|dos|tres|cuatro|cinco|\d{1,2}|la|las|botellas?|con)\s+(?:de\s+)?24\s*k(?!\p{L})/giu,
    '$1 de oro 24k',
  ],
  [
    /(?<=(?<!\p{L})(?:y|m[aá]s|,)\s+)una\s+botella\s+(?:suelta\s+)?de\s+cada\s+una[\s.!]*$/iu,
    '1 botella plata, 1 botella oro 24k y 1 botella oro rosa',
  ],
  [/(?<!\p{L})con\s+mi\s+nombre\s*,?\s+(?:que\s+es|soy|me\s+llamo|es)\s+(?=\p{L})/giu, 'con el nombre '],
  [
    /^(.*(?<!\p{L})(?:cu[aá]nto|precio|cuesta|costo|vale)(?!\p{L})[^,.;]*?(?<!\p{L}))caja\s+con\s+nombre(?=[\s?!.]*$)/iu,
    '$1caja personalizada',
  ],
  [
    /(?<!\p{L})(cajas?)\s+que\s+(?:llevan?|traen?|tienen?|dicen?)\s+(?:mi|su|el|un)\s+nombre(?:\s+grabado)?(?!\p{L})/giu,
    '$1 con nombre',
  ],
  [/(?<!\p{L})(cajas?)\s+con\s+(?:mi|su|el)\s+nombre\s+grabado(?!\p{L})/giu, '$1 con nombre'],
  [/(?<=con\s+(?:el\s+|su\s+)?nombre)\s+(?=(?:en\s+)?cu[aá]nto|qu[eé]\s+precio)/giu, ', ¿'],
  [
    /^[\s,]*(?:(?:ay|uy|no|h[ií]jole|pues|ah|oye|pero|chale)[\s,]+)*(?:es|son|se\s+me\s+hace|est[aá]|se\s+me\s+va)\s+(?:un\s+)?(?:mucho|much[ií]simo|demasiado|dineral|dinero|bastante)(?:\s+(?:dinero|lana|billete|varo))?[\s.!]*$/iu,
    'está muy caro',
  ],
  [/(?<!\p{L})(?:ya\s+)?con\s+todo\s+y\s+(?:el\s+|su\s+)?nombre(?!\p{L})/giu, 'con nombre'],
  [/(?<=(?<!\p{L})caja)\s+ya\s+con\s+(?:el\s+|su\s+)?nombre(?!\p{L})/giu, ' con nombre'],
  [
    /^[\s¿]*(?:y\s+)?(?:me|nos)?\s*(?:mandan|dan|hacen|env[ií]an|emiten|expiden)\s+(?:la\s+|una\s+)?factura[\s?!.]*$/iu,
    '¿Dan factura?',
  ],
  [
    /^[\s¿]*(?:me|nos)\s+l[oa]s?\s+(?:traen|mandan|env[ií]an|entregan|pueden\s+(?:traer|mandar|entregar))\s+(hoy|ma[ñn]ana|pasado\s+ma[ñn]ana)[\s?!.]*$/iu,
    '¿llega $1?',
  ],
];
const E_ES_TODO =
  /^(?:(?:ok|va|si|no|bueno|perfecto|gracias|pues|listo|y|,|\.) ?)*(?:(?:eso|con eso|asi) )?(?:seria todo|es todo|seria (?:solo )?eso|(?:solo|nomas|nada mas|nadamas|unicamente) eso|eso (?:nomas|nada mas|solamente)|con eso(?: (?:esta bien|quedo|queda|seria todo))?|por ahora (?:es todo|nada mas|nomas eso))(?: (?:gracias|muchas gracias|por favor|porfa|por ahora|por hoy|amiga|amigo|,))*[.! ]*$/;
function encamina(orig, foto) {
  const pulida = E_PULE.reduce((t, [a, b]) => t.replace(a, b), orig);
  if (pulida != orig) return { orig: pulida };
  const vacio = !foto.piezas,
    s = limpia(orig),
    pregunta = /[?¿]/.test(orig);
  if (!vacio && E_ES_TODO.test(s)) return { orig: 'cerrar pedido' };
  /* «me das 3» → «la amarilla» */
  const cual =
    hilo.sueltas > 0 &&
    !pregunta &&
    new RegExp(`^\\s*(?:(?:de|pues|ok|mejor)\\s+)*(?:la|el|las|los)\\s+(?:de\\s+)?(${K_ED})[\\s.!]*$`, 'iu').exec(
      escritura(orig).replace(/amarill[ao]s?/iu, 'oro'),
    );
  if (cual) return { orig: `${hilo.sueltas} de ${E_METAL[kEd(cual[1])]}` };
  /* quitó la Rosa → «no, mejor quítale la de Plata y déjame la Rosa» */
  const trueque = new RegExp(
    `(?:qu[ií]t|s[aá]c)\\p{L}*\\s+(?:l[ao]s?\\s+)?(?:de\\s+)?(${K_ED})\\s*,?\\s*(?:y|pero|mejor)?\\s*(?:me\\s+)?(?:d[eé]j|regr[eé]s|devu[eé]lv|p[oó]n)\\p{L}*\\s+(?:l[ao]s?\\s+)?(?:de\\s+)?(${K_ED})(?!\\p{L})`,
    'iu',
  ).exec(orig);
  if (trueque && !vacio && !pregunta && pasado.length) {
    const [fuera, vuelve] = [kEd(trueque[1]), kEd(trueque[2])],
      antes = pasado[pasado.length - 1],
      S = cosasDeFoto(foto);
    if (
      fuera != vuelve &&
      !S.some((q) => q.botella == vuelve) &&
      antes.some((q) => q.botella == vuelve) &&
      S.some((q) => q.botella == fuera)
    ) {
      ponCosas(antes.filter((q) => q.botella != fuera));
      return { r: { ...proponerlo(foto), c: [], d: [] } };
    }
  }
  /* «¿le ponen logo a 6 cajas?» → «bueno, entonces con los nombres» */
  if (
    vacio &&
    platica.n > 1 &&
    !pregunta &&
    /^(?:(?:bueno|ok|va|pues|entonces|ah|sale|mejor|ni modo|,) ?)*(?:(?:quiero|las quiero|que sean|ponles?|pon) )?(?:con )?(?:los|sus|puros|solo los|nomas los) nombres(?: (?:nomas|entonces|pues|porfa))*$/.test(
      s,
    )
  )
    return { orig: `quiero ${platica.n} cajas personalizadas` };
  /* «dame 3 de cada una», después de ver el precio de dos */
  const cada = new RegExp(
      `(?<![\\p{L}\\d])(${E_NUM})\\s+(?:de\\s+)?cada\\s+(?:una?o?|uno)(?!\\s+de\\s+(?:las\\s+)?tres)(?!\\p{L})`,
      'iu',
    ).exec(orig),
    vistas = hilo.cotizo ? [...new Set((hilo.renglones || []).map((x) => x.id))] : [];
  if (vacio && cada && vistas.length == 2 && vistas.every((k) => METAL.includes(k)))
    return { orig: orig.replace(cada[0], vistas.map((k) => `${cada[1]} de ${E_METAL[k]}`).join(' y ')) };
  /* cotizó 20 de Plata y 20 de Oro → «mándame las de Plata» */
  const lasDe =
    /(?<!\p{L})(?:las|los|esas)\s+(?:botellas\s+)?(?:de\s+)?(?:la\s+)?(plata|oro\s+rosa|oro|rosa|dorad[ao]s?|plateadas?)(?!\p{L})/iu.exec(
      orig,
    );
  if (
    vacio &&
    lasDe &&
    !new RegExp(`(?<![\\p{L}\\d])(?:${E_NUM})(?![\\p{L}\\d])`, 'iu').test(orig.replace(/24\s*k/gi, ' '))
  ) {
    const k = kEd(lasDe[1]);
    if (preciosVistos[k] > 1) return { orig: orig.replace(lasDe[0], `${preciosVistos[k]} de ${E_METAL[k]}`) };
  }
  /* «¿y la más barata?» → «bueno, esa» */
  if (vacio && !pregunta && platica.ed && E_ESA.test(s) && !hilo.accion && !hilo.orden)
    return { orig: `quiero una ${platica.tipo ? 'caja con ' : 'de '}${E_METAL[platica.ed]}` };
  /* «un regalo para mi esposo que lleve su nombre», «una botella con mi nombre»: es la caja personalizada */
  const suyo = E_SU_NOMBRE.exec(orig);
  const dice = suyo && /^\s*(?:de\s+|:\s*)?["“«]?\p{Lu}/u.test(orig.slice(suyo.index + suyo[0].length));
  if (
    suyo &&
    !dice &&
    !P_COSA.test(orig.replace(suyo[0], ' ').replace(/(?<!\p{L})(?:oro|plata|rosa)(?:\s+rosa)?(?!\p{L})/giu, ' '))
  ) {
    const nuevo = orig.replace(suyo[0], ` una caja personalizada${suyo[2]} `).replace(/\s+/g, ' ').trim();
    return {
      orig:
        P_PIDE.test(nuevo) || pregunta
          ? nuevo
          : `quiero ${nuevo.replace(/^(?:me\s+interesa|busco|ando\s+buscando)\s+/iu, '')}`,
      antes: /botell|mezcal/i.test(suyo[1])
        ? 'El nombre va en la placa de la caja personalizada, que ya incluye la botella.'
        : '',
    };
  }
  /* «6 cajas personalizadas, cada una con su nombre: Laura, Pedro…» */
  if (E_CADA_NOMBRE.test(orig) && (orig.match(/\p{Lu}\p{L}+/gu) || []).length > 1) {
    const t = orig.replace(E_CADA_NOMBRE, ': ');
    return {
      orig: /personali|con\s+nombre|grabad/iu.test(t)
        ? t
        : t.replace(/(?<!\p{L})(cajas?)(?!\p{L})(?:\s+de\s+regalo)?/iu, '$1 personalizadas'),
    };
  }
  /* «6 cajas con nombres distintos», «cada una con nombre diferente»: todavía no dice cuáles */
  if (E_DISTINTOS.test(orig) && !pregunta && !/:\s*\p{Lu}/u.test(orig)) {
    const t = orig.replace(E_DISTINTOS, ' ').replace(/\s+/g, ' ').trim();
    if (/(?<!\p{L})cajas?(?!\p{L})/iu.test(t))
      return {
        orig: /personali/iu.test(t)
          ? t
          : t.replace(/(?<!\p{L})(cajas?)(?!\p{L})(?:\s+de\s+regalo)?/iu, '$1 personalizadas'),
        falta: true,
      };
    if (foto.cajas.length > 1 && t.length < 25) {
      foto.cajas.forEach((c, i) => {
        if (c.texto) return;
        Pedido.cajas[i].tipo = 'pers';
      });
      return {
        r: {
          ...cierra(`Listo, tus ${foto.cajas.length} cajas llevan nombre.`),
          d: [`¿Qué nombre va en cada una? Escríbelos seguidos: «Laura, Pedro, Ana…».`],
          q: ['Deshacer'],
        },
      };
    }
  }
  /* «no caja no, solo la botella» */
  if (
    (E_SIN_CAJA.test(orig) || (E_SOLO_BOTELLA.test(orig) && !pregunta)) &&
    !/(?<!\p{L})(?:personali|nombre|grab)/iu.test(orig)
  ) {
    const t = orig.replace(E_SIN_CAJA, ' ').replace(E_SOLO_BOTELLA, ' '),
      dice = P_COSA.test(t) || new RegExp(`(?<![\\p{L}\\d])(?:${E_NUM})(?![\\p{L}\\d])`, 'iu').test(t);
    if (!vacio && !foto.cajas.length && !dice && !pregunta)
      return { r: { t: [`Va, sin caja. Llevas ${esc(describe(cosasDe(foto)))}.`], c: ['pedido'], q: [] } };
    if (!vacio && foto.cajas.length && !dice && !pregunta) {
      const S = cosasDeFoto(foto);
      if (S.filter((q) => q.tipo != 'suelta').every((q) => q.botella)) {
        ponCosas(S.map((q) => (q.tipo == 'suelta' ? q : kItem('suelta', q.botella))));
        return { r: { ...proponerlo(foto), c: [], d: [] } };
      }
    }
    if (vacio && !dice && platica.ed && !pregunta) return { orig: `quiero una de ${E_METAL[platica.ed]}` };
  }
  /* «2 oro, una a Monterrey y otra a Puebla»: dos destinos, no tres botellas */
  const reparte = !pregunta && E_DESTINOS.exec(orig);
  if (reparte && P_COSA.test(orig.slice(0, reparte.index)) && lugares(reparte[0]).varias) {
    const resto = `${orig.slice(0, reparte.index)} ${orig.slice(reparte.index + reparte[0].length)}`.trim();
    return { orig: resto, ciudad: lugares(reparte[0]).ciudad, destinos: reparte[0].replace(/^[\s,;:]+/, '') };
  }
  return null;
}
const E_ESA =
  /^(?:(?:bueno|ok|va|pues|entonces|ah|aah|sale|mejor|si|sii|no|orale|perfecto|me late|de todos modos|,|\.) ?)*(?:(?:quiero|dame|mandame|ponme|echame|apartame|me llevo|me quedo con|me voy por) )?(?:esa|ese|esa mera|ese mero|una de esas|uno de esos|una de esa|uno de ese|la quiero|lo quiero|esa quiero|ese quiero|me la llevo|me lo llevo|esa me llevo|la llevo)(?: (?:quiero|porfa|por favor|entonces|pues|mero|mera|gracias|nomas|por ahora))*[.! ]*$/;

/* la única caja con nombre que todavía no dice nada: «se llama Roberto», «mi hermano se llama Roberto», «es para Roberto» */
function nombraLaMuda(orig) {
  const mudas = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.texto);
  if (!mudas.length || /[?¿]/.test(orig) || (mudas.length > 1 && Pedido.cajas.length != mudas.length)) return null;
  const m =
    /^\s*(?:(?:s[ií]|ok|va|bueno|ah|pues|y|,)[\s,]+)*(?:(?:mi|su|el|la)\s+\p{L}+(?:\s+\p{L}+)?\s+)?(?:se\s+llama|su\s+nombre\s+es|el\s+nombre\s+(?:es|que\s+lleva\s+es|ser[ií]a)|nombre\s*:|(?:que\s+)?(?:diga|lleve)|p[oó]n(?:le|gale|ganle)(?:\s+el\s+nombre(?:\s+de)?)?|(?:con\s+)?el\s+nombre\s+de|es\s+para|para)\s*:?\s*["“«]?((?:don|do[ñn]a|\p{L}[\p{L}.'’]*)(?:\s+(?:(?:de|del|la|y|los)\s+)*\p{L}[\p{L}.'’]*){0,4})["”»]?\s*[.!]*\s*$/iu.exec(
      orig,
    );
  if (!m || mudas.length > 1) return null;
  const x = m[1].trim(),
    propio = /^\p{Lu}/u.test(x) || /^d(?:on|o[ñn]a)\s/iu.test(x);
  if (P_COSA.test(x) || lugares(x).ciudad || new RegExp(RE_FECHA.source, 'iu').test(x)) return null;
  if (!propio && (pareceNombre(titulo(x)) == 'no' || /(?:es\s+para|para)\s*:?\s*\S/iu.test(m[0]))) return null;
  if (/^(?:mi|mis|su|sus|tu|un|una|el|la|los|las|regal\p{L}*|navidad|hoy|ma[ñn]ana)(?!\p{L})/iu.test(x)) return null;
  mudas[0].texto = propio ? x : titulo(x);
  const r = cierra(`Listo, la caja dice «${esc(mudas[0].texto)}».`);
  return {
    ...r,
    claro: true,
    q: mudas[0].botella ? ['Deshacer'] : METAL.map((k) => `Con ${producto(k).n}`),
    d: mudas[0].botella ? [] : ['¿Con qué botella va?'],
  };
}
/* la caja dice «Feliz cumpleaños Ana» → «y abajo que diga 30 años» */
function sumaAlTexto(orig) {
  const con = Pedido.cajas.filter((c) => c.texto);
  if (con.length != 1 || /[?¿]/.test(orig)) return null;
  const m =
    /^\s*(?:y\s+|ok,?\s+|tambi[eé]n\s+|adem[aá]s\s+)*(abajo|debajo|al\s+final|despu[eé]s|en\s+(?:otro|el\s+segundo|la\s+segunda)\s+(?:rengl[oó]n|l[ií]nea)|arriba|al\s+principio|tambi[eé]n|adem[aá]s)\s+(?:que\s+)?(?:diga|lleve|p[oó]n(?:le|gale)?|agr[eé]gale|va(?:ya)?|le\s+pones?)\s*:?\s*["“«]?(.{1,60}?)["”»]?\s*[.!]*\s*$/iu.exec(
      orig,
    );
  if (!m || P_COSA.test(m[2])) return null;
  const c = con[0],
    antes = /arriba|principio/i.test(m[1]);
  c.texto = antes ? `${m[2]} ${c.texto}` : `${c.texto} ${m[2]}`;
  return { ...cierra(`Listo, la caja ahora dice «${esc(c.texto)}».`), claro: true, q: ['Deshacer'] };
}
