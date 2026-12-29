/* ───────── 7. Cuentas: tarjeta del pedido, cotizaciones y preguntas de «cuánto» ─────────
   Lo que dice cuánto es, lo que pide confirmar y la tarjeta con la que se contesta cada cambio. */

const conEnvio = () =>
  datos.exterior
    ? `sin contar el envío a ${esc(datos.exterior)}, es <b>${$(Pedido.subtotal())}</b>.`
    : `con envío${datos.ciudad && !/ y /.test(datos.ciudad) ? ` a ${esc(datos.ciudad)}` : ''}, es <b>${$(Pedido.total())}</b>.`;
const cierra = (dicho) => ({ t: [`${dicho} El total de tu pedido, ${conEnvio()}`], c: ['pedido'], q: [] });
const agrega = (p, renglones) => {
  /* lo que dijo que va grabado no se pierde: «ok va, con Oro Rosa y que diga Abril» */
  const [caja, ...mas] = renglones.filter((r) => esCaja(r.id) && !r.quita);
  if (p.textos.length == 1 && caja && !mas.length && caja.n == 1 && !(caja.textos || []).length)
    renglones = renglones.map((r) => (r == caja ? { ...r, id: 'pers', textos: p.textos } : r));
  const nuevo = !Pedido.piezas();
  return tarjetaPedido(Pedido.aplica({ ...p, renglones, otra: 0 }), p, [], nuevo);
};

const DOS_CIUDADES = () =>
  `Van a más de una ciudad y el total trae un solo envío de ${$(N.envio)}. Confirma por WhatsApp cuánto sería: ${dato('variosEnvios', 'costo con varios destinos')}.`;

