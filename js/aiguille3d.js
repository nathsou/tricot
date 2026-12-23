// Une aiguille en gros plan : à clapet (la machine) ou à bec (le métier de William Lee).
// Le fil ne vient pas d'une formule : son trajet est calculé d'avance par outils/maille-sim.js (longueur fixe, contacts réels).
(function () {
  const { reduce } = window.Livre, { vitrine, Geo, courbe, hex } = window.Fil3D, $ = id => document.getElementById(id);
  const borne = t => (t < 0 ? 0 : t > 1 ? 1 : t), lisse = t => (t = borne(t), t * t * (3 - 2 * t)), mix = (a, b, t) => a + (b - a) * t;
  const ACIER = '#d2d7de', LAITON = '#e8c98f', ROUGE = '#c4252d', CREME = '#f3ead9', N = 5, X = j => j - (N - 1) / 2, D = N / 2;
  const CROCHET = [[0, -1.4], [0, -0.3], [0.03, -0.14], [0.13, -0.03], [0.25, 0], [0.36, -0.05], [0.42, -0.17], [0.42, -0.32]];
  window.aiguille3d = function (type, ETAPES) {
    const bec = type === 'bec', cy = window.CYCLES[type], { M, RG, FR, RF } = cy, H = M / 2 + 1, brut = Uint8Array.from(atob(cy.b), c => c.charCodeAt(0)), B = new Int16Array(brut.buffer), NI = 6 * FR;
    const V = vitrine($('cv'), { H: 460, d: bec ? 11.5 : 11, yaw: 1.0, pitch: 0.22, t: bec ? [0, -0.55, 1.75] : [0, -0.5, 0.6], ratio: 1.35, r: 9 }); if (!V) return;
    const S = V.S, fixe = new Geo(), g = new Geo(40000), fil = new Geo(60000), mf = S.mesh(null), mg = S.mesh(null, { dyn: true }), mt = S.mesh(null, { dyn: true }), coul = {}, C = h => coul[h] || (coul[h] = hex(h));
    let u = 0, joue = false, tour = 0, vu = -1, loupe = false; V.montre([{ m: mf }, { m: mg }, { m: mt }]);

    // le point i (0 à M) de la maille du rang r, à l'image f (fractionnaire)
    let f0 = 0, f1 = 0, ft = 0;
    const cale = u => { const f = Math.min(NI - 1, Math.max(0, u * FR - 1)); f0 = Math.floor(f); f1 = Math.min(NI - 1, f0 + 1); ft = f - f0; };
    const lit = (r, i, dz = 0) => { i = ((i % M) + M) % M; const refl = i >= H, h = refl ? M - i : i, a = ((f0 * RG + r) * H + h) * 3, b = ((f1 * RG + r) * H + h) * 3, v = c => mix(B[a + c], B[b + c], ft) / 6000; return [refl ? -v(0) : v(0), v(1), v(2) + dz]; };
    // Les mailles se forment l'une après l'autre : chacune est à son moment T du cycle, et le fil arrive du guide, par la droite.
    // v : avancée de l'étape (0 à 1) ; q : numéro de la platine ou de l'aiguille ; n : combien il y en a
    const tourDe = (v, q, n) => { const part = 0.42; return borne((v - (1 - part) * q / (n - 1)) / part); };
    // un rang entier : un seul fil, d'un bord à l'autre
    const rang = (r, col, dz, suite, T, parPlatine) => {
      const P = [], bord = []; // au pied de la maille, deux voisines se rejoignent à mi-chemin
      if (T && !parPlatine) { const q = T.map(t => (cale(t), lit(r, 0, dz))); for (let j = 0; j <= N; j++) bord.push([1, 2].map(c => ((q[Math.max(0, j - 1)][c] + q[Math.min(N - 1, j)][c]) / 2))); }
      for (let j = 0; j < N; j++) { const pied = T && !parPlatine ? (cale(T[j]), lit(r, 0, dz)) : null;
        for (let i = j ? 1 : 0; i <= M; i++) {
          let p; if (T && parPlatine) { const m = lisse((i / M - 0.32) / 0.36); cale(T[j]); p = lit(r, i, dz); if (m > 0) { cale(T[j + 1]); const b = lit(r, i, dz); p = p.map((v, c) => mix(v, b[c], m)); } }
          else { if (T) cale(T[j]); p = lit(r, i, dz); if (pied) { const h = Math.min(i, M - i), w = h < 9 ? (1 - h / 9) ** 2 : 0, e = bord[i < M / 2 ? j : j + 1]; p[1] += (e[0] - pied[1]) * w; p[2] += (e[1] - pied[2]) * w; } }
          p[0] = X(j) + (i === M ? 0.5 : p[0]); P.push(p); } }
      const a = P[0], b = P[P.length - 1]; if (suite) { P.unshift(...courbe([[a[0] - 0.75, a[1] + suite.y0, a[2]], [a[0] - 0.4, a[1] + suite.y0 * 0.55, a[2]], a], 6).slice(0, -1)); P.push(...suite.fil(b)); }
      const nP = P.length - 1; fil.tube(P, e => { const q = Math.min(e, suite ? 1 : 1 - e) * nP; return RF * (q < 0.5 ? 0.15 : q < 1.5 ? 0.75 : 1); }, C(col), 2, 12); };
    const guide = (x, y, z, col) => { fil.tube([[x, y + 2.4, z], [x, y + 9, z]], RF, C(col), 2, 12); return g.tour('y', x, y, z, [[0.13, 0], [0.17, 0.03], [0.2, 0.5], [0.24, 0.9], [0.24, 2.6], [0.13, 2.6], [0.13, 0]], '#e2b469', 1, 24); };
    // le fil que le guide est en train de poser, de gauche à droite : tendu, déjà à sa place derrière lui
    const YG = 0.85, pose = (t, y, z, col) => { const x = mix(-D - 0.2, D + 1.3, t), P = [[-D - 0.75, y, z], [-D, y, z]]; if (x > -D + 0.7) P.push([x - 0.6, y, z]); P.push([Math.max(-D + 0.05, x - 0.22), mix(y, YG, 0.35), z], [x, YG, z], [x, YG + 0.5, z]); if (x > -D + 0.1) fil.tube(courbe(P, 8), RF, C(col), 2, 12); guide(x, YG, z, col); };
    // ensuite le guide attend au bord : c'est lui qui donne le fil que l'on tire
    const XG = v => D + 1.3 + 0.9 * lisse(v - 1), HG = v => mix(YG, bec ? 1.5 : 2.2, lisse(v - 1));
    const nourrit = (v, z, y0) => ({ y0, fil: p => { const x = XG(v), h = HG(v); return courbe([p, [mix(p[0], x, 0.4), mix(p[1], h, 0.3), mix(p[2], z, 0.4)], [mix(p[0], x, 0.8), mix(p[1], h, 0.75), mix(p[2], z, 0.85)], [x, h + 0.05, z], [x, h + 0.5, z]], 8).slice(1); } });
    if (!bec) {
      fixe.boite(-3.2, -1.5, -7, 3.2, -0.25, -0.03, '#a97c4c', 1, 0.08);
      for (let j = 0; j <= N; j++) fixe.boite(j - D - 0.2, -0.3, -7, j - D + 0.2, 0.05, -0.7, '#c49a66', 1, 0.05).boite(j - D - 0.085, -1.3, -0.6, j - D + 0.085, 0.62, 0, '#5b2d22', 0, 0.06);
    } else {
      fixe.boite(-3.2, -0.6, -5, 3.2, 0.35, -1.7, '#8a5a34', 3, 0.12).boite(-3.2, 0.35, -4.2, 3.2, 0.6, -2.5, '#6f7680', 1, 0.05);
      for (let j = 0; j < N; j++) fixe.tube([[X(j), 0, -2], [X(j), 0, 3.22]], 0.085, ACIER, 1, 14).boite(X(j) - 0.035, 0.05, 1.42, X(j) + 0.035, 0.09, 1.85, '#4a4f57', 4, 0.01);
    }
    S.maj(mf, fixe);

    function clapet(u) {
      const k = Math.floor(u), T = Array.from({ length: N }, (_, j) => (k === 4 ? 4 + 0.9999 * tourDe(u - 4, j, N) : u)); let tip, piv, co, si; const neuf = tour % 2 ? ROUGE : CREME, vieux = tour % 2 ? CREME : ROUGE, zf = 3.35 - 0.62;
      for (let j = 0; j < N; j++) {
        cale(T[j]); { const q = Math.floor(T[j]), f = lisse(T[j] - q), ang = 0.36 + mix(cy.ang[f0], cy.ang[f1], ft) * 2.72; tip = [0.75, mix(0.75, 3.35, f), 3.35, mix(3.35, 0.42, f), mix(0.42, -1.3, f), mix(-1.3, 0.75, f)][q]; piv = tip - 1.28; co = Math.cos(ang); si = Math.sin(ang); }
        const x = X(j); g.boite(x - 0.085, -0.11, tip - 12, x + 0.085, 0.11, tip - 0.95, ACIER, 1, 0.04, 2).boite(x - 0.08, 0, tip - 6.6, x + 0.08, 1.1, tip - 5.8, ACIER, 1, 0.05, 2);
        g.tube(courbe(CROCHET.slice(1).reduce((P, [y, z]) => (P.push([x, y, tip + z]), P), [[x, 0, tip - 1.15], [x, 0, tip - 0.7]]), 5), t => mix(0.082, 0.052, t), ACIER, 1, 14);
        g.boite(x - 0.03, 0.1, tip - 2.25, x + 0.03, 0.115, tip - 1.1, '#5a6068', 4, 0.005);
        g.tube([0, 0.3, 0.6, 0.85, 1].map(t => [x, 0.07 + 0.98 * t * si, piv + 0.98 * t * co]), t => 0.04 + 0.032 * lisse((t - 0.62) * 3), LAITON, 1, 12).tube([[x - 0.09, 0.07, piv], [x + 0.09, 0.07, piv]], 0.04, '#8a6a3a', 1, 12);
      }
      for (let r = 1; r < RG; r++) rang(r, (r % 2) ? vieux : neuf, 0, null, T);
      if (k === 2) pose(lisse(Math.min(1, (u - 2) * 1.05)), 0.235, zf, neuf); else if (k > 2) { rang(0, neuf, 0, nourrit(u - 3, zf, k === 3 ? 0 : k === 4 ? -0.25 * lisse(u - 4) : -0.25), T); guide(XG(u - 3), HG(u - 3), zf, neuf); }
      cale(T[N - 1]);
      const h = lit(1, M / 2), e = lit(1, M - 6), n = lit(0, 0);
      E3.crochet = [X(N - 1), 0.42, tip - 0.1]; E3.clapet = [X(N - 1), 0.07 + 0.7 * si, piv + 0.7 * co]; E3.vieille = [X(N - 1) + e[0], mix(h[1], e[1], 0.5), e[2]]; E3.neuf = k > 2 ? [D, n[1], n[2]] : k === 2 && u > 2.6 ? [0.5, 0.24, zf] : null;
    }
    function abec(u) {
      const k = Math.floor(u), T = k === 1 ? Array.from({ length: N + 1 }, (_, j) => 1 + 0.9999 * tourDe(u - 1, j, N + 1)) : null, fondDe = j => mix(0.3, -1.62, lisse(T[j] - 1)), f = lisse(u - k), dz = k === 4 ? 4.05 * f : k === 5 ? 4.05 * (1 - f) : 0, neuf = tour % 2 ? ROUGE : CREME, vieux = tour % 2 ? CREME : ROUGE;
      const ferme = k === 3 ? f : k === 4 ? 1 : k === 5 ? 1 - lisse(f * 4) : 0, zn = k < 2 ? 1.35 : k === 2 ? mix(1.35, 3.05, f) : 3.05, fond = k === 0 ? 0.3 : k === 1 ? mix(0.3, -1.62, f) : -1.62;
      for (let j = 0; j < N; j++) { const x = X(j), b = 3.5; g.tube(courbe([[x, 0, b - 0.32], [x, 0.05, b - 0.1], [x, 0.17, b], [x, 0.31, b - 0.06], [x, mix(0.38, 0.33, ferme), b - 0.25], [x, mix(0.41, 0.2, ferme), b - 1.15], [x, mix(0.4, 0.1, ferme), b - 1.95]], 6), t => mix(0.085, 0.03, t), ACIER, 1, 12); }
      for (let r = 1; r < RG; r++) rang(r, (r % 2) ? vieux : neuf, dz);
      if (k === 0) pose(lisse(Math.min(1, u * 1.05)), 0.21, 1.35, neuf); else { rang(0, neuf, dz, nourrit(u - 1, 1.35, k === 1 ? Math.max(0, 0.21 - Math.min(0.21, fondDe(0))) : k === 2 ? mix(1.83, -0.2, f) : -0.2), T, true); guide(XG(u - 1), HG(u - 1), 1.35, neuf); }
      cale(u);
      // les platines : elles cueillent le fil, l'avancent, se relèvent, puis passent derrière le tricot pour le pousser
      let y, z, avant; if (k < 3) { y = k === 0 ? mix(2.2, 0.95, f) : k === 1 ? Math.min(0.95, fond + RF) : fond + RF; z = zn; } else if (k === 3) { y = mix(-1.5, 2.2, lisse((u - 3) * 2)); z = mix(3.05, -0.2, lisse((u - 3.4) / 0.4)); if (u > 3.8) y = mix(2.2, -0.9, lisse((u - 3.8) / 0.2)); } else { z = dz - 0.2; y = -0.9; avant = k === 5 ? mix(0.55, -0.12, lisse((u - 5) * 6)) : 0.55; if (u > 5.85) { const m = lisse((u - 5.85) / 0.15); y = mix(y, 2.2, m); avant += 3.1 * m; z = mix(z, 1.35, m * m); } }
      if (k === 4 || (k === 3 && u > 3.8)) avant = Math.max(0.55, y + 1.45);
      for (let j = 0; j <= N; j++) { const x = j - D; if (T) y = Math.min(0.95, fondDe(j) + RF); g.boite(x - 0.045, y, z - 0.2, x + 0.045, Math.max(3.4, y + 1), z + 0.2, '#aab2bd', 1, 0.02, 2); if (avant !== undefined) g.boite(x - 0.045, Math.max(0.95, avant), z, x + 0.045, Math.max(3.4, avant + 1), z + 1.25, '#aab2bd', 1, 0.02, 2).boite(x - 0.045, avant, z + 1.0, x + 0.045, Math.max(1.2, avant + 0.5), z + 1.25, '#aab2bd', 1, 0.02, 2); }
      // la presse se relève dès que les anciennes mailles sont montées sur les becs : ce sont elles qui les tiennent fermés
      const pr = k === 3 ? f : k === 4 ? 1 - lisse((dz - 1.3) / 0.55) : 0, yp = mix(2.6, 0.29, pr); g.boite(-3, yp + 0.06, 2.25, 3, yp + 0.42, 2.95, '#7d5a3c', 3, 0.06).boite(-3, yp, 2.4, 3, yp + 0.1, 2.6, ACIER, 1, 0.03);
      const h = lit(1, M / 2, dz), e = lit(1, M - 6, dz); if (T) cale(T[N]); const n = lit(0, 0, dz);
      E3.bec = [X(N - 1), mix(0.42, 0.22, ferme), 2.3]; E3.presse = yp < 1.6 ? [D + 0.4, yp + 0.25, 2.6] : null; E3.platine = y < 1.4 ? [D, Math.max(1.3, y + 0.4), z] : null; E3.vieille = [X(N - 1) + e[0], mix(h[1], e[1], 0.6), e[2]]; E3.neuf = k > 0 ? [D, n[1], n[2]] : u > 0.6 ? [0.5, 0.21, 1.35] : null;
    }
    const E3 = {}, et = [], noms = bec ? [['Le bec', 'bec', [-0.2, -0.3]], ['La presse', 'presse', [-0.05, -0.2]], ['Une platine', 'platine', [0.2, -0.08]], ['L’ancienne maille', 'vieille', [0.14, 0.22]], ['Le fil neuf', 'neuf', [-0.14, 0.28]]] : [['Le crochet', 'crochet', [-0.12, -0.22]], ['Le clapet', 'clapet', [0.06, -0.3]], ['L’ancienne maille', 'vieille', [0.14, 0.24]], ['Le fil neuf', 'neuf', [-0.16, 0.26]]];
    noms.forEach(([t, c, d]) => { const e = V.etiquette(t, () => E3[c], d); e.c = c; et.push(e); });
    V.anime = dt => {
      if (joue) { u += dt / (reduce ? 500 : 2100); if (u >= 6) { u -= 6; tour++; } $('u').value = u; }
      if (Math.abs(u - vu) < 0.0005) return false; vu = u; g.vide(); fil.vide(); const v = Math.min(5.9999, u); cale(v); (bec ? abec : clapet)(v); S.maj(mg, g); S.maj(mt, fil); et.forEach(e => (e.on = !!E3[e.c]));
      const n = Math.min(5, Math.floor(u)); $('txt').innerHTML = ETAPES[n]; $('uOut').textContent = `${n + 1} / 6`; return true;
    };
    const arrete = () => { joue = false; $('play').textContent = 'Lancer'; };
    $('u').oninput = e => { u = +e.target.value; arrete(); }; $('play').onclick = () => { joue = !joue; $('play').textContent = joue ? 'Pause' : 'Lancer'; };
    $('next').onclick = () => { arrete(); const n = (Math.floor(u) + 1) % 6; if (!n) tour++; u = n + 0.98; $('u').value = u; };
    const lo = $('loupe'); if (lo) lo.onclick = () => { loupe = !loupe; lo.setAttribute('aria-pressed', loupe); V.vers({ d: loupe ? 7 : 11, yaw: loupe ? 1.25 : 1.0, pitch: 0.22 }); };
  };
})();
