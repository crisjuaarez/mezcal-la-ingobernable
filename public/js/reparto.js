/* ───────── 7. Reparto: varios nombres para varias cajas ─────────
   Se cuentan los nombres contra las cajas antes de anotar; si no cuadran, se pregunta y no se tira ninguno. */

function nombresDeCajas(p, antes) {
  const pers = Pedido.cajas.filter((c) => c.tipo == 'pers');
  for (const c of pers.filter((k) => k.texto)) {
    const m = new RegExp(
      `(?<!\\p{L})${literal(c.texto)}\\s+(?:que\\s+)?(?:diga|dice|mejor|ahora\\s+diga|sea|va\\s+a\\s+decir|c[aá]mbi\\p{L}+\\s+(?:a|por))\\s*:?\\s+(.+?)[.!\\s]*$`,
      'iu',
    ).exec(p.limpio);
    const { texto } = m ? limpiaGrabado(m[1]) : {};
    if (texto && !/@/.test(p.x.replace(/@texto/g, '')) && pareceNombre(texto) != 'no') {
      const antes_ = c.texto;
      c.texto = texto;
      return cierra(`Listo, la caja ahora dice «${esc(texto)}», ya no «${esc(antes_)}».`);
    }
  }
  if (pers.length < 2 || p.ciudad || p.nombre || p.renglones.some((r) => r.quita)) return null;
  const vacias = pers.filter((c) => !c.texto);
  /* «la primera dice Ana y la segunda Luis», «una que diga Ana y otra Pedro» */
  const dichas = nombresPorCaja(p.limpio, antes.texto);
  if (dichas) {
    const libres = [...(vacias.length ? vacias : pers)];
    const van = dichas.map((d) => (d.i == null ? null : pers[d.i < 0 ? pers.length - 1 : d.i]));
    if (dichas.some((d, k) => d.i != null && !van[k]))
      return sobranNombres(
        dichas.map((d) => d.texto),
        pers.length,
      );
    van.forEach((c) => c && libres.includes(c) && libres.splice(libres.indexOf(c), 1));
    const faltan = van.filter((c) => !c).length;
    if (faltan > libres.length)
      return sobranNombres(
        dichas.map((d) => d.texto),
        pers.length,
      );
    dichas.forEach((d, k) => {
      const c = van[k] || libres.shift();
      c.texto = d.texto;
      if (d.botella) c.botella = d.botella;
    });
    return anotados(dichas.map((d) => d.texto));
  }
  if (p.renglones.length || !(p.textos.length || antes.texto || vacias.length > 1)) return null;
  /* «el mismo nombre en las dos: Los Ruiz» */
  const mismo =
    /\bmism[oa]\b|\bambas\b|\blas (?:dos|tres|\d+)\b|\btodas\b/.test(p.s) && /:\s*(\p{Lu}[^:]{1,38})$/u.exec(p.limpio);
  if (mismo && pareceNombre(mismo[1]) != 'no') {
    const { texto } = limpiaGrabado(mismo[1]);
    (vacias.length ? vacias : pers).forEach((c) => (c.texto = texto));
    return cierra(`Listo, ${pers.length > 2 ? `las ${pers.length}` : 'las dos'} cajas dicen «${esc(texto)}».`);
  }
  /* «los nombres son Ana, Luis y Pedro», «Ana, Beto y Caro» */
  const crudo =
    p.textos.length > 1
      ? p.textos
      : parteNombres(
          (p.texto || p.limpio)
            .replace(
              /^(?:[^:]{0,40}\bnombres?\b[^:]{0,20}:\s*)?(?:con\s+)?(?:los\s+)?(?:nombres?(?:\s+(?:son|de))?|para|que\s+digan|digan|son|ponles|gr[aá]bales)\s*:?\s+/iu,
              '',
            )
            .replace(/[.!]+$/, ''),
        );
  const nombres = crudo.map((x) => limpiaGrabado(x).texto).filter(Boolean);
  if (nombres.length < 2 || (p.todas && /\btodas\b/.test(p.s)) || nombres.some((x) => pareceNombre(x) == 'no'))
    return null;
  if (
    !p.textos.length &&
    !antes.texto &&
    !(nombres.length == vacias.length && nombres.every((x) => pareceNombre(x) == 'si'))
  )
    return null;
  if (nombres.length > (vacias.length || pers.length)) return sobranNombres(nombres, vacias.length || pers.length);
  nombres.forEach((x, i) => ((vacias.length ? vacias : pers)[i].texto = x));
  return anotados(nombres);
}
/* «3 cajas personalizadas: una que diga Mamá, otra Papá y otra Abuelo, la de mamá con oro rosa y las demás con plata» */
function cajasConNombre(p) {
  const pers = p.renglones.filter((r) => r.id == 'pers' && !r.quita);
  if (!pers.length || p.pregunta || p.renglones.some((r) => r.quita || r.id == 'caja')) return null;
  /* ya se leyó completo, con el nombre y la botella de cada una */
  if (
    p.renglones.length > 1 &&
    !/\b(?:demas|resto|otras)\b/.test(p.s) &&
    pers.every((r) => r.textos.length == r.n && r.botellas.length == r.n)
  )
    return null;
  const m = /^([^:,;.]*?(?:cajas|estuches|personalizad[ao]s)[^:,;.]*)[:,;.]\s*([\s\S]+)$/i.exec(p.limpio);
  if (!m) return null;
  const dicho = interpreta(m[1]).renglones,
    cabeza = dicho.filter((r) => esCaja(r.id)),
    aparte = dicho.filter((r) => !esCaja(r.id));
  if (cabeza.length != 1 || cabeza[0].n < 2 || aparte.some((r) => !r.claro || r.quita)) return null;
  /* después de los nombres pide otras cosas: no se pueden perder */
  if (pers.length > 1) return null;
  const { n, botellas } = cabeza[0];
  let cola = m[2];
  const ed = (x) => (/rosa/i.test(x) ? 'rosa' : x.toLowerCase());
  const deQuien = [];
  let demas = null;
  const M_ = '(oro\\s+rosa|oro|plata|rosa)(?!\\p{L})';
  cola = cola
    .replace(
      new RegExp(
        `[\\s,;]*(?:y\\s+)?la\\s+de\\s+([\\p{L} ]{2,30}?)\\s+(?:con|de|en|que\\s+lleve)\\s+(?:la\\s+)?${M_}`,
        'giu',
      ),
      (_, q, b) => {
        deQuien.push([limpia(q), ed(b)]);
        return '';
      },
    )
    .replace(
      new RegExp(
        `[\\s,;]*(?:y\\s+)?(?:las\\s+dem[aá]s|las\\s+otras(?:\\s+dos)?|la\\s+otra|el\\s+resto|todas|ambas|las\\s+(?:dos|tres|cuatro))\\s+(?:con|de|en)\\s+(?:la\\s+)?${M_}`,
        'iu',
      ),
      (_, b) => {
        demas = ed(b);
        return '';
      },
    );
  if (RE_OTRA_COSA.test(cola)) return null;
  const pares = nombresConBotella(cola);
  /* «…con oro, Ana y Luis» */
  const seguidos = parteNombres(
    cola
      .replace(/(?<=\p{L}{3})[.!\s]+$/u, '')
      .replace(/^\s*(?:para|con\s+los\s+nombres(?:\s+de)?|que\s+digan|los\s+nombres\s+son)\s*:?\s+/i, ''),
  );
  const lista_ =
    seguidos.length > 1 && seguidos.every((x) => pareceNombre(x) == 'si')
      ? seguidos.map((texto) => ({ i: null, texto, botella: null }))
      : null;
  const dichas = nombresPorCaja(' ' + cola) || (pares.length > 1 ? pares : null) || lista_;
  if (dichas && dichas.length > n) {
    /* más nombres que cajas: agrega las que pidió y pregunta por los que sobran */
    Pedido.pon('pers', Pedido.cuenta('pers') + n);
    Pedido.cajas.slice(-n).forEach((c, i) => (c.botella = botellas[i] || demas || null));
    return sobranNombres(
      dichas.map((d) => d.texto),
      n,
    );
  }
  if (!dichas || dichas.length != n) return null;
  if (dichas.some((d) => d.i != null)) dichas.sort((a, b) => (a.i < 0 ? 99 : a.i) - (b.i < 0 ? 99 : b.i));
  const cajas = dichas.map((d, i) => ({
    texto: d.texto,
    botella: (deQuien.find(([q]) => q == limpia(d.texto)) || [])[1] || d.botella || demas || botellas[i] || null,
  }));
  const nuevo = !Pedido.piezas(),
    sueltas = aparte.length ? Pedido.aplica({ ...p, renglones: aparte, otra: 0, texto: '' }) : [];
  Pedido.pon('pers', Pedido.cuenta('pers') + n);
  Pedido.cajas.slice(-n).forEach((c, i) => Object.assign(c, cajas[i]));
  return tarjetaPedido(
    [
      ...sueltas,
      `Agregué ${n} × ${producto('pers').n}: ${juntaY(cajas.map((c) => `«${c.texto}»${c.botella ? ` con ${producto(c.botella).n}` : ''}`))}.`,
    ],
    p,
    [],
    nuevo,
  );
}
const juntaY = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`);
function anotados(nombres) {
  const faltan = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.texto).length;
  hilo = { texto: faltan > 0 };
  const r = cierra(
    nombres.length == 1
      ? `Listo, la caja dice «${esc(nombres[0])}».`
      : `Listo, un nombre en cada caja: ${juntaY(nombres.map((x) => `«${esc(x)}»`))}.`,
  );
  if (nombres.length == 1 && !faltan) hilo = { caja: nombres[0] };
  if (faltan) r.t.push(faltan > 1 ? `Faltan los nombres de ${faltan} cajas.` : 'Falta el nombre de una caja.');
  return r;
}
/* más nombres que cajas: no se tira ninguno, se pregunta */
function sobranNombres(nombres, caben) {
  const mas = nombres.length - caben;
  hilo = { texto: true };
  return {
    t: [
      `Me diste ${nombres.length} nombres (${juntaY(nombres.map(esc))}) y ${caben > 1 ? `hay ${caben} cajas` : 'hay una caja'} para ponerlos. ¿Agrego ${mas > 1 ? `${mas} cajas` : 'una caja'} o los escribes abajo como van?`,
    ],
    c: ['pedido'],
    q: [`Agrega ${mas} ${mas > 1 ? 'cajas personalizadas' : 'caja personalizada'}`],
  };
}

/* una caja personalizada por nombre: se propone con precio y se agrega con un «sí» */
function proponCajas(nombres) {
  const n = nombres.length,
    orden = `${n} cajas personalizadas: ${juntaY(nombres)}`;
  hilo = { orden, cajas: n };
  return {
    t: [
      `Serían ${n} cajas personalizadas, una para cada quien: ${juntaY(nombres.map((x) => `«${esc(x)}»`))}. A ${px(producto('pers'))} cada una, con envío, son <b>${$(producto('pers').$ * n + N.envio)}</b>. ¿Las agrego?`,
    ],
    c: ['regalo'],
    q: [`Quiero ${orden}`, 'Mejor sin nombre'],
  };
}