const NO_EXISTE = (f) => `El ${esc(f)} no existe. Dime otra fecha y la anoto.`;
/* ── respuesta con la tarjeta del pedido y lo que falta por decir ── */
function tarjetaPedido(hechos, p, tm = [], nuevo = false) {
  if (!hechos.length) return null;
  if (!Pedido.piezas())
    return {
      t: [hechos.map(esc).join(' '), /vacío/.test(hechos.join()) ? '' : 'Tu pedido quedó vacío.'],
      c: ['precios'],
    };
  /* «Agregué 2 × Plata. Agregué 2 × Oro.» → «Agregué 2 × Plata y 2 × Oro.» */
  if (hechos.length > 1 && hechos.every((h) => /^Agregué .+\.$/.test(h)))
    hechos = [`Agregué ${juntaY(hechos.map((h) => h.slice(8, -1)))}.`];
  const t = [`${hechos.map(esc).join(' ')} ${nuevo ? 'En total' : 'El total de tu pedido'}, ${conEnvio()}`];
  const sinBot = Pedido.sinBotella().length,
    sinTexto = Pedido.cajas.filter((c) => c.tipo == 'pers' && !c.texto).length;
  if (sinBot && sinTexto == 1 && Pedido.cajas.length == 1)
    t.push('¿Qué nombre lleva la caja y con qué botella? Por ejemplo: «Roberto, con Oro».');
  else if (sinBot) t.push(`¿Qué botella quieres en ${sinBot > 1 ? 'cada' : 'la'} caja? Elígela aquí abajo.`);
  else if (sinTexto)
    t.push(`¿Qué nombre o letras ${sinTexto > 1 ? 'llevan las cajas' : 'lleva la caja'}? Escríbelo abajo.`);
  hilo = { texto: sinTexto > 0, sueltas: p.faltan || 0 };
  /* «3 cajas para Ana, Luis y Pedro»: ¿las quiere con el nombre? */
  if (p.paraQuien && Pedido.cuenta('caja') && !Pedido.cuenta('pers'))
    t.push(
      `Si quieres que ${Pedido.cuenta('caja') > 1 ? 'cada caja' : 'la caja'} diga el nombre, es la personalizada: ${px(producto('pers'))}.`,
    );
  if (p.faltan)
    t.push(
      `¿Y ${p.faltan > 1 ? `las ${p.faltan} botellas sueltas` : 'la botella suelta'}? Hay Plata, Oro 24K y Oro Rosa.`,
    );
  if (p.fecha) t.push(alcanza(p.fecha, p.s));
  if (p.noExiste) t.push(NO_EXISTE(p.noExiste));
  if (datos.exterior && !tm.includes('exterior')) t.push(...R.exterior().t);
  if (p.varias) t.push(DOS_CIUDADES());
  if (Pedido.piezas() > 5)
    t.push(`Por ser varias piezas, confirma el costo de envío y el mayoreo: ${dato('mayoreo', 'precio por volumen')}.`);
  const extra = tm.find(
    (k) =>
      DUROS.includes(k) &&
      !['cual', 'maguey', 'diferencia', 'cajas_dif', 'caja_o_botella', 'dos_en_caja', 'mayoreo'].includes(k),
  );
  if (extra) t.push(...R[extra](p.st, p).t);
  else if (tm.includes('entrega') && !p.fecha && /\b(tarda\w*|llega\w*|cuantos dias|cuando)\b/.test(p.s))
    t.push(`La entrega tarda ${dato('entrega', 'días de entrega')}.`);
  return { t, c: ['pedido'], q: sinBot ? METAL.map((k) => 'Con ' + producto(k).n) : [] };
}
/* después de una queja, lo que no se entiende sigue siendo de la queja */
const sigueQueja = () => {
  hilo = { queja: true };
  return {
    t: [`Eso te lo resuelve una persona del equipo, no yo: <b>${N.waTxt}</b>. El mensaje ya lleva lo que me contaste.`],
    c: ['caso'],
  };
};
/* parece que sí lo quiere, pero no quedó claro: se confirma a un toque, nunca se agrega solo */
const confirmaPieza = (renglones) => {
  const que = comoOrden(renglones);
  return { t: [`¿Agrego ${esc(que)} a tu pedido?`], q: [`Sí, agrega ${que}`, 'No, solo preguntaba'] };
};
/* con estas palabras cuenta algo, compara o lo está pensando: se pregunta antes de anotar */
const LO_CUENTA =
  /\b(?:no|nunca|tampoco|ni|si|sin|cuant[oa]s?|cual\w*|como|compro|compraron|compre|compramos|pidio|pidieron|pedi|encargo|encargaron|regalo(?! (?:con|de|y|para))|regalaron|trajo|trajeron|traje|dio|dieron|prob\w*|tom[eoa]\w*|vi|vimos|vio|tienen?|tengo|tenia|habia|era|eran|fue|iban?|gust\w*|parec\w*|creo|quiza\w*|tal vez|a lo mejor|luego|despues|manana|otro dia|pens\w*|piens\w*|dud\w*|fotos?|ver|ensen\w*|muestr\w*|mejor|entre|o|cambi\w*|quit\w*|cancel\w*|menos|igual\w*|recib\w*|lleg\w*|cobr\w*|deb\w*|pagu?\w*|deposit\w*|vend\w*)\b/;
