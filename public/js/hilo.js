/* ───────── 8. El hilo: lo que se entiende por el turno anterior ─────────
   `hilo` guarda de qué se hablaba. Cada función de abajo recibe el turno `c` y contesta, o no devuelve nada y pasa a la siguiente. */

/* de qué hablábamos en el turno anterior:
   { renglones } algo que cotizó o miró · { sueltas } piezas sin elegir · { cajas } estaba viendo las cajas · { texto } falta el nombre */
let hilo = {};
let ultimoTema = ''; // lo último que preguntó: «¿la personalizada tarda más?» → «¿cuánto más?»
let cuantosSon = 0; // «somos como 20»: por si después pregunta cuántas botellas necesita
let dosDudas = null; // «quiero la Rosa, pero mi novio dice que Plata»: las dos que está pensando
let dosVistas = null; // «¿qué diferencia hay entre la Oro y la Rosa?»: por si dice «una de cada una de esas dos»
let nombroAntes = []; // ediciones de la frase anterior: «no sé si cambiar la Plata» → «sí, cámbiala por otra Oro»
let paraQuien = ''; // «para mi compadre Chuy»: por si después dice «la caja con su nombre»
let anterior = null; // el pedido antes del último cambio, para «Deshacer»
let recienCambio = false; // si el turno anterior cambió el pedido
let comoLoDijo = ''; // la frase tal como llegó, antes de quitarle la cortesía
let cajaTocada = null; // la última caja que se agregó o cambió: por si dice «que diga Suegro»
/* los botones de las tarjetas también se pueden deshacer, y una plática nueva empieza sin memoria (el pedido se conserva) */
const recuerda = () => (anterior = Pedido.foto());
const olvida = () => {
  hilo = {};
  cuantosSon = 0;
  dosDudas = null;
  dosVistas = null;
  paraQuien = '';
  anterior = null;
  cajaTocada = null;
  deQuien = {};
  cajasIdas = [];
};
const uno = (id, n = 1) => ({ id, n, claro: true, botellas: [], textos: [] });

/* después de un precio: «¿y 4?», «¿y con nombre?», «¿y en caja?» */
function otraCuenta(c) {
  const { p, s, l, antes, visto } = c;
  /* cotizó varias cosas → «¿y si le quito la de Plata?», «va, así, sin la Plata» */
  const sinEsa =
    !Pedido.piezas() &&
    (antes.renglones || []).length > 1 &&
    /(?:^|\b)(?:sin|quit\w*|menos|no (?:quiero|llevo)|ya no) (?:(?:la|las|el|de|una) )*(?:@(plata|oro|rosa|caja|pers))\b/.exec(
      p.x,
    );
  if (sinEsa) {
    const quedan = antes.renglones.filter((r) => r.id != sinEsa[1]);
    if (quedan.length && quedan.length < antes.renglones.length)
      return p.pregunta || /^y si\b/.test(s)
        ? cotiza({ ...p, renglones: quedan })
        : agrega({ ...p, textos: [], texto: '' }, quedan);
  }
  /* ya se la quitó y lo repite: «va, así déjala, sin la Plata» */
  if (
    !Pedido.piezas() &&
    antes.cotizo &&
    (antes.renglones || []).length &&
    /^(?:(?:va|ok|si|sale|,) )*(?:asi )?(?:deja\w*|esta bien|nomas|queda)?(?: ?,)? ?sin (?:la )?@(plata|oro|rosa|caja|pers)$/.test(
      p.x,
    ) &&
    !antes.renglones.some((r) => p.x.endsWith(`@${r.id}`))
  )
    return agrega({ ...p, textos: [], texto: '' }, antes.renglones);
  /* hablaban de la caja → «¿y con botella Rosa?» */
  const conBotella_ =
    !Pedido.piezas() &&
    (antes.cajas || (visto && esCaja(visto.id))) &&
    /^(?:(?:y|ok|,) )*(?:si (?:es |va )?)?(?:con|de) (?:la )?botella (?:de |la )?@(plata|oro|rosa)$/.exec(p.x);
  if (conBotella_)
    return cotiza({
      ...p,
      renglones: [{ ...uno(visto && esCaja(visto.id) ? visto.id : 'caja'), botellas: [conBotella_[1]] }],
    });
  if (visto) {
    const n = +(numeros(s)
      .trim()
      .match(/^y (?:si (?:son|llevo|quiero|fueran) |por |de |serian )?(\d+)(?: de es[ao]s?)?$/) || [])[1];
    if (n && n <= TOPE)
      return cotiza({
        ...p,
        renglones: [
          { ...visto, n, botellas: visto.botellas.length ? Array(n).fill(visto.botellas[0]) : [], textos: [] },
        ],
      });
    if (
      /^y (si )?(la quiero |lo quiero |va |van |es |son |llevan |todas )?(con (el |su |mi )?(nombre|letras|iniciales|logo)(?: de (?:la|mi|nuestra) (?:empresa|marca|familia|negocio))?|la personalizada|personalizada|grabad[ao]|@pers)$/.test(
        s,
      ) &&
      (antes.cajas || esCaja(visto.id))
    )
      return cotiza({ ...p, renglones: [{ ...uno('pers', visto.n), botellas: visto.botellas }] });
    if (
      visto.id == 'pers' &&
      /^(?:y )?(?:(?:si )?(?:va |es |la quiero )?)?sin (?:el )?(?:nombre|letras|grabar|grabado)$/.test(s)
    )
      return cotiza({ ...p, renglones: [{ ...uno('caja', visto.n), botellas: visto.botellas }] });
    if (
      METAL.includes(visto.id) &&
      (/^y (en|con) (su |la |una )?caja( de regalo)?$/.test(s) ||
        (p.pregunta &&
          l.length == 1 &&
          l[0].id == 'caja' &&
          l[0].n == 1 &&
          !l[0].botellas.length &&
          /\ben (?:su |una |la )?caja\b/.test(s) &&
          !/\b(?:vienen?|llegan?|incluye|trae)\b/.test(s)))
    )
      return cotiza({ ...p, renglones: [{ ...uno('caja', visto.n), botellas: Array(visto.n).fill(visto.id) }] });
  }
}

