/* ───────── 4. Pedido: el modelo, sin interfaz ─────────
   Guarda botellas sueltas y cajas; cada caja lleva su propia botella y su propio texto.
   `aplica()` recibe lo que entendió interprete.js y devuelve frases con lo que cambió. */

const producto = (id) => N.prod.find((p) => p.id == id);
const esCaja = (id) => id == 'caja' || id == 'pers';
/* la botella va suelta, no dentro de una caja que ya pidió */
const APARTE =
  /\b(agrega\w*|suma\w*|anade\w*|aparte|tambien|ademas|suelt[ao]s?|extra|mas|sin caja)\b|^y (una?|\d+|dos|tres) botellas?\b/;
const TOPE = 99; // piezas por renglón; arriba de eso se cotiza por WhatsApp

/* ── el pedido ── */
/* lo que cabe escribir; cuántas letras caben en la placa lo confirma la marca */
const LETRAS = 140;
const Pedido = (() => {
  let botellas, cajas, ultimo;
  const vacia = () => {
    botellas = { plata: 0, oro: 0, rosa: 0 };
    cajas = [];
    ultimo = null;
  };
  vacia();
  const cuenta = (id) => (esCaja(id) ? cajas.filter((c) => c.tipo == id).length : botellas[id]);
  const piezas = () => N.prod.reduce((a, p) => a + cuenta(p.id), 0);
  const subtotal = () => N.prod.reduce((a, p) => a + cuenta(p.id) * p.$, 0);
  const total = () => subtotal() + N.envio;
  const mete = (tipo, n, botella = null, texto = '') => {
    for (let i = 0; i < n && cuenta(tipo) < TOPE; i++) cajas.push({ tipo, botella, texto });
  };
  /* al bajar la cantidad se van primero las cajas sin llenar, y de esas la última */
  const saca = (tipo, n, botella) => {
    for (let i = 0; i < n; i++) {
      const van = cajas.filter((c) => c.tipo == tipo && (!botella || c.botella == botella));
      if (!van.length) return;
      const peso = (c) => (c.botella ? 1 : 0) + (c.texto ? 2 : 0);
      cajas.splice(cajas.indexOf(van.reduce((a, c) => (peso(c) <= peso(a) ? c : a))), 1);
    }
  };
  const pon = (id, n) => {
    n = Math.min(TOPE, Math.max(0, n));
    if (esCaja(id)) {
      const hay = cuenta(id);
      /* doce iguales → «que sean 15»: las tres nuevas también */
      const suyas = cajas.filter((c) => c.tipo == id),
        [una] = suyas,
        iguales = hay > 1 && una.botella && suyas.every((c) => c.botella == una.botella && c.texto == una.texto);
      if (n <= hay) saca(id, hay - n);
      else for (let i = hay; i < n; i++) iguales ? mete(id, 1, una.botella, una.texto || '') : mete(id, 1);
    } else botellas[id] = n;
    if (n) ultimo = id;
  };
  const sinBotella = () => cajas.filter((c) => !c.botella);

  const diceCuales = ({ renglones: l, s }) =>
    l.length > 1 &&
    l.every((r) => esCaja(r.id) && !r.quita && !r.mas) &&
    l.reduce((a, r) => a + r.n, 0) == cajas.length &&
    cajas.every((c) => !c.botella && !c.texto) &&
    !APARTE.test(s);

  /* aplica lo interpretado y devuelve frases con lo que cambió */
  function aplica(p) {
    const hechos = [],
      sumadas = {},
      di = (n, id) => `${n} × ${producto(id).n}`;
    if (p.otra) {
      if (!ultimo) return [];
      if (esCaja(ultimo)) {
        const c = cajas.filter((k) => k.tipo == ultimo).pop();
        mete(ultimo, p.otra, c && c.botella, ultimo == 'pers' ? p.texto || '' : '');
      } else pon(ultimo, botellas[ultimo] + p.otra);
      return [`Agregué ${di(p.otra, ultimo)}.`];
    }
    if (p.texto && !p.renglones.length) {
      const c = cajas.filter((k) => k.tipo == 'pers');
      if (p.todas && c.length > 1) {
        c.forEach((k) => (k.texto = p.texto));
        return [`Listo, las ${c.length} cajas dicen «${p.texto}».`];
      }
      const cual = c.find((k) => !k.texto) || c[c.length - 1];
      if (cual) {
        cual.texto = p.texto;
        return [`Listo, la caja dice «${p.texto}».`];
      }
      return [];
    }
    /* contestó cuál botella va en la caja: «con plata», «la oro» */
    const solo = p.renglones[0];
    if (
      p.renglones.length == 1 &&
      METAL.includes(solo.id) &&
      !solo.claro &&
      !solo.mas &&
      !solo.quita &&
      sinBotella().length &&
      !/\b(quiero|agrega\w*|suma\w*)\b/.test(p.s)
    ) {
      const l = /\btod[ao]s\b/.test(p.s) ? cajas : sinBotella();
      l.forEach((c) => (c.botella = solo.id));
      return [`Listo, ${l.length > 1 ? 'las cajas van' : 'la caja va'} con la ${producto(solo.id).n}.`];
    }
    /* ya pidió cajas y ahora dice las botellas: «una de oro y una de plata», «2 oro y 2 rosa», «quiero la de oro» */
    const huecos = sinBotella(),
      van = p.renglones.flatMap((r) =>
        METAL.includes(r.id) && !r.quita && !r.mas ? Array(Math.min(r.n, TOPE)).fill(r.id) : [null],
      );
    if (van.length && van.length <= huecos.length && van.every(Boolean) && !APARTE.test(p.s)) {
      van.forEach((id, i) => (huecos[i].botella = id));
      const cuantas = METAL.filter((id) => van.includes(id)).map((id) => ({
        id,
        n: van.filter((v) => v == id).length,
      }));
      if (cuantas.length == 1)
        return [
          `Listo, ${van.length > 1 ? `${van.length} cajas van` : huecos.length > 1 ? 'una caja va' : 'la caja va'} con la ${producto(van[0]).n}.`,
        ];
      return [`Listo, tus cajas: ${cuantas.map((c) => `${c.n} con ${producto(c.id).n}`).join(' y ')}.`];
    }
    /* pidió «2 cajas» y ahora dice cuáles: «una personalizada y una normal» */
    if (diceCuales(p)) {
      cajas = p.renglones.flatMap((r) =>
        Array(r.n)
          .fill(0)
          .map((_, i) => ({ tipo: r.id, botella: r.botellas[i] || null, texto: r.textos[i] || '' })),
      );
      return [
        `Listo, tus cajas: ${p.renglones.map((r) => `${r.n} ${r.id == 'pers' ? 'con nombre' : 'sin nombre'}`).join(' y ')}.`,
      ];
    }
    for (const r of p.renglones) {
      if (r.quita) {
        const hay = cuenta(r.id),
          n = r.claro ? Math.min(r.n, hay) : hay;
        if (!hay) continue;
        esCaja(r.id) ? saca(r.id, n) : pon(r.id, hay - n);
        hechos.push(`Quité ${di(n, r.id)}.`);
      } else if (!esCaja(r.id)) {
        const hay = botellas[r.id],
          antes = p.renglones.slice(0, p.renglones.indexOf(r)).some((q) => q.id == r.id && !q.quita);
        const suma = r.mas || antes || !r.claro;
        const n = suma ? hay + r.n : r.n;
        if (n > TOPE) {
          pon(r.id, TOPE);
          hechos.push(
            `Aquí caben hasta ${TOPE} de cada una: quedan ${di(TOPE, r.id)}. Si quieres más, se cotiza por WhatsApp.`,
          );
          continue;
        }
        pon(r.id, n);
        if (antes && sumadas[r.id]) {
          hechos[hechos.indexOf(`Agregué ${di(sumadas[r.id], r.id)}.`)] =
            `Agregué ${di((sumadas[r.id] += r.n), r.id)}.`;
          continue;
        }
        if (!hay || suma) sumadas[r.id] = r.n;
        hechos.push(
          hay && !suma
            ? hay == n
              ? `Ya llevabas ${di(n, r.id)}.`
              : `Quedan ${di(n, r.id)}, en lugar de ${hay}.`
            : `Agregué ${di(r.n, r.id)}.`,
        );
      } else {
        const vacias = cajas.filter((c) => c.tipo == r.id && !c.botella);
        if (!r.claro && !r.mas && vacias.length && r.botellas.length) {
          vacias.forEach((c, i) => {
            c.botella = r.botellas[i] || r.botellas[0];
            if (r.textos[i]) c.texto = r.textos[i];
          });
          hechos.push(
            `Listo, ${vacias.length > 1 ? 'las cajas van' : 'la caja va'} con la ${producto(r.botellas[0]).n}.`,
          );
        } else {
          /* «otra igual, pero en caja» */
          const misma = /\bigual\b/.test(p.s) && METAL.includes(ultimo) ? ultimo : null;
          for (let i = 0; i < r.n; i++) mete(r.id, 1, r.botellas[i] || misma, r.textos[i] || '');
          /* dos renglones de la misma caja se cuentan juntos */
          if (sumadas[r.id]) hechos.splice(hechos.indexOf(`Agregué ${di(sumadas[r.id], r.id)}.`), 1);
          sumadas[r.id] = (sumadas[r.id] || 0) + r.n;
          hechos.push(`Agregué ${di(sumadas[r.id], r.id)}.`);
        }
        ultimo = r.id;
      }
    }
    /* lo que se va a grabar se repite en palabras: es lo que no se puede corregir después */
    const dicen = p.renglones.filter((r) => r.id == 'pers' && !r.quita).flatMap((r) => r.textos.filter(Boolean));
    const k = hechos.indexOf(`Agregué ${di(sumadas.pers, 'pers')}.`);
    if (k >= 0 && dicen.length && dicen.length < 7)
      hechos[k] = `Agregué ${di(sumadas.pers, 'pers')} (${juntaY([...new Set(dicen)].map((x) => `«${x}»`))}).`;
    return hechos;
  }

  /* cambios sobre lo que ya está, sin sumar piezas */
  const cambiaCaja = (tipo) => {
    const c = cajas.filter((k) => k.tipo != tipo).pop();
    if (!c) return false;
    c.tipo = ultimo = tipo;
    if (tipo == 'caja') c.texto = '';
    return true;
  };
  const sacaCaja = (c) => cajas.splice(cajas.indexOf(c), 1);
  /* una botella suelta que ya lleva pasa a caja */
  const metela = (tipo, de) => {
    const ed = [de, ultimo, ...METAL].find((k) => METAL.includes(k) && botellas[k]);
    if (!ed) return false;
    botellas[ed]--;
    mete(tipo, 1, ed);
    cajas[cajas.length - 1].deSuelta = true; // si luego quita la caja, la botella se queda
    ultimo = tipo;
    return ed;
  };

  /* renglones para mostrar y para WhatsApp: junta las cajas idénticas */
  function resumen() {
    const l = METAL.filter((k) => botellas[k]).map((id) => ({ id, n: botellas[id], detalle: '' }));
    for (const tipo of ['caja', 'pers']) {
      const g = new Map();
      cajas
        .filter((c) => c.tipo == tipo)
        .forEach((c) => {
          const d = [
            `botella ${c.botella ? producto(c.botella).n : 'por elegir'}`,
            tipo == 'pers' ? (c.texto ? `dice «${c.texto}»` : 'texto por definir') : c.para ? `para ${c.para}` : '',
          ]
            .filter(Boolean)
            .join(', ');
          g.set(d, (g.get(d) || 0) + 1);
        });
      g.forEach((n, detalle) => l.push({ id: tipo, n, detalle }));
    }
    return l.map((r) => ({ ...r, nombre: producto(r.id).n, importe: r.n * producto(r.id).$ }));
  }
  /* la botella sale de su caja y queda suelta */
  const sueltaCajas = () => {
    const l = cajas.filter((c) => c.botella);
    if (l.length < cajas.length) return 0;
    l.forEach((c) => botellas[c.botella]++);
    cajas = [];
    ultimo = l[0].botella;
    return l.length;
  };
  return {
    sueltaCajas,
    diceCuales,
    vacia,
    cuenta,
    piezas,
    subtotal,
    total,
    pon,
    sinBotella,
    cambiaCaja,
    sacaCaja,
    metela,
    aplica,
    resumen,
    get cajas() {
      return cajas;
    },
    get ultimo() {
      return ultimo;
    },
    quitaCaja(c) {
      const i = cajas.indexOf(c);
      if (i >= 0) cajas.splice(i, 1);
    },
    foto: () => ({ botellas: { ...botellas }, cajas: cajas.map((c) => ({ ...c })), ultimo, piezas: piezas() }),
    restaura(f) {
      vacia();
      if (!f) return;
      METAL.forEach((k) => (botellas[k] = Math.min(TOPE, Math.max(0, +(f.botellas || {})[k] || 0))));
      cajas = (f.cajas || [])
        .filter((c) => c && esCaja(c.tipo))
        .slice(0, 2 * TOPE)
        .map((c) => ({
          tipo: c.tipo,
          botella: METAL.includes(c.botella) ? c.botella : null,
          texto: String(c.texto || '').slice(0, LETRAS),
          ...(c.para ? { para: String(c.para).slice(0, 40) } : {}),
        }));
      ultimo = f.ultimo || null;
    },
  };
})();