/* menciona un producto, pero no lo pide: «mi vecino compró 2 de oro», «una foto de la caja» */
function platicaDeProducto(p, tm, antes) {
  const vistos = p.renglones.filter((r, i, l) => !r.quita && l.findIndex((q) => q.id == r.id) == i);
  const temas = tm.filter((k) => !['regalo', 'gracias', 'hola', 'pedido', 'humano'].includes(k));
  if (temas.length) return porTema(temas, p);
  if (!vistos.length) return R.nada(p.st, p);
  hilo = { renglones: vistos.map((r) => ({ ...r, claro: true })) };
  if (vistos.some((r) => r.claro) && PIDE.test(p.s)) {
    /* lo pide con todas sus letras y nada lo contradice: se anota, y se puede deshacer */
    if (!p.pregunta && !p.sueltas && p.renglones.every((r) => r.claro && !r.quita) && !LO_CUENTA.test(p.s))
      return tarjetaPedido(Pedido.aplica({ ...p, renglones: p.renglones }), p, tm, !Pedido.piezas());
    return confirmaPieza(vistos);
  }
  if (vistos.some((r) => r.claro))
    return {
      t: [
        `Por si solo me platicabas, no agregué nada. ${vistos.map((r) => `${r.n} × ${producto(r.id).n}: ${px(producto(r.id), r.n)}`).join(', ')}.`,
      ],
      q: [`Quiero ${vistos.map((r) => `${r.n} ${producto(r.id).n}`).join(' y ')}`, ...verPedido()].slice(0, 3),
    };
  return {
    t: vistos.map((r) => `<b>${producto(r.id).n}</b>: ${px(producto(r.id))}. ${producto(r.id).d}`),
    q: vistos.map((r) => `Quiero una ${producto(r.id).n}`).slice(0, 3),
  };
}
/* no se entendió el cambio: el pedido no se toca */
const preguntaCambio = () => ({
  t: [
    'No te quiero cambiar lo que no es, así que tu pedido sigue igual. Ajústalo aquí con + y −, o dímelo así: «quita 1 Oro», «cambia 1 Oro por Plata».',
  ],
  c: ['pedido'],
});
/* «¿cuánto queda si quito la Plata?», «¿cuánto sería sin la Plata?»: hace la cuenta y regresa el pedido como estaba */
function hipotesis(orig, p) {
  if (!Pedido.piezas() || !/\b(cuanto|cuantos|total|precio|en que (queda|sale))\b|^y (si|sin)\b/.test(p.s)) return null;
  const HAGO = {
    quit: 'Quita',
    sac: 'Quita',
    cambi: 'Cambia',
    agreg: 'Agrega',
    sum: 'Agrega',
    pong: 'Agrega',
    pon: 'Agrega',
    anad: 'Agrega',
    añad: 'Agrega',
  };
  let orden;
  if (
    /\bsi (?:le |les |la |lo |las |los |mejor |ya |caja )*(pong\w*|agreg\w*|personali\w*|llev\w*|quiero) ?(con )?(un |el |su |mi )?(nombre|letras|iniciales)?\b/.test(
      p.s,
    ) &&
    /nombre|letras|iniciales|personali/.test(p.s) &&
    Pedido.cuenta('caja')
  )
    orden = /\b(?:todas|las (?:dos|tres|cajas)|cada una)\b/.test(p.s)
      ? 'Cambia las cajas por personalizadas'
      : 'Cambia la caja por personalizada';
  if (Pedido.cuenta('pers') && /\b(quit\w*|sin|sac\w*) (el |su |las )?(nombre|letras|iniciales)\b/.test(p.s))
    orden = 'Cambia la caja personalizada por caja de regalo';
  const cuantos =
    !/@/.test(p.x) &&
    (numeros(p.s)
      .replace(/ +/g, ' ')
      .match(/\b(?:si (?:son|fueran|mejor|llevo|quiero|pido)|por|con) (?:solo |nomas |nada mas )?(\d{1,2})\b/) ||
      [])[1];
  if (!orden && cuantos && N.prod.filter((q) => Pedido.cuenta(q.id)).length == 1) orden = `Que sean ${cuantos}`;
  const si =
    !orden &&
    /(?<!\p{L})si\s+(?:(?:le|la|lo|me|les)\s+)*(quit|sac|cambi|agreg|sum|pong|pon|a[ñn]ad)\p{L}*\s+(.+)$/iu.exec(orig);
  if (si) orden = `${HAGO[si[1].toLowerCase()]} ${si[2]}`;
  else if (!orden && /\bsin (?:(?:la|el|las|los) )?(?:\d+ )?@/.test(p.x))
    orden = `Quita ${/(?<!\p{L})sin\s+(.+)$/iu.exec(orig)[1]}`;
  else if (!orden && /\bcon otr[ao]s?\b/.test(p.s))
    orden = `Agrega ${/(?<!\p{L})con\s+(otr[ao]s?.*)$/iu.exec(orig)[1]}`;
  if (!orden) return null;
  orden = orden
    .replace(/,?\s*(?:(?:y\s+)?(?:en\s+)?cu[aá]nto|qu[eé]\s+total).*$/iu, '')
    .replace(/[?¿!.\s]+$/, '')
    .replace(/\botra(s?)\b/iu, (_, s) => (s ? 'otras' : 'una'))
    .trim();
  const foto = Pedido.foto(),
    q = interpreta(orden);
  let hizo = cambia(q, orden);
  if (!hizo && (q.renglones.length || q.otra)) hizo = Pedido.aplica(q);
  const total = Pedido.total(),
    queda = Pedido.resumen().map((r) => `${r.n} × ${r.nombre}`),
    piezas = Pedido.piezas();
  Pedido.restaura(foto);
  if (!Array.isArray(hizo) || !hizo.length) return null;
  return {
    t: [
      piezas
        ? `Quedaría en <b>${$(total)}</b> con envío: ${queda.join(' y ')}. Por ahora tu pedido sigue igual.`
        : 'Sin eso no te queda nada en el pedido. Por ahora sigue igual.',
    ],
    q: [orden, 'Déjalo así'],
    orden,
  };
}
/* lo cotizado, dicho como pedido: «Quiero 40 Caja personalizada con Oro Rosa que diga "Diego & Valeria"» */
const comoOrden = (l) =>
  l
    .map((r) => {
      const con = [...new Set(r.botellas || [])],
        dice = [...new Set(r.textos || [])];
      return `${r.n} ${enPlural(r.id, r.n)}${con.length == 1 && con[0] ? ` con ${producto(con[0]).n}` : ''}${dice.length == 1 ? ` que diga "${dice[0]}"` : ''}`;
    })
    .join(' y ');