/* «¿cuánto cuesta la Oro?» → «la quiero», «dame 2», «me interesa esa» */
function loQuiere(c) {
  const { orig, p, s, l, tm, antes, claro, visto } = c;
  /* miró la Plata y la Oro Rosa → «me llevo una y una» */
  if (
    antes.previo &&
    visto &&
    !l.length &&
    !p.pregunta &&
    /^(?:(?:ok|va|si|pues|me llevo|quiero|dame|mandame|,) )*(?:1 y 1|1 y otra|1 de cada 1)$/.test(p.x)
  )
    return agrega(p, [uno(antes.previo), uno(visto.id)]);
  /* ya lleva algo → «mándalas a Guadalajara»: es a dónde va, no «quiero la que estoy viendo» */
  if (
    Pedido.piezas() &&
    p.ciudad &&
    !l.length &&
    !p.sueltas &&
    /^(?:(?:ok|va|y|bueno|listo|,) )*(?:me )?(?:mand|envi)\w*l[ao]s?\b/.test(s)
  )
    return null;
  /* «¿y con mi nombre?» → «Kari» */
  const porNombre = (antes.renglones || []).filter((r) => r.id == 'pers' && !(r.textos || []).length);
  const suPers = porNombre.length == 1 && porNombre[0].n == 1;
  if (suPers && !l.length && !p.texto && !p.ciudad && !p.nombre && !tm.length) {
    const quien =
      p.persona ||
      p.limpio.replace(/^\s*(?:que\s+)?(?:dice|diga|dir[ií]a|se\s+llama)\s*:?\s*/i, '').replace(/[.!\s]+$/, '');
    if (/^\p{Lu}/u.test(quien) && pareceNombre(quien) != 'no') {
      hilo = {
        renglones: antes.renglones.map((r) => (r == porNombre[0] ? { ...r, textos: [quien] } : r)),
        cotizo: true,
      };
      return confirmaPieza(hilo.renglones);
    }
  }
  /* 4 regalos → «Javier, Raúl, Mónica y Esteban» */
  const deTodos =
    antes.cuantas > 1 && !l.length && !p.ciudad && !p.pregunta && parteNombres(p.limpio.replace(/[.!\s]+$/, ''));
  if (deTodos && deTodos.length == antes.cuantas && deTodos.every((x) => /^\p{Lu}/u.test(x) && pareceNombre(x) != 'no'))
    if (antes.cambiaNombres) {
      Pedido.cajas
        .filter((x) => x.tipo == 'caja')
        .forEach((x, i) => deTodos[i] && Object.assign(x, { tipo: 'pers', texto: deTodos[i] }));
      return cierra(`Listo, cada caja con su nombre: ${juntaY(deTodos.map((x) => `«${esc(x)}»`))}.`);
    } else return proponCajas(deTodos);
  const conOtra =
    visto &&
    METAL.includes(visto.id) &&
    /^(?:(?:si|ok|va|sale|claro|,) ?)+pero (?:que sean? |mejor |con |de |la )*@(plata|oro|rosa)$/.exec(p.x);
  if (conOtra) return agrega(p, [uno(conOtra[1], visto.n)]);
  /* «¿cuánto cuesta la Oro?» → «la quiero», «dame 2» */
  if (antes.renglones && !l.length) {
    if (
      antes.previo &&
      soloCantidad(p.x) &&
      /\b(?:l[ao]s 2|ambas|1 y 1|1 y otra|1 de cada 1)\b/.test(numeros(s).replace(/ +/g, ' '))
    )
      return agrega(p, [uno(antes.previo), uno(antes.renglones[0].id)]);
    const n = soloCantidad(p.x) && (p.sueltas || p.otra);
    /* cotizó 2 Oro → «sí, pero 3», «ok, pero con plata» */
    const pero =
      /^(?:(?:si|ok|va|sale|claro|,) ?)+pero (?:que sean |mejor |solo |con |de |en )*(?:(\d{1,2})|@(plata|oro|rosa))$/.exec(
        p.x,
      );
    if (pero && pero[1] && antes.renglones.length == 1 && +pero[1] <= TOPE)
      return agrega(p, [{ ...antes.renglones[0], n: +pero[1], claro: true }]);
    /* lleva 2 botellas, vio la caja → «las dos» */
    if (
      n &&
      visto &&
      esCaja(visto.id) &&
      n == Pedido.piezas() &&
      !Pedido.cajas.length &&
      /\bl[ao]s\b|\bamb[ao]s\b/.test(s)
    ) {
      for (let i = 0; i < n; i++)
        Pedido.metela(
          visto.id,
          METAL.find((k) => Pedido.cuenta(k)),
        );
      return tarjetaPedido([`Listo, ${n > 1 ? `${n} botellas van en caja, cada una en la suya` : 'va en caja'}.`], p);
    }
    if (n == 1 && antes.lejos) {
      hilo = antes;
      return confirmaPieza([{ ...antes.renglones[0], n }]);
    }
    if (n && antes.renglones.length == 1 && n <= TOPE) return agrega(p, [{ ...antes.renglones[0], n, claro: true }]);
    let dijo = acepta(p);
    /* «qué curioso, apártame dos» */
    const cuantas =
      +(/\b(?:dame|deme|quiero|mandame|apartame|ponme|agrega\w*|me llevo|llevo|echame|regalame) (\d{1,2})(?: de es[ao]s)?$/.exec(
        p.x,
      ) || [])[1];
    if (cuantas && cuantas <= TOPE && antes.renglones.length == 1 && !p.pregunta)
      return agrega(p, [{ ...antes.renglones[0], n: cuantas, claro: true }]);
    if (dijo == 'duda' && tm.some((k) => DUROS.includes(k))) dijo = null;
    /* vio la caja de regalo → «va, pero con su nombre, se llama Ernesto» */
    if (
      visto &&
      visto.id == 'caja' &&
      dijo != null &&
      (p.textos.length || /\bcon (?:su |el |mi |un )?(?:nombre|letras|iniciales)\b|\bpersonaliz/.test(s))
    )
      return agrega(p, [{ ...visto, id: 'pers', textos: p.textos.slice(0, visto.n) }]);
    if (dijo && antes.lejos) {
      hilo = antes;
      return confirmaPieza(antes.renglones);
    }
    if (dijo == 'si' || (dijo == 'va' && antes.cotizo)) {
      /* «sí, Regina», «la quiero, que diga Regina»: de una vez con su nombre */
      const sola = antes.renglones.length == 1 && antes.renglones[0].id == 'pers' && antes.renglones[0].n == 1;
      const suNombre =
        p.texto ||
        (sola && p.persona) ||
        (sola &&
          p.propios.length &&
          !p.ciudad &&
          !p.nombre &&
          orig
            .replace(/^\s*(?:s[ií]|va|ok|dale|sale|claro)\s*[,.]?\s+(?:(?:para|con)\s+)?/i, '')
            .replace(/[.!\s]+$/, ''));
      if (sola && suNombre && pareceNombre(suNombre) == 'si')
        return agrega(p, [{ ...antes.renglones[0], textos: [suNombre] }]);
      return agrega(p, antes.renglones);
    }
    if (dijo) {
      hilo = antes;
      return confirmaPieza(antes.renglones);
    }
    /* «me interesa ese», «me gusta esa» */
    if (
      /\b(?:me|nos) (?:interesa\w*|gust\w*|encant\w*|late|agrad\w*)\b|^(?:es[ao]s?|est[ao]s?|es[ea] mer[ao])$/.test(
        s,
      ) &&
      !FRENA.test(s)
    ) {
      hilo = antes;
      return confirmaPieza(antes.renglones);
    }
    if (p.texto && antes.renglones.length == 1 && esCaja(antes.renglones[0].id))
      return agrega(p, [{ ...uno('pers'), botellas: antes.renglones[0].botellas, textos: [p.texto] }]);
  }
}

