/* ───────── 2. La escena: seis tomas modeladas y renderizadas en Blender ─────────
   Cada paso es una placa (vertical u horizontal) con su mapa de profundidad: el sombreador mueve la cámara de verdad.
   Fuego, humo, burbujas, vapor, gotas y hojuelas se animan encima, anclados a coordenadas 3D (ANC). */
const PASOS = [
  [
    'Maguey',
    'El cupreata crece por años en el cerro. Se le quitan las pencas y queda la piña, donde guarda el azúcar.',
  ],
  [
    'Horno',
    'Las piñas se tapan con tierra sobre piedra caliente. El calor vuelve dulce el maguey y le deja su ahumado.',
  ],
  ['Molienda', 'La piedra aplasta el maguey cocido hasta sacarle la fibra y el jugo dulce.'],
  ['Fermentación', 'Las levaduras se comen el azúcar. Lo que sueltan es alcohol y el gas que hace las burbujas.'],
  ['Destilación', 'El fuego evapora el alcohol, el agua fría lo regresa a líquido y el mezcal cae gota a gota.'],
  ['Botella', 'Se embotella en tres ediciones: con hojuelas de plata, de oro de 24K o de oro rosa de 24K.'],
];
const INTRO = [
  'Mezcal artesanal de Zihuaquio',
  'Con hojuelas de plata, de oro de 24K o de oro rosa. Así se hace, en seis pasos.',
];
const quieto = matchMedia('(prefers-reduced-motion:reduce)');
let uid = 0;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lin = (p, a, b) => lim((p - a) / (b - a));
const sua = (k) => k * k * (3 - 2 * k);
const az = (i) => {
  const s = Math.sin(i * 127.1 + 3.7) * 43758.5;
  return s - Math.floor(s);
};
const mez = (a, b, k) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const MET = {
  oro: ['#fff8cf', '#f8bf27', '#ad6c08'],
  plata: ['#ffffff', '#c9d3db', '#74838f'],
  rosa: ['#ffeae1', '#f0a08a', '#a0473c'],
};
const vm = (t) => `--h1:${MET[t][0]};--h2:${MET[t][1]};--h3:${MET[t][2]}`;

/* imágenes: se piden una vez y se comparten entre portada, plática y juego */
const Img = (() => {
  const c = new Map();
  return (n, al) => {
    let o = c.get(n);
    if (!o) {
      const i = new Image();
      o = { i, ok: false, al: [] };
      c.set(n, o);
      i.decoding = 'async';
      i.onload = () => {
        o.ok = true;
        o.al.splice(0).forEach((f) => f());
      };
      i.onerror = () => {
        o.mal = true;
        o.al.splice(0).forEach((f) => f());
      };
      i.src = n.startsWith('data:') ? n : 'img/' + n + '.webp';
    }
    if (al && !o.ok && !o.mal) o.al.push(al);
    return o;
  };
})();
/* hojuelas de verdad: tira de 4 láminas por metal; gira, da la vuelta y destella */
const lamina = (g, x, y, i, s, mt, giro, volt, al = 1) => {
  const h = Img('hoj-' + mt);
  if (!h.ok) return;
  const a = h.i.height;
  g.save();
  g.translate(x, y);
  g.rotate(giro);
  g.scale(1, 0.18 + 0.82 * Math.abs(Math.cos(volt)));
  g.globalAlpha *= al;
  g.drawImage(h.i, (i & 3) * a, 0, a, a, -s, -s, 2 * s, 2 * s);
  g.restore();
};
const chispa = (() => {
  let c;
  return (g, x, y, r, al, tono = 0) => {
    if (!c) {
      c = ['255,246,220', '255,150,60'].map((q) => {
        const k = document.createElement('canvas');
        k.width = k.height = 64;
        const x = k.getContext('2d'),
          d = x.createRadialGradient(32, 32, 0, 32, 32, 32);
        d.addColorStop(0, `rgba(${q},1)`);
        d.addColorStop(0.22, `rgba(${q},.55)`);
        d.addColorStop(1, `rgba(${q},0)`);
        x.fillStyle = d;
        x.fillRect(0, 0, 64, 64);
        return k;
      });
    }
    if (al <= 0) return;
    g.globalAlpha = al;
    g.drawImage(c[tono], x - r, y - r, 2 * r, 2 * r);
    g.globalAlpha = 1;
  };
})();

/* burbuja de gas: centro casi transparente, borde que atrapa luz y un reflejo arriba a la izquierda */
const burbuja = (() => {
  let c;
  return (g, x, y, r, al) => {
    if (!c) {
      c = document.createElement('canvas');
      c.width = c.height = 64;
      const k = c.getContext('2d');
      let d = k.createRadialGradient(34, 36, 6, 32, 32, 30);
      [
        [0, 'rgba(255,236,190,.10)'],
        [0.62, 'rgba(255,226,160,.16)'],
        [0.84, 'rgba(255,240,205,.62)'],
        [0.95, 'rgba(150,80,20,.35)'],
        [1, 'rgba(120,60,10,0)'],
      ].forEach(([p, q]) => d.addColorStop(p, q));
      k.fillStyle = d;
      k.fillRect(0, 0, 64, 64);
      d = k.createRadialGradient(22, 21, 0, 22, 21, 9);
      d.addColorStop(0, 'rgba(255,255,255,.95)');
      d.addColorStop(1, 'rgba(255,255,255,0)');
      k.fillStyle = d;
      k.fillRect(8, 8, 30, 30);
    }
    if (al <= 0) return;
    g.globalAlpha = al;
    g.drawImage(c, x - r, y - r, 2 * r, 2 * r);
    g.globalAlpha = 1;
  };
})();