/* precio de algo concreto, sin tocar el pedido */
function cotiza(p) {
  if (p.renglones.every((r) => r.quita)) return Pedido.piezas() ? R.pedido() : R.precios(p.st, p);
  /* cotizó 2 Plata → «¿y con una caja extra?»: se suma a lo que ya cotizó */
  const suma =
    p.antes &&
    p.antes.cotizo &&
    !Pedido.piezas() &&
    /\b(?:extra|adicional|ademas|tambien|aparte|sumando\w*|agreg\w*)\b/.test(p.s || '');
  const l = [...(suma ? p.antes.renglones : []), ...p.renglones.filter((r) => !r.quita)],
    sub = l.reduce((a, r) => a + r.n * producto(r.id).$, 0);
  const solo = l.length == 1 && l[0].n == 1;
  hilo = { renglones: l.map((r) => ({ ...r, claro: true })), cotizo: true };
  return {
    t: [
      solo
        ? `<b>${producto(l[0].id).n}</b>: ${px(producto(l[0].id))}. ${l[0].textos && l[0].textos[0] ? `Diría «${esc(l[0].textos[0])}». ` : ''}${producto(l[0].id).d}`
        : lista(
            ...l.map((r) => {
              const con = [...new Set(r.botellas || [])],
                dice = [...new Set(r.textos || [])];
              return `${r.n} × ${producto(r.id).n}${con.length == 1 && con[0] ? ` con ${producto(con[0]).n}` : ''}${dice.length == 1 ? `, «${esc(dice[0])}»` : ''}: ${px(producto(r.id), r.n)}`;
            }),
          ),
      Pedido.piezas()
        ? `Sumado a lo que ya llevas, con envío: <b>${$(Pedido.total() + sub)}</b>.`
        : `Con envío${(p.ciudad || datos.ciudad) && !/ y /.test(p.ciudad || datos.ciudad) ? ` a ${esc(p.ciudad || datos.ciudad)}` : ' a todo México'} (${$(N.envio)}): <b>${$(sub + N.envio)}</b>.`,
    ],
    q: [`Quiero ${comoOrden(l)}`, '¿Cómo se paga?'],
  };
}
/* «¿cuánto por 5?», sin decir de cuál */
function cuentaDeVarias(p, antes) {
  /* vio la Plata y la Rosa → «¿cuánto por las dos?» */
  const vistas = antes.renglones || [];
  if (vistas.length == 2 && /\bcuanto\b.*\b(?:l[ao]s 2|ambas)$/.test(numeros(p.s).replace(/ +/g, ' ').trim()))
    return cotiza({ ...p, renglones: vistas });
  const m = p.x.match(
    /\b(?:por|de|son|llevo|compro|quiero|serian|fueran|pido|mand\w*|envi\w*) (?:l[ao]s )?(\d{1,2})(?: botellas?| piezas?)?(?: de es[ao]s)?(?: a)?$|^y (\d{1,2})$/,
  );
  const n = m && +(m[1] || m[2]);
  if (
    !n ||
    n < 2 ||
    n > TOPE ||
    p.renglones.length ||
    Pedido.piezas() ||
    !/\bcuanto|\bprecio|^y (?:si |por |de )?/.test(p.s) ||
    /personas|invitados|caja/.test(p.s)
  )
    return null;
  if (antes.renglones && antes.renglones.length == 1 && METAL.includes(antes.renglones[0].id))
    return cotiza({ ...p, renglones: [uno(antes.renglones[0].id, n)] });
  hilo = { sueltas: n };
  return {
    t: [
      `${n} botellas, ya con ${$(N.envio)} de envío:`,
      lista(...METAL.map((k) => `<b>${producto(k).n}</b>: ${$(producto(k).$ * n + N.envio)}`)),
    ],
    q: METAL.map((k) => `${n} ${producto(k).n}`),
  };
}
/* «tengo 2000 pesos», «$900», «¿qué me alcanza con 1,500?» */
function presupuesto(p) {
  const s = numeros(p.s).replace(/ +/g, ' ');
  const igual = +(s.match(/(?:\bde |\$ ?)(\d{3,4})\b/) || [])[1];
  const mismos = N.prod.filter((q) => q.$ == igual);
  if (mismos.length > 1 && !/alcanza|presupuesto|tengo/.test(s)) {
    const n = (p.antes && p.antes.sueltas) || 1; // «me das 3» → «de la de 900»
    hilo = { sueltas: n };
    return {
      t: [`De ${$(igual)} hay ${mismos.length}. ¿Cuál quieres?`],
      c: ['precios'],
      q: mismos.map((q) => `Quiero ${n > 1 ? n : 'una'} ${q.n}`),
    };
  }
  const tope = +(s.match(/\balgo de (\d{3,6})\b/) ||
    s.match(/^(?:y )?(?:con|tengo|traigo|solo tengo|si tengo) (\d{3,6})\b(?! (?:botell|caja|pieza|anos))/) ||
    s.match(/\$ ?(\d{3,6})\b/) ||
    s.match(/\b(\d{3,6}) pesos\b/) ||
    (/alcanza|presupuesto|menos de|maximo|hasta/.test(s) && s.match(/\b(\d{3,6})\b/)) ||
    [])[1];
  if (!tope) return null;
  const caben = N.prod.filter((q) => q.$ + N.envio <= tope);
  if (!caben.length)
    return {
      t: [`Lo de menor precio es la <b>Plata, ${px(producto('plata'))}</b>, más ${$(N.envio)} de envío.`],
      q: ['¿Cuánto cuesta?'],
    };
  if (caben.length == 1) hilo = { renglones: [uno(caben[0].id)], cotizo: true };
  /* → «la segunda opción» */
  if (caben.length > 1)
    hilo = { opciones: caben.map((q) => [uno(q.id, Math.min(TOPE, Math.floor((tope - N.envio) / q.$)))]) };
  return {
    t: [
      `Con ${$(tope)}, ya con envío, te alcanza para:`,
      lista(
        ...caben.map((q) => {
          const n = Math.min(TOPE, Math.floor((tope - N.envio) / q.$));
          return `${n} × <b>${q.n}</b>: ${$(n * q.$ + N.envio)}`;
        }),
      ),
    ],
    ...(tope >= producto('caja').$ && tope < producto('caja').$ + N.envio
      ? { d: [`La caja de regalo cuesta ${px(producto('caja'))} y con envío son ${$(producto('caja').$ + N.envio)}.`] }
      : {}),
    q: caben.slice(0, 3).map((q) => `Quiero una ${q.n}`),
  };
}