/* ya vio algo y le agrega un detalle: el nombre, otra pieza, cuál botella */
function loQuiereAsi(c) {
  const { orig, p, s, l, tm, antes, claro, visto } = c;
  /* vio la Oro Rosa → «con su nombre, Gabriela» */
  if (
    visto &&
    visto.id != 'pers' &&
    visto.n == 1 &&
    !l.length &&
    !p.ciudad &&
    !Pedido.piezas() &&
    /\bcon (?:su|el|mi|un) nombre\b/.test(s)
  ) {
    const bot = METAL.includes(visto.id) ? visto.id : (visto.botellas || [])[0];
    const quien =
      p.texto ||
      (/nombre\s*[,:]?\s+(?:de\s+)?((?:(?:don|do[ñn]a|el|la)\s+)?\p{Lu}[\p{L}.]*(?:\s+(?:y\s+)?\p{Lu}[\p{L}.]*)*)[.!\s]*$/u.exec(
        orig,
      ) || [])[1] ||
      paraQuien;
    hilo = { renglones: [{ ...uno('pers'), botellas: bot ? [bot] : [], textos: quien ? [quien] : [] }], cotizo: true };
    return {
      t: [
        `Eso es la caja personalizada${bot ? ` con ${producto(bot).n}` : ''}, ${px(producto('pers'))}${quien ? `: diría «${esc(quien)}»` : ''}. ¿La agrego?`,
      ],
      q: [`Quiero ${comoOrden(hilo.renglones)}`, '¿Qué trae la caja?'],
    };
  }
  /* cotizó una caja → «va, y agrégale una Plata suelta»: son las dos cosas */
  if (
    antes.renglones &&
    !Pedido.piezas() &&
    l.length &&
    l.every((r) => r.claro && !r.quita) &&
    /^(?:va|si|ok|dale|sale|perfecto|de acuerdo|claro|esta bien|excelente|me late)\b/.test(s) &&
    /\b(?:agreg\w*|sum[ae]\w*|tambien|ademas|aparte|anad\w*)\b/.test(s)
  )
    return agrega(p, [...antes.renglones, ...l]);
  /* «la segunda dice La Güera» → «con oro rosa» */
  const esa = antes.caja && Pedido.cajas.find((c) => c.texto == antes.caja);
  if (
    esa &&
    l.length == 1 &&
    METAL.includes(l[0].id) &&
    !l[0].claro &&
    !l[0].quita &&
    /^(?:(?:y|pero|mejor|esa|,) )*(?:con|de|en|que) /.test(s)
  ) {
    esa.botella = l[0].id;
    return cierra(`Listo, la caja de «${esc(esa.texto)}» va con la ${producto(l[0].id).n}.`);
  }
  /* cotizó 2 Oro → «mejor 1 y 1 de plata» */
  const partida =
    visto &&
    METAL.includes(visto.id) &&
    p.x.match(/^(?:(?:no|mejor|bueno|si|,) )*(\d+) (?:y|\+) (\d+) (?:de )?@(plata|oro|rosa)$/);
  if (partida) return agrega(p, [uno(visto.id, +partida[1]), uno(partida[3], +partida[2])]);
  /* cotizó dos cajas → «una con plata y otra con oro» */
  const vista = antes.renglones && antes.renglones.length == 1 && antes.renglones[0];
  if (
    vista &&
    esCaja(vista.id) &&
    vista.n > 1 &&
    l.length &&
    l.every((r) => METAL.includes(r.id) && !r.quita) &&
    l.reduce((a, r) => a + r.n, 0) == vista.n
  )
    return agrega(p, [{ ...uno(vista.id, vista.n), botellas: l.flatMap((r) => Array(r.n).fill(r.id)) }]);
  /* viendo una caja → «con oro» */
  if (
    antes.renglones &&
    antes.renglones.length == 1 &&
    esCaja(antes.renglones[0].id) &&
    l.length == 1 &&
    METAL.includes(l[0].id) &&
    !l[0].claro &&
    !l[0].quita &&
    !Pedido.sinBotella().length &&
    !tm.some((k) => DUROS.includes(k) && k != 'extremo')
  ) {
    /* «dame la botella de oro» no es «con oro»: puede querer la botella sola */
    const { id, n } = producto(l[0].id);
    if (
      tm.includes('extremo') ||
      (/\bbotellas?\b|\bmezcal\b|\b(?:dame|quiero|mandame|agrega\w*|ponme)\b/.test(s) &&
        !/\bcon\b|\bque (?:lleve|traiga|sea|tenga)\b|\bcaja\b|^(?:y |pero )?(?:la |de )?botella (?:la |de |es |sea |va )/.test(
          s,
        ))
    ) {
      hilo = antes;
      const que = producto(antes.renglones[0].id);
      return {
        t: [`¿La botella sola, ${px(producto(id))}, o la ${que.n.toLowerCase()} con esa botella, ${px(que)}?`],
        q: [`Quiero una botella ${n}`, `Una ${que.n.toLowerCase()} con ${n}`],
      };
    }
    return agrega(p, [{ ...uno(antes.renglones[0].id), botellas: [id], textos: antes.renglones[0].textos || [] }]);
  }
}

