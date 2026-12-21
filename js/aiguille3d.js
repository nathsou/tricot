// Une aiguille en gros plan : à clapet (la machine) ou à bec (le métier de William Lee).
(function () {
  const { reduce } = window.Livre, { vitrine, Geo, courbe, hex } = window.Fil3D, $ = id => document.getElementById(id);
  const lisse = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), mix = (a, b, t) => a + (b - a) * t;
  const ACIER = '#d2d7de', ROUGE = '#c4252d', CREME = '#f3ead9', RF = 0.165, RH = 0.84, N = 5, X = j => j - (N - 1) / 2, OUV = 0.19;
  window.aiguille3d = function (type, ETAPES) {
    const bec = type === 'bec', V = vitrine($('cv'), { H: 460, d: bec ? 14.5 : 14, yaw: 1.02, pitch: 0.2, t: bec ? [0, 0.1, 1.6] : [0, 0, 1.3], ratio: 1.35, r: 9 }); if (!V) return;
    const S = V.S, fixe = new Geo(), g = new Geo(40000), fil = new Geo(40000), mf = S.mesh(null), mg = S.mesh(null, { dyn: true }), mt = S.mesh(null, { dyn: true }), coul = {}, C = h => coul[h] || (coul[h] = hex(h));
    let u = 0, joue = false, tour = 0, vu = -1, loupe = false; V.montre([{ m: mf }, { m: mg }, { m: mt }]);
    // une boucle dont les pieds sont en (y, zp) et la tête en (yt, zt)
    const maille = (x, y, zp, yt, zt, col, a = OUV) => { const P = [], n = 22; for (let q = 0; q <= n; q++) { const v = q / n, t = (v - 0.5) * 2 * Math.PI, h = (Math.cos(t) + 1) / 2; P.push([x + (v - 0.5) + a * Math.sin(2 * t), y + (yt - y) * h, zp + RF * 1.15 * Math.cos(2 * t) + (zt - zp) * h * h * h]); } fil.tube(P, RF, C(col), 2, 10, x * 3); };
    const tissu = (haut, z, n0) => { for (let r = 0; r < 5; r++) for (let j = 0; j < N; j++) maille(X(j), haut - r * RH - RH * 1.24, z, haut - r * RH + 0.26, z, (n0 + r) % 2 ? ROUGE : CREME); };

    /* ----- à clapet ----- */
    const ZF = 0;
    if (!bec) {
      fixe.boite(-3.2, -1.5, -9, 3.2, -0.25, -0.7, '#a97c4c', 1, 0.12); for (let j = 0; j <= N; j++) fixe.boite(j - N / 2 - 0.16, -0.4, -9, j - N / 2 + 0.16, 0.2, -1, '#c49a66', 1, 0.05).boite(j - N / 2 - 0.13, -1.2, -0.95, j - N / 2 + 0.13, 0.85, -0.42, '#5b2d22', 0, 0.08);
    } else {
      fixe.boite(-3.4, -0.75, -6.5, 3.4, 0.45, -3.2, '#8a5a34', 3, 0.12).boite(-3.4, 0.45, -5.6, 3.4, 0.75, -4, '#6f7680', 1, 0.05);
      for (let j = 0; j < N; j++) fixe.tube([[X(j), 0, -3.4], [X(j), 0, 3.9]], 0.13, ACIER, 1, 14).boite(X(j) - 0.05, 0.085, 0.75, X(j) + 0.05, 0.14, 1.35, '#4a4f57', 4, 0.02);
    }
    S.maj(mf, fixe);

    function clapet(u) {
      const k = Math.floor(u), f = lisse(u - k), E = 4.2, T = -1.5, z = k === 0 ? 0 : k === 1 ? mix(0, E, f) : k === 2 ? E : k === 3 ? mix(E, 0.55, f) : k === 4 ? mix(0.55, T, f) : mix(T, 0, f);
      const tip = ZF + 0.9 + z, piv = tip - 1.84, rel = ZF - piv, ouvre = k < 3 ? lisse((0.5 - rel) / 1.3) : k === 3 ? lisse((0.35 - rel) / 1.15) : 0, ang = -ouvre * 2.7, pied = -0.8, q = k < 4 ? 0 : k === 4 ? lisse((ZF - tip + 0.45) / 1.05) : 1, neuf = tour % 2 ? ROUGE : CREME, vieux = tour % 2 ? CREME : ROUGE;
      for (let j = 0; j < N; j++) {
        const x = X(j); g.boite(x - 0.11, -0.16, tip - 14, x + 0.11, 0.16, tip - 1, ACIER, 1, 0.06, 2).boite(x - 0.11, 0, tip - 8.6, x + 0.11, 1.5, tip - 7.4, ACIER, 1, 0.08, 2);
        g.tube(courbe([[x, 0, tip - 1.2], [x, 0, tip - 0.48], [x, 0.06, tip - 0.18], [x, 0.26, tip], [x, 0.48, tip - 0.14], [x, 0.54, tip - 0.4], [x, 0.44, tip - 0.6]], 5), t => 0.125 - 0.045 * t, ACIER, 1, 14);
        const co = Math.cos(ang), si = Math.sin(ang), L = courbe([[0, 0], [0.17, 0.44], [0.33, 0.96], [0.44, 1.34]], 5).map(([y, zz]) => [x, 0.07 + y * co - zz * si, piv + y * si + zz * co]); g.tube(L, t => 0.07 + 0.06 * lisse((t - 0.6) * 2.5), '#e8c98f', 1, 12).tube([[x - 0.16, 0.07, piv], [x + 0.16, 0.07, piv]], 0.1, '#8a6a3a', 1, 12);
        // l'ancienne maille
        const dans = 0.34, sur = 0.78, yh = k < 3 ? mix(dans, 0.3, f * (k === 1)) : k === 3 ? mix(0.3, sur, lisse((rel - 0.2) / 1.1)) : sur;
        maille(x, pied - RH * 0.24 - q * RH, ZF, mix(yh, pied + 0.26, q), k < 3 && tip - 0.24 < ZF ? tip - 0.24 : ZF, vieux, OUV - 0.03 * (1 - q));
        // le fil neuf
        if (k === 2 || k >= 3) {
          const zc = tip - 0.26, passe = k >= 4 ? lisse((ZF + 0.55 - zc) / 0.6) : 0, chute = k === 2 ? (1 - f) * 3 : 0, zp = Math.max(ZF, zc) * (1 - passe) + ZF * passe, yb = mix(0.3, pied - RH * 0.24, q);
          maille(x, yb + chute, zp, 0.32 + chute, k >= 4 ? Math.min(zc, zp + 0.4) : zc, neuf, OUV * passe * 0.9);
        }
      }
      tissu(pied - q * RH - 0.001 - RH + RH, ZF, tour + 0); // rangs déjà faits
      if (k === 2 || k === 3) { const zc = tip - 0.26, y = 0.32 + (k === 2 ? (1 - f) * 3 : 0); fil.tube(courbe([[X(N - 1) + 0.5, y, zc], [X(N - 1) + 1.6, y + 0.5, zc + 0.1], [X(N - 1) + 2.2, y + 5, zc]], 8), RF, C(neuf), 2, 10); g.tour('y', X(N - 1) + 1.95, y + 0.9, zc + 0.1, [[0.2, 0], [0.32, 0.1], [0.45, 1.5], [0.2, 1.5]], '#e2b469', 1, 20); }
      E3.crochet = [X(N - 1), 0.5, tip - 0.1]; E3.clapet = [X(N - 1), 0.07 + 0.4 * Math.cos(ang) - 1.1 * Math.sin(ang), piv + 0.4 * Math.sin(ang) + 1.1 * Math.cos(ang)]; E3.vieille = [X(N - 1) + 0.4, mix(0, pied - 0.6, q), ZF]; E3.neuf = k >= 2 ? [X(N - 1) + 0.5, 0.32 + (k === 2 ? (1 - f) * 3 : 0), Math.max(ZF, tip - 0.26)] : null; E3.platine = [N / 2, 0.8, -0.7];
    }
    function abec(u) {
      const k = Math.floor(u), f = lisse(u - k), Z0 = -1.9, ZP = 0.1, ZC = 3.15, prof = k === 0 ? 0 : k === 1 ? RH * 1.24 * f : RH * 1.24, nz = k < 2 ? ZP : k === 2 ? mix(ZP, ZC, f) : k < 5 ? ZC : mix(ZC, Z0, f), presse = k === 3 ? f : k === 4 ? 1 : k === 5 ? 1 - lisse(f * 2) : 0, vz = k < 4 ? Z0 : k === 4 ? mix(Z0, ZC + 1.1, lisse(f * 1.35)) : nz, q = k < 4 ? 0 : k === 4 ? lisse((f - 0.62) / 0.38) : 1;
      const neuf = tour % 2 ? ROUGE : CREME, vieux = tour % 2 ? CREME : ROUGE, vzz = k === 4 ? mix(vz, ZC, q) : vz, pied = -0.8, ybec = mix(0.62, 0.22, presse), pointe = 1.0;
      for (let j = 0; j < N; j++) {
        const x = X(j); g.tube(courbe([[x, 0, 3.7], [x, 0, 4.1], [x, 0.22, 4.4], [x, 0.5, 4.2], [x, mix(0.62, 0.52, presse), 3.7], [x, mix(0.68, 0.38, presse), 2.4], [x, ybec, pointe]], 6), t => 0.13 - 0.085 * t, ACIER, 1, 12);
        if (k > 0 || f > 0.1) { const y0 = 0.29 + (k === 0 ? (1 - f) * 2.6 : 0); maille(x, y0 - prof - q * 0 - (k >= 4 ? q * 0.02 : 0), nz, y0, nz, neuf, OUV * Math.min(1, prof / RH)); }
        const surBec = vzz > pointe - 0.4 ? 0.62 * lisse((vzz - pointe + 0.4) / 1.4) : 0;
        maille(x, pied - RH * 0.24 - q * RH, vzz, mix(0.3 + surBec, pied + 0.26, q), vzz, vieux, OUV - 0.02);
      }
      tissu(pied - q * RH, vzz, tour);
      for (let j = 0; j <= N; j++) { const yb = k === 0 ? 1.6 - 1.0 * f : k === 1 ? mix(0.6, 0.45 - prof, f) : k === 2 ? 0.45 - prof + (f > 0.8 ? 0 : 0) : k === 3 ? mix(0.45 - prof, 2.2, f) : 2.2, z = k < 2 ? ZP : k === 2 ? nz : ZC; const x = j - N / 2; if (j > 0 && j < N) g.boite(x - 0.05, yb, z - 0.42 - (k === 2 ? 0.2 : 0), x + 0.05, 4.4, z + 0.42 - (k === 2 ? 0.2 : 0), '#aab2bd', 1, 0.03, 2); }
      const yp = mix(3.4, 0.5, presse); g.boite(-3.1, yp, 1.35, 3.1, yp + 0.42, 2.3, '#7d5a3c', 3, 0.08).boite(-3.1, yp - 0.1, 1.72, 3.1, yp + 0.1, 1.95, ACIER, 1, 0.04);
      if (k === 0 && f > 0.1 || k === 1) { const y = 0.29 + (k === 0 ? (1 - f) * 2.6 : 0); fil.tube(courbe([[N / 2, y - prof, nz], [N / 2 + 0.8, y + 0.2, nz], [N / 2 + 2.4, y + 0.9, nz + 0.2]], 8), RF, C(neuf), 2, 10); }
      E3.bec = [X(N - 1), ybec + 0.15, 1.9]; E3.presse = [N / 2 + 0.5, yp + 0.2, 1.8]; E3.platine = [N / 2 - 1, k >= 3 ? 3.2 : 2.6, k < 2 ? ZP : ZC]; E3.vieille = [N / 2, mix(-0.4, pied - 0.6, q), vzz]; E3.neuf = k > 0 || f > 0.1 ? [N / 2, 0.29 - prof * 0.6 + (k === 0 ? (1 - f) * 2.6 : 0), nz] : null;
    }
    const E3 = {}, noms = bec ? [['Le bec', 'bec', [0.16, -0.2]], ['La presse', 'presse', [-0.05, -0.2]], ['Une platine', 'platine', [0.2, -0.08]], ['L’ancienne maille', 'vieille', [0.14, 0.22]], ['Le fil neuf', 'neuf', [-0.14, 0.28]]] : [['Le crochet', 'crochet', [-0.12, -0.22]], ['Le clapet', 'clapet', [0.06, -0.3]], ['L’ancienne maille', 'vieille', [0.14, 0.24]], ['Le fil neuf', 'neuf', [-0.2, 0.2]]];
    const et = noms.map(([t, c, d]) => { const e = V.etiquette(t, () => E3[c], d); e.c = c; return e; });
    V.anime = dt => {
      if (joue) { u += dt / (reduce ? 500 : 1900); if (u >= 6) { u -= 6; tour++; } $('u').value = u; }
      if (Math.abs(u - vu) < 0.0005) return false; vu = u; g.vide(); fil.vide(); (bec ? abec : clapet)(u); S.maj(mg, g); S.maj(mt, fil); et.forEach(e => (e.on = !!E3[e.c]));
      const n = Math.min(5, Math.floor(u)); $('txt').innerHTML = ETAPES[n]; $('uOut').textContent = `${n + 1} / 6`; return true;
    };
    const arrete = () => { joue = false; $('play').textContent = 'Lancer'; };
    $('u').oninput = e => { u = +e.target.value; arrete(); }; $('play').onclick = () => { joue = !joue; $('play').textContent = joue ? 'Pause' : 'Lancer'; };
    $('next').onclick = () => { arrete(); const n = (Math.floor(u) + 1) % 6; if (!n) tour++; u = n + 0.98; $('u').value = u; };
    const lo = $('loupe'); if (lo) lo.onclick = () => { loupe = !loupe; lo.setAttribute('aria-pressed', loupe); V.vers({ d: loupe ? 7.5 : 14, yaw: loupe ? 1.25 : 1.02, pitch: 0.2 }); };
  };
})();
