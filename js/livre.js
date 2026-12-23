// Le livre des machines à tricoter : sommaire, navigation et petits outils de dessin partagés.
(function () {
  const PARTIES = [
    { t: "L'histoire", s: "Quatre siècles pour qu'une aiguille apprenne à tricoter toute seule", ch: [
      { f: 'maille.html', t: 'La maille', s: "Un seul fil, et pourtant ça s'étire, ça roule et ça file" },
      { f: 'lee.html', t: 'Le métier de William Lee', s: '1589 : un pasteur anglais invente la première machine' },
      { f: 'clapet.html', t: "L'aiguille à clapet", s: '1849 : la petite languette qui a tout changé' },
      { f: 'maisons.html', t: 'Les machines de la maison', s: 'Quand le tricot mécanique entre au salon : Passap, Superba, Knittax, Brother' },
    ] },
    { t: 'La mécanique', s: "Ce qui se passe sous le chariot, pièce par pièce", ch: [
      { f: 'chariot.html', t: 'Le chariot et ses cames', s: "D'un seul geste, un rang entier" },
      { f: 'points.html', t: 'Les points', s: 'Glisser, charger, reporter : tout ce que sait faire une aiguille' },
      { f: 'fontures.html', t: 'Deux fontures', s: 'Côtes, tubes et côtes anglaises' },
      { f: 'cartes.html', t: 'Du trou à la maille', s: 'Cartes perforées, feuilles de Mylar et pixels de laine' },
      { f: 'machine3d.html', t: 'La machine en 3D', s: "Une machine de la maison tricote l'écharpe de Lulu" },
    ] },
    { t: 'Les tricots de la maison', s: 'Un pull, une écharpe, un bonnet et une peluche', ch: [
      { f: 'tricots.html', t: 'Le pull, l’écharpe et Lulu', s: 'Relevés maille par maille, et le secret des bandes partagées' },
    ] },
    { t: "À l'ouvrage", s: "Du premier échantillon à l'entretien des vieilles machines", ch: [
      { f: 'ouvrage.html', t: "La vie d'un pull", s: "Échantillon, diminutions, assemblage : un pull de A à Z" },
      { f: 'entretien.html', t: 'Soigner une vieille machine', s: 'La barre de mousse, les aiguilles, l’huile et les pannes' },
      { f: 'atelier.html', t: "L'atelier de motifs", s: 'Dessiner, vérifier, imprimer, calculer' },
    ] },
    { t: 'Pour finir', annexe: true, s: 'La chronologie et les sources', ch: [
      { f: 'frise.html', t: 'La frise du temps', s: "Mille ans de mailles, de l'Égypte à Mulhouse" },
      { f: 'sources.html', t: 'Sources', s: "D'où viennent les faits racontés ici" },
    ] },
  ];
  const ROMAIN = ['I', 'II', 'III', 'IV', 'V'];
  const CHAPITRES = [];
  let num = 0;
  PARTIES.forEach((p, k) => p.ch.forEach(c => {
    c.partie = p; c.pn = ROMAIN[k]; c.n = p.annexe ? 0 : ++num;
    c.lib = c.n ? 'Chapitre ' + c.n : 'Annexe';
    CHAPITRES.push(c);
  }));
  const TITRE = 'Maille après maille';
  const page = (location.pathname.split('/').pop() || 'index.html');
  const i = CHAPITRES.findIndex(c => c.f === page);

  // La laine de la couverture : fond du tricot et lettres.
  const LAINES = [{ fond: '#c8102e', lettre: '#fff4f3' }];
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
  function sommaire() {
    return PARTIES.map((p, k) => `<section class="part"><h3>${p.annexe ? '' : `<small>Partie ${ROMAIN[k]}</small>`}${p.t}</h3><ol>` +
      p.ch.map(c => `<li><a href="${c.f}"${c.f === page ? ' aria-current="page"' : ''}><i>${c.n || ''}</i><span><b>${c.t}</b><small>${c.s}</small></span></a></li>`).join('') + '</ol></section>').join('');
  }

  // Deux sections de suite sur le même fond : une seule marge entre elles.
  function marges() {
    const S = [...document.querySelectorAll('main>.band, body>.band:not(.hero)')], fond = e => getComputedStyle(e).backgroundColor;
    S.forEach((s, k) => s.classList.toggle('meme', k > 0 && s.previousElementSibling === S[k - 1] && fond(S[k - 1]) === fond(s)));
  }

  // Les espaces du français : pas de guillemet ni de point d'exclamation tout seul en début de ligne.
  function espaces() {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) if (/« | [»:;?!%]/.test(n.data) && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) n.data = n.data.replace(/« /g, '«\u00a0').replace(/ (?=[»:;?!%])/g, '\u00a0');
  }

  function barres() {
    espaces();
    const top = el('nav', 'topbar', `<a class="titre" href="index.html">${TITRE}</a><button type="button" class="menu">Sommaire</button>`);
    top.setAttribute('aria-label', 'Livre');
    document.body.prepend(top);
    const dlg = el('dialog', 'tiroir', `<form method="dialog"><button class="btn">Fermer</button></form><div class="toc">${sommaire()}</div>`);
    dlg.setAttribute('aria-label', 'Sommaire');
    document.body.append(dlg);
    top.querySelector('.menu').addEventListener('click', () => dlg.showModal());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    if (i >= 0) {
      const c = CHAPITRES[i], k = document.querySelector('.hero .kicker');
      if (k) k.textContent = (c.n ? `Chapitre ${c.n} · ${c.partie.t}` : 'Annexe') + (k.dataset.plus ? ' · ' + k.dataset.plus : '');
      suite();
    }
    marges();
  }

  function suite() {
    const prev = CHAPITRES[i - 1], next = CHAPITRES[i + 1], foot = el('nav', 'fin');
    foot.setAttribute('aria-label', 'Chapitres');
    foot.innerHTML = `<a class="precedent" href="${prev ? prev.f : 'index.html'}"><small>${prev ? 'Précédent' : 'Retour'}</small>${prev ? prev.t : 'La couverture'}</a>` +
      `<a class="suivant" href="${next ? next.f : 'index.html'}"><small>${next ? 'Suivant' : 'Fin du livre'}</small>${next ? next.t : 'Revenir à la couverture'}</a>`;
    document.body.append(foot);
  }

  /* ---------- outils de dessin ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function shade(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = a < 0 ? 0 : 255, p = Math.abs(a);
    r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  /* Le fil : chaque maille est une petite image calculée une fois (fil retors, ombre, fibres), puis recopiée. */
  const cache = new Map();
  const bruit = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  // Une vraie boucle de jersey, vue de face : le pied entre deux mailles, une jambe, la tête, l'autre jambe.
  // L'unité est la largeur d'une maille ; y monte, z vient vers l'œil. att : rangs d'attente (maille glissée).
  function boucle2D(H, prof, att, dos) {
    const P = [], hh = 0.84 * H;
    for (let q = 0; q <= 48; q++) { const v = q / 48, t = (v - 0.5) * Math.PI * 2, u = (Math.cos(t) + 1) / 2; P.push([v + 0.19 * Math.sin(2 * t) * (att ? 0.7 : 1), -hh + u * (2 * hh + att * H), (dos ? 1 : -1) * prof * Math.cos(2 * t)]); }
    return P;
  }
  // Peint des fils qui se croisent : à chaque pixel, c'est le fil le plus proche de l'œil que l'on voit.
  // fils : [{ P: [[x, y, z], …] en pixels, rgb, id }] ; garde : ne rendre que ce fil-là.
  function peintFils(W, H, fils, r, garde) {
    const Z = new Float32Array(W * H).fill(-1e9), I = new Int32Array(W * H).fill(-1), N = new Float32Array(W * H * 4), im = new ImageData(W, H), D = im.data, pas = r * 1.9;
    fils.forEach((f, id) => {
      let long = 0;
      for (let i = 1; i < f.P.length; i++) {
        const a = f.P[i - 1], b = f.P[i], dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy || 1e-6, l = Math.sqrt(q), lz = Math.hypot(l, b[2] - a[2]);
        const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - r)), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0]) + r)), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) - r)), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1]) + r));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const px = x + 0.5 - a[0], py = y + 0.5 - a[1], t = Math.max(0, Math.min(1, (px * dx + py * dy) / q)), ex = px - dx * t, ey = py - dy * t, d2 = (ex * ex + ey * ey) / (r * r); if (d2 >= 1) continue;
          const nz = Math.sqrt(1 - d2), z = a[2] + (b[2] - a[2]) * t + nz * r, k = y * W + x; if (z <= Z[k]) continue;
          Z[k] = z; I[k] = id; N[k * 4] = ex / r; N[k * 4 + 1] = ey / r; N[k * 4 + 2] = nz; N[k * 4 + 3] = (long + lz * t) / pas + (ex * dy - ey * dx) / l / r * 0.5;
        }
        long += lz;
      }
    });
    for (let k = 0; k < W * H; k++) {
      const id = I[k]; if (id < 0 || (garde !== undefined && id !== garde)) continue;
      const nx = N[k * 4], ny = N[k * 4 + 1], nz = N[k * 4 + 2], li = Math.max(0, -0.42 * nx - 0.55 * ny + 0.72 * nz), brin = Math.pow(0.5 + 0.5 * Math.cos(N[k * 4 + 3] * Math.PI * 2), 0.7);
      const fond = Math.max(0, Math.min(1, (Z[k] / r + 1.1) / 2.6)), v = (0.42 + 0.66 * li) * (0.8 + 0.24 * brin) * (0.62 + 0.38 * Math.min(1, nz * 1.9)) * (0.42 + 0.6 * fond) * (0.95 + 0.1 * bruit(k % W, (k / W) * 0.5)), sp = Math.pow(li, 8) * 30 * brin, c = fils[id].rgb;
      for (let q = 0; q < 3; q++) D[k * 4 + q] = Math.min(255, c[q] * v * 1.08 + sp + 5); D[k * 4 + 3] = 255;
    }
    return im;
  }
  const enRgb = c => { const k = parseInt(c.slice(1), 16); return [k >> 16, (k >> 8) & 255, k & 255]; };
  // passe une image calculée deux fois trop grande dans une toile à la bonne taille : les bords sont lissés
  function reduit(im, w, h) { const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = im.width; a.height = im.height; a.getContext('2d').putImageData(im, 0, 0); b.width = w; b.height = h; const c = b.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(a, 0, 0, w, h); return b; }
  // Un morceau de jersey entier, à n'importe quelle échelle. w, h : la maille ; r : le rayon du fil ; col(i, j) : sa couleur, j compté du bas.
  function jersey(ctx, x, y, W, H, o) {
    const m = ctx.getTransform(), e = Math.min(4, 2 * Math.hypot(m.a, m.b)), F = [];
    for (let j = 0; j < o.rangs; j++) { let P = [], c0 = null; const lance = () => { if (P.length) F.push({ P, rgb: enRgb(c0) }); };
      for (let i = 0; i < o.mailles; i++) { const c = o.col(i, j), B = boucle2D(o.h / o.w, (o.prof || 1.12) * o.r / o.w, 0).map(p => [((o.x || 0) + (i + p[0]) * o.w) * e, (H - (o.y || 0) - (j * o.h + p[1] * o.w)) * e, p[2] * o.w * e]); if (c !== c0) { lance(); P = []; c0 = c; } P.push(...B); }
      lance(); }
    ctx.drawImage(reduit(peintFils(Math.ceil(W * e), Math.ceil(H * e), F, o.r * e), Math.ceil(W * e / 2), Math.ceil(H * e / 2)), x, y, W, H);
  }
  // Une maille seule, découpée dans du jersey : exactement ce qu'on en voit quand ses voisines sont là. Posées côte à côte, elles s'emboîtent.
  function maille(genre, col, w, h, n, ech, g) {
    const q = Math.min(3, ech, 150 / w), pw = Math.max(4, Math.round(w * q)), ph = Math.max(3, Math.round(h * q)), hr = ph / n;
    const cle = genre + col + pw + 'x' + ph + 'x' + n + g;
    let im = cache.get(cle);
    if (im) return im;
    if (cache.size > 900) cache.clear();
    const E = 2, R = Math.min(0.205 * pw, 0.27 * hr), mx = Math.ceil(R + 1), my = Math.ceil(hr * 0.42 + R + 1), Hm = hr / pw, W = pw + 2 * mx, H = ph + 2 * my, F = [], rgb = enRgb(col), dos = genre !== 'V', cy = my + ph - hr / 2;
    for (let j = -2; j <= n + 1; j++) for (let i = -1; i <= 1; i++) { if (i === 0 && j > 0 && j < n) continue; const moi = !i && !j; if (moi) F.moi = F.length; F.push({ rgb, P: boucle2D(Hm, 1.05 * R / pw, moi ? n - 1 : 0, dos).map(p => [(mx + (i + p[0]) * pw) * E, (cy - j * hr - p[1] * pw) * E, p[2] * pw * E]) }); }
    im = { cv: reduit(peintFils(W * E, H * E, F, R * E, F.moi), W, H), mx: mx / pw, my: my / ph };
    cache.set(cle, im);
    return im;
  }
  function pose(genre, ctx, x, y, w, h, col, n) {
    n = Math.max(1, Math.round(n || 1));
    if (col[0] !== '#' || col.length !== 7) { sondeCol.fillStyle = col; col = sondeCol.fillStyle; }
    const m = ctx.getTransform(), im = maille(genre, col, w, h, n, Math.hypot(m.a, m.b), (Math.round(x / w) * 7 + Math.round(y / h) * 3) & 3);
    ctx.drawImage(im.cv, x - im.mx * w, y - im.my * h, w * (1 + 2 * im.mx), h * (1 + 2 * im.my));
  }
  const sondeCol = document.createElement('canvas').getContext('2d');
  // Une maille endroit : deux jambes en V. n > 1 : maille étirée sur n rangs (maille glissée ou chargée).
  function vee(ctx, x, y, w, h, col, n) { pose('V', ctx, x, y, w, h, col, n); }
  // Une maille envers : la petite bosse.
  function bump(ctx, x, y, w, h, col) { pose('B', ctx, x, y, w, h, col, 1); }
  /* Un morceau de tricot. rangs : du haut vers le bas, chacun une liste de couleurs (null : pas de maille).
     vue 'envers' : vu de dos, donc en miroir, avec les flottés qui relient les mailles d'une même couleur. */
  function tricot(ctx, rangs, x0, y0, sw, sh, vue) {
    const n = rangs[0] ? rangs[0].length : 0;
    for (let j = rangs.length - 1; j >= 0; j--) {
      const r = rangs[j], y = y0 + j * sh;
      if (vue !== 'envers') { for (let i = 0; i < n; i++) if (r[i]) vee(ctx, x0 + i * sw, y, sw, sh, r[i]); continue; }
      const X = i => x0 + (n - 1 - i) * sw;
      for (let i = 0; i < n; i++) if (r[i]) bump(ctx, X(i), y, sw, sh, r[i]);
    }
    if (vue !== 'envers') return;
    ctx.save(); ctx.lineCap = 'round';
    for (let j = rangs.length - 1; j >= 0; j--) {
      const r = rangs[j], cols = [...new Set(r.filter(Boolean))];
      if (cols.length < 2) continue;
      cols.forEach((c, k) => {
        let last = -1;
        for (let i = 0; i < n; i++) if (r[i] === c) {
          if (last >= 0 && i - last > 1) flotte(ctx, x0 + (n - 0.8 - last) * sw - sw * 0.2, x0 + (n - 0.8 - i) * sw + sw * 0.6, y0 + (j + (k ? 0.36 : 0.66)) * sh, sw, sh, c, i - last);
          last = i;
        }
      });
    }
    ctx.restore();
  }
  function flotte(ctx, xa, xb, y, sw, sh, c, long) {
    const creux = Math.min(sh * 0.5, sh * 0.05 * long);
    for (const [ep, col, dy] of [[0.36, shade(c, -0.5), 0.05], [0.28, c, 0], [0.09, shade(c, 0.25), -0.07]]) {
      ctx.strokeStyle = col; ctx.lineWidth = sh * ep;
      ctx.beginPath(); ctx.moveTo(xa, y + dy * sh); ctx.quadraticCurveTo((xa + xb) / 2, y + creux + dy * sh, xb, y + dy * sh); ctx.stroke();
    }
    ctx.strokeStyle = shade(c, -0.22); ctx.lineWidth = sh * 0.2; ctx.lineCap = 'butt'; ctx.setLineDash([sw * 0.07, sw * 0.2]);
    ctx.beginPath(); ctx.moveTo(xa, y); ctx.quadraticCurveTo((xa + xb) / 2, y + creux, xb, y); ctx.stroke();
    ctx.setLineDash([]); ctx.lineCap = 'round';
  }
  // Ajuste un canvas à sa largeur affichée et renvoie son contexte, en pixels CSS.
  function fit(cv, h, w) {
    w = w || cv.clientWidth || 600;
    const dpr = Math.min(devicePixelRatio || 1, 2.5);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    cv.style.height = h + 'px';
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }
  // Redessine quand la page change de taille.
  function onResize(fn) {
    let last = 0;
    new ResizeObserver(() => {
      const w = document.documentElement.clientWidth;
      if (w !== last) { last = w; fn(); }
    }).observe(document.documentElement);
  }
  // Boucle d'animation qui s'arrête quand la simulation n'est pas visible.
  function boucle(el, frame) {
    let raf = 0, vis = false, t0 = 0;
    const tick = t => { const dt = t0 ? Math.min(64, t - t0) : 16; t0 = t; frame(dt); raf = vis ? requestAnimationFrame(tick) : 0; };
    new IntersectionObserver(es => {
      vis = es[0].isIntersecting;
      if (vis && !raf) { t0 = 0; raf = requestAnimationFrame(tick); }
    }).observe(el);
  }
  // Couleur d'une variable CSS, résolue pour le thème clair ou sombre.
  const sonde = document.createElement('i');
  function couleur(v) {
    if (!sonde.isConnected) { sonde.style.display = 'none'; document.documentElement.append(sonde); }
    sonde.style.color = `var(${v})`;
    return getComputedStyle(sonde).color;
  }
  // Lulu, en petit portrait, d'après le motif de l'écharpe.
  function luluSprite(cv) {
    const T = window.TRICOT;
    if (!T) return;
    const g = T.MOTIFS.lulu.grid, s = cv.getContext('2d');
    cv.width = 21; cv.height = g.length + 2;
    s.fillStyle = '#1e3c35'; s.fillRect(0, 0, cv.width, cv.height);
    s.fillStyle = '#ece6d6';
    g.forEach((r, y) => r.forEach((v, x) => { if (v) s.fillRect(x - 2, y + 1, 1, 1); }));
  }

  window.Livre = { PARTIES, CHAPITRES, TITRE, tricot, reduce, shade, vee, bump, jersey, fit, onResize, boucle, luluSprite, couleur, LAINES, sommaire };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', barres); else barres();
})();
