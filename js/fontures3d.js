// Deux fontures en V, en 3D : les côtes qui se resserrent, et le tube sans couture.
(function () {
  const { reduce } = window.Livre, { vitrine, Geo, courbe, tricot3d } = window.Fil3D, $ = id => document.getElementById(id);
  const lisse = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), mix = (a, b, t) => a + (b - a) * t, s = Math.SQRT1_2;
  const ACIER = '#d2d7de', ROUGE = '#c4252d', ROSE = '#e8928a', muet = { tube() {} };
  const MAV = [1, 0, 0, 0, 0, s, s, 0, 0, -s, s, 0, 0, 0, 0.42, 1], MAR = [-1, 0, 0, 0, 0, s, -s, 0, 0, -s, -s, 0, 0, 0, -0.42, 1];
  // Les côtes : chaque maille garde sa largeur, mais les colonnes de la fonture avant et celles de l'arrière se rangent sur deux couches.
  // Entre deux colonnes de sens contraire, le fil passe d'une couche à l'autre. i : rang du point dans le fil ; n : points par maille.
  function enCotes(p, i, n, sens, centre, larg, ep) {
    const nc = sens.length, j = Math.min(nc - 1, Math.floor(i / n)), q = i / n - j, loc = p[0] + nc / 2 - j - 0.5, v = q < 0.5 ? j - 1 : j + 1, sg = sens[j];
    const pied = lisse((Math.abs(q - 0.5) - 0.24) / 0.26), croise = v >= 0 && v < nc && sens[v] !== sg, but = v >= 0 && v < nc ? (centre[j] + centre[v]) / 2 : centre[j] + (q < 0.5 ? -0.5 : 0.5) * larg;
    return [mix(centre[j] + loc * larg, but, pied), p[2] + sg * ep * (croise ? 1 - pied : 1)];
  }
  // une fonture : la pente monte vers -z ; aiguilles aux abscisses xs, actives ou non
  function fonture(g, L, xs, on, sens, sort) {
    g.vide(); g.boite(-L / 2 - 0.6, -0.55, 0.5, L / 2 + 0.6, -0.08, 5.2, '#e9e3d6', 0, 0.14).boite(-L / 2 - 0.6, -0.1, 4.7, L / 2 + 0.6, 0.12, 5.2, '#c8102e', 0, 0.06);
    xs.forEach((x0, i) => { const x = x0 * sens, a = on[i], z = a ? (sort ? -sort(x0) : 0) : 1.15, c = a ? ACIER : '#8c8a88';
      g.boite(x - 0.07, -0.05, z + 0.3, x + 0.07, 0.09, z + 4, c, 1, 0.03).boite(x - 0.07, 0, z + 2.6, x + 0.07, 0.62, z + 3.05, a ? '#d9302b' : '#8c8a88', a ? 0 : 1, 0.04);
      g.tube(courbe([[x, 0.02, z + 0.4], [x, 0.02, z + 0.1], [x, 0.12, z - 0.05], [x, 0.26, z + 0.02], [x, 0.26, z + 0.2]], 4), 0.06, c, 1, 8);
    });
    for (let k = 0; k <= xs.length; k++) g.boite((k - xs.length / 2) * (L / xs.length) - 0.05, -0.1, 0.55, (k - xs.length / 2) * (L / xs.length) + 0.05, 0.02, 4.7, '#c49a66', 1, 0.02);
  }

  /* ---------- les côtes ---------- */
  (function () {
    const N = 12, V = vitrine($('cv'), { H: 480, d: 27, yaw: 0.32, pitch: 0.16, t: [0, -4.6, 0], ratio: 1.15, r: 12 }); if (!V) return;
    const M = {
      jersey: [() => 1, () => 0, "<b>Jersey.</b> Seule la fonture avant travaille : rien que des V de ce côté. Le tricot est souple, mais il ne se resserre pas de lui-même et ses bords roulent."],
      c11: [() => 1, () => 1, "<b>Côtes 1/1.</b> Une aiguille devant, une derrière, en alternance. Sur les aiguilles, le tricot est grand ouvert ; dès qu'il les quitte, les colonnes de V se rapprochent et cachent les bosses."],
      c22: [i => i % 3 !== 2, i => i % 3 !== 0, "<b>Côtes 2/2.</b> Deux aiguilles devant, deux derrière : une aiguille sur trois se repose dans chaque fonture. Des côtes très marquées, très élastiques, pour les poignets et les bonnets."],
      c31: [i => i % 4 !== 3, i => i % 4 === 2, "<b>Côtes 3/1.</b> Trois mailles endroit, une envers. On peut inventer tous les montages : touche les aiguilles de chaque fonture."],
    };
    const xf = i => i - N / 2 + 0.25, xb = i => i - N / 2 + 0.75, gA = new Geo(), gB = new Geo(), gT = new Geo(90000), mA = V.S.mesh(null), mB = V.S.mesh(null), mT = V.S.mesh(null); V.montre([{ m: mA, M: MAV }, { m: mB, M: MAR }, { m: mT }]);
    let av, ar, but = 0, e = -1, sale = true;
    function bati() {
      fonture(gA, N, [...Array(N)].map((_, i) => xf(i)), av, 1); fonture(gB, N, [...Array(N)].map((_, i) => xb(i)), ar, -1); V.S.maj(mA, gA); V.S.maj(mB, gB);
      const col = []; for (let i = 0; i < N; i++) { if (av[i]) col.push(['k', xf(i)]); if (ar[i]) col.push(['p', xb(i)]); } gT.vide(); const n = col.length;
      if (n > 1) {
        const sens = col.map(c => (c[0] === 'k' ? 1 : -1)), cotes = sens.includes(1) && sens.includes(-1), NR = 24, h = 0.5, pas = 16, ops = col.map(c => c[0]).join(''), larg = cotes ? mix(0.64, 0.68, e) : mix(0.62, 0.82, e), bas = [0]; // au repos, la maille est plus étroite que l'écartement des aiguilles
        for (let j = 1; j < n; j++) bas.push(bas[j - 1] + (sens[j] === sens[j - 1] ? larg : mix(0.4, 0.64, e)));
        const mi = bas[n - 1] / 2, C = tricot3d(Array.from({ length: NR }, () => [{ c: ROUGE, ops }]), { w: 1, h, r: 0.115, a: 0.235, pas, prof: 1.15, y0: 0 }, muet).courbes;
        for (const c of C) { c.pts.forEach((p, i) => { const y = p[1] - NR * h + 0.45, t = lisse((-y - 0.3) / 5), centre = bas.map((v, j) => mix(col[j][1], v - mi, t)); [p[0], p[2]] = enCotes(p, i, pas, sens, centre, mix(0.9, larg, t), cotes ? mix(0.34, mix(0.3, 0.05, e), t) : 0.3 * (1 - t)); p[1] = y; }); gT.tube(c.pts, 0.13, c.c, 2, 8); }
        $('largeur').textContent = `${n} mailles`;
      }
      V.S.maj(mT, gT);
    }
    V.anime = dt => { if (e < 0) e = but; if (Math.abs(but - e) > 0.003) { e += (but - e) * Math.min(1, dt / 120); sale = true; } if (!sale) return false; sale = false; bati(); return true; };
    const monter = k => { av = [...Array(N)].map((_, i) => !!M[k][0](i)); ar = [...Array(N)].map((_, i) => !!M[k][1](i)); sale = true; $('txt').innerHTML = M[k][2]; document.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === k)); };
    document.querySelectorAll('[data-p]').forEach(b => (b.onclick = () => monter(b.dataset.p))); $('etire').oninput = q => { but = q.target.value / 100; $('etireOut').textContent = q.target.value + ' %'; };
    let dos = false; $('dos').onclick = () => { dos = !dos; V.vers({ yaw: 0.32 + (dos ? Math.PI : 0), pitch: 0.16 }); $('dos').textContent = dos ? 'Voir devant' : 'Voir derrière'; };
    let p0 = null; const cv = $('cv'); cv.addEventListener('pointerdown', q => (p0 = [q.clientX, q.clientY])); cv.addEventListener('pointerup', q => {
      if (!p0 || Math.hypot(q.clientX - p0[0], q.clientY - p0[1]) > 6) return; const r = cv.getBoundingClientRect(), X = q.clientX - r.left, Y = q.clientY - r.top; let best = null, bd = 26;
      for (let i = 0; i < N; i++) for (const [t, x, sg] of [[av, xf(i), 1], [ar, xb(i), -1]]) for (const l of [0.4, 1.2, 2, 2.8, 3.6]) { const p = V.S.ecran([x, -l * s + 0.3, sg * (0.42 + l * s + 0.3)]); if (p && ((sg > 0) === !(Math.cos(V.cam.yaw) < 0) || l < 1)) { const d = Math.hypot(p[0] - X, p[1] - Y); if (d < bd) { bd = d; best = [t, i]; } } }
      if (best) { best[0][best[1]] = !best[0][best[1]]; sale = true; document.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', false)); $('txt').innerHTML = '<b>Montage libre.</b> Les aiguilles à talon rouge travaillent. Chaque aiguille avant donne une colonne de V, chaque aiguille arrière une colonne de bosses.'; }
    });
    const E1 = V.etiquette('fonture avant', () => [-N / 2 + 1, -3.1, 4], [0, 0.1]), E2 = V.etiquette('fonture arrière', () => [N / 2 - 1.5, -0.6, -1.4], [0.02, -0.16]); monter('c11');
  })();

  /* ---------- le tube ---------- */
  (function () {
    const N = 9, H = 0.56, V = vitrine($('tube'), { H: 480, d: 24, yaw: 0.55, pitch: 0.2, t: [0, -3.9, 0], ratio: 1.2, r: 11 }); if (!V) return;
    const gA = new Geo(), gB = new Geo(), gT = new Geo(90000), gC = new Geo(), mA = V.S.mesh(null, { dyn: true }), mB = V.S.mesh(null, { dyn: true }), mT = V.S.mesh(null, { dyn: true }), mC = V.S.mesh(gC.boite(-1.5, 0.95, -2.4, 1.5, 1.6, 2.4, '#f1ece1', 0, 0.28).tour('y', 0, 1.58, 0, [[0, 0], [0.8, 0], [0.75, 0.25], [0.5, 0.45], [0, 0.45]], '#c8102e', 0, 32).tour('y', 0, 0.5, 0, [[0.1, 0], [0.18, 0.05], [0.26, 0.9], [0.1, 0.9]], '#e2b469', 1, 20));
    const TXT = { tube: "<b>Le tube.</b> À l'aller, seule la fonture avant tricote ; au retour, seule la fonture arrière. Au bout de chaque rang, le fil passe d'une fonture à l'autre par le bord : il tourne en spirale, et le tricot se referme sans couture. Regarde dedans !", cotes: "<b>Les côtes.</b> À chaque passage, les deux fontures tricotent : le fil zigzague de l'avant à l'arrière, entre chaque paire d'aiguilles. Il n'y a qu'une épaisseur, endroit d'un côté, envers de l'autre, en alternance." };
    let mode = 'tube', passes = 9, a = 0, sale = true, suite = false; const MC = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], x0 = N / 2;
    // la vague : l'aiguille sort devant le guide-fil, puis recule plus loin que le repos pour tirer sa maille
    const vague = q => (q > 2.2 || q < -2.2 ? 0 : q > 0 ? 0.75 * lisse((2.2 - q) / 1.6) : q > -1.1 ? mix(0.75, -0.3, lisse(-q / 1.1)) : -0.3 * lisse((q + 2.2) / 1.1));
    function lits(cx, sens) { const sort = av => (cx === undefined || (mode === 'tube' && av !== (passes % 2 === 0)) ? null : x => vague((x - cx) * sens)); const xs = [...Array(N)].map((_, i) => i - N / 2 + (mode === 'tube' ? 0.5 : 0.25)), xr = mode === 'tube' ? xs : xs.map(x => x + 0.5), t = xs.map(() => true); fonture(gA, N, xs, t, 1, sort(true)); fonture(gB, N, xr, t, -1, sort(false)); V.S.maj(mA, gA); V.S.maj(mB, gB); }
    const col = p => (p % 2 ? ROSE : ROUGE);
    function bati() {
      gT.vide(); const aller = passes % 2 === 0, tete = a > 0 ? mix(-x0 - 1.7, x0 + 1.7, a) : -x0 - 1.7, cx = aller ? tete : -tete; MC[12] = cx; lits(a > 0 ? cx : undefined, aller ? 1 : -1); const w = 1, nc = mode === 'tube' ? N : 2 * N, ops = mode === 'tube' ? 'k'.repeat(N) : 'kp'.repeat(N), tot = passes + (a > 0 ? 1 : 0), der = [];
      const devant = p => p % 2 === 0, dec = p => { let d = 0; if (mode === 'tube') { for (let q = p + 2; q < tot; q += 2) d += q === passes ? lisse(a * 1.2 - 0.1) : 1; } else { d = tot - 1 - p; if (a > 0 && p < passes) d += lisse(a) - 1; } return d; };
      for (let p = Math.max(0, tot - (mode === 'tube' ? 34 : 17)); p < tot; p++) {
        const d = dec(p), R = mode === 'tube' ? Math.min(1, d / 5) : 0, c = tricot3d([[{ c: col(p), ops }]], { w, h: H, r: 0.13, pas: 18, y0: -d * H + 0.1 }, muet).courbes[0]; let P = c.pts;
        const k = mix(0.5, 0.56, lisse(d / 7)), sens = [...ops].map(o => (o === 'k' ? 1 : -1)), centre = sens.map((_, j) => (j - (nc - 1) / 2) * k);
        P = P.map(([x, y, z], i) => { if (mode === 'cotes') { const m = enCotes([x, y, z], i, 18, sens, centre, 0.84, 0.3); return [m[0], y, m[1]]; }
          const u = x / (N / 2), sg = devant(p) ? 1 : -1, larg = 1 - 0.1 * R, prof = mix(0.42, 1.9, lisse(R)) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 2.4))) + 0.12; return [x * larg, y, sg * (prof + z)]; });
        if (p % 2) P.reverse(); let coupe = false; if (p === passes && a > 0) { const f = lisse(1) * Math.max(0, Math.min(1, (a * (2 * x0 + 3.4) - 1.7) / (2 * x0))); P = P.slice(0, Math.max(2, Math.floor(P.length * f))); coupe = true; }
        if (der.length) { const f = der[der.length - 1], n = P[0], v = Math.sign(f[0]) || 1, L = []; for (let q = 0; q <= 10; q++) { const t = q / 10, m = Math.sin(t * Math.PI); L.push([mix(f[0], n[0], t) + v * m * 0.35, mix(f[1], n[1], t), mix(f[2], n[2], t)]); } gT.tube(L, 0.13, col(p), 2, 7); }
        gT.tube(P, 0.13, col(p), 2, 7); der.length = 0; der.push(P[P.length - 1]);
      }
      const f = der[0] || [-x0, 0, 0]; gT.tube(courbe([f, [mix(f[0], cx, 0.6), f[1] + 0.4, f[2] * 0.4], [cx, 0.9, 0], [cx, 3, 0], [cx + 0.4, 9, -1]], 8), 0.13, col(Math.min(passes, tot)), 2, 7); V.S.maj(mT, gT); V.montre([{ m: mA, M: MAV }, { m: mB, M: MAR }, { m: mT }, { m: mC, M: MC }]);
      $('tubeN').textContent = `${passes} passage${passes > 1 ? 's' : ''}${mode === 'tube' ? ` · ${Math.floor(passes / 2)} tours de tube` : ''}`;
    }
    V.anime = dt => { if (a > 0) { a += dt / (reduce ? 200 : 1500); sale = true; if (a >= 1) { a = suite ? 0.0001 : 0; passes++; } } if (!sale) return false; sale = false; bati(); return true; };
    const B = $('tubeModes').querySelectorAll('button'), choisir = m => { mode = m; a = 0; passes = m === 'tube' ? 31 : 15; sale = true; lits(); B.forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); $('tubeTxt').innerHTML = TXT[m]; }; B.forEach(b => (b.onclick = () => choisir(b.dataset.m)));
    $('tubePasse').onclick = () => { suite = false; if (!a) a = 0.0001; $('tubeAuto').textContent = 'En continu'; }; $('tubeAuto').onclick = () => { suite = !suite; if (suite && !a) a = 0.0001; $('tubeAuto').textContent = suite ? 'Arrêter' : 'En continu'; };
    let ded = false; $('tubeDedans').onclick = () => { ded = !ded; V.vers(ded ? { yaw: 0.5, pitch: -0.95, d: 24 } : { yaw: 0.55, pitch: 0.2, d: 24 }); $('tubeDedans').textContent = ded ? 'Revenir' : "Regarder d'en dessous"; }; choisir('tube');
  })();
})();