const crearEscena = (() => {
  const DUR = [10, 10, 9, 10, 11, 13],
    TAM = { v: [900, 1600], h: [1728, 1080] };
  /* centro de interés de cada placa, para que quede entre el chat y el panel */
  const FOCO = {
    v: [
      [0.48, 0.635],
      [0.5, 0.65],
      [0.51, 0.65],
      [0.5, 0.65],
      [0.51, 0.65],
      [0.5, 0.652],
    ],
    h: [
      [0.565, 0.62],
      [0.5, 0.595],
      [0.5, 0.595],
      [0.5, 0.595],
      [0.5, 0.595],
      [0.5, 0.6],
    ],
  };
  /* etiqueta: [texto, ancla, {v:[dx,dy], h:[dx,dy]}, desde, hasta] · px desde el ancla hasta el centro de la etiqueta */
  const ETQ = [
    [
      ['Pencas anchas, dientes cobrizos', 'pencas', { v: [-20, -92], h: [30, -86] }, 0.05],
      ['Piña: el corazón', 'pina', { v: [-20, 74], h: [-20, 92] }, 0.28],
      ['Coa: corta las pencas', 'coa', { v: null, h: [30, -120] }, 0.5],
    ],
    [
      ['Tierra que tapa', 'tierra', { v: [-40, -40], h: [-110, -46] }, 0.04],
      ['Piñas', 'pinas', { v: [104, -20], h: [190, -20] }, 0.18],
      ['Piedra caliente', 'piedra', { v: [-86, -6], h: [-250, 0] }, 0.32],
      ['Leña', 'lena', { v: [116, 6], h: [240, 10] }, 0.46],
    ],
    [
      ['Piedra que gira', 'piedra', { v: [-10, -74], h: [0, -84] }, 0.05],
      ['Maguey cocido', 'cocido', { v: [-10, 62], h: [-30, 78] }, 0.24],
      ['Fibra y jugo dulce', 'fibra', { v: [40, 84], h: [60, 92] }, 0.42],
    ],
    [
      ['Burbujas de gas', 'espuma', { v: [54, -52], h: [90, -60] }, 0.05],
      ['Primero hay azúcar', 'azucar', { v: [30, 40], h: [30, 46] }, 0.12, 0.52],
      ['Se vuelve alcohol', 'alcohol', { v: [-30, 40], h: [-30, 46] }, 0.54],
      ['Tina de madera', 'tina', { v: [10, -44], h: [-110, -40] }, 0.3],
    ],
    [
      ['Fuego', 'fuego', { v: [-62, 40], h: [-150, 20] }, 0.05],
      ['Vapor de alcohol', 'vapor', { v: [128, -14], h: [190, -34] }, 0.2],
      ['Agua fría', 'agua', { v: [34, -62], h: [150, -40] }, 0.38],
      ['Mezcal', 'mezcal', { v: [-70, 46], h: [110, 30] }, 0.55],
    ],
    [
      ['Plata', 't_plata', { v: [0, -18], h: [0, -20] }, 0.04],
      ['Oro 24K', 't_oro', { v: [0, -18], h: [0, -20] }, 0.12],
      ['Oro Rosa', 't_rosa', { v: [0, -18], h: [0, -20] }, 0.2],
    ],
  ];
  /* videos cortos que se pegan a la placa con el mismo movimiento de cámara. zona: [x, y, ancho, alto] en cada toma (si no está aquí, viene en ANC);
     base: debajo va la toma sin lo que se mueve; vueltas: se repite; sigue: la etiqueta que acompaña al movimiento */
  const VIDEOS = {
    0: { n: 'jima', base: true, sigue: 'coa' },
    2: {
      n: 'tahona',
      base: true,
      sigue: 'piedra',
      vueltas: true,
      zona: { v: [0, 0.38, 1, 0.46], h: [0.06, 0.22, 0.92, 0.64] },
    },
    5: { n: 'llena' },
  };
  const LLENA = 0.7; // parte del paso 6 en que la botella ya quedó llena
  const ETQ_VIDEO = {
    0: [
      ['Pencas anchas, dientes cobrizos', 'pencas', { v: [-20, -92], h: [30, -86] }, 0.03, 0.42],
      ['Coa: corta las pencas', 'coa', { v: [92, -46], h: [165, -58] }, 0.1, 0.74],
      ['Piña: el corazón', 'corazon', { v: [-20, -96], h: [-130, -80] }, 0.78],
    ],
    5: [
      ['Plata', 't_plata', { v: [0, -18], h: [0, -20] }, 0.04],
      ['Oro Rosa', 't_rosa', { v: [0, -18], h: [0, -20] }, 0.04],
      ['Hojuelas de oro de 24K', 'entran', { v: [0, 74], h: [110, 70] }, 0.14, 0.62],
      ['Oro 24K', 't_oro', { v: [0, -18], h: [0, -20] }, 0.68],
    ],
  };
  const VS =
    'attribute vec2 p;uniform vec4 r;varying vec2 v;void main(){v=r.xy+(p*vec2(.5,-.5)+.5)*r.zw;gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D a,b,z;uniform vec2 m;uniform float f,t,al,as;uniform vec4 hu,fu,lr,ll;uniform sampler2D l;uniform float lo;
 float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
 float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1.,0.)),q.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),q.x),q.y);}
 float fb(vec2 p){return n(p)*.55+n(p*2.1+3.)*.28+n(p*4.3+7.)*.17;}
 /* lengua de fuego: ruido que sube, se afila y se enfría hacia la punta */
 vec3 fl(vec2 q){float w=.5-.5*q.y;q.x+=(n(vec2(q.x*4.+9.,q.y*2.6-t*1.9))-.5)*.42*q.y+(n(vec2(q.x*11.,q.y*6.-t*3.1))-.5)*.12;float s=fb(vec2(q.x*6.5+2.,q.y*2.3-t*2.3)),k=s*1.75*(1.-smoothstep(w*.55,w+.10,abs(q.x)))-q.y*.92-.30;
  float i=smoothstep(0.,.30,k);return mix(mix(vec3(.85,.10,.01),vec3(1.,.42,.06),smoothstep(.02,.30,k)),vec3(1.,.86,.48),smoothstep(.28,.70,k))*i*smoothstep(-.02,.20,q.y);}
 void main(){vec2 u=v;for(int i=0;i<4;i++)u=v+m*(texture2D(z,u).r-.42);
  if(fu.w>0.){vec2 q=vec2((v.x-fu.x)*as,v.y-fu.y);float c=exp(-dot(q*q,vec2(1./(fu.z*fu.z),1./(fu.z*fu.z*2.6))));u.x+=(n(vec2(v.x*60.,v.y*38.+t*3.2))-.5)*.0065*c*fu.w;}
  u=clamp(u,.002,.998);vec3 c=mix(texture2D(b,u).rgb,texture2D(a,u).rgb,f);
  if(lo>0.){vec2 k=(u-lr.xy)/lr.zw;if(k.x>=0.&&k.x<=1.&&k.y>=0.&&k.y<=1.){float g=texture2D(l,vec2(k.x,.502+k.y*.496)).r;c=mix(c,texture2D(l,vec2(k.x,.002+k.y*.496)).rgb,g*lo);}}
  if(ll.w>0.){vec2 q=vec2((u.x-ll.x)/ll.z,(ll.y-u.y)/ll.w);if(q.y>-.05&&q.y<1.&&abs(q.x)<.5){vec3 e=fl(q)*smoothstep(1.,.86,q.y)*smoothstep(.5,.44,abs(q.x));c=1.-(1.-c)*(1.-e);}}
  if(hu.w>0.){float y=hu.y-v.y;if(y>0.){float x=(v.x-hu.x)*as-(n(vec2(y*5.-t*.30,1.7))-.5)*1.1*y;float w=hu.z*(.5+y*3.4),g=exp(-x*x/(w*w))*smoothstep(0.,.035,y)*(1.-smoothstep(.16,.42,y));if(g>.01){float s=fb(vec2(x*15.+3.,y*12.+t*.5));c=mix(c,vec3(.78,.67,.58),clamp(g*smoothstep(.34,.86,s)*hu.w,0.,.7));}}}
  gl_FragColor=vec4(c,1.)*al;}`;
  return function (host, stage, panel, op = {}) {
    const portada = host != stage;
    host.innerHTML =
      '<canvas class="gl"></canvas><canvas class="fx"></canvas><div class="ets"><svg><g></g></svg></div>';
    let [cg, cf] = host.querySelectorAll('canvas');
    const fx = cf.getContext('2d'),
      ets = host.querySelector('.ets'),
      lineas = ets.querySelector('g');
    let gl = null,
      pr,
      U = {},
      dosD = null;
    try {
      gl = cg.getContext('webgl', {
        alpha: false,
        antialias: false,
        preserveDrawingBuffer: true,
        powerPreference: 'low-power',
      });
    } catch {}
    if (gl) {
      const sh = (t, s) => {
        const x = gl.createShader(t);
        gl.shaderSource(x, s);
        gl.compileShader(x);
        return x;
      };
      pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(pr);
      if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
        gl.useProgram(pr);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const p = gl.getAttribLocation(pr, 'p');
        gl.enableVertexAttribArray(p);
        gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
        for (const n of ['r', 'a', 'b', 'z', 'm', 'f', 't', 'al', 'as', 'hu', 'fu', 'lr', 'lo', 'l', 'll'])
          U[n] = gl.getUniformLocation(pr, n);
        gl.uniform1i(U.a, 0);
        gl.uniform1i(U.b, 1);
        gl.uniform1i(U.z, 2);
        gl.uniform1i(U.l, 3);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      } else gl = null;
    }
    if (!gl) dosD = cg.getContext('2d');
    const texs = new Map(),
      tex = (k, i) => {
        let x = texs.get(k);
        if (!x) {
          x = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, x);
          for (const [a, b] of [
            [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
            [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
            [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
            [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
          ])
            gl.texParameteri(gl.TEXTURE_2D, a, b);
          i
            ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i)
            : gl.texImage2D(
                gl.TEXTURE_2D,
                0,
                gl.RGB,
                1,
                1,
                0,
                gl.RGB,
                gl.UNSIGNED_BYTE,
                new Uint8Array([107, 107, 107]),
              );
          texs.set(k, x);
        }
        return x;
      };
    /* si el navegador no deja usar las imágenes como textura, se sigue en 2D */
    const sinGL = () => {
      gl = null;
      const c = cg.cloneNode();
      cg.replaceWith(c);
      cg = c;
      cg.width = Math.round(W * D);
      cg.height = Math.round(H * D);
      dosD = cg.getContext('2d');
    };
    /* el video del paso que se ve, y si ya se está pintando */
    const vids = new Map();
    let vid = null,
      girando = false;
    const hayVideos = () => gl && !quieto.matches && !(navigator.connection && navigator.connection.saveData);
    const video = (i) => {
      const d = VIDEOS[i];
      if (!d || !hayVideos()) return null;
      const k = d.n + '-' + or;
      let v = vids.get(k);
      if (!v) {
        v = document.createElement('video');
        v.muted = v.playsInline = true;
        v.loop = !!d.vueltas;
        v.setAttribute('muted', '');
        v.setAttribute('playsinline', '');
        v.preload = 'auto';
        vids.set(k, v);
        /* se baja completo para poder saltar a cualquier cuadro, aunque el servidor no mande pedazos */
        const url = `img/${k}.mp4`;
        const lista = () => {
          if (vid == v) {
            alDia();
            gira();
          }
        };
        fetch(url)
          .then((r) => (r.ok ? r.blob() : Promise.reject()))
          .then((b) => {
            v.src = URL.createObjectURL(b);
            lista();
          })
          .catch(() => {
            v.src = url;
            lista();
          });
        v.onseeked = v.onloadeddata = () => vivo && !raf && pinta();
      }
      return v;
    };
    /* los que corren una sola vez van con el avance del paso */
    const alDia = () => {
      if (!vid || VIDEOS[paso].vueltas) return;
      const s = p * larga();
      vid.currentTime = vid.duration ? Math.min(s, vid.duration - 0.05) : s;
    };
    const gira = () => {
      vid = video(paso);
      for (const v of vids.values()) if (v != vid) v.pause();
      if (vid) anda ? vid.play().catch(() => {}) : vid.pause();
    };
    const sinL = !portada;
    /* panel */
    panel.innerHTML = `<div class="pasos">${PASOS.concat(sinL ? [] : [INTRO])
      .map(([a, b]) => `<p><b>${a}</b> ${b}</p>`)
      .join('')}</div>
 <div class="ctrl"><button type="button" aria-label="Paso anterior"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="play"></button><button type="button" aria-label="Paso siguiente"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
 <ol>${PASOS.map(([a], i) => `<li><button type="button" aria-label="Paso ${i + 1} de 6: ${a}"><i></i><span>${a}</span></button></li>`).join('')}</ol></div><p class="mayor">Solo para mayores de 18 años. Evita el exceso.</p>`;
    const q = (s, r) => [...r.querySelectorAll(s)],
      ps = q('.pasos p', panel),
      [ant, play, sig] = panel.querySelectorAll('.ctrl>button'),
      tabs = q('li button', panel),
      cajaP = panel.querySelector('.pasos');
    /* paso -1 = bienvenida: se ve la toma de las botellas y luego empieza el recorrido */
    let paso = op.paso != null ? op.paso : portada ? -1 : 0,
      p = 0,
      t = 2,
      anda = !quieto.matches,
      raf = 0,
      ult = 0,
      vivo = true,
      W = 0,
      H = 0,
      D = 1,
      cx = 0,
      cy = 0,
      alto = 0,
      ancho = 0,
      lado = false,
      or = 'v',
      ex = 1,
      sale = null,
      px = 0,
      py = 0,
      mx = 0,
      my = 0,
      espera = 0,
      salto = 0,
      etq = [];
    const pl = (i) => (i < 0 ? 5 : i),
      nom = (i) => `e${pl(i) + 1}-${or}`,
      larga = () => (paso < 0 ? 6 : DUR[paso]);
    const pide = (i) => {
      const n = nom(i),
        re = () => {
          if (vivo && n == nom(paso)) pinta(true);
        };
      Img(n, re);
      gl && Img(n + '-z', re);
      if (pl(i) == 1 || pl(i) == 4) gl && Img(n + '-b', re);
      /* la misma toma sin lo que se mueve: queda debajo del video */
      if (VIDEOS[i] && VIDEOS[i].base && hayVideos()) [Img(n + '-b', re), Img(n + '-bz', re)];
      video(i);
    };
    const rect = (i, z = 1) => {
      const [pw, ph] = TAM[or],
        [fx_, fy] = FOCO[or][pl(i)],
        s0 = Math.max(W / pw, H / ph) * 1.06,
        s =
          Math.max(
            s0,
            Math.min(
              Math.max(cx / fx_ / pw, (W - cx) / (1 - fx_) / pw, cy / fy / ph, (H - cy) / (1 - fy) / ph),
              or == 'h'
                ? Math.min((alto * (lado ? 1.02 : 1.4)) / (0.47 * ph), ancho / (0.6 * pw))
                : (alto * (alto < 200 ? 1.1 : 1.4)) / (0.3 * ph),
            ),
          ) * z,
        w = pw * s,
        h = ph * s;
      return [lim(cx - fx_ * w, W - w, 0), lim(cy - fy * h, H - h, 0), w, h];
    };
    const zoom = (i, pp) => (quieto.matches ? 1 : 1 + 0.045 * (i == paso ? pp : 1));
    const llamas = () =>
      quieto.matches
        ? 1
        : 0.8 + 0.16 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1) + 0.12 * Math.sin(t * 17.7 + 2 * Math.sin(t * 2.3));
    function placa(i, al, pp) {
      try {
        return placa_(i, al, pp);
      } catch (e) {
        if (!gl) throw e;
        sinGL();
        return placa_(i, al, pp);
      }
    }
    function placa_(i, al, pp) {
      const n = nom(i),
        o = Img(n),
        r = rect(i, zoom(i, pp)),
        lq = Img('data:image/webp;base64,' + LQ[n], () => pinta(true)),
        im = o.ok ? o : lq;
      if (!im.ok) return false;
      if (!gl) {
        dosD.globalAlpha = al;
        dosD.imageSmoothingQuality = 'high';
        dosD.drawImage(im.i, r[0] * D, r[1] * D, r[2] * D, r[3] * D);
        return true;
      }
      const fuego = pl(i) == 1 || pl(i) == 4,
        d = VIDEOS[i],
        v = d && video(i),
        base = v && d.base,
        b = fuego || base ? Img(n + '-b') : { ok: false },
        zb = base ? Img(n + '-bz') : { ok: false },
        conVideo = !!v && v.readyState > 1 && (!base || (b.ok && zb.ok)),
        z = conVideo && base ? zb : Img(n + '-z'),
        hayB = (fuego && b.ok && o.ok) || (conVideo && base),
        A = ANC[n],
        mv = quieto.matches ? 0 : 1;
      if (i == paso) girando = conVideo;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex(o.ok ? n : n + 'l', im.i));
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, hayB ? tex(n + 'b', b.i) : tex(o.ok ? n : n + 'l', im.i));
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, z.ok ? tex(n + (conVideo && base ? 'bz' : 'z'), z.i) : tex('gris'));
      gl.uniform4f(U.r, -r[0] / r[2], -r[1] / r[3], W / r[2], H / r[3]);
      gl.uniform2f(U.m, mx * mv, my * mv);
      gl.uniform1f(U.f, conVideo && base ? 0 : hayB ? llamas() : 1);
      gl.uniform1f(U.t, t);
      gl.uniform1f(U.al, al);
      gl.uniform1f(U.as, TAM[or][0] / TAM[or][1]);
      const hu =
          pl(i) == 1
            ? [...A.humo, 0.045, 0.95]
            : pl(i) == 4
              ? [A.agua[0] - 0.05, A.agua[1] - 0.02, 0.03, 0.28]
              : [0, 0, 1, 0],
        fu =
          pl(i) == 1
            ? [(A.brasa[0][0] + A.brasa[1][0]) / 2, A.brasa[0][1] - 0.05, 0.16, mv]
            : pl(i) == 4
              ? [A.fuego[0], A.fuego[1] - 0.02, 0.07, mv]
              : [0, 0, 1, 0];
      gl.uniform1f(U.lo, conVideo ? 1 : 0);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, tex(conVideo ? 'vid' : 'gris'));
      if (conVideo) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v);
        gl.uniform4f(U.lr, ...(A.zona || d.zona[or]));
      }
      {
        const [m, q] =
          pl(i) == 4
            ? A.boca
            : [
                [0, 0],
                [0, 0],
              ];
        gl.uniform4f(
          U.ll,
          (m[0] + q[0]) / 2,
          Math.max(m[1], q[1]),
          Math.abs(q[0] - m[0]),
          pl(i) == 4 ? Math.abs(q[1] - m[1]) : 0,
        );
      }
      gl.uniform4f(U.hu, ...hu);
      gl.uniform4f(U.fu, ...fu);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    }
    /* de coordenadas de placa a pantalla, con el mismo corrimiento de cámara */
    const enP = (i, pp, d = 0.8) => {
      const r = rect(i, zoom(i, pp)),
        k = quieto.matches ? 0 : d - 0.42;
      return ([x, y]) => [r[0] + (x - mx * k) * r[2], r[1] + (y - my * k) * r[3]];
    };
    const dentro = (P, x, y) => {
      let c = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const [a, b] = P[i],
          [d, e] = P[j];
        if (b > y != e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c;
      }
      return c;
    };
    const camino = (P, u) => {
      let L = 0;
      const l = P.map((a, i) => (i ? (L += Math.hypot(a[0] - P[i - 1][0], a[1] - P[i - 1][1])) : 0)),
        d = u * L;
      let i = 1;
      while (i < P.length - 1 && l[i] < d) i++;
      const k = (d - l[i - 1]) / (l[i] - l[i - 1] || 1);
      return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k];
    };
    /* máscara del render: qué píxel es líquido visible de cada botella (R plata, G oro, B rosa) */
    const MASCARA = { plata: 0, oro: 1, rosa: 2 };
    let masc = null;
    const pideMascara = () => {
      const n = `e6-${or}-m`;
      if (masc && masc.n == n) return;
      const o = Img(n, () => pideMascara());
      if (!o.ok) return;
      try {
        const c = document.createElement('canvas'),
          g = c.getContext('2d', { willReadFrequently: true });
        c.width = o.i.width;
        c.height = o.i.height;
        g.drawImage(o.i, 0, 0);
        masc = { n, w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data };
      } catch {
        masc = { n, d: null };
      }
    };
    const enBotella = (k, x, y) => {
      if (!masc || !masc.d || masc.n != `e6-${or}-m` || x < 0 || y < 0 || x >= 1 || y >= 1) return false;
      return masc.d[(Math.floor(y * masc.h) * masc.w + Math.floor(x * masc.w)) * 4 + MASCARA[k]] > 140;
    };
    const FX = [
      (A, s, e) => {
        fx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 34; i++) {
          const v = (t * (0.012 + az(i) * 0.02) + az(i + 9)) % 1,
            [x, y] = s([(az(i + 3) + v * 0.35) % 1, 0.46 + 0.42 * az(i + 5) - 0.1 * v]);
          chispa(
            fx,
            x + 6 * Math.sin(t * 0.7 + i),
            y,
            e * (1.5 + 3.5 * az(i + 7)),
            (0.18 + 0.5 * az(i + 2)) * Math.sin(v * Math.PI),
          );
        }
      },
      (A, s, e) => {
        fx.globalCompositeOperation = 'lighter';
        const [a, b] = A.brasa;
        for (let i = 0; i < 40; i++) {
          const v = (t * (0.1 + az(i) * 0.16) + az(i + 5)) % 1,
            x = a[0] + (b[0] - a[0]) * az(i + 9) + 0.012 * Math.sin(t * 2 + i),
            y = a[1] - 0.2 * v,
            [X, Y] = s([x, y]);
          chispa(fx, X, Y, e * (1.6 + 3.2 * az(i + 3)) * (1 - v * 0.5), (1 - v) * 0.9, 1);
        }
      },
      (A, s, e) => {
        fx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 46; i++) {
          const v = (t * (0.02 + az(i) * 0.03) + az(i + 9)) % 1,
            [x, y] = s([0.04 + 0.92 * az(i + 3) + 0.03 * Math.sin(t * 0.4 + i), 0.3 + 0.5 * az(i + 5) + 0.1 * v]);
          chispa(fx, x, y, e * (1 + 2.2 * az(i + 7)), (0.12 + 0.4 * az(i + 2)) * Math.sin(v * Math.PI));
        }
      },
      (A, s, e) => {
        const Q = A.liquido,
          en = (u, v) => {
            const a = 1 - v;
            return [
              (Q[0][0] * (1 - u) + Q[1][0] * u) * a + (Q[3][0] * (1 - u) + Q[2][0] * u) * v,
              (Q[0][1] * (1 - u) + Q[1][1] * u) * a + (Q[3][1] * (1 - u) + Q[2][1] * u) * v,
            ];
          };
        for (let i = 0; i < 120; i++) {
          const col = i % 3 ? Math.floor(az(i) * 11) / 11 + 0.045 : az(i),
            v = (t * (0.07 + az(i + 2) * 0.13) + az(i + 5)) % 1,
            u = lim(col + 0.012 * Math.sin(t * 2.2 + i) + (az(i + 8) - 0.5) * 0.03, 0.02, 0.98),
            [x, y] = s(en(u, v)),
            r = e * (0.9 + 3.1 * az(i + 4) ** 3) * (0.55 + 0.6 * v),
            al = 0.75 * Math.min(1, v * 8) * (1 - lin(v, 0.95, 1));
          burbuja(fx, x, y, r * 1.5, Math.min(1, al * 1.25));
        }
        fx.globalAlpha = 1;
      },
      (A, s, e) => {
        fx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 20; i++) {
          const v = (t * 0.13 + i / 20) % 1,
            [x, y] = s(camino(A.cuello, v));
          chispa(
            fx,
            x + e * 2 * Math.sin(t * 3 + i),
            y + e * 2 * Math.cos(t * 2.3 + i * 2),
            e * (4 + 4 * az(i)),
            0.42 * Math.sin(v * Math.PI),
          );
        }
        for (let i = 0; i < 26; i++) {
          const v = (t * 0.05 + i / 26) % 1,
            [x, y] = s(camino(A.serp, v));
          chispa(fx, x, y, e * (1.5 + 1.1 * az(i)), 0.42);
        }
        const [a, b] = A.gota,
          g = (t * 1.1) % 1,
          d = g < 0.55 ? 0 : ((g - 0.55) / 0.45) ** 2,
          [x, y] = s([a[0] + (b[0] - a[0]) * d, a[1] + (b[1] - a[1]) * d]);
        fx.globalCompositeOperation = 'source-over';
        fx.fillStyle = '#fff4d6';
        fx.globalAlpha = 0.95;
        fx.beginPath();
        fx.ellipse(x, y, e * 1.7 * (g < 0.55 ? 0.4 + g : 1), e * 2.3 * (g < 0.55 ? 0.4 + g : 1), 0, 0, 6.283);
        fx.fill();
        fx.globalAlpha = 1;
        fx.globalCompositeOperation = 'lighter';
        const [m, n] = A.boca;
        for (let i = 0; i < 14; i++) {
          const v = (t * (0.35 + az(i) * 0.4) + az(i + 5)) % 1,
            [X, Y] = s([
              m[0] + (n[0] - m[0]) * (0.2 + 0.6 * az(i + 9)) + 0.004 * Math.sin(t * 5 + i),
              m[1] + (n[1] - m[1]) * v * 1.05,
            ]);
          chispa(fx, X, Y, e * (1.2 + 2 * az(i + 3)), (1 - v) * 0.8, 1);
        }
      },
      (A, s, e) => {
        pideMascara();
        for (const [k, n0] of [
          ['plata', 38],
          ['rosa', 38],
          ['oro', girando ? Math.round(64 * lin(p, LLENA, LLENA + 0.1)) : 64],
        ]) {
          const Q = A[k];
          for (let i = 0; i < n0; i++) {
            const j = i + (k == 'oro' ? 0 : k == 'plata' ? 100 : 200),
              w = 0.16 + az(j) * 0.22,
              f = az(j + 3) * 6.283,
              u = 0.5 + (0.1 + 0.38 * az(j + 5)) * Math.cos(t * w + f) + 0.03 * Math.sin(t * 1.3 + j),
              v = lim(0.5 + 0.47 * Math.sin(t * w * 0.62 + az(j + 9) * 6.283), 0.02, 0.93),
              x = (Q[0][0] * (1 - u) + Q[1][0] * u) * (1 - v) + (Q[5][0] * (1 - u) + Q[2][0] * u) * v,
              y = (Q[0][1] * (1 - u) + Q[1][1] * u) * (1 - v) + (Q[5][1] * (1 - u) + Q[2][1] * u) * v;
            if (!enBotella(k, x, y)) continue;
            const [X, Y] = s([x, y]),
              b = t * (0.8 + az(j + 7)) + j;
            lamina(fx, X, Y, j, e * (1.8 + 3.6 * az(j + 4) ** 2), k, t * w * 2 + j, b, 0.92);
            const l = Math.pow(Math.abs(Math.cos(b)), 40);
            if (l > 0.25 && i % 3 == 0) {
              fx.globalCompositeOperation = 'lighter';
              chispa(fx, X, Y, e * 7 * l, 0.8 * l);
              fx.globalCompositeOperation = 'source-over';
            }
          }
        }
      },
    ];
    function etiquetas() {
      ets.querySelectorAll('span').forEach((x) => x.remove());
      lineas.innerHTML = '';
      etq =
        paso < 0
          ? []
          : ((hayVideos() && ETQ_VIDEO[paso]) || ETQ[paso]).map(([tx, k, pos, de, ha]) => {
              const s = document.createElement('span'),
                l = document.createElementNS('http://www.w3.org/2000/svg', 'g');
              s.textContent = tx;
              ets.append(s);
              l.innerHTML = '<path/><circle r="3.500"/>';
              lineas.append(l);
              return { s, l, k, pos, de, ha };
            });
      acomoda();
    }
    /* lo que se mueve en el video lleva su etiqueta consigo */
    const enVia = (via) => {
      const q = Math.min(0.9999, (vid.currentTime || 0) / (vid.duration || 10)) * via.length,
        i = Math.floor(q),
        k = VIDEOS[paso].vueltas || i < via.length - 1 ? q - i : 0,
        a = via[i % via.length],
        b = via[(i + 1) % via.length];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    };
    /* coloca cada etiqueta junto a su ancla, dentro de la franja libre y sin encimarse */
    function acomoda() {
      if (!etq.length || !W) return;
      const a = host.getBoundingClientRect(),
        b = stage.getBoundingClientRect(),
        y0 = portada ? b.top - a.top + 4 : 8,
        y1 = portada ? b.bottom - a.top - 4 : H - 8,
        x0 = lado ? b.left - a.left + 4 : 8,
        x1 = W - 8,
        aPantalla = enP(paso, 0),
        A = ANC[nom(paso)],
        k = lim(alto / 300, 0.6, 1.4),
        holgura = alto < 200 ? 16 : 2,
        puestas = [];
      ets.classList.toggle('no', alto < 118);
      for (const e of etq) {
        const [x, y] = A[e.k]
            ? aPantalla(VIDEOS[paso] && e.k == VIDEOS[paso].sigue && A.via && girando ? enVia(A.via) : A[e.k])
            : [-1, -1],
          /* si lo que se señala queda fuera de la franja, no se etiqueta: la línea cruzaría los controles */
          hay = A[e.k] && e.pos[or] && x > x0 && x < x1 && y > y0 - holgura && y < y1 + holgura;
        e.s.hidden = !hay;
        e.l.style.display = hay ? '' : 'none';
        if (!hay) continue;
        const [dx, dy] = e.pos[or],
          w = e.s.offsetWidth,
          h = e.s.offsetHeight,
          cx_ = lim(x + dx * k, x0 + w / 2, x1 - w / 2);
        let cy_ = lim(y + dy * k, y0 + h / 2, y1 - h / 2);
        for (const o of puestas)
          if (!e.ha && !o.ha && Math.abs(cx_ - o.x) < (w + o.w) / 2 + 8 && Math.abs(cy_ - o.y) < h + 5)
            cy_ = lim(o.y + (cy_ < o.y ? -1 : 1) * (h + 6), y0 + h / 2, y1 - h / 2);
        puestas.push({ x: cx_, y: cy_, w, ha: e.ha });
        e.s.style.transform = `translate(${cx_ - w / 2}px,${cy_ - h / 2}px)`;
        /* línea del borde más cercano de la etiqueta al ancla */
        const orilla = Math.abs(y - cy_) > h / 2 ? 10 : 0,
          lx = lim(x, cx_ - w / 2 + orilla, cx_ + w / 2 - orilla),
          ly = lim(y, cy_ - h / 2, cy_ + h / 2),
          larga = Math.hypot(lx - x, ly - y) > 9,
          [linea, punto] = e.l.children;
        linea.setAttribute('d', larga ? `M${lx.toFixed(1)},${ly.toFixed(1)}L${x.toFixed(1)},${y.toFixed(1)}` : '');
        punto.setAttribute('cx', x);
        punto.setAttribute('cy', y);
        punto.style.display = larga ? '' : 'none';
      }
    }
    const medir = () => {
      const a = host.getBoundingClientRect(),
        b = stage.getBoundingClientRect();
      if (!a.width || !a.height) return false;
      W = a.width;
      H = a.height;
      alto = portada ? b.height : H;
      /* en pantallas anchas la escena va a un lado de la plática: cabe completa y no hace falta acercarse */
      lado = portada && b.width > 0 && b.left - a.left > a.width * 0.12;
      ancho = b.width;
      D = Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.5);
      for (const c of [cg, cf]) {
        c.width = Math.round(W * D);
        c.height = Math.round(H * D);
      }
      cx = b.width ? b.left - a.left + b.width / 2 : W / 2;
      cy = b.height ? b.top - a.top + b.height * (lado ? 0.54 : 0.5) : H * 0.62;
      const o = W / H < 0.88 ? 'v' : 'h';
      if (o != or) {
        or = o;
        sale = null;
        ex = 1;
      }
      if (gl) gl.viewport(0, 0, cg.width, cg.height);
      return true;
    };
    /* el color de cada toma, difuminado, llena lo que queda fuera de ella en pantallas anchas */
    const amb = portada && document.getElementById('amb'),
      ag = amb && amb.getContext('2d');
    let ambDe = '';
    function ambiente() {
      if (!lado || !ag) return;
      const llave = nom(paso) + (sale != null && ex < 1 ? ex.toFixed(2) : '');
      if (llave == ambDe) return;
      const lq = (i) => Img('data:image/webp;base64,' + LQ[nom(i)]);
      if (!lq(paso).ok) return;
      ambDe = llave;
      ag.globalAlpha = 1;
      if (sale != null && ex < 1 && lq(sale).ok) ag.drawImage(lq(sale).i, 0, 0, amb.width, amb.height);
      ag.globalAlpha = sale != null && ex < 1 ? sua(ex) : 1;
      ag.drawImage(lq(paso).i, 0, 0, amb.width, amb.height);
    }
    function pinta() {
      if (!vivo || !W) return;
      ambiente();
      const dr = quieto.matches ? 0 : 1;
      /* recorrido corto a propósito: más allá, los postes y el mango de la coa se doblan */
      mx = dr * (0.0095 * Math.sin(t * 0.23) + 0.0065 * px);
      my = dr * (0.006 * Math.cos(t * 0.19) + 0.0045 * py);
      if (gl) {
        gl.clearColor(0.05, 0.025, 0.015, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
      } else {
        dosD.globalAlpha = 1;
        dosD.fillStyle = '#0d0604';
        dosD.fillRect(0, 0, cg.width, cg.height);
      }
      if (sale != null && ex < 1) placa(sale, 1, 1);
      const giraba = girando;
      const ok = placa(paso, sale != null && ex < 1 ? sua(ex) : 1, p);
      fx.setTransform(D, 0, 0, D, 0, 0);
      fx.clearRect(0, 0, W, H);
      fx.globalCompositeOperation = 'source-over';
      if (ok && !quieto.matches) {
        fx.save();
        const e = rect(paso)[2] / (or == 'v' ? 430 : 900);
        fx.globalAlpha = 1;
        if (ex < 1) cf.style.opacity = sua(ex);
        else if (cf.style.opacity != '') cf.style.opacity = '';
        FX[pl(paso)](ANC[nom(paso)], enP(paso, p), lim(e, 0.7, 2.2));
        fx.restore();
      }
      if (vid && VIDEOS[paso].sigue && (!vid.paused || !anda || giraba != girando)) acomoda();
      /* mientras la piedra pasa por lo que señala una etiqueta, esa etiqueta se esconde */
      const A = ANC[nom(paso)],
        pasa = girando && VIDEOS[paso]?.vueltas && A.via ? enVia(A.via) : null;
      etq.forEach((e) => {
        const tapado =
          pasa &&
          e.k != VIDEOS[paso].sigue &&
          Math.hypot(pasa[0] - A[e.k][0], (pasa[1] - A[e.k][1]) * 0.8) < (or == 'v' ? 0.17 : 0.12);
        const v = quieto.matches ? !e.ha : p >= e.de && (!e.ha || p < e.ha) && !tapado;
        e.s.classList.toggle('si', v);
        e.l.classList.toggle('si', v);
      });
      if (paso >= 0) tabs[paso].style.setProperty('--v', p.toFixed(3));
    }
    const botones = () => {
      play.setAttribute('aria-label', anda ? 'Pausar' : 'Reproducir');
      play.innerHTML = anda
        ? '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>'
        : '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
      cajaP.setAttribute('aria-live', anda ? 'off' : 'polite');
    };
    const ir = (n, suave = true) => {
      const v = paso;
      paso = n < -1 ? 5 : n > 5 ? 0 : n;
      if (v != paso && suave && !quieto.matches && W) {
        sale = v;
        ex = 0;
      } else {
        sale = null;
        ex = 1;
      }
      girando = false;
      p = anda && !quieto.matches ? 0 : 0.86;
      ps.forEach((x, i) => x.classList.toggle('si', i == (paso < 0 ? 6 : paso)));
      tabs.forEach((x, i) => {
        x.style.setProperty('--v', i < paso ? 1 : 0);
        i == paso ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current');
      });
      if (!W && !medir()) return;
      pide(paso);
      setTimeout(() => vivo && pide(paso < 0 ? 0 : (paso + 1) % 6), 900);
      gira();
      alDia();
      etiquetas();
      pinta();
      if (quieto.matches && paso >= 0) tabs[paso].style.setProperty('--v', 1);
      arranca();
    };
    const cuadro = (n) => {
      raf = 0;
      if (!vivo) return;
      const dt = Math.min(0.05, (n - ult) / 1000);
      ult = n;
      if (ex < 1) {
        ex = Math.min(1, ex + dt / 1.1);
        if (ex == 1) sale = null;
      }
      if (anda && !quieto.matches) {
        t += dt;
        if (Img(nom(paso)).ok || Img(nom(paso)).mal) p += dt / larga();
        px += (tx - px) * Math.min(1, dt * 2.5);
        py += (ty - py) * Math.min(1, dt * 2.5);
        if (p >= 1) {
          ir(paso + 1);
          return;
        }
        /* si el teléfono no deja correr videos solos (ahorro de batería), se avanza cuadro por cuadro */
        if (vid && vid.paused && !vid.ended && !VIDEOS[paso].vueltas && n - salto > 120) {
          salto = n;
          alDia();
        }
      }
      pinta();
      arranca();
    };
    const arranca = () => {
      if (!raf && vivo && !document.hidden && (ex < 1 || (anda && !quieto.matches))) {
        ult = performance.now();
        raf = requestAnimationFrame(cuadro);
      }
      clearTimeout(espera);
      if (anda && quieto.matches && vivo) espera = setTimeout(() => ir(paso + 1), 6500);
    };
    const marcha = (v) => {
      anda = v;
      botones();
      if (v && !quieto.matches && p >= 0.85) {
        p = 0;
        vid && alDia();
      }
      gira();
      arranca();
    };
    let tx = 0,
      ty = 0;
    const mira = (e) => {
      if (e.pointerType == 'touch') return;
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
    };
    addEventListener('pointermove', mira, { passive: true });
    ant.onclick = () => ir(paso <= 0 ? 5 : paso - 1);
    sig.onclick = () => ir(paso + 1);
    play.onclick = () => marcha(!anda);
    tabs.forEach((x, i) => (x.onclick = () => ir(i)));
    const cambia = () => {
        if (quieto.matches) anda = false;
        botones();
        ir(paso, false);
      },
      vis = () => arranca();
    quieto.addEventListener('change', cambia);
    document.addEventListener('visibilitychange', vis);
    const ro = new ResizeObserver(() => {
      const o = or;
      if (!medir()) return;
      if (o != or) {
        pide(paso);
        gira();
      }
      acomoda();
      pinta();
    });
    ro.observe(stage);
    ro.observe(host);
    if (document.fonts) document.fonts.ready.then(() => vivo && acomoda());
    for (const m of METAL) Img('hoj-' + m);
    botones();
    medir();
    ir(paso, false);
    return {
      pausa: () => marcha(false),
      marcha,
      ver: (n, q) => {
        anda = false;
        botones();
        ir(n, false);
        if (q != null) {
          p = q;
          t = 2 + q * 9;
          alDia();
          pinta();
        }
      },
      get paso() {
        return paso;
      },
      get anda() {
        return anda;
      },
      fin() {
        vivo = false;
        vids.forEach((v) => {
          v.pause();
          if (v.src.startsWith('blob:')) URL.revokeObjectURL(v.src);
        });
        cancelAnimationFrame(raf);
        clearTimeout(espera);
        ro.disconnect();
        removeEventListener('pointermove', mira);
        quieto.removeEventListener('change', cambia);
        document.removeEventListener('visibilitychange', vis);
        setTimeout(() => {
          const x = gl && gl.getExtension('WEBGL_lose_context');
          x && x.loseContext();
        }, 900);
      },
    };
  };
})();