/* dijo cuántas, falta cuáles: «2 botellas» → «plata y rosa» */
function piezasSinElegir(c) {
  const { p, s, l, antes, precio } = c;
  /* «unas 12 piezas» → «con caja»: hace la cuenta de las 12 */
  if (
    antes.sueltas > 1 &&
    l.length == 1 &&
    esCaja(l[0].id) &&
    l[0].n == 1 &&
    !l[0].claro &&
    !l[0].quita &&
    !l[0].botellas.length &&
    /^(?:(?:pero|y|todas|si|ok|,) )*(?:con|en) (?:su |una |1 )?@(?:caja|pers)$/.test(p.x)
  )
    return cotiza({ ...p, renglones: [uno(l[0].id, antes.sueltas)] });
  /* «quiero una» → «la barata» */
  if (antes.sueltas && !l.length && /\b(?:barat|economic)[ao]s?\b|\bde menor precio\b/.test(s))
    return agrega(p, [uno('plata', antes.sueltas)]);
  /* «serían 12 y 12» → «oro y plata»; «2 botellas» → «plata y rosa» */
  /* «2 a Tijuana y 1 a Morelia» → «las de mi hermano de oro» → «y la mía plata» */
  if (antes.partes && l.length == 1 && METAL.includes(l[0].id) && !l[0].claro && !l[0].quita) {
    const [van, ...faltan] = antes.partes;
    const r = agrega(p, [uno(l[0].id, van)]);
    if (faltan.length) {
      hilo = faltan.length > 1 ? { partes: faltan } : { sueltas: faltan[0] };
      r.t.push(`¿Y ${faltan[0] > 1 ? `las otras ${faltan[0]}` : 'la otra'}?`);
    }
    return r;
  }
  const dosMetales = l.length > 1 && l.every((r) => METAL.includes(r.id) && !r.claro && !r.quita);
  if (dosMetales && antes.partes && antes.partes.length == l.length)
    return agrega(
      p,
      l.map((r, i) => uno(r.id, antes.partes[i])),
    );
  if (dosMetales && antes.sueltas == l.length)
    return agrega(
      p,
      l.map((r) => uno(r.id)),
    );
  /* «quiero 3 botellas» → «las 3 distintas» */
  if (
    antes.sueltas > 1 &&
    !l.length &&
    /\b(?:distint[ao]s?|diferentes?|variad[ao]s?|surtid[ao]s?|un[ao] de cada)\b/.test(s)
  ) {
    if (antes.sueltas % 3 == 0)
      return agrega(
        p,
        METAL.map((k) => uno(k, antes.sueltas / 3)),
      );
    if (antes.sueltas == 2) {
      hilo = { sueltas: 2 };
      return {
        t: ['¿Cuáles dos?'],
        q: [
          ['plata', 'oro'],
          ['plata', 'rosa'],
          ['oro', 'rosa'],
        ].map((d) => d.map((k) => `1 ${producto(k).n}`).join(' y ')),
      };
    }
  }
  /* «2 botellas, una para mí y otra para regalar» → «la mía de plata» */
  if (
    antes.sueltas > 1 &&
    l.length == 1 &&
    METAL.includes(l[0].id) &&
    !l[0].quita &&
    l[0].n == 1 &&
    /\b(?:la mia|la primera|el mio|una (?:de|con)|la (?:de|para) (?:ella|el|mi)|la del regalo)\b/.test(s)
  ) {
    const r = agrega(p, [uno(l[0].id)]);
    hilo = { sueltas: antes.sueltas - 1 };
    r.t.push(antes.sueltas > 2 ? `¿Y las otras ${antes.sueltas - 1}?` : '¿Y la otra?');
    return r;
  }
  /* «quiero 2 botellas» → «de oro» */
  if (antes.sueltas && l.length == 1 && METAL.includes(l[0].id) && !l[0].claro && !l[0].quita)
    return agrega(p, [uno(l[0].id, antes.sueltas)]);
}

