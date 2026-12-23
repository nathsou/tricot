// Chapitre « La maille » : le tricot en vrai fil, les bords qui roulent, la torsion et les fibres.
(function () {
  const { fit, onResize, reduce, shade } = window.Livre, { vitrine, tricot3d, Geo } = window.Fil3D, $ = id => document.getElementById(id);
  const lisse = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), ROUGE = '#c4252d', CREME = '#f1e9da', OR = '#f0a92e';
  const muet = () => ({ tube() {} }), pressé = (id, v) => $(id).setAttribute('aria-pressed', v);

  /* ---------- un morceau de jersey, un seul fil ---------- */
  (function () {
    const NC = 9, NR = 7, N = 20, V = vitrine($('cv'), { H: 430, d: 17.5, yaw: 0.3, pitch: 0.12, ratio: 1.35, r: 8 }); if (!V) return;
    const m = V.S.mesh(null, { dyn: true }), g = new Geo(40000); V.montre([{ m }]);
    let rangs = NR, defait = 0, encours = false, rayures = false, une = false, etire = 0, vis = 0, sale = true, chutes = new Array(NC).fill(-1), W = 1;
    const E = [['La tête', () => [0, 1.35], [0.02, -0.42]], ['Une jambe', () => [-0.24, 0.55], [-0.3, -0.02]], ['La boucle de platine', () => [0.5, -0.3], [0.22, 0.34]]].map(([t, f, dec]) => { const e = V.etiquette(t, () => { const [x, y] = f(); return [(x) * W, (3 - NR / 2 + y) * W * 0.82 / Math.sqrt(1 + vis * 0.55) * Hx(), 0.15]; }, dec); e.on = false; return e; });
    const Hx = () => 1 / (1 + vis * 0.55) * Math.sqrt(1 + vis * 0.55);
    function bati() {
      const e = 1 + vis * 0.5, w = e, h = 0.82 / Math.sqrt(e), o = { w, h, r: 0.155, pas: N, a: 0.19 - vis * 0.07, y0: -NR * h / 2 }; W = w;
      const K = Array.from({ length: Math.max(1, rangs) }, () => [{ c: ROUGE, ops: 'k'.repeat(NC) }]), F = K.map(() => [{ c: ROUGE, ops: '-'.repeat(NC) }]);
      const A = tricot3d(K, o, muet()).courbes, B = tricot3d(F, o, muet()).courbes; g.vide(); if (!rangs) { V.S.maj(m, g); return; }
      const L = A.map((c, k) => c.pts.map((p, i) => { const j = Math.min(NC - 1, Math.floor((i - 0.5) / N)), d = chutes[Math.max(0, j)] < 0 ? 0 : lisse(chutes[Math.max(0, j)] - (rangs - 1 - k)), q = B[k].pts[i]; return d ? [p[0] + (q[0] - p[0]) * d, p[1] + (q[1] - p[1]) * d, p[2] + (q[2] - p[2]) * d] : p; }));
      const col = k => (rayures && k % 2 ? CREME : ROUGE);
      for (let k = 0; k < rangs; k++) {
        let P = L[k]; const vers = k % 2 ? -1 : 1; if (vers < 0) P = P.slice().reverse();        // le sens du fil
        const haut = k === rangs - 1;
        if (haut) {                                                                             // le bout libre
          P = P.slice(0, Math.max(1, Math.ceil(P.length * (1 - defait)))); const f = P[P.length - 1], x = vers * NC * w / 2;
          if (defait) for (let q = 1; q <= 24; q++) { const t = q / 24, e = t * t; P.push([f[0] + (x + vers * 6 - f[0]) * t, f[1] + e * 5.5 + Math.sin(t * 14 + defait * 40) * 0.12 * (1 - t), f[2] + Math.sin(t * Math.PI) * 1.4]); }
          else for (let q = 1; q <= 22; q++) { const t = q / 22; P.push([f[0] + vers * t * 3.2, f[1] + Math.sin(t * 5) * 0.5 - t * 0.6, f[2] - t * 0.3]); }
        } else { const f = P[P.length - 1], n = vers < 0 ? L[k + 1][0] : L[k + 1][L[k + 1].length - 1]; for (let q = 1; q < 12; q++) { const t = q / 12, s = Math.sin(t * Math.PI); P.push([f[0] + (n[0] - f[0]) * t + vers * Math.pow(s, 0.6) * 0.4, f[1] + (n[1] - f[1]) * t, f[2] + (n[2] - f[2]) * t]); } P.push(n); }
        if (une && k === 3 && rangs > 3) { const i0 = 4 * N, i1 = 5 * N; let a = i0, b = i1; if (vers < 0) { const T = L[k].length - 1; a = T - i1; b = T - i0; } g.tube(P.slice(0, a + 1), 0.155, col(k), 2, 9).tube(P.slice(a, b + 1), 0.162, OR, 2, 10, a * 0.05).tube(P.slice(b), 0.155, col(k), 2, 9, b * 0.05); }
        else g.tube(P, 0.155, col(k), 2, 9);
      }
      V.S.maj(m, g); if (!V.cam.libre) V.vers({ d: 17.5 * (1 + vis * 0.4) });
    }
    V.anime = dt => {
      if (Math.abs(etire - vis) > 0.002) { vis += (etire - vis) * Math.min(1, dt / 120); sale = true; }
      if (encours) { defait += dt / (reduce ? 60 : 2200); sale = true; if (defait >= 1) { defait = 0; encours = false; rangs--; chutes = chutes.map(c => (c < 0 ? c : Math.max(0, c - 1))); $('cap').textContent = rangs ? `Un rang de moins : il en reste ${rangs}. Les boucles du dessous sont libres maintenant, prêtes à s'échapper.` : 'Plus rien ! « Tout refaire » pour retricoter.'; } }
      chutes.forEach((c, i) => { if (c >= 0 && c < rangs + 1) { chutes[i] = c + dt / (reduce ? 20 : 210); sale = true; } });
      if (!sale) return false; sale = false; E.forEach(e => (e.on = une && rangs > 3)); bati(); return true;
    };
    $('defaire').onclick = () => { if (rangs > 0 && !encours) { encours = true; $('cap').textContent = 'On tire sur le bout du fil : les boucles du dernier rang sortent une à une.'; } };
    let envers = false; $('cote').onclick = () => { envers = !envers; V.vers({ yaw: envers ? Math.PI + 0.3 : 0.3, pitch: 0.12 }); pressé('cote', envers); $('cote').textContent = envers ? "Voir l'endroit" : "Voir l'envers"; $('cap').textContent = envers ? "L'envers : les têtes des boucles et les petits ponts passent devant. Ce sont les « bosses » de l'envers du jersey." : "L'endroit : les deux jambes de chaque boucle dessinent un V."; };
    $('une').onclick = () => { une = !une; sale = true; pressé('une', une); if (une) $('cap').textContent = 'En jaune, une seule maille : deux jambes, une tête, et un demi-pont de chaque côté.'; };
    $('rayures').onclick = () => { rayures = !rayures; sale = true; pressé('rayures', rayures); };
    $('reparer').onclick = () => { rangs = NR; defait = 0; encours = false; chutes.fill(-1); sale = true; $('cap').textContent = 'Comme neuf. Touche une colonne pour laisser filer une maille.'; };
    $('etire').oninput = e => { etire = e.target.value / 100; $('etireOut').textContent = e.target.value + ' %'; };
    let bas = null; $('cv').addEventListener('pointerdown', e => (bas = [e.clientX, e.clientY]));
    $('cv').addEventListener('pointerup', e => {
      if (!bas || Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) > 6 || !rangs || encours) return; const r = $('cv').getBoundingClientRect(), x = e.clientX - r.left; let best = 0, bd = 1e9;
      for (let i = 0; i < NC; i++) { const p = V.S.ecran([(i + 0.5 - NC / 2) * W, 0, 0]); if (p && Math.abs(p[0] - x) < bd) { bd = Math.abs(p[0] - x); best = i; } }
      if (bd < 60 && chutes[best] < 0) { chutes[best] = 0; $('cap').textContent = "La maille du haut s'échappe : plus rien ne retient celle du dessous, qui s'échappe à son tour. Voilà une échelle."; }
    });
  })();

  /* ---------- les bords qui roulent ---------- */
  (function () {
    const NC = 18, NR = 20, V = vitrine($('cvRoule'), { H: 380, d: 38, yaw: 0.45, pitch: 0.32, ratio: 1.35, r: 15 }); if (!V) return;
    const m = V.S.mesh(null), g = new Geo(60000); V.montre([{ m }]); let point = 'jersey', but = 1, s = 0, fait = -1;
    const arc = (u, a, R) => { const t = Math.abs(u) - a; if (t <= 0 || R > 200) return [u, 0, 0]; const q = Math.min(t / R, 5.2); return [Math.sign(u) * (a + R * Math.sin(q)), R * (1 - Math.cos(q)), q]; };
    function bati() {
      const ops = k => (point === 'mousse' ? (k % 2 ? 'k' : 'p').repeat(NC) : Array.from({ length: NC }, (_, i) => (point === 'cotes' && i % 4 > 1 ? 'p' : 'k')).join('')), R = Array.from({ length: NR }, (_, k) => [{ c: ROUGE, ops: ops(k) }]);
      const f = point === 'jersey' ? s : 0, w = point === 'cotes' ? 1 - 0.28 * s : 1, h = (point === 'mousse' ? 0.82 - 0.3 * s : 0.82), LY = NR * h / 2, ya = LY - 3.6, xa = NC / 2 - 4.2;
      const plis = (x, y, z) => {
        if (point === 'cotes') z += Math.cos((x / w + NC / 2 - 1) * Math.PI / 2) * 0.42 * s;
        const libre = lisse((LY - Math.abs(y)) / 4.5), [X, zx, q] = arc(x, xa, 1.5 / Math.max(0.004, f * (0.45 + 0.55 * libre))); let nx = Math.sin(q) * Math.sign(x), nz = Math.cos(q); x = X + nx * z; z = -zx + nz * z;
        const [Y, zy, p] = arc(y, ya, 1.75 / Math.max(0.004, f)); return [x, Y - Math.sin(p) * Math.sign(y) * z, zy + Math.cos(p) * z];
      };
      g.vide(); tricot3d(R, { w, h, pas: 14, seg: 6, plis, r: 0.155 }, g); V.S.maj(m, g);
    }
    V.anime = dt => { s += (but - s) * Math.min(1, dt / 160); if (reduce) s = but; if (Math.abs(s - fait) < 0.004) return false; fait = s; bati(); return true; };
    const T = { jersey: "<b>Jersey.</b> Les côtés partent vers l'arrière, le haut et le bas vers l'avant. Tourne le carré pour voir les deux rouleaux.", cotes: "<b>Côtes 2/2.</b> Deux mailles endroit, deux mailles envers : rien ne roule. Mais les colonnes envers se cachent derrière les autres et le tricot se resserre, comme un accordéon : voilà l'élasticité des poignets.", mousse: "<b>Point mousse.</b> Un rang endroit, un rang envers : le tricot reste plat. Les rangs se rapprochent, il est plus court et plus épais, et ses deux faces sont pareilles." };
    const choix = p => { point = p; fait = -1; $('rouleTxt').innerHTML = T[p]; document.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === p)); };
    document.querySelectorAll('[data-p]').forEach(b => (b.onclick = () => choix(b.dataset.p))); $('roule').oninput = e => (but = e.target.value / 100); choix('jersey');
  })();

  /* ---------- la torsion ---------- */
  (function () {
    const V = vitrine($('cvFil'), { H: 300, d: 14, yaw: 0.25, pitch: 0.2, ratio: 1.7, r: 6.5 }); if (!V) return;
    const m = V.S.mesh(null), g = new Geo(80000); V.montre([{ m }]); let nb = 3, sens = 1, but = 0.55, t = -1, sale = true;
    const al = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return x - Math.floor(x); }, TEINTES = [ROUGE, '#e9ddc9', '#8e1a22', '#e26a5c'];
    function bati() {
      // Chaque brin est un faisceau à part, rond, qui touche ses voisins sans s'y mêler : ses fibres tournent autour de lui et ne passent jamais dans un autre.
      g.vide(); const L = 13, lache = 1 + (1 - t) * (1 - t) * 0.55, rb = [0, 0.95, 0.72, 0.6, 0.52][nb] * lache, k2 = sens * t * 1.7;
      let R = 0; if (nb > 1) for (let q = 0; q < 8; q++) R = rb * 1.02 * Math.sqrt(1 + (k2 * R * Math.cos(Math.PI / nb)) ** 2) / Math.sin(Math.PI / nb);
      const k1 = nb === 1 ? k2 : -k2 * (1 + R / rb) * 1.08, F = [0, 330, 240, 190, 150][nb], rf = rb * 0.05, coeur = rb * (0.72 + 0.2 * Math.min(1, t * 2.5));
      const pt = (b, x, f, r) => { const A = nb > 1 ? k2 * x + b * Math.PI * 2 / nb : 0, s = Math.sin(A), c = Math.cos(A), v = k2 * R, n = Math.hypot(1, v), u = Math.cos(f) * r, w = Math.sin(f) * r / n; return [x - w * v, s * (R + u) + c * w, c * (R + u) - s * w]; };
      for (let b = 0; b < nb; b++) {
        const teinte = TEINTES[nb === 1 ? 0 : b], ame = []; for (let i = 0; i <= 80; i++) ame.push(pt(b, (i / 80 - 0.5) * L, 0, 0));
        g.tube(ame, coeur, shade(teinte, -0.3), 4, 14);
        for (let f = 0; f < F; f++) { // des fibres courtes : chacune sort du cœur, court à la surface, y rentre ; quelques bouts dépassent
          const lg = 3.2 + al(f, b) * 3.4, x0 = -L / 2 - 1.5 + ((f * 0.56984 + b * 0.37) % 1) * (L + 1), f0 = f * 0.75488 * Math.PI * 2 + al(f, b + 5) * 0.3, bout = al(f, b + 7) > 0.86, haut = 0.9 + 0.12 * al(f, b + 2), on = al(f, b + 9) * 6.3, n = 22, P = [];
          for (let i = 0; i <= n; i++) { const e = i / n, x = x0 + e * lg; if (x < -L / 2 || x > L / 2) continue;
            const bord = Math.min(1, e * 6, bout ? 1 : (1 - e) * 6), sort = bout ? Math.max(0, e - 0.72) / 0.28 : 0;
            P.push(pt(b, x, f0 + k1 * x + (0.1 + 0.22 * (1 - t)) * Math.sin(x * 1.7 + on), coeur * 0.9 + (rb * haut - coeur * 0.9) * bord + rb * (0.03 + 0.1 * (1 - t)) * Math.sin(x * 2.3 + on) + sort * sort * rb * (0.35 + 0.5 * al(f, b + 4)))); }
          if (P.length > 2) g.tube(P, e => rf * (bout ? 1 - 0.5 * e : 1), shade(teinte, (al(f, b + 3) - 0.5) * 0.34), 4, 5);
        }
      }
      V.S.maj(m, g);
      $('filTxt').innerHTML = t < 0.12 ? '<b>Une mèche.</b> Les fibres sont côte à côte, sans rien pour les tenir. On tire, et elle se casse.' : t > 0.85 ? "<b>Trop tordu.</b> Le fil est dur, nerveux, et fait des boucles tout seul dès qu'il n'est plus tendu. On garde cet effet pour les crêpes." : nb === 1 ? '<b>Un seul brin.</b> Moelleux et léger, mais fragile, et la torsion que rien ne compense peut faire pencher le jersey.' : `<b>${nb} brins retors.</b> Chaque brin garde ses propres fibres : elles tournent dans un sens, et les brins s'enroulent dans l'autre. Les deux effets s'annulent, si bien qu'en surface les fibres sont presque dans l'axe du fil alors que les brins, eux, sont en biais. Le fil est rond, solide et tranquille : parfait pour la machine.`;
    }
    V.anime = dt => { if (t < 0) t = but; const e = but - t; if (Math.abs(e) > 0.003) { t += e * Math.min(1, dt / 100); sale = true; } if (!sale) return false; sale = false; bati(); return true; };
    $('tors').oninput = e => (but = e.target.value / 100); $('sens').onclick = () => { sens = -sens; sale = true; $('sens').textContent = sens > 0 ? 'Torsion S' : 'Torsion Z'; };
    document.querySelectorAll('[data-b]').forEach(b => (b.onclick = () => { nb = +b.dataset.b; sale = true; document.querySelectorAll('[data-b]').forEach(q => q.setAttribute('aria-pressed', q === b)); }));
  })();

  /* ---------- les fibres au même grossissement ---------- */
  function fibres() {
    const cv = $('cvFibres'), W = cv.clientWidth || 700, tel = W < 560, H = tel ? 420 : 340, { ctx } = fit(cv, H, W), sc = window.devicePixelRatio || 1;
    const L = [['Soie', 8, 'soie', [236, 214, 160], '5 à 10'], ['Cachemire', 17, 'poil', [214, 190, 165], '≤ 19'], ['Coton', 16, 'ruban', [240, 236, 224], '12 à 20'], ['Mérinos', 19, 'laine', [232, 218, 190], '12 à 24'], ['Alpaga', 22, 'poil', [176, 132, 96], '18 à 25'], ['Laine de pays', 33, 'laine', [214, 200, 176], '32 à 35'], ['Mohair', 36, 'poil', [226, 190, 190], '25 à 45'], ['Un cheveu', 70, 'poil', [84, 56, 44], '≈ 70']];
    ctx.fillStyle = '#211010'; ctx.fillRect(0, 0, W, H); const n = L.length, ht = H - (tel ? 78 : 62), tot = L.reduce((s, l) => s + l[1], 0), ec = (W * (tel ? 0.62 : 0.55)) / tot, jeu = (W - tot * ec) / n; let x = jeu / 2;
    ctx.textAlign = 'center';
    L.forEach(([nom, d, type, c, txt], q) => {
      const w = d * ec, cx = x + w / 2, iw = Math.ceil((w + 14) * sc), ih = Math.ceil(ht * sc), im = ctx.createImageData(iw, ih);
      for (let j = 0; j < ih; j++) { const y = j / sc / ec, ond = (type === 'laine' ? 5 / sc : 2 / sc) * Math.sin(y * 0.035 + q) * sc * 0.7; // y en microns
        let demi = w / 2 * sc, tw = 1; if (type === 'ruban') { tw = Math.cos(y * 0.05 + 0.5); demi *= 0.35 + 0.65 * Math.abs(tw); }
        for (let i = 0; i < iw; i++) { const u = (i - iw / 2 - ond) / demi; if (Math.abs(u) > 1.03) continue; const mu = u * d / 2; let nx = u, nz = Math.sqrt(Math.max(0, 1 - u * u)), l;
          if (type === 'soie') { nx = u < 0.25 ? -0.55 + u * 0.3 : 0.75; nz = 0.7; }
          l = 0.28 + 0.75 * Math.max(0, nz * 0.75 - nx * 0.55) + Math.pow(Math.max(0, nz * 0.93 - nx * 0.36), type === 'soie' ? 14 : 30) * (type === 'soie' ? 0.7 : 0.35);
          if (type === 'laine' || type === 'poil') { const pas = type === 'laine' ? 10 : 15, v = y + Math.sqrt(1 - Math.min(1, u * u)) * -5 + Math.sin(mu * 0.45 + Math.floor(y / 40) * 2) * (type === 'laine' ? 2.6 : 1.4), e = v / pas - Math.floor(v / pas); l *= type === 'laine' ? 0.8 + 0.32 * e : 0.93 + 0.1 * e; if (e < (type === 'laine' ? 0.09 : 0.05)) l *= type === 'laine' ? 0.55 : 0.75; }
          if (type === 'ruban') l = 0.45 + 0.5 * Math.abs(tw) * (0.7 - 0.3 * u * Math.sign(tw)) + (Math.abs(u) > 0.78 ? 0.16 : 0);
          const a = Math.min(1, (1.03 - Math.abs(u)) * demi), k = (j * iw + i) * 4; im.data[k] = c[0] * l; im.data[k + 1] = c[1] * l; im.data[k + 2] = c[2] * l; im.data[k + 3] = 255 * a; } }
      const t = document.createElement('canvas'); t.width = iw; t.height = ih; t.getContext('2d').putImageData(im, 0, 0); ctx.drawImage(t, cx - iw / sc / 2, 0, iw / sc, ih / sc);
      const bas = ht + 18 + (tel && q % 2 ? 30 : 0); ctx.fillStyle = '#fbf1e6'; ctx.font = `700 ${tel ? 12 : 14}px system-ui,sans-serif`; ctx.fillText(nom, Math.max(tel ? 19 : 34, Math.min(W - 34, cx)), bas); ctx.fillStyle = '#e9b8a8'; ctx.font = `600 ${tel ? 11 : 13}px system-ui,sans-serif`; ctx.fillText(txt, Math.max(tel ? 19 : 34, Math.min(W - 34, cx)), bas + (tel ? 13 : 19)); x += w + jeu;
    });
  }
  onResize(fibres); fibres();

  /* ---------- l'étiquette du cône ---------- */
  function nm() {
    const b = +$('nBrins').value, n = +$('nNum').value, f = +$('nFils').value, m = 100 * n / b / f, seul = 100 * n / b;
    const M = m > 1000 ? 'très fin : même une machine à jauge fine (3,6 mm) demande souvent de le doubler' : m > 600 ? 'pour une machine à jauge fine (3,6 mm), ou en deux fils sur une jauge standard' : m > 300 ? 'pour une machine à jauge standard (4,5 à 5 mm)' : m > 180 ? 'épais pour une jauge standard : une aiguille sur deux, ou une jauge moyenne (6 à 7 mm)' : 'pour une grosse jauge (8 à 9 mm)';
    $('nmTxt').innerHTML = `<b>Nm ${b}/${n}${f > 1 ? ` en ${f} fils` : ''} : ${Math.round(m).toLocaleString('fr-FR')} m aux 100 g.</b> ${M[0].toUpperCase() + M.slice(1)}.${f > 1 ? ` Un seul fil en ferait ${Math.round(seul).toLocaleString('fr-FR')}.` : ''}`;
  }
  ['nBrins', 'nNum', 'nFils'].forEach(i => ($(i).onchange = nm)); nm();
})();
