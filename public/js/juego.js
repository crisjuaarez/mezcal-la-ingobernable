/* ───────── 5. Minijuego: vuelo ingobernable ─────────
   Un botón: aletear. Se elige personaje (todos vuelan igual, solo cambia el dibujo). Cada hojuela vale 1
   y cada META hojuelas llenan una botella: Plata, Oro 24K, Oro Rosa y vuelta a empezar, ya de noche. */
/* Personajes modelados en Blender: cada tira trae n cuadros de un aleteo completo. s = tamaño en pantalla, dx/dy = centro del cuerpo. */
const PERS = {
  murcielago: {
    nom: 'Murciélago',
    txt: 'Visita de noche las flores del maguey.',
    hoja: 'j-mur',
    n: 6,
    s: 104,
    dx: 0,
    dy: 0,
    mini: 1.12,
    my: 14,
    cielo: 2,
  },
  papalote: {
    nom: 'Papalote',
    txt: 'Se le rompió el hilo y ya nadie lo sujeta.',
    hoja: 'j-pap',
    n: 4,
    s: 112,
    dx: -11,
    dy: 10,
    mini: 1.1,
    my: -4,
  },
  botella: {
    nom: 'Botella',
    txt: 'Cada aleteo revuelve las hojuelas.',
    hoja: 'j-bot',
    n: 4,
    s: 112,
    dx: 0,
    dy: 0,
    mini: 1.1,
    my: 4,
  },
  mariposa: {
    nom: 'Mariposa',
    txt: 'Papálotl en náhuatl: por ella le dicen papalote al maguey.',
    hoja: 'j-mar',
    n: 6,
    s: 92,
    dx: 0,
    dy: 0,
    mini: 1.25,
    my: 12,
  },
};
const Juego = (() => {
  const id = (x) => document.getElementById(x),
    caja = id('juego'),
    cv = id('jLienzo'),
    c = cv.getContext('2d'),
    panel = id('jPanel'),
    pista = id('jPista'),
    TAU = Math.PI * 2;
  const META = 8,
    R = 12,
    PASO = 1 / 120,
    CIELOS = [
      ['#c9dde2', '#ffe7ad'],
      ['#f4b223', '#ffdf8a'],
      ['#dd6a55', '#ffcba8'],
      ['#24101a', '#93381d'],
    ];
  let W = 400,
    H = 640,
    SUELO = 578,
    esc = 1,
    izq = 0,
    est = 'panel',
    m,
    cols = [],
    chis = [],
    pts = 0,
    rec = 0,
    dist = 0,
    t = 0,
    tono = 0,
    golpe = 0,
    aviso = 0,
    raf = 0,
    ult = 0,
    acum = 0,
    mayor = false,
    abrio = null,
    modo = '';
  let quien = 'murcielago';
  try {
    rec = +localStorage.getItem('ingobernable-record') || 0;
    const q = localStorage.getItem('ingobernable-personaje');
    if (PERS[q]) quien = q;
  } catch {}
  const cielo = () => Math.min(3, nivel() + (PERS[quien].cielo || 0));
  const nivel = () => Math.floor(pts / META),
    metal = () => METAL[nivel() % 3],
    NOM = { plata: 'Plata', oro: 'Oro 24K', rosa: 'Oro Rosa' };
  /* penca de largo L con la punta en (0,-L); hw = medio ancho a la fracción k del largo */
  const hw = (k, A) => A * Math.sin(Math.PI * Math.pow(k, 0.72)) + A * 0.3 * (1 - k),
    ANCHO = 37;
  const hoja = (L) => ({ L, v: L < 175 ? 0 : L < 325 ? 1 : 2 });
  const arma = (o) => {
    const a = o.g - o.h / 2 + 10,
      b = SUELO + 10 - (o.g + o.h / 2);
    o.sup = hoja(Math.max(30, a));
    o.inf = hoja(Math.max(30, b));
    return o;
  };
  let van = 0; // pencas que ya salieron en esta partida
  function columna(x) {
    /* las primeras pencas dejan más espacio y suben y bajan menos: sirven para agarrarle el modo */
    const facil = Math.max(0, 1 - van++ / 7),
      h = Math.max(quieto.matches ? 172 : 154, 214 - pts * 2.2) + 58 * facil,
      sube = 330 * (1 - 0.55 * facil),
      pr = cols.length ? cols[cols.length - 1].g : H * 0.45,
      lo = h / 2 + 54,
      hi = SUELO - h / 2 - 54;
    const g = lim(pr + (Math.random() - 0.5) * sube, Math.max(lo, pr - 165), Math.min(hi, pr + 165));
    return arma({
      x,
      g: lim(g, lo, hi),
      h,
      hoj: { dy: (Math.random() - 0.5) * (h - 92), i: (Math.random() * 40) | 0, ok: false },
    });
  }
  const S = (n) => Img(n),
    APAGA = (n) => {
      const o = S(n);
      return o.ok ? o.i : null;
    };
  /* la penca del render recibe la luz de la toma: cálida de un lado, sombra en la base; las de atrás, más oscuras */
  const vivas = new Map();
  const penca = (v, atras) => {
    const k = v + (atras ? 'a' : '');
    let o = vivas.get(k);
    if (o) return o;
    const im = APAGA('j-pen-' + v);
    if (!im) return null;
    o = document.createElement('canvas');
    o.width = im.width;
    o.height = im.height;
    const g = o.getContext('2d'),
      pinta = (x0, y0, x1, y1, ps) => {
        const d = g.createLinearGradient(x0, y0, x1, y1);
        ps.forEach(([q, col]) => d.addColorStop(q, col));
        g.fillStyle = d;
        g.fillRect(0, 0, o.width, o.height);
      };
    g.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    pinta(o.width * 0.2, 0, o.width * 0.8, 0, [
      [0, 'rgba(255,176,96,.34)'],
      [0.42, 'rgba(255,176,96,.06)'],
      [0.6, 'rgba(30,14,8,.10)'],
      [1, 'rgba(30,14,8,.52)'],
    ]);
    pinta(0, o.height, 0, o.height * 0.35, [
      [0, 'rgba(26,12,6,.78)'],
      [1, 'rgba(26,12,6,0)'],
    ]);
    if (atras)
      pinta(0, 0, 0, 1, [
        [1, 'rgba(52,26,14,.52)'],
        [0, 'rgba(52,26,14,.52)'],
      ]);
    vivas.set(k, o);
    return o;
  };
  /* cuadro del aleteo; f en ciclos */
  function dibuja(g, k, f, z = 1) {
    const p = PERS[k],
      i = APAGA(p.hoja);
    if (!i) {
      /* sin la imagen se sigue pudiendo jugar */
      g.fillStyle = '#f0b547';
      g.beginPath();
      g.arc(0, 0, 17 * z, 0, 6.283);
      g.fill();
      return;
    }
    const a = i.height,
      q = ((Math.floor(f * p.n) % p.n) + p.n) % p.n,
      s = p.s * z;
    g.drawImage(i, q * a, 0, a, a, -s / 2 + p.dx * z, -s / 2 + p.dy * z, s, s);
  }
  const lam = (x, y, i, s, mt, giro, volt, al = 1) => lamina(c, x, y, i, s, mt, giro, volt, al);
  /* mosaico sin costura: la imagen ya viene preparada para empatar consigo misma */
  const repite = (im, y, h, d) => {
    const w = (im.width * h) / im.height;
    for (let i = Math.floor(d / w); i * w - d < W + 9; i++) c.drawImage(im, i * w - d, y, w + 0.6, h);
  };

  function mide() {
    const a = caja.getBoundingClientRect();
    if (!a.width) return;
    const d = Math.min(2, devicePixelRatio || 1),
      h0 = H;
    cv.width = Math.round(a.width * d);
    cv.height = Math.round(a.height * d);
    H = Math.max(600, (370 * a.height) / a.width);
    esc = a.height / H;
    W = a.width / esc;
    SUELO = H - 62;
    izq = (parseFloat(getComputedStyle(caja).paddingLeft) || 0) / esc;
    c.setTransform(d * esc, 0, 0, d * esc, 0, 0);
    if (h0 != H && m) {
      const k = H / h0;
      m.y *= k;
      cols.forEach((o) => {
        o.g *= k;
        arma(o);
      });
    }
    pinta();
  }
  const X = () => Math.max(64, Math.min(W * 0.28, 230));
  function nuevo() {
    pts = 0;
    dist = 0;
    t = 0;
    tono = cielo();
    golpe = 0;
    aviso = 0;
    chis = [];
    cols = [];
    van = 0;
    m = { y: H * 0.45, vy: 0, a: 0, al: 0 };
    caja.classList.remove('noche');
    id('jPts').textContent = '0';
    cols.push(columna(X() + 400));
    while (cols[cols.length - 1].x < W + 60) cols.push(columna(cols[cols.length - 1].x + 262));
  }
  function aletea() {
    if (est == 'listo') {
      est = 'juega';
      pista.textContent = '';
    }
    if (est != 'juega') return;
    m.vy = -352;
    m.al = 1;
  }
  const choca = (o) => {
    const x = X();
    for (let k = 0; k < 9; k++) {
      const a = (k * TAU) / 8,
        px = x + (k < 8 ? R * Math.cos(a) : 0) - o.x,
        py = m.y + (k < 8 ? R * Math.sin(a) : 0),
        b = (SUELO + 10 - py) / o.inf.L,
        s = (py + 10) / o.sup.L;
      if (b > 0 && b < 1 && Math.abs(px) < hw(b, ANCHO)) return true;
      if (s > 0 && s < 1 && Math.abs(px) < hw(s, ANCHO)) return true;
    }
  };
  function sube() {
    const n0 = nivel();
    pts++;
    id('jPts').textContent = pts;
    const x = X();
    if (!quieto.matches)
      for (let i = 0; i < 9; i++)
        chis.push({
          x,
          y: m.y,
          vx: (Math.random() - 0.3) * 200,
          vy: (Math.random() - 0.6) * 220,
          v: 1,
          i: (Math.random() * 40) | 0,
          k: METAL[n0 % 3],
        });
    if (nivel() > n0) {
      pista.textContent = `¡Llenaste la ${NOM[METAL[n0 % 3]]}!`;
      aviso = 1.7;
      caja.classList.toggle('noche', cielo() > 2);
      id('jVoz').textContent = `Llenaste la ${NOM[METAL[n0 % 3]]}`;
    }
  }
  function avanza(dt) {
    t += dt;
    tono += (cielo() - tono) * Math.min(1, dt * 1.5);
    m.al = Math.max(0, m.al - dt * 3);
    golpe = Math.max(0, golpe - dt * 3);
    chis = chis.filter((p) => (p.v -= dt * 1.5) > 0);
    chis.forEach((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 420 * dt;
    });
    if (aviso > 0 && (aviso -= dt) <= 0 && est == 'juega') pista.textContent = '';
    if (est == 'listo') {
      m.y = modo == 'sigue' ? m.y : H * 0.45 + 8 * Math.sin(t * 3);
      m.a = 0;
      return;
    }
    m.vy = Math.min(560, m.vy + 1120 * dt);
    m.y += m.vy * dt;
    if (est == 'cae') {
      m.a += dt * 7;
      if (m.y > SUELO - 8) {
        m.y = SUELO - 8;
        est = 'suelo';
        setTimeout(fin, 420);
      }
      return;
    }
    if (est != 'juega') return;
    m.a = lim(m.vy / 620, -0.42, 0.95);
    if (m.y < R) {
      m.y = R;
      m.vy = Math.max(0, m.vy);
    }
    const v = (150 + Math.min(62, pts * 2)) * (quieto.matches ? 0.82 : 1);
    dist += v * dt;
    cols.forEach((o) => (o.x -= v * dt));
    if (cols[0].x < -60) cols.shift();
    const u = cols[cols.length - 1];
    if (u.x < W + 60) cols.push(columna(u.x + 262));
    for (const o of cols) {
      if (!o.hoj.ok && Math.hypot(o.x - X(), o.g + o.hoj.dy - m.y) < 29) {
        o.hoj.ok = true;
        sube();
      }
    }
    if (m.y > SUELO - R || cols.some((o) => Math.abs(o.x - X()) < 60 && choca(o))) {
      est = 'cae';
      m.vy = -240;
      golpe = quieto.matches ? 0 : 1;
    }
  }

  const VELO = [
    ['#ffdca0', 0.1, '#3a1a08'],
    ['#f7a83c', 0.2, '#3a1a08'],
    ['#c2402c', 0.3, '#2a0d08'],
    ['#0d1030', 0.6, '#070812'],
  ];
  function pinta() {
    if (!m) return;
    const k = Math.min(3, Math.floor(tono)),
      f = tono - k,
      A = VELO[k],
      B = VELO[Math.min(3, k + 1)],
      px = quieto.matches ? 0 : 1,
      noche = lim(tono - 2);
    c.save();
    if (golpe) c.translate(Math.sin(golpe * 40) * 5 * golpe, Math.cos(golpe * 33) * 4 * golpe);
    c.fillStyle = '#5a2f18';
    c.fillRect(-9, -9, W + 18, H + 18);
    const fo = APAGA('j-fondo');
    if (fo) repite(fo, -9, SUELO + 22, dist * 0.16 * px + 90);
    c.globalAlpha = A[1] + (B[1] - A[1]) * f;
    c.fillStyle = mez(A[0], B[0], f);
    c.fillRect(-9, -9, W + 18, H + 18);
    c.globalAlpha = 1;
    if (noche > 0.02) {
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 40; i++) {
        const w = W + 60,
          x = ((((az(i) * w - dist * 0.03 * px) % w) + w) % w) - 30;
        chispa(
          c,
          x,
          az(i + 40) * H * 0.5,
          1.2 + 2.2 * az(i + 80),
          noche * (0.35 + 0.5 * Math.abs(Math.sin(t * 0.8 + i))),
        );
      }
      c.globalCompositeOperation = 'source-over';
    }
    for (const o of cols) {
      if (o.x > W + 70) continue;
      for (const [q, y, s] of [
        [o.inf, SUELO + 10, 1],
        [o.sup, -10, -1],
      ]) {
        const im = APAGA('j-pen-' + q.v);
        if (!im) {
          c.fillStyle = '#5f8f5c';
          c.fillRect(o.x - 34, s > 0 ? y - q.L : y, 68, q.L);
          continue;
        }
        const L0 = [120, 240, 420][q.v],
          e = q.L / L0,
          una = (x, giro, ancho, largo, atras) => {
            c.save();
            c.translate(x, 0);
            c.rotate(giro);
            c.drawImage(penca(q.v, atras), -50 * ancho, -(L0 + 25) * e * largo, 100 * ancho, (L0 + 50) * e * largo);
            c.restore();
          },
          z = az(Math.round(o.g * 7));
        c.save();
        c.translate(o.x, y);
        c.scale(1, s);
        /* sale de su mata: dos pencas atrás, que solo se ven, y la de adelante, que es la que se esquiva */
        una(-17, -0.2 - 0.1 * z, 0.86, 0.6 + 0.12 * z, true);
        una(17, 0.29 - 0.1 * z, 0.86, 0.7 - 0.12 * z, true);
        una(0, 0, 1, 1);
        c.restore();
      }
      if (!o.hoj.ok) {
        const y = o.g + o.hoj.dy + (px ? 4 * Math.sin(t * 2.5 + o.hoj.i) : 0),
          mt = metal();
        c.globalCompositeOperation = 'lighter';
        chispa(c, o.x, y, 34, 0.42);
        c.globalCompositeOperation = 'source-over';
        lam(o.x, y, o.hoj.i, 17, mt, t * 0.8 * px + o.hoj.i, 0.5 * Math.sin(t * 1.6 * px + o.hoj.i));
        c.globalCompositeOperation = 'lighter';
        chispa(c, o.x + 6, y - 6, 5 + 7 * Math.abs(Math.sin(t * 2 + o.hoj.i)), 0.9);
        c.globalCompositeOperation = 'source-over';
      }
    }
    const su = APAGA('j-suelo');
    if (su) repite(su, SUELO - 6, H - SUELO + 15, dist);
    else {
      c.fillStyle = '#7a431f';
      c.fillRect(-9, SUELO, W + 18, H);
    }
    /* sombra de cada mata sobre la tierra */
    for (const o of cols) {
      if (o.x > W + 90) continue;
      const d = c.createRadialGradient(0, 0, 4, 0, 0, 62);
      d.addColorStop(0, 'rgba(20,8,3,.72)');
      d.addColorStop(1, 'rgba(20,8,3,0)');
      c.save();
      c.translate(o.x + 8, SUELO - 3);
      c.scale(1.15, 0.2);
      c.fillStyle = d;
      c.fillRect(-70, -70, 140, 140);
      c.restore();
    }
    if (noche > 0.02) {
      c.globalAlpha = noche * 0.45;
      c.fillStyle = '#0d1030';
      c.fillRect(-9, SUELO - 6, W + 18, H);
      c.globalAlpha = 1;
    }
    for (const p of chis) lam(p.x, p.y, p.i, 8, p.k, p.v * 9, p.v * 12, lim(p.v * 1.5));
    /* el personaje */
    c.save();
    c.translate(X(), m.y);
    c.rotate(m.a);
    dibuja(c, quien, est == 'juega' || est == 'listo' ? t * (px ? (m.al ? 4.2 : 1.7) : 0.8) : 0.25);
    c.restore();
    /* botella que se llena: la misma foto, apagada y luego viva desde el fondo */
    const n = pts % META,
      fr = APAGA('j-fra'),
      mt = metal();
    if (fr) {
      const a = fr.height,
        z = 98,
        x = izq + 4,
        y = 4,
        q = METAL.indexOf(mt),
        lv = 0.9 - (0.62 * n) / META;
      /* fondo propio, como el marcador: así no se pierde cuando pasa una penca detrás */
      if (c.roundRect) {
        c.fillStyle = '#1f0d09cc';
        c.beginPath();
        c.roundRect(x + 6, y, z - 12, z + 2, 16);
        c.fill();
      }
      c.globalAlpha = 0.42;
      c.filter = 'grayscale(1) brightness(.7)';
      c.drawImage(fr, q * a, 0, a, a, x, y, z, z);
      c.filter = 'none';
      c.globalAlpha = 1;
      if (n) c.drawImage(fr, q * a, a * lv, a, a * (1 - lv), x, y + z * lv, z, z * (1 - lv));
    }
    c.restore();
  }

  function cuadro(n) {
    raf = 0;
    if (caja.hidden) return;
    const dt = Math.min(0.05, (n - ult) / 1000);
    ult = n;
    if (est != 'panel' && est != 'suelo' && est != 'pausa') {
      acum += dt;
      while (acum >= PASO) {
        avanza(PASO);
        acum -= PASO;
      }
    }
    pinta();
    if (!panel.hidden && !id('jEl').hidden) pintaMinis(n);
    raf = requestAnimationFrame(cuadro);
  }
  function muestra(o) {
    est = o.est || 'panel';
    modo = '';
    panel.hidden = false;
    id('jPausa').hidden = true;
    pista.textContent = '';
    id('jTit').textContent = o.tit;
    id('jTxt').textContent = o.txt;
    id('jRec').textContent = o.rec || '';
    id('jRec').hidden = !o.rec;
    id('jEl').hidden = est == 'pausa';
    marca();
    id('jOk').textContent = o.ok;
    id('jVer').textContent = o.ver || '';
    id('jVer').hidden = !o.ver;
    panel.scrollTop = 0;
    id('jOk').focus({ preventScroll: true });
  }
  /* elegir personaje: radios nativos (flechas y lector de pantalla) con miniatura dibujada en lienzo */
  const minis = Object.keys(PERS).map((k) => {
    const l = document.createElement('label');
    l.className = 'jp';
    l.innerHTML = `<input type="radio" name="jp" value="${k}" class="sr"><canvas width="128" height="112" aria-hidden="true"></canvas><span class="sr">${PERS[k].nom}. ${PERS[k].txt}</span>`;
    id('jPers').append(l);
    l.firstChild.onchange = () => elige(k);
    return { k, l, g: l.querySelector('canvas').getContext('2d') };
  });
  function elige(k) {
    quien = k;
    try {
      localStorage.setItem('ingobernable-personaje', k);
    } catch {}
    tono = cielo();
    caja.classList.toggle('noche', cielo() > 2);
    marca();
    pinta();
    pintaMinis(0);
  }
  function marca() {
    minis.forEach((n) => {
      n.l.firstChild.checked = n.k == quien;
    });
    id('jQuien').innerHTML = `<b>${PERS[quien].nom}.</b> ${PERS[quien].txt}`;
    const v = document.querySelector('#jugar img');
    if (v) v.src = `img/i-${quien}.webp`;
  }
  function pintaMinis(n) {
    for (const o of minis) {
      const g = o.g,
        vivo = o.k == quien && !quieto.matches,
        s = n / 1000;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, 128, 112);
      g.setTransform(1, 0, 0, 1, 64, 56 + (PERS[o.k].my || 0) + (vivo ? 4 * Math.sin(s * 3) : 0));
      dibuja(g, o.k, vivo ? s * 1.6 : 0.2, PERS[o.k].mini);
    }
  }
  function lista(sigue) {
    panel.hidden = true;
    id('jPausa').hidden = false;
    modo = sigue ? 'sigue' : '';
    est = 'listo';
    pista.textContent = sigue ? 'Toca para seguir' : 'Toca para aletear';
    cv.focus && document.activeElement && document.activeElement.blur();
  }
  function fin() {
    if (caja.hidden) return;
    const nuevo_ = pts > rec;
    if (nuevo_) {
      rec = pts;
      try {
        localStorage.setItem('ingobernable-record', rec);
      } catch {}
    }
    const b = nivel(),
      k = metal(),
      tit = pts == 1 ? 'Juntaste 1 hojuela' : `Juntaste ${pts} hojuelas`;
    muestra({
      tit,
      txt: b
        ? `Llenaste ${b} ${b == 1 ? 'botella' : 'botellas'} e ibas en la ${NOM[k]}.`
        : `Te faltaron ${META - pts} para llenar la Plata.`,
      rec: nuevo_ ? 'Nuevo récord' : rec ? `Tu récord: ${rec}` : '',
      ok: 'Otra vez',
      ver: `Ver la ${NOM[k]}`,
    });
    id('jVoz').textContent = tit;
  }
  const pausa = () => {
    if (est != 'juega' && est != 'listo') return;
    muestra({
      est: 'pausa',
      tit: 'En pausa',
      txt: `Llevas ${pts} ${pts == 1 ? 'hojuela' : 'hojuelas'}.`,
      ok: 'Seguir',
    });
  };
  function abre(b) {
    if (!caja.hidden) return;
    for (const n of [
      'j-fondo',
      'j-suelo',
      'j-fra',
      'j-pen-0',
      'j-pen-1',
      'j-pen-2',
      ...Object.values(PERS).map((p) => p.hoja),
      ...METAL.map((m) => 'hoj-' + m),
    ])
      Img(n);
    abrio = b || null;
    api.al.abrir && api.al.abrir();
    caja.hidden = false;
    id('marco').inert = true;
    mide();
    nuevo();
    if (!raf) {
      ult = performance.now();
      raf = requestAnimationFrame(cuadro);
    }
    muestra({
      tit: 'Vuelo ingobernable',
      txt: `Toca para aletear y esquiva las pencas. Con ${META} hojuelas llenas una botella.${quieto.matches ? ' Aviso: el juego está en movimiento.' : ''}`,
      rec: rec ? `Tu récord: ${rec}` : '',
      ok: mayor ? 'Jugar' : 'Soy mayor de 18, jugar',
    });
  }
  function cierra() {
    if (caja.hidden) return;
    caja.hidden = true;
    est = 'panel';
    cancelAnimationFrame(raf);
    raf = 0;
    id('marco').inert = false;
    api.al.cerrar && api.al.cerrar();
    if (abrio && abrio.isConnected && abrio.offsetParent) abrio.focus({ preventScroll: true });
  }
  id('jOk').onclick = () => {
    if (est == 'pausa') return lista(true);
    mayor = true;
    nuevo();
    lista();
  };
  id('jVer').onclick = () => {
    const k = metal();
    cierra();
    api.al.ver && api.al.ver(k);
  };
  id('jPausa').onclick = pausa;
  id('jCerrar').onclick = cierra;
  cv.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    aletea();
  });
  addEventListener('keydown', (e) => {
    if (caja.hidden) return;
    if (e.key == 'Escape') {
      e.preventDefault();
      cierra();
      return;
    }
    if (e.key == 'Tab') {
      const f = [...caja.querySelectorAll('button,#jPers input:checked')].filter((x) =>
          x.closest('label') ? !id('jEl').hidden && !panel.hidden : x.offsetParent,
        ),
        i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      return;
    }
    if (e.key == 'Enter' && e.target.name == 'jp') {
      e.preventDefault();
      id('jOk').click();
      return;
    }
    if (
      panel.hidden &&
      (e.key == ' ' || e.key == 'ArrowUp' || (e.key == 'Enter' && document.activeElement.tagName != 'BUTTON'))
    ) {
      if (e.key == ' ' && document.activeElement.closest && document.activeElement.closest('.jBot')) return;
      e.preventDefault();
      if (!e.repeat) aletea();
    } else if (panel.hidden && e.key.toLowerCase() == 'p') pausa();
  });
  document.addEventListener('visibilitychange', () => document.hidden && pausa());
  addEventListener('blur', () => pausa());
  new ResizeObserver(() => {
    if (!caja.hidden) {
      pausa();
      mide();
    }
  }).observe(caja);
  marca();
  const api = {
    abre,
    quien: () => quien,
    cierra,
    record: () => rec,
    al: {},
    /* solo para pruebas: juega sola n segundos de simulación */
    _demo(seg, torpe) {
      let q = 0;
      for (let i = 0; i < seg / PASO && (est == 'juega' || est == 'listo'); i++) {
        if (est == 'listo') aletea();
        const o = cols.find((o) => o.x > X() - 34) || cols[0],
          cerca = o.x - X() < 150,
          meta = (cerca ? (o.hoj.ok ? o.g : o.g + o.hoj.dy * 0.8) : o.g) + 16;
        if (!torpe && m.y > meta && m.vy > -60) aletea();
        avanza(PASO);
        q = i;
      }
      pinta();
      return { pts, est, seg: q * PASO, W: Math.round(W), H: Math.round(H) };
    },
  };
  return api;
})();