/* estaba viendo las cajas: «la personalizada», «con mi nombre», «la segunda» */
function viendoCajas(c) {
  const { p, s, l, tm, antes, visto } = c;
  /* preguntó por la personalizada → «ok, una normal entonces» */
  if (
    visto &&
    visto.id == 'pers' &&
    !l.length &&
    !p.pregunta &&
    !Pedido.piezas() &&
    /\b(?:normal|sencilla|sin nombre|sin personalizar)\b/.test(s)
  )
    return agrega(p, [{ ...visto, id: 'caja', textos: [] }]);
  /* vio la Plata → «ponla en una caja bonita» */
  if (
    visto &&
    METAL.includes(visto.id) &&
    l.length == 1 &&
    esCaja(l[0].id) &&
    !l[0].quita &&
    !l[0].botellas.length &&
    /\b(?:en|con) (?:una? |su |la |1 )?(?:buena |bonita )?(?:caja|estuche)/.test(s)
  )
    return agrega(p, [{ ...l[0], n: visto.n, claro: true, botellas: Array(visto.n).fill(visto.id) }]);
  /* viendo las cajas → «la personalizada», «quiero una», «con oro» */
  if (antes.cajas && !tm.some((k) => DUROS.includes(k))) {
    const cual =
      /^(?:(?:quiero|me gusta|mejor|prefiero|dame|va|ok|si|pues|,) )*(?:la )?(?:(segunda|2|ultima|de 2100|mas cara|completa)|(primera|1|de 1800|mas barata|sencilla|normal|economica))$/.exec(
        s,
      );
    if (cual && !l.length) {
      const que = [uno(cual[1] ? 'pers' : 'caja')];
      hilo = { renglones: que, cotizo: true };
      return confirmaPieza(que);
    }
    /* «una normal», «mejor sin nombre» */
    if (!l.length && !p.pregunta && /\b(?:normal|sencilla|sin nombre|sin personalizar)\b/.test(s))
      return agrega(p, [uno('caja', antes.cuantas || 1)]);
    /* 4 regalos → «que cada uno lleve su nombre»: primero cuáles son, y luego se agregan */
    if (
      antes.cuantas > 1 &&
      !l.length &&
      !p.textos.length &&
      /\bnombres?\b|\bpersonaliz/.test(s) &&
      /\bcada\b|\btod[ao]s\b|\bnombres\b/.test(s) &&
      !p.pregunta
    ) {
      const n = antes.cuantas,
        { $: cada } = producto('pers');
      hilo = { cajas: true, cuantas: n };
      return {
        t: [
          `Entonces es la caja personalizada: ${n} × ${$(cada)} = <b>${$(cada * n)}</b>, más ${$(N.envio)} de envío. Dime los ${n} nombres, separados por comas.`,
        ],
        q: ['Mejor sin nombre'],
      };
    }
    /* «la de Oro» → «¿en qué caja?» → «en cajita» */
    if (
      antes.eds &&
      antes.eds.length == 1 &&
      l.length == 1 &&
      esCaja(l[0].id) &&
      !l[0].botellas.length &&
      !l[0].quita &&
      !p.pregunta
    ) {
      const n = antes.cuantas && l[0].n == 1 ? antes.cuantas : l[0].n;
      return agrega(p, [{ ...uno(l[0].id, n), botellas: Array(n).fill(antes.eds[0]), textos: l[0].textos }]);
    }
    /* «la de Oro» → «¿en qué caja?» → «que diga "Para mi gordo"» */
    if (!l.length && p.textos.length == 1 && antes.eds && antes.eds.length == 1 && !antes.cuantas && !p.pregunta)
      return agrega(p, [{ ...uno('pers'), botellas: antes.eds, textos: p.textos }]);
    /* «sí, con mi nombre» */
    if (!l.length && /\bcon (?:mi |su |el |un )?nombre\b|\bcon (?:mis |sus |las )?(?:letras|iniciales)\b/.test(s))
      return agrega(p, [
        {
          ...uno('pers', antes.cuantas || 1),
          textos:
            !p.textos.length && paraQuien && !antes.cuantas && /\bsu nombre\b/.test(s)
              ? [paraQuien]
              : antes.cuantas > 1 && p.textos.length == 1 && parteNombres(p.textos[0]).length == antes.cuantas
                ? parteNombres(p.textos[0])
                : p.textos.slice(0, antes.cuantas || 1),
        },
      ]);
    if (
      l.length == 1 &&
      esCaja(l[0].id) &&
      !l[0].quita &&
      !hueleACambio(s) &&
      !(/\bentonces\b/.test(s) && Pedido.cuenta(l[0].id))
    )
      return agrega(p, [
        {
          ...l[0],
          n: l[0].n == 1 && antes.cuantas && !/\b(?:una?|1)\b/.test(s) ? antes.cuantas : l[0].n,
          /* pidió Oro y Plata en una sola caja → «entonces dos cajas» */
          botellas:
            antes.eds && !l[0].botellas.length && (antes.eds.length == 1 || l[0].n == antes.eds.length)
              ? antes.eds.length == 1
                ? Array(antes.cuantas || l[0].n).fill(antes.eds[0])
                : antes.eds
              : l[0].botellas,
          claro: true,
        },
      ]);
    if (
      l.length || !antes.lejos
        ? !l.length && !/\bbotellas?\b/.test(s) && (p.sueltas || p.otra || ['si', 'va'].includes(acepta(p)))
        : p.sueltas
    ) {
      if (Pedido.cajas.length && !p.sueltas && !p.otra) return { t: ['Va, así queda tu pedido.'], c: ['pedido'] };
      hilo = { cajas: true };
      return { t: ['¿Cuál de las dos?'], c: ['regalo'], q: ['Quiero la caja de regalo', 'Quiero la personalizada'] };
    }
    if (l.length == 1 && METAL.includes(l[0].id) && !l[0].claro && !l[0].quita && !Pedido.sinBotella().length) {
      const ed = producto(l[0].id).n;
      hilo = { cajas: true, eds: [l[0].id], ...(antes.cuantas ? { cuantas: antes.cuantas } : {}) };
      return {
        t: [`Con la ${ed}. ¿En qué caja?`],
        c: ['regalo'],
        q: [`Una caja de regalo con ${ed}`, `Una caja personalizada con ${ed}`],
      };
    }
  }
  /* «la de plata está bien», «va, la de oro» */
  if (
    !Pedido.piezas() &&
    (!antes.cajas || antes.lejos) &&
    l.length == 1 &&
    METAL.includes(l[0].id) &&
    !l[0].claro &&
    !l[0].quita &&
    DICE_SI.test(s) &&
    !FRENA.test(s) &&
    !p.sobra.filter((w) => !DE_CERRAR.has(w)).length
  ) {
    hilo = { renglones: [uno(l[0].id)], cotizo: true };
    return confirmaPieza(hilo.renglones);
  }
}

