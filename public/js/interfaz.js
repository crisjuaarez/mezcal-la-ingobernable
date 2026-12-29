/* ───────── 6. Interfaz: plática, tarjetas, pedido y teclado ───────── */
/* la plática vende sola: si la escena o el juego no cargaron, se sigue sin ellos */
if (typeof crearEscena == 'undefined')
  Object.assign(window, {
    quieto: matchMedia('(prefers-reduced-motion:reduce)'),
    crearEscena: () => null,
    Img: () => ({ ok: false, mal: true }),
    lamina() {},
    chispa() {},
    vm: () => '',
    az: () => 0.5,
    lin: () => 0,
  });
if (typeof Juego == 'undefined')
  Object.assign(window, { Juego: { quien: () => 'murcielago', record: () => 0, abre() {}, al: {} } });
{
  const id = (x) => document.getElementById(x),
    B = document.body,
    hilo = id('hilo'),
    log = id('log'),
    msg = id('msg'),
    barra = id('barra');
  /* Brava es la yegua del logo: el avatar se acerca a ella */
  const AV =
    '<svg class="av" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="avc"><circle cx="50" cy="50" r="47"/></clipPath></defs><circle cx="50" cy="50" r="50" fill="#f0b03c"/><circle cx="50" cy="50" r="47" fill="#1b0c07"/><g clip-path="url(#avc)"><use href="#lg" x="-17" y="13" width="122" height="156" fill="url(#lgo)"/></g></svg>';
  /* en esta tipografía «»» se encima con la letra anterior */
  const conComillas = (html) => html.replace(/»/g, '<span class="cierra">»</span>');
  const foto_ = (n, c = '', a = '') =>
    `<img class="${c}" src="img/${n}.webp" alt="${a}" loading="lazy" decoding="async" draggable="false">`;
  const TRAE = [
    ['Botella a tu elección', 'bot-oro', 'tb'],
    ['Llavero exclusivo', 'llavero', ''],
    ['Caballitos exclusivos', 'caballitos', ''],
    ['Botana sorpresa', 'botana', ''],
  ];
  const trae = () =>
    `<div class="abre">${foto_('ab-oro', '', 'Caja abierta: botella, dos caballitos, llavero y botana sorpresa')}</div><div class="trae">${TRAE.map(([n, f, c]) => `<div>${foto_(f, c)}${n}</div>`).join('')}</div>`;
  const mini = (p) => foto_(p.id == 'caja' || p.id == 'pers' ? p.id : 'bot-' + p.id, 'mini');
  let dichos = [],
    escena = null,
    enChat = false,
    ultima = '',
    tarjeta = null,
    ocupado = 0;
  /* nombre grabado sobre la placa de la caja: se proyecta con la perspectiva exacta de la cámara del render */
  const matriz = (w, h, P) => {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = P,
      dx1 = x1 - x2,
      dx2 = x3 - x2,
      sx = x0 - x1 + x2 - x3,
      dy1 = y1 - y2,
      dy2 = y3 - y2,
      sy = y0 - y1 + y2 - y3,
      d = dx1 * dy2 - dx2 * dy1,
      g = (sx * dy2 - dx2 * sy) / d,
      k = (dx1 * sy - sx * dy1) / d,
      a = x1 - x0 + g * x1,
      b = x3 - x0 + k * x3,
      c = y1 - y0 + g * y1,
      e = y3 - y0 + k * y3;
    return `matrix3d(${[a / w, c / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map((v) => +v.toFixed(8)).join()})`;
  };
  const roP = new ResizeObserver((l) =>
    l.forEach(
      (e) =>
        e.target.firstElementChild &&
        (e.target.firstElementChild.style.transform = `scale(${e.contentRect.width / 1080})`),
    ),
  );
  function placa(pl, t) {
    if (!pl.firstElementChild) {
      pl.innerHTML = `<div class="lam">${foto_('pers')}<span></span></div>`;
      const s = pl.querySelector('span');
      s.style.transform = matriz(
        900,
        270,
        ANC.pers.map(([x, y]) => [x * 1080, y * 810]),
      );
      roP.observe(pl);
    }
    const s = pl.querySelector('span'),
      n = (t || '').trim();
    s.textContent = n || 'Tu nombre';
    s.classList.toggle('vac', !n);
    s.style.fontSize = Math.min(190, 1500 / Math.max(4, s.textContent.length)) + 'px';
    pl.setAttribute('role', 'img');
    pl.setAttribute('aria-label', `Vista previa de la caja: ${n || 'sin nombre'}`);
  }
  const filas = (l) =>
    l
      .map(
        (p) =>
          `<div class="prod">${mini(p)}<h3>${p.n}</h3><span class="pr">${px(p)}</span><p>${p.d}</p><div class="cant" data-p="${p.id}"><button type="button" class="menos" aria-label="Quitar ${p.n}"><span>−</span></button><output aria-live="off">0</output><button type="button" class="mas" aria-label="Agregar ${p.n}"><span>+</span></button></div>${esCaja(p.id) ? `<div class="elige" data-tipo="${p.id}"></div>` : ''}</div>`,
      )
      .join('');
  const TXT = {
    oro: () => '<b>Oro de 24K.</b> Amarillo encendido, brillo cálido.',
    plata: () => `<b>Plata.</b> Brillo blanco y frío. Pureza: ${dato('purezaPlata', 'pureza de la plata')}.`,
    rosa: () => '<b>Oro rosa de 24K.</b> Tono cobrizo, brillo suave.',
  };
  /* vitrina: fotografía de la botella; las hojuelas se agitan con física simple y pasan por detrás de la etiqueta */
  function vitrina(ed) {
    const d = el('div', 'carta vit');
    d.innerHTML = `<div class="fotos"><button type="button" class="fb" data-agita aria-label="Agitar la botella">${foto_('bot-' + ed)}<canvas></canvas></button><figure>${foto_('mac-' + ed)}<figcaption>Las hojuelas, de cerca</figcaption></figure></div>
 <div class="metal" role="group" aria-label="Elige las hojuelas">${METAL.map((k) => `<button type="button" data-ed="${k}"><i style="${vm(k)}"></i>${producto(k).n}</button>`).join('')}</div>
 <div class="vtx"><p aria-live="polite"></p><div class="acc"><button type="button" class="btn sec" data-agita>Agitar</button><button type="button" class="btn" data-suma></button></div></div>`;
    const fb = d.querySelector('.fb'),
      cv = fb.querySelector('canvas'),
      g = cv.getContext('2d'),
      R = Math.random,
      sm = d.querySelector('[data-suma]'),
      Q = ANC.bot.cuerpo,
      E = ANC.bot.escudo;
    let raf = 0,
      t0 = 0,
      ult = 0,
      w = 0,
      h = 0;
    METAL.forEach((m) => Img('hoj-' + m, () => w && pon(2, 0.0)));
    const hs = [...Array(210)].map((_, i) => ({
      x: -60 + az(i) * 120,
      y: -4 - az(i + 50) * 12,
      vx: 0,
      vy: 0,
      a: i * 40,
      w: 0,
      f: az(i) * 6,
      fin: -9,
      s: 0.014 + 0.032 * az(i + 7) ** 2,
      i,
    }));
    const en = (x, y) => {
      const u = (x + 63) / 126,
        v = -y / 146,
        a = 1 - v;
      return [
        ((Q[0][0] * (1 - u) + Q[1][0] * u) * a + (Q[5][0] * (1 - u) + Q[2][0] * u) * v) * w,
        ((Q[0][1] * (1 - u) + Q[1][1] * u) * a + (Q[5][1] * (1 - u) + Q[2][1] * u) * v) * h,
      ];
    };
    const lado = (y) => (y > -118 ? 62 : 62 + (y + 118) * 0.7);
    function pon(T1, al) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, cv.width, cv.height);
      if (al <= 0) return;
      const D = cv.width / w;
      g.setTransform(D, 0, 0, D, 0, 0);
      g.save();
      g.beginPath();
      g.rect(0, 0, w, h);
      E.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h)));
      g.closePath();
      g.clip('evenodd');
      for (const k of hs) {
        const [x, y] = en(k.x, k.y);
        lamina(g, x, y, k.i, k.s * w, ed, k.a * 0.0175, k.f, al);
        const l = Math.pow(Math.abs(Math.cos(k.f)), 30);
        if (l > 0.4 && k.i % 3 == 0) {
          g.globalCompositeOperation = 'lighter';
          chispa(g, x, y, w * 0.022 * l, 0.85 * l * al);
          g.globalCompositeOperation = 'source-over';
        }
      }
      g.restore();
    }
    const mueve = (n) => {
      raf = 0;
      const dt = Math.min(0.04, (n - ult) / 1000),
        t = (n - t0) / 1000,
        ene = Math.exp(-t * 0.5);
      ult = n;
      hs.forEach((k, i) => {
        k.vx += (Math.sin(k.y / 20 + t * 3 + i) * 90 * ene - k.vx * 1.5) * dt;
        k.vy += (20 - k.vy * 1.15) * dt;
        k.x += k.vx * dt;
        k.y += k.vy * dt;
        k.a += k.w * dt;
        k.w *= 1 - 0.5 * dt;
        k.f += (0.5 + Math.abs(k.vy) * 0.05) * dt * (0.3 + ene);
        const l = lado(k.y);
        if (Math.abs(k.x) > l) {
          k.x = l * Math.sign(k.x);
          k.vx *= -0.4;
        }
        if (k.y < -140) {
          k.y = -140;
          k.vy = Math.abs(k.vy) * 0.2;
        }
        if (k.y > k.fin && k.vy > 0) {
          k.y += (k.fin - k.y) * Math.min(1, dt * 8);
          k.vy *= 0.7;
          k.vx *= 0.9;
          k.w *= 0.9;
        }
      });
      pon(t, Math.min(1, t * 5) * (1 - lin(t, 9.5, 11.5)));
      fb.style.setProperty('--m', (Math.sin(t * 22) * 1.4 * Math.exp(-t * 3.2)).toFixed(2) + 'deg');
      if (t < 11.5 && d.isConnected && !document.hidden) raf = requestAnimationFrame(mueve);
    };
    const agita = () => {
      hs.forEach((k, i) => {
        k.fin = i % 5 < 2 ? -4 - R() * 11 : -14 - R() * 124;
        k.vx = (R() - 0.5) * 300;
        k.vy = -90 - R() * 330;
        k.w = (R() - 0.5) * 420;
        if (quieto.matches) {
          k.x = (R() - 0.5) * 120;
          k.y = -7 - R() * 130;
          k.a = R() * 360;
          k.f = R() * 6;
        }
      });
      if (quieto.matches) {
        pon(1, 1);
        return;
      }
      t0 = ult = performance.now();
      raf || (raf = requestAnimationFrame(mueve));
    };
    new ResizeObserver(() => {
      const r = fb.getBoundingClientRect();
      if (!r.width) return;
      w = r.width;
      h = r.height;
      const D = Math.min(2, devicePixelRatio || 1);
      cv.width = w * D;
      cv.height = h * D;
    }).observe(fb);
    const rot = () => {
      const n = Pedido.cuenta(ed);
      sm.textContent = n ? `Agregar otra (llevas ${n})` : `Agregar ${producto(ed).n}`;
    };
    const elige = (k) => {
      ed = k;
      d.style.cssText = vm(k);
      fb.querySelector('img').src = `img/bot-${k}.webp`;
      const m = d.querySelector('figure img');
      m.src = `img/mac-${k}.webp`;
      m.alt = `Hojuelas de ${producto(k).n} vistas de cerca`;
      fb.setAttribute('aria-label', `Agitar la botella ${producto(k).n}`);
      d.querySelectorAll('[data-ed]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.ed == k));
      d.querySelector('.vtx p').innerHTML =
        `${TXT[k]()} <span style="white-space:nowrap">Precio: <b>${px(producto(k))}</b></span>`;
      rot();
    };
    d.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.ed) {
        elige(b.dataset.ed);
        agita();
      } else if ('agita' in b.dataset) agita();
      else {
        recuerda();
        Pedido.pon(ed, Pedido.cuenta(ed) + 1);
        refresca();
      }
    });
    elige(ed);
    d.rot = rot;
    d.listo = (ya) => ya || setTimeout(agita, 500);
    return d;
  }
  const CARTAS = {
    juego: () => {
      const d = el('div', 'carta jc');
      d.innerHTML = `<button type="button" class="cartel" data-juego aria-label="Jugar Vuelo ingobernable">${foto_('j-fondo')}<b>Vuelo ingobernable</b>${foto_('i-' + Juego.quien(), 'per')}</button><div class="pie"><span class="jrec">${Juego.record() ? `Tu récord: ${Juego.record()} hojuelas` : 'Toca para aletear'}</span><button type="button" class="btn" data-juego>Jugar</button></div>`;
      return d;
    },
    hojuelas: (ed = 'oro') => vitrina(ed),
    precios: () => {
      const d = el('div', 'carta lista');
      d.innerHTML =
        filas(N.prod) +
        '<div class="pie"><span class="cta"></span><button type="button" class="btn" data-ped>Ver pedido</button></div>';
      return d;
    },
    regalo: () => {
      const d = el('div', 'carta lista');
      d.innerHTML =
        trae() +
        filas(N.prod.filter((p) => ['caja', 'pers'].includes(p.id))) +
        '<div class="pie"><span class="cta"></span><button type="button" class="btn" data-ped>Ver pedido</button></div>';
      return d;
    },
    wa: () => {
      const d = el('div', 'acc');
      d.innerHTML = `<a class="btn" target="_blank" rel="noopener" href="${waURL('Hola, La Ingobernable. Tengo una duda sobre su mezcal.')}">Escribir por WhatsApp</a>`;
      return d;
    },
    pregunta: () => {
      const d = el('div', 'acc');
      d.innerHTML = `<a class="btn${Pedido.piezas() ? ' sec' : ''}" target="_blank" rel="noopener" href="${esc(waURL('Hola, La Ingobernable. Tengo esta duda: ' + ultima))}">Preguntar por WhatsApp</a>`;
      return d;
    },
    /* un problema con algo que ya compró: el mensaje lleva lo que contó */
    caso: () => {
      const d = el('div', 'acc');
      d.innerHTML = `<a class="btn" target="_blank" rel="noopener" href="${esc(waURL('Hola, La Ingobernable. Tengo un problema con una compra: ' + ultima))}">Contarlo por WhatsApp</a>`;
      return d;
    },
    proceso: () => {
      const d = el('div', 'verproc');
      d.innerHTML = '<div class="lienzo"></div><div class="panel"></div>';
      d.monta = () => {
        escena && escena.pausa();
        escena = crearEscena(d.firstChild, d.firstChild, d.lastChild);
      };
      return d;
    },
    pedido: () => {
      if (tarjeta) {
        const n = el('p');
        n.textContent = 'El pedido actualizado está más abajo.';
        tarjeta.replaceWith(n);
      }
      tarjeta = el('div', 'carta ped');
      pintaPedido(true);
      return tarjeta;
    },
  };
  function el(t, c) {
    const e = document.createElement(t);
    if (c) e.className = c;
    return e;
  }

  /* ── cajas: cada una con su botella y, si es personalizada, su texto ──
     Hasta MUCHAS se muestran una por una; de ahí en adelante se juntan las que son iguales y se puede apartar una para hacerla distinta. */
  const MUCHAS = 6;
  const deTipo = (tipo) => Pedido.cajas.filter((c) => c.tipo == tipo);
  const cuales = (l, ix) =>
    (ix == '*'
      ? l
      : String(ix)
          .split(',')
          .map((i) => l[+i])
    ).filter(Boolean);
  const aparte = new WeakMap(); // cajas que el cliente apartó para darles otro nombre u otra botella
  const grupos = (l) => {
    if (l.length <= MUCHAS) return l.map((_, i) => [i]);
    const g = new Map();
    l.forEach((c, i) => {
      const k = aparte.get(c) || JSON.stringify([c.botella, c.texto]);
      g.set(k, [...(g.get(k) || []), i]);
    });
    return [...g.values()];
  };
  const chipsBotella = (ix, titulo) =>
    `<div class="metal" role="group" aria-label="${titulo}"><p>${titulo}</p>${METAL.map((m) => `<button type="button" data-ix="${ix}" data-bot="${m}"><i style="${vm(m)}"></i>${producto(m).n}</button>`).join('')}</div>`;
  const marcaBotella = (raiz, tipo, l) =>
    raiz.querySelectorAll('.metal').forEach((g) =>
      g.querySelectorAll('[data-bot]').forEach((b) => {
        const de = cuales(l, b.dataset.ix);
        b.setAttribute('aria-pressed', !!de.length && de.every((c) => c.botella == b.dataset.bot));
        g.classList.toggle(
          'pend',
          de.some((c) => !c.botella),
        );
      }),
    );
  /* en la lista de precios: elegir botella ahí mismo */
  function pintaElige(d) {
    const tipo = d.dataset.tipo,
      l = deTipo(tipo),
      muchas = l.length > MUCHAS,
      llave = muchas ? '*' + l.length : l.length;
    if (d.dataset.llave != llave) {
      d.dataset.llave = llave;
      d.innerHTML = !l.length
        ? ''
        : muchas
          ? chipsBotella('*', `Botella para las ${l.length} cajas`)
          : l
              .map((_, i) => chipsBotella(i, l.length > 1 ? `Botella de la caja ${i + 1}` : 'Elige la botella'))
              .join('');
    }
    marcaBotella(d, tipo, l);
  }

  /* ── tarjeta del pedido ── */
  let cajaVista = 0; // cuál caja personalizada se ve en la foto
  function armaPedido() {
    const botellas = METAL.filter((k) => Pedido.cuenta(k));
    const seccion = (tipo) => {
      const l = deTipo(tipo),
        p = producto(tipo);
      if (!l.length) return '';
      return grupos(l)
        .map((g, i, todos) => {
          const ix = g.join(),
            n = g.length,
            t = n > 1 ? `${n} × ${p.n}` : todos.length > 1 ? `${p.n} ${i + 1}` : p.n;
          return `<section class="cajita" data-tipo="${tipo}"><div class="cab"><b>${t}</b><span>${px(p, n)}</span><button type="button" class="quitar" data-quita="${tipo}:${ix}" aria-label="Quitar ${t}">Quitar</button></div>${tipo == 'caja' ? `<img class="suya" data-suya="${ix}" alt="" width="1080" height="810" decoding="async" draggable="false">` : ''}${chipsBotella(ix, n > 1 ? `Botella para las ${n}` : 'Botella')}${
            tipo == 'pers'
              ? `<label for="fTxt${i}">${n > 1 ? `Nombre o letras en las ${n}` : 'Nombre o letras'}<input id="fTxt${i}" data-texto="${ix}" maxlength="${LETRAS}" autocomplete="off" placeholder="Ej.: Ana" aria-describedby="nTxt${i}"></label><p class="nota" id="nTxt${i}"></p>`
              : ''
          }${n > 1 ? `<button type="button" class="chip" data-aparta="${tipo}:${g[n - 1]}">${tipo == 'pers' ? 'Apartar una con otro nombre' : 'Apartar una con otra botella'}</button>` : ''}</section>`;
        })
        .join('');
    };
    const pers = deTipo('pers').length;
    tarjeta.innerHTML = `<h3 tabindex="-1">Tu pedido</h3>
  <div class="lineas">${botellas.map((k) => `<div class="lin"><b>${producto(k).n}</b><div class="cant" data-p="${k}"><button type="button" class="menos" aria-label="Quitar una ${producto(k).n}"><span>−</span></button><output>0</output><button type="button" class="mas" aria-label="Agregar una ${producto(k).n}"><span>+</span></button></div><span data-imp="${k}"></span></div>`).join('')}</div>
  ${pers ? '<figure class="muestra"><div class="placa"></div><figcaption>Vista de muestra. El acabado de la placa te lo confirman por WhatsApp.</figcaption></figure>' : ''}
  ${seccion('pers')}${seccion('caja')}
  <div class="ren"><span data-envio></span><span data-cuanto></span><span class="tot">Total</span><span class="tot" data-total aria-live="polite"></span></div>
  <div class="campos"><label for="fNom">Tu nombre<input id="fNom" data-d="nombre" maxlength="60" autocomplete="name"></label><label for="fCiu">Ciudad y estado<input id="fCiu" data-d="ciudad" maxlength="60" autocomplete="address-level2"></label><label for="fDir"><span>Dirección <small>Opcional</small></span><input id="fDir" data-d="direccion" maxlength="140" autocomplete="street-address" placeholder="Calle, número, colonia y C.P."></label><label for="fFec"><span>¿Para qué fecha? <small>Opcional</small></span><input id="fFec" data-d="fecha" maxlength="40" autocomplete="off" placeholder="Ej.: 6 de enero"></label></div>
  <label class="edad" for="fGrab" hidden><input id="fGrab" type="checkbox"><span></span></label>
  <label class="edad" for="fEdad"><input id="fEdad" type="checkbox">Soy mayor de 18 años</label><p class="err" role="alert" hidden></p>
  <div class="acc"><a class="btn" data-wa target="_blank" rel="noopener">Pedir por WhatsApp</a><button type="button" class="btn sec" data-copia>Copiar pedido</button></div>
  <p class="nota">Estos datos se quedan en tu navegador hasta que mandas el mensaje.</p>
  <details><summary>Ver el mensaje que se envía</summary><pre></pre></details>
  <button type="button" class="liga" data-vacia>Vaciar pedido</button>`;
    tarjeta.querySelector('#fEdad').checked = datos.mayor;
  }
  function pintaPedido(todo) {
    if (!tarjeta) return;
    if (!Pedido.piezas()) {
      tarjeta.dataset.llave = '';
      tarjeta.innerHTML =
        '<h3 tabindex="-1">Tu pedido está vacío</h3><div class="chips"><button type="button" class="chip">¿Cuánto cuesta?</button></div>';
      return;
    }
    const llave = [...METAL.map((k) => !!Pedido.cuenta(k)), deTipo('caja').length, deTipo('pers').length].join();
    if (todo || tarjeta.dataset.llave != llave) {
      if (tarjeta.contains(document.activeElement) && document.activeElement.dataset.texto)
        document.activeElement.blur();
      tarjeta.dataset.llave = llave;
      armaPedido();
    }
    const pon = (i, v) => i != document.activeElement && i.value != v && (i.value = v);
    tarjeta.querySelectorAll('[data-d]').forEach((i) => pon(i, datos[i.dataset.d]));
    tarjeta
      .querySelectorAll('[data-imp]')
      .forEach((x) => (x.textContent = $(Pedido.cuenta(x.dataset.imp) * producto(x.dataset.imp).$)));
    for (const tipo of ['pers', 'caja'])
      tarjeta.querySelectorAll(`.cajita[data-tipo=${tipo}]`).forEach((c) => marcaBotella(c, tipo, deTipo(tipo)));
    /* la caja de regalo se ve abierta, con la botella que eligió */
    tarjeta.querySelectorAll('[data-suya]').forEach((x) => {
      const [c] = cuales(deTipo('caja'), x.dataset.suya),
        src = `img/${c && c.botella ? `ab-${c.botella}` : 'caja'}.webp`;
      if (x.getAttribute('src') == src) return;
      x.src = src;
      x.alt =
        c && c.botella ? `Tu caja abierta, con la ${producto(c.botella).n}` : 'Caja de regalo cerrada, con su moño';
      if (!quieto.matches && x.animate)
        x.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    });
    const pers = deTipo('pers');
    tarjeta.querySelectorAll('[data-texto]').forEach((i) => {
      const c = cuales(pers, i.dataset.texto)[0];
      if (!c) return;
      pon(i, c.texto);
      tarjeta.querySelector('#n' + i.id.slice(1)).innerHTML =
        `${c.texto ? `${c.texto.length} ${c.texto.length == 1 ? 'letra' : 'letras'}. ` : ''}Largo máximo: ${dato('maxLetras', 'cuántas letras caben')}.`;
    });
    cajaVista = Math.min(cajaVista, Math.max(0, pers.length - 1));
    const pl = tarjeta.querySelector('.placa');
    if (pl) placa(pl, pers[cajaVista].texto);
    /* lo que se graba no tiene arreglo: se confirma letra por letra, y si cambia se vuelve a confirmar */
    const grab = tarjeta.querySelector('#fGrab');
    if (grab) {
      const va = porRevisar();
      grab.parentNode.hidden = !va;
      grab.checked = revisado();
      grab.nextElementSibling.innerHTML = conComillas(
        `Pido ${esc(va)}. Ya lo revisé${grabados().length ? ', y el nombre está bien escrito' : ''}.`,
      );
    }
    tarjeta.querySelector('[data-envio]').textContent = datos.exterior
      ? `Envío a ${datos.exterior}`
      : 'Envío a todo México';
    tarjeta.querySelector('[data-cuanto]').textContent = datos.exterior ? 'Por confirmar' : $(N.envio);
    tarjeta.querySelector('[data-total]').textContent = datos.exterior
      ? `${$(Pedido.subtotal())} sin envío`
      : $(Pedido.total());
    tarjeta.querySelector('pre').textContent = textoPedido();
    tarjeta.querySelector('[data-wa]').href = waURL(textoPedido());
  }

  /* la barra de abajo: «Ver pedido» o, con la tarjeta a la vista, «Pedir por WhatsApp» */
  const observa = (f, rootMargin) =>
    'IntersectionObserver' in window && new IntersectionObserver((l) => l.forEach(f), { root: log, rootMargin });
  const viendo = observa((x) => x.target == tarjeta && marcaBarra(x.isIntersecting), '-35% 0px -20% 0px');
  /* con el botón de la tarjeta en pantalla, la barra solo dice el total: no hay dos botones iguales */
  const boton = observa((x) => x.target.isConnected && barra.classList.toggle('calma', x.isIntersecting), '0px');
  let vigilada = null;
  function marcaBarra(si) {
    si = si && !!Pedido.piezas();
    barra.classList.toggle('pide', si);
    barra.querySelector('b').textContent = si ? 'Pedir por WhatsApp' : 'Ver pedido';
  }
  let botonVisto = null;
  function vigila() {
    const b = tarjeta && tarjeta.querySelector('[data-wa]');
    if (boton && b != botonVisto) {
      botonVisto && boton.unobserve(botonVisto);
      botonVisto = b;
      b ? boton.observe(b) : barra.classList.remove('calma');
    }
    if (!viendo || vigilada == tarjeta) return;
    vigilada && viendo.unobserve(vigilada);
    vigilada = tarjeta;
    tarjeta ? viendo.observe(tarjeta) : marcaBarra(false);
  }

  /* «2 Oro y 1 caja»: la barra dice qué lleva, para que un error se vea sin abrir la tarjeta */
  function queLleva() {
    const n = Pedido.piezas(),
      cajas = Pedido.cajas.length,
      partes = METAL.filter((k) => Pedido.cuenta(k)).map(
        (k) => `${Pedido.cuenta(k)} ${producto(k).n.replace(' 24K', '')}`,
      );
    if (cajas) partes.push(`${cajas} ${cajas == 1 ? 'caja' : 'cajas'}`);
    return partes.length < 3 ? juntaY(partes) : `${n} piezas`;
  }
  function refresca() {
    pintaPedido();
    vigila();
    document.querySelectorAll('.cant').forEach((c) => {
      const n = Pedido.cuenta(c.dataset.p);
      c.classList.toggle('cero', !n);
      c.querySelector('output').textContent = n;
      c.querySelector('.menos').disabled = !n;
    });
    const n = Pedido.piezas(),
      txt = n
        ? `${queLleva()}, ${datos.exterior ? `${$(Pedido.subtotal())} sin envío` : `${$(Pedido.total())} con envío`}`
        : 'Suma lo que quieras';
    document.querySelectorAll('.cta').forEach((x) => (x.textContent = txt));
    document.querySelectorAll('[data-ped]').forEach((x) => (x.hidden = !n));
    document.querySelectorAll('.vit').forEach((v) => v.rot && v.rot());
    barra.classList.toggle('si', !!n);
    barra.querySelector('span').innerHTML = esc(txt).replace(/ (con|sin) envío$/, '<em> $1 envío</em>');
    document.querySelectorAll('.elige').forEach(pintaElige);
    guarda();
  }

  const SALUDO = 'Hola, La Ingobernable. Quiero información de su mezcal.';
  /* la plática se guarda con lo que se contestó, para repetirla tal cual al recargar */
  function guarda() {
    vigila();
    /* el WhatsApp de arriba lleva el pedido; si le falta algo, va como duda y no como pedido */
    const listo = datos.mayor && !Pedido.sinBotella().length && (!porRevisar() || revisado());
    id('waCab').href = waURL(Pedido.piezas() ? (listo ? textoPedido() : textoDuda()) : SALUDO);
    try {
      sessionStorage.setItem('ingobernable', JSON.stringify(foto()));
    } catch {}
  }
  const foto = () => ({
    v: 2,
    dichos: dichos.slice(-60),
    pedido: Pedido.foto(),
    datos: { ...datos },
    bloqueo,
    borrador: msg.value,
  });
  const baja = (m, s) => log.scrollTo({ top: m.offsetTop - 14, behavior: s && !quieto.matches ? 'smooth' : 'auto' });

  function entraChat(ya) {
    if (enChat) return;
    enChat = true;
    const f = id('form'),
      a = f.getBoundingClientRect().top,
      F = id('fondo'),
      vieja = escena;
    escena = null;
    vieja && vieja.pausa();
    const suave = !ya && !quieto.matches;
    let sale;
    if (suave) {
      sale = el('div', 'fsale');
      sale.append(...F.childNodes);
      sale.style.cssText = 'position:absolute;inset:0;z-index:0;pointer-events:none;left:' + getComputedStyle(F).left;
      id('app').prepend(sale);
    }
    B.className = 'platica';
    vieja && vieja.fin();
    F.innerHTML = '';
    if (suave) {
      sale
        .animate(
          [
            { transform: 'none', opacity: 1 },
            { transform: 'scale(1.080)', opacity: 0 },
          ],
          { duration: 620, easing: 'cubic-bezier(.5,0,.8,.4)' },
        )
        .finished.finally(() => sale.remove());
      f.animate([{ transform: `translateY(${a - f.getBoundingClientRect().top}px)` }, { transform: 'none' }], {
        duration: 520,
        easing: 'cubic-bezier(.2,.8,.2,1)',
      });
    }
  }
  function inicio() {
    enChat = false;
    bloqueo = false;
    ocupado++;
    escena && escena.fin();
    escena = null;
    dichos = [];
    olvida();
    hilo.innerHTML = '';
    tarjeta = null;
    B.className = 'inicio';
    escena = crearEscena(id('fondo'), id('escenario'), id('panel'));
    refresca();
  }

  /* un turno: lo que dijo el cliente y lo que contesta Brava. Con `guardado` se repite sin animación ni efectos. */
  function decir(texto, guardado) {
    texto = texto.trim().slice(0, 500);
    if (!texto) return;
    entraChat(!!guardado);
    ultima = texto;
    hilo.querySelectorAll('.sug').forEach((x) => x.remove());
    const y = el('div', 'yo'),
      m = el('div', 'ella');
    y.innerHTML = '<span class="sr">Tú: </span>';
    y.append(texto);
    m.innerHTML =
      AV +
      '<b>Brava</b><div class="cuerpo"><div class="puntos" role="status" aria-label="Brava está escribiendo"><i></i><i></i><i></i></div></div>';
    hilo.append(y, m);
    const c = m.lastChild,
      turno = ocupado;
    if (!guardado) baja(y, true);
    const parrafo = (t) => {
      const d = el(/^<[uo]l/.test(t) ? 'div' : 'p');
      d.innerHTML = conComillas(t);
      c.append(d);
    };
    const chips = (l, clase) => {
      const d = el('div', 'chips ' + clase);
      d.innerHTML = l
        .map((q) => `<button type="button" class="chip${q.length > 40 ? ' larga' : ''}">${esc(q)}</button>`)
        .join('');
      return d;
    };
    const pon = () => {
      if (turno != ocupado || !m.isConnected) return;
      const r = guardado || contestaSinCaer(texto);
      dichos.push({ yo: texto, r });
      c.innerHTML = '';
      [r.t || []].flat().filter(Boolean).forEach(parrafo);
      /* «Deshacer» va junto a lo que se acaba de cambiar: debajo de la tarjeta, en un teléfono, no se ve */
      const arriba = (r.q || []).includes('Deshacer') && (r.c || []).includes('pedido');
      if (arriba) c.append(chips(['Deshacer'], 'sug'));
      for (const llave of r.c || []) {
        const [k, arg] = String(llave).split(':');
        if (!Object.hasOwn(CARTAS, k)) continue; // plática guardada con otra versión de la página
        const n = CARTAS[k](arg);
        c.append(n);
        n.listo && n.listo(!!guardado);
        /* la escena pesa: al repetir la plática queda solo el botón para volver a verla */
        if (n.monta) guardado ? n.replaceWith(chips(['¿Cómo lo hacen?'], '')) : n.monta();
      }
      (r.d || []).filter(Boolean).forEach(parrafo);
      const abajo = (r.q || []).filter((q) => !(arriba && q == 'Deshacer'));
      if (abajo.length) c.append(chips(abajo, 'sug'));
      if (!guardado) {
        c.classList.add('entra');
        refresca();
        baja(log.clientHeight < 240 ? m : y, true);
      }
    };
    guardado || quieto.matches ? pon() : setTimeout(pon, 520);
  }

  /* una imagen que no carga se esconde: el texto de la tarjeta basta para comprar */
  addEventListener('error', (e) => e.target.tagName == 'IMG' && e.target.classList.add('rota'), true);

  /* eventos */
  const alto = () => {
    msg.style.height = '44px';
    msg.style.height = Math.min(120, msg.scrollHeight) + 'px';
  };
  id('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const t = msg.value;
    if (!t.trim()) {
      msg.focus();
      return;
    }
    msg.value = '';
    alto();
    decir(t);
  });
  msg.addEventListener('keydown', (e) => {
    if (e.key == 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      id('form').requestSubmit();
    }
  });
  msg.addEventListener('input', () => {
    alto();
    guarda();
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button,a');
    if (!b) return;
    if ('juego' in b.dataset) {
      if (!bloqueo) Juego.abre(b);
      return;
    }
    if (b.closest('#opciones') || (b.classList.contains('chip') && !('aparta' in b.dataset))) {
      decir(b.textContent);
      if (matchMedia('(pointer:fine)').matches) msg.focus({ preventScroll: true });
    } else if (b.closest('.cant')) {
      const caja = b.closest('.cant'),
        k = caja.dataset.p,
        enTarjeta = tarjeta && tarjeta.contains(caja);
      recuerda();
      Pedido.pon(k, Pedido.cuenta(k) + (b.classList.contains('mas') ? 1 : -1));
      refresca();
      /* el botón − desaparece en cero: el foco pasa a algo que sigue ahí */
      if (!Pedido.cuenta(k)) (enTarjeta ? tarjeta.querySelector('h3') : caja.querySelector('.mas')).focus();
    } else if ('bot' in b.dataset) {
      const l = deTipo(b.closest('[data-tipo]').dataset.tipo),
        ix = b.dataset.ix;
      recuerda();
      cuales(l, ix).forEach((c) => (c.botella = b.dataset.bot));
      document.querySelectorAll('.abre img').forEach((x) => (x.src = `img/ab-${b.dataset.bot}.webp`));
      const er = tarjeta && tarjeta.querySelector('.err');
      if (er) er.hidden = true;
      refresca();
    } else if ('quita' in b.dataset) {
      const [tipo, ix] = b.dataset.quita.split(':'),
        l = deTipo(tipo);
      recuerda();
      cuales(l, ix).forEach((c) => Pedido.sacaCaja(c));
      refresca();
      tarjeta.querySelector('h3').focus();
    } else if ('aparta' in b.dataset) {
      const [tipo, ix] = b.dataset.aparta.split(':'),
        c = deTipo(tipo)[+ix];
      aparte.set(c, 'aparte' + Math.random());
      if (tipo == 'pers') c.texto = '';
      pintaPedido(true);
      guarda();
      const n =
        tarjeta.querySelector(`[data-texto="${ix}"]`) ||
        tarjeta.querySelector(`.cajita[data-tipo=${tipo}] [data-ix="${ix}"]`);
      n && n.focus();
    } else if ('vacia' in b.dataset) {
      recuerda();
      Pedido.vacia();
      refresca();
      tarjeta.querySelector('h3').focus();
    } else if ('ped' in b.dataset || b.closest('#barra')) {
      const hay = tarjeta && tarjeta.isConnected && Pedido.piezas();
      if (hay && b.closest('#barra')) {
        /* si la tarjeta ya se está viendo, la barra es el botón de pedir */
        if (barra.classList.contains('pide') && !barra.classList.contains('calma'))
          tarjeta.querySelector('[data-wa]').click();
        else tarjeta.scrollIntoView({ block: 'start', behavior: quieto.matches ? 'auto' : 'smooth' });
      } else decir('Ver mi pedido');
    } else if ('wa' in b.dataset) {
      const f = Pedido.sinBotella().length,
        p = tarjeta.querySelector('.err');
      const g = porRevisar() && !revisado(),
        /* sin qué grabar no hay caja personalizada, y sin ciudad no hay envío */
        muda = Pedido.cajas.filter((c) => c.tipo == 'pers' && !(c.texto || '').trim()).length,
        sinCiudad = !(datos.ciudad || datos.exterior || '').trim();
      if (f || muda || sinCiudad || g || !datos.mayor) {
        e.preventDefault();
        p.textContent = f
          ? `Elige la botella de ${f > 1 ? 'tus cajas' : 'tu caja'} para continuar.`
          : muda
            ? `Escribe qué ${muda > 1 ? 'dicen tus cajas personalizadas' : 'dice tu caja personalizada'} para continuar.`
            : sinCiudad
              ? 'Escribe a qué ciudad va para continuar.'
              : g
                ? `Revisa ${grabados().length ? 'cómo se graba el nombre' : 'que tu pedido esté bien'} y márcalo para continuar.`
                : 'Marca que eres mayor de 18 para continuar.';
        p.hidden = false;
        const x = f
          ? tarjeta.querySelector('.pend button')
          : muda
            ? [...tarjeta.querySelectorAll('[data-texto]')].find((i) => !i.value.trim()) ||
              tarjeta.querySelector('[data-texto]')
            : tarjeta.querySelector(sinCiudad ? '#fCiu' : g ? '#fGrab' : '#fEdad');
        x.scrollIntoView({ block: 'center', behavior: quieto.matches ? 'auto' : 'smooth' });
        x.focus({ preventScroll: true });
        return;
      }
      if (!tarjeta.querySelector('.ido')) {
        const p = el('p', 'ido');
        p.textContent =
          'El mensaje ya va escrito. Falta que lo envíes tú en WhatsApp; ahí te confirman y te pasan la cuenta. ';
        const j = el('button', 'chip');
        j.type = 'button';
        j.dataset.juego = '';
        j.textContent = 'Jugar mientras contestan';
        p.append(j);
        tarjeta.querySelector('.acc').after(p);
      }
    } else if ('copia' in b.dataset) {
      const f = () => {
        const d = tarjeta.querySelector('details');
        d.open = true;
        b.textContent = 'Cópialo de aquí abajo';
      };
      try {
        navigator.clipboard.writeText(textoPedido()).then(() => {
          b.textContent = 'Copiado';
          setTimeout(() => (b.textContent = 'Copiar pedido'), 1800);
        }, f);
      } catch {
        f();
      }
    }
  });
  hilo.addEventListener('input', (e) => {
    const i = e.target;
    if (i.id == 'fEdad') {
      datos.mayor = i.checked;
      tarjeta.querySelector('.err').hidden = true;
    } else if (i.id == 'fGrab') {
      datos.revisado = i.checked ? porRevisar() : '';
      tarjeta.querySelector('.err').hidden = true;
    } else if (i.dataset.d) {
      datos[i.dataset.d] = i.value;
      if (i.dataset.d == 'ciudad') datos.exterior = '';
    } else if (i.dataset.texto) {
      const l = cuales(deTipo('pers'), i.dataset.texto);
      cajaVista = parseInt(i.dataset.texto);
      l.forEach((c) => (c.texto = i.value));
    } else return;
    pintaPedido();
    guarda();
  });
  id('nueva').onclick = inicio;
  id('marca').onclick = () => enChat && inicio();

  /* minijuego: se pausa la escena y, al terminar, puede mandar a ver la edición alcanzada */
  {
    let seguia = false;
    Juego.al = {
      abrir() {
        seguia = !!(escena && escena.anda);
        escena && escena.pausa();
      },
      cerrar() {
        if (seguia && escena) escena.marcha(true);
        document.querySelectorAll('.jrec').forEach((x) => {
          if (Juego.record()) x.textContent = `Tu récord: ${Juego.record()} hojuelas`;
        });
      },
      ver(k) {
        decir(
          {
            plata: '¿Cómo son las hojuelas de plata?',
            oro: '¿Cómo son las hojuelas de oro?',
            rosa: '¿Cómo son las hojuelas de oro rosa?',
          }[k],
        );
      },
    };
  }

  /* teclado: la app mide lo que de verdad se ve */
  const vv = window.visualViewport,
    mide = () => {
      if (vv && vv.scale > 1.05) return;
      const r = document.documentElement.style;
      r.setProperty('--vvh', (vv ? vv.height : innerHeight) + 'px');
      r.setProperty('--vvt', (vv ? vv.offsetTop : 0) + 'px');
    };
  let altoAntes = 0;
  const alCambiar = () => {
    const pegado = log.scrollHeight - log.scrollTop - log.clientHeight < 60;
    mide();
    const h = vv ? vv.height : innerHeight;
    if (enChat && h < altoAntes && pegado) log.scrollTop = log.scrollHeight;
    altoAntes = h;
  };
  if (vv) {
    vv.addEventListener('resize', alCambiar);
    vv.addEventListener('scroll', mide);
  }
  addEventListener('resize', alCambiar);
  alCambiar();
  hilo.addEventListener('focusin', (e) => {
    if (e.target.dataset.texto) {
      cajaVista = parseInt(e.target.dataset.texto);
      pintaPedido();
    }
    if (e.target.matches('input:not([type=checkbox])'))
      setTimeout(() => e.target.scrollIntoView({ block: 'center' }), 260);
  });

  /* insignia del hosting: se mide y se le hace lugar; si no está o la cierran, no ocupa nada */
  {
    const raiz = document.documentElement;
    let vista = null;
    const busca = () => {
        for (const e of B.children) {
          if (e.id == 'app' || /^(STYLE|SCRIPT|LINK)$/.test(e.tagName)) continue;
          const f =
            e.tagName == 'IFRAME'
              ? e
              : e.querySelector('iframe') || (e.shadowRoot && e.shadowRoot.querySelector('iframe'));
          if (f) return f;
        }
      },
      lugar_ = () => {
        const f = busca(),
          r = f && f.getBoundingClientRect(),
          fin = vv ? vv.offsetTop + vv.height : innerHeight,
          hay =
            r &&
            r.width > 40 &&
            r.height > 20 &&
            getComputedStyle(f).visibility != 'hidden' &&
            r.bottom > innerHeight - 60 &&
            r.bottom <= innerHeight + 4 &&
            r.top < fin;
        if (f && f != vista) {
          vista = f;
          roI.disconnect();
          roI.observe(f);
        }
        raiz.classList.toggle('insig', !!hay);
        raiz.style.setProperty('--insignia', hay ? Math.min(72, Math.round(fin - r.top)) + 'px' : '0px');
      },
      roI = new ResizeObserver(() => lugar_());
    new MutationObserver(() => {
      lugar_();
      setTimeout(lugar_, 400);
    }).observe(B, { childList: true });
    if (vv) vv.addEventListener('resize', lugar_);
    addEventListener('resize', lugar_);
    addEventListener('load', () => setTimeout(lugar_, 600));
    lugar_();
  }

  /* arranque: si había plática, se repite tal cual, sin volver a interpretar nada */
  const arranca = (d) => {
    let s = d && d.v == 2 ? d : null;
    if (!s)
      try {
        s = JSON.parse(sessionStorage.getItem('ingobernable'));
      } catch {}
    if (s && s.v != 2) s = null;
    if (s) {
      Pedido.restaura(s.pedido);
      datos = { ...datos, ...s.datos };
      bloqueo = !!s.bloqueo;
    }
    const antes = (s && s.dichos) || [];
    let repetida = false;
    if (antes.length)
      try {
        antes.forEach((x) => x && x.r && decir(String(x.yo), x.r));
        refresca();
        log.scrollTop = log.scrollHeight;
        repetida = true;
      } catch {
        /* lo guardado no se pudo repetir: se empieza de nuevo, pero el pedido se queda */
        return inicio();
      }
    if (!repetida) {
      escena = crearEscena(id('fondo'), id('escenario'), id('panel'));
      refresca();
    }
    if (s && s.borrador) {
      msg.value = s.borrador;
      alto();
    }
  };
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(foto);
  hot && hot.ready ? hot.ready(arranca) : arranca(hot && hot.data);
  window.__escena = () => escena;
}
