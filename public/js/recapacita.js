/* Cuando ninguna lectura encontró qué cambiar: arrepentirse, deletrear y contestar con un número.
   recapacita(orig, foto) → las cosas que quedarían, o null. Siempre se lee en voz alta antes de anotar. */
const distancia = (a, b) => {
  let d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const e = [i];
    for (let j = 1; j <= b.length; j++)
      e[j] = Math.min(d[j] + 1, e[j - 1] + 1, d[j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1));
    d = e;
  }
  return d[b.length];
};
/* «es Patty con doble t», «corrección: Bienvenida Renatta con doble t», «Yesica con y» */
function deletrea(orig, S) {
  const m =
    /((?:\p{Lu}[\p{L}'’.]*)(?:\s+(?:(?:de|del|la|y)\s+)?\p{Lu}[\p{L}'’.]*)*)\s*,?\s+(?:va\s+|es\s+|se\s+escribe\s+)?(?:con|sin|lleva)\s+(?:(?:doble|una|dos|la)\s+)?(?:\p{L}{1,2}|acento|tilde|h|ese|zeta|ce|be|uve|ye|i\s+latina|i\s+griega|griega)(?:\s+(?:de\s+\p{L}+|chica|grande|corta|larga|griega|latina|al\s+final|en\s+medio))?(?!\p{L})/u.exec(
      orig,
    );
  if (!m) return null;
  const nuevo = m[1].replace(/^(?:Es|Se|Con|No|Correcci[oó]n|Perd[oó]n|Ay|Oye)\s+/u, '').trim(),
    w = pliega(nuevo).split(/\s+/),
    cerca = S.map((q, i) => ({ q, i, t: (q.texto || '').split(/\s+/) }))
      .filter(({ t }) => t[0] && t.length >= w.length)
      .map((x) => {
        /* en qué parte del letrero cae lo que deletrea */
        const sitios = x.t.map((_, j) => x.t.slice(j, j + w.length)).filter((l) => l.length == w.length);
        const d = sitios.map((l) => l.reduce((n, y, k) => n + distancia(pliega(y), w[k]), 0));
        const menor = Math.min(...d);
        return { ...x, menor, donde: d.indexOf(menor) };
      })
      .filter((x) => x.menor <= Math.max(2, w.length))
      .sort((a, b) => a.menor - b.menor);
  if (!cerca.length || (cerca[1] && cerca[1].menor == cerca[0].menor && cerca[1].q.texto != cerca[0].q.texto))
    return null;
  const { i, t, donde } = cerca[0],
    texto = [...t.slice(0, donde), ...nuevo.split(/\s+/), ...t.slice(donde + w.length)].join(' ');
  if (texto == S[i].texto) return null;
  return S.map((q, k) => (k == i ? { ...q, texto } : q));
}
/* lo deletrea y no hay otra cosa en la frase: se corrige y ya */
function letraPorLetra(orig, foto) {
  if (/[?¿]/.test(orig) || P_COSA.test(orig) || !foto.cajas.some((c) => c.texto)) return null;
  const S = cosasDeFoto(foto),
    /* «Paty es con "i" al final, Pati» */
    final =
      /(?<!\p{L})(?:con|sin|lleva)\s+["“«']?\p{L}{1,2}["”»']?(?:\s+(?:al\s+final|latina|griega|chica|grande))?\s*[,.:]\s*((?:\p{Lu}[\p{L}'’.]*\s*)+)\s*[.!]*$/u.exec(
        orig,
      ),
    van = final ? deletrea(`${final[1].trim()} con h`, S) : deletrea(orig, S);
  if (!van) return null;
  const i = van.findIndex((q, k) => q.texto != S[k].texto);
  Pedido.restaura(foto);
  ponCosas(van);
  return {
    ...cierra(`Listo, la caja ahora dice «${esc(van[i].texto)}», ya no «${esc(S[i].texto)}».`),
    claro: true,
    q: ['Deshacer'],
  };
}
/* quitó algo y ahora: «siempre sí», «sí van las dos», «sí me las llevo», «bueno sí déjela» → como iba antes */
const SIEMPRE_SI =
  /(?<!\p{L})(?:siempre\s+s[ií]|s[ií]\s+(?:van?|quiere|toma|viene|vienen|cabe|me\s+l[ao]s?\s+(?:llevo|quiero)|l[ao]s?\s+(?:quiero|llevo|dejo)|d[eé]j[ae]l[ao]s?|p[oó]n(?:me|ga)?l[ao]s?|las?\s+dos|los\s+dos|todas?|todos)|(?:regr[eé]s[ae]|vuelv[ae]\s+a\s+poner|pon(?:ga|me)?)(?:le|la|las|lo|los|me\s*l[ao]s?)?\s*(?:otra\s+vez|de\s+nuevo|como\s+(?:estaban?|iban?))?)(?!\p{L})/iu;
function siempreSi(orig, S) {
  if (!pasado.length || /[?¿]/.test(orig) || !SIEMPRE_SI.test(orig)) return null;
  if (
    /(?<!\p{L})(?:oro|plata|rosa|dorad\p{L}+|platead\p{L}+|nueva|otra\s+(?!vez)|agreg\p{L}+|cambi\p{L}+)(?!\p{L})/iu.test(
      orig,
    )
  )
    return null;
  const antes = pasado[pasado.length - 1];
  /* solo si lo último fue quitar o cambiar un letrero; si agregó, «sí» no regresa nada */
  if (!antes.length || antes.length < S.length || kFirma(antes) == kFirma(S)) return null;
  const quito = antes.length > S.length,
    letrero = antes.some((q) => q.texto && !S.some((x) => x.texto == q.texto));
  return quito || letrero ? antes : null;
}
/* lleva 3 de Oro → «ya se rajó uno jaja, 2», «con cuatro está bien» */
function soloNumero(orig, S) {
  const s = limpia(orig);
  if (/[?¿:$]|\d{3,}/.test(orig) || !S.length || new Set(S.map((q) => kFirma([q]))).size > 1) return null;
  if (P_COSA.test(orig) && !/(?<!\p{L})(?:cajas|botellas)(?!\p{L})/iu.test(orig)) return null;
  const NUM = `(\\d{1,2}|una?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)`,
    m = new RegExp(
      `(?:^|, ?| ya | que sean | con | dejem?e?l?[ao]?s? (?:en )?| nomas | solo | mejor )${NUM}(?: (?:cajas|botellas))?(?: (?:nomas|mejor|esta bien|y ya|pues|nada mas|porfa|por favor|gracias))*$`,
    ).exec(s);
  if (
    !m ||
    /(?:^| )(?:calle|numero|num|cp|depto|piso|casa|telefono|cel|dia|el|enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?= |$)/.test(
      s,
    )
  )
    return null;
  const n = mNum(m[1]);
  if (!n || n == S.length || n > TOPE) return null;
  return Array.from({ length: n }, () => ({ ...S[0] }));
}
function recapacita(orig, foto) {
  const S = cosasDeFoto(foto);
  return deletrea(orig, S) || siempreSi(orig, S) || soloNumero(orig, S);
}