/* ya lleva cajas y dice de quién es cada una */
function repartePorNombre(c) {
  const { orig, p, s, l } = c;
  if (/^(mejor |siempre |ya |pues )*no( gracias| siempre)?$/.test(s))
    return { t: ['¿Quito tu pedido o lo dejamos como está?'], q: ['Vacía mi pedido', 'Déjalo así'] };
  if (/^deja(lo|la|las|los)? asi$/.test(s)) return { t: ['Va, se queda igual.'], q: ['Ver mi pedido'] };
  /* «una es para Ana y la otra para Beto»: ya están en el pedido */
  if (!l.length && /\bun[ao] (es |va |seria )?para\b.*\botr[ao]\b/.test(s)) {
    const nombres = [...orig.matchAll(/para\s+([A-ZÁÉÍÓÚÑ][\p{L}]+(?:\s+[A-ZÁÉÍÓÚÑ][\p{L}]+)*)/gu)].map((m) => m[1]);
    const vacias = Pedido.cajas.filter((k) => k.tipo == 'pers' && !k.texto);
    if (nombres.length && vacias.length >= nombres.length) {
      nombres.forEach((x, i) => (vacias[i].texto = x));
      return cierra('Listo, un nombre en cada caja.');
    }
    const r = cierra('Va, tu pedido sigue igual.');
    if (Pedido.cuenta('caja'))
      r.t.push(`Si quieres que cada caja lleve el nombre, es la personalizada, ${px(producto('pers'))}.`);
    return r;
  }
  /* «una con oro para Ana y otra con plata para Luis»: botella y nombre para las personalizadas que ya pidió */
  const van = l.flatMap((r) => (METAL.includes(r.id) && !r.quita ? Array(r.n).fill(r.id) : [null]));
  const sinLlenar = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.botella && !c.texto);
  /* «Ana y Luis con oro, Beto y Carla con plata» */
  const repartidas = nombresConBotella(orig);
  if (repartidas.length > 1 && repartidas.length <= sinLlenar.length) {
    repartidas.forEach(({ texto, botella }, i) => Object.assign(sinLlenar[i], { texto, botella }));
    return cierra('Listo, cada caja con su botella y su nombre.');
  }
  /* «una que diga Ana y la otra sin nombre» */
  const lisas = Pedido.cajas.filter((c) => !c.texto);
  if (
    !l.length &&
    p.textos.length &&
    /\b(sin nombre|normal|sin nada|sencilla|sin letras)\b/.test(s) &&
    p.textos.length < lisas.length &&
    lisas.length == Pedido.cajas.length
  ) {
    lisas.forEach((c, i) => Object.assign(c, { tipo: p.textos[i] ? 'pers' : 'caja', texto: p.textos[i] || '' }));
    return cierra(
      `Listo, ${p.textos.map((x) => `una dice «${esc(x)}»`).join(', ')} y ${lisas.length - p.textos.length > 1 ? 'las demás van' : 'la otra va'} sin nombre.`,
    );
  }
  if (van.length && van.every(Boolean) && van.length <= sinLlenar.length && !/\b(agrega|suma)/.test(s)) {
    const dichos = p.textos.length
      ? p.textos
      : [...orig.matchAll(/(?<!\p{L})para\s+(\p{Lu}\p{L}+(?:\s+(?:y\s+)?\p{Lu}\p{L}+)*)/gu)]
          .map((m) => m[1])
          .filter((x) => !esLugar(x));
    if (dichos.length == van.length) {
      van.forEach((id, i) => Object.assign(sinLlenar[i], { botella: id, texto: dichos[i] }));
      return cierra(
        van.length > 1
          ? 'Listo, cada caja con su botella y su nombre.'
          : `Listo, la caja lleva ${producto(van[0]).n} y dice «${esc(dichos[0])}».`,
      );
    }
  }
}

/* contestó el nombre que va en la caja, o corrigió el suyo */
function faltaElNombre(c) {
  const { orig, p, s, l, tm, claro } = c;
  let { antes } = c;
  /* se le ofreció cambiar su caja por la personalizada */
  /* se le ofreció ponerle nombre a su caja → «mejor quiero una de esas aparte» */
  if (antes.propone && !p.pregunta && /\b(?:otra|una|1) (?:de esas? )?(?:mas|aparte|adicional|extra)\b/.test(s))
    return agrega(p, [{ ...uno('pers'), textos: p.textos.slice(0, 1) }]);
  if (antes.propone && !l.length && !(p.ciudad || p.nombre || p.direccion || p.cp || p.fecha || p.pregunta)) {
    const si =
      /^(?:(?:si|sip|ok|okay|va|vale|dale|claro|sale|orale|por favor|porfa|cambial[ao]|hazl[ao]|ahorita|ahora|de una vez|ya|ponsel[oa]|adelante|esta bien|perfecto|de acuerdo|me parece|bueno|asi|que si|,)(?: |$))+$/.test(
        s,
      );
    const dice = p.texto || (si && antes.dice);
    if (dice && Pedido.cambiaCaja('pers')) {
      Pedido.cajas.filter((c) => c.tipo == 'pers').pop().texto = dice;
      return cierra(`Listo, ahora es la personalizada y dice «${esc(dice)}».`);
    }
    if (/\b(no|asi)\b/.test(s)) return { t: ['Va, tu caja se queda como está.'], q: ['Ver mi pedido'] };
    if (si || /^(si|ok|va|dale|claro|sale|por favor|si por favor|cambiala)\b/.test(s) || !NO_ES_NOMBRE.test(s))
      Pedido.cambiaCaja('pers');
    if (si) {
      hilo = { texto: true };
      return cierra('Listo, ahora es la personalizada. ¿Qué nombre o letras lleva?');
    }
    antes = { texto: true, pide: antes.pide };
  }
  /* contestó el nombre que va en la caja: «Ana», «para Ana», «Feliz cumpleaños, Ana» */
  const espera = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.texto);
  if (
    espera.length &&
    !l.length &&
    !p.pregunta &&
    !p.texto &&
    /^(?:con |que lleve )?(?:el|los|las|su|sus|mi|mis) (?:nombres?|iniciales|apellidos?)$/.test(s)
  ) {
    hilo = { texto: true, pide: true };
    return { t: ['Va. ¿Cómo va escrito? Dímelo tal como quieres que quede.'], q: [] };
  }
  /* se habló de otra cosa en medio → «Danna Paola mejor» */
  const suelto =
    /^\s*(?:[Mm]ejor\s+)?(\p{Lu}[\p{L}]+(?:\s+(?:de\s+|la\s+|y\s+)*\p{Lu}[\p{L}]+){0,3})(?:\s+mejor)?[.!\s]*$/u.exec(
      orig,
    );
  if (
    espera.length == 1 &&
    suelto &&
    !l.length &&
    !tm.length &&
    !p.ciudad &&
    !p.texto &&
    pareceNombre(suelto[1]) == 'si'
  ) {
    espera[0].texto = suelto[1];
    return cierra(`Listo, la caja dice «${esc(suelto[1])}».`);
  }
  const seLlamaRosa =
    /^\s*(?:(?:para|es|que diga|se llama)\s+)?Rosa(?:\s+[A-ZÁÉÍÓÚÑ]\p{L}+)*[.!\s]*$/u.test(orig) &&
    !Pedido.sinBotella().length;
  if (
    antes.texto &&
    espera.length &&
    (!l.length || seLlamaRosa) &&
    !p.texto &&
    !p.ciudad &&
    !p.fecha &&
    !p.otra &&
    !p.nombre
  ) {
    const { texto: dicho, nota } = limpiaGrabado(
      orig
        .trim()
        .replace(
          /^(?:(?:pues|bueno|ok|si|sí|mira|va)\s*,?\s+)?(?:(?:quiero\s+)?que\s+(?:le\s+)?(?:digan?|lleven?|pongas?|pongan)|dicen|digan|llevan|lleven|p[oó]n(?:gan|ga)?(?:les?)?|es|dice|solo|se\s+llama|el\s+nombre\s+(?:es|de))\s+/i,
          '',
        )
        .replace(
          /^(?:es\s+)?para\s+(?:mi|el|la|un|una|nuestr[ao])\s+\p{L}+(?:\s+(?:que\s+se\s+llama|que\s+es))?\s*,?\s+(?=\p{Lu})/iu,
          '',
        )
        .replace(
          /^(?:y\s+)?(?:(?:la|el)\s+de\s+)?(?:ella|[eé]l|mi\s+\p{Ll}+(?!\s+se)|la\s+otra|el\s+otro|la\s+suya)\s*,?\s+(?:se\s+llama\s+|es\s+|dice\s+|que\s+diga\s+|con\s+)?(?=\p{Lu})/iu,
          '',
        )
        .replace(/^(?:[Pp]ara|[Cc]on|y|e)\s+(?=\p{Lu}|\p{Ll}+$)/u, '')
        .replace(/\s*\n\s*/g, espera.length > 1 ? ', ' : ' ')
        .replace(/[.!]+$/, (fin, i, todo) => (/^(?:\p{Lu}\.)+$/u.test(todo) ? fin : ''))
        .trim(),
    );
    let parece = seLlamaRosa ? 'si' : tm.some((k) => !['regalo', 'fiestas'].includes(k)) ? 'no' : pareceNombre(dicho);
    if (parece == 'duda' && antes.pide && /^\p{Lu}[\p{L}.]+(?: (?:de |la |del |y )*\p{Lu}[\p{L}.]+){0,3}$/u.test(dicho))
      parece = 'si';
    if (parece == 'duda') {
      hilo = antes;
      return { t: [`¿La caja dice «${esc(dicho)}»?`], q: [`Que diga "${dicho}"`, 'No, otra cosa'] };
    }
    if (parece == 'si') {
      if (nota) datos.grabado = nota;
      const partes = espera.length > 1 ? parteNombres(dicho) : [dicho];
      if (partes.length > espera.length) return sobranNombres(partes, espera.length);
      partes.forEach((x, i) => (espera[i].texto = x));
      hilo = { texto: espera.length > partes.length };
      return cierra(partes.length > 1 ? 'Listo, un nombre en cada caja.' : `Listo, la caja dice «${esc(dicho)}».`);
    }
  }
  /* «no, Jorge Luis Pérez»: corrige su nombre */
  const corregido = (orig.match(/^\s*no\s*,?\s+(?:soy\s+|es\s+)?(\p{Lu}\p{L}+(?:\s+\p{Lu}\p{L}+)*)[.\s]*$/u) || [])[1];
  if (antes.nombre && corregido && !p.ciudad) {
    datos.nombre = corregido;
    return cierra(`Corregido: ${esc(corregido)}.`);
  }
}

/* solo dio su nombre, su ciudad o su dirección */
function soloSusDatos(c) {
  const { p, l, tm, antes } = c;
  /* solo dio sus datos */
  const soloDatos =
    !tm.length ||
    ((p.direccion || p.cp) &&
      tm.every((k) => ['entrega', 'humano', 'hola', 'gracias', 'pedido', 'regalo'].includes(k))) ||
    ((p.ciudad || p.nombre) && tm.every((k) => ['hola', 'gracias', 'pedido'].includes(k)));
  if (!l.length && soloDatos && (p.ciudad || p.nombre || p.direccion || p.cp) && !p.fecha) {
    const partes = [
      p.nombre && `mucho gusto, ${esc(p.nombre)}`,
      p.ciudad && !p.varias && `va a ${esc(p.ciudad)}`,
      (p.direccion || p.cp) && 'tu dirección ya va en el pedido',
    ].filter(Boolean);
    hilo = { nombre: !!p.nombre };
    const r = cierra(`Anotado: ${partes.join('; ') || esc(p.ciudad)}.`);
    if (p.varias) r.t.push(DOS_CIUDADES());
    /* quedó pendiente si cambia su caja por la personalizada */
    if (antes.propone && antes.dice && Pedido.cuenta('caja')) {
      hilo = antes;
      r.t.push(
        `¿Y cambio tu caja por la personalizada con «${esc(antes.dice)}»? Son ${$(producto('pers').$ - producto('caja').$)} más.`,
      );
      r.q = ['Sí, cámbiala', 'Déjala así'];
    }
    return r;
  }
}

function sigueElHilo(c) {
  const { p, s, antes } = c;
  c.visto = antes.renglones && antes.renglones.length == 1 && antes.renglones[0];
  const cuenta = otraCuenta(c);
  if (cuenta) return cuenta;
  if (p.pregunta || /\b(cuanto|precio|cuesta|vale)\b/.test(s)) return null;
  /* lleva una Plata y pregunta por la Oro → «cámbiala por esa», «entonces mejor esa» */
  const suya = METAL.filter((k) => Pedido.cuenta(k));
  if (
    c.visto &&
    METAL.includes(c.visto.id) &&
    suya.length == 1 &&
    suya[0] != c.visto.id &&
    !Pedido.cajas.length &&
    /^(?:(?:ok|va|y|no|si|ah|entonces|pues|,) )*(?:(?:mejor )?cambi\w* (?:por|a) (?:esa|ese|esta)s?|mejor (?:dame |quiero |ponme )?(?:esa|ese|esta)s?)(?: mejor)?$/.test(
      s,
    )
  ) {
    const n = Pedido.cuenta(suya[0]);
    Pedido.pon(suya[0], 0);
    Pedido.pon(c.visto.id, n);
    return cierra(`Listo, ${n > 1 ? `son ${n}` : 'ahora es la'} ${producto(c.visto.id).n}.`);
  }
  /* «¿cuánto la caja?» → «mejor cámbialas por Plata»: habla de sus botellas */
  if (c.visto && esCaja(c.visto.id) && c.visto.n == 1 && /\bcambi\w*l[ao]s (?:por|a) @/.test(p.x)) return null;
  /* «borra la que dice Sofía» habla de lo que ya lleva, no de lo que acaba de ver */
  if (Pedido.piezas() && /^(?:(?:ok|va|y|no|mejor|ah|,) )*(?:borra|quita|elimina|cancela|saca)\w*\b/.test(s))
    return null;
  const conNombres = nombresDeCajas(p, antes);
  if (conNombres) return conNombres;
  for (const f of [loQuiere, loQuiereAsi, piezasSinElegir, viendoCajas]) {
    const r = f(c);
    if (r) return r;
  }
  if (!Pedido.piezas()) return null;
  return repartePorNombre(c) || faltaElNombre(c) || soloSusDatos(c) || null;
}
