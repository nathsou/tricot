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
      { f: 'sources.html', t: 'Sources', s: "D'où viennent les faits de ce livre" },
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
  // Peint un fil le long d'une suite de points [x, y, rayon] (en pixels) dans une image RGBA.
  function peintFil(img, W, H, pts, rgb, pas, graine) {
    let long = 0;
    const L = pts.map((p, i) => (i ? (long += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1])) : 0));
    let rmax = 0; pts.forEach(p => (rmax = Math.max(rmax, p[2])));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.max(0, Math.floor(Math.min(...xs) - rmax - 1)), x1 = Math.min(W, Math.ceil(Math.max(...xs) + rmax + 1));
    const y0 = Math.max(0, Math.floor(Math.min(...ys) - rmax - 1)), y1 = Math.min(H, Math.ceil(Math.max(...ys) + rmax + 1));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      let bd = 1e9, bl = 0, bs = 0, br = 1, bnx = 0, bny = 0;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / q));
        const ex = px - a[0] - dx * t, ey = py - a[1] - dy * t, r = a[2] + (b[2] - a[2]) * t, d = Math.hypot(ex, ey) - r;
        if (d < bd) { bd = d; br = r; bl = L[i - 1] + Math.sqrt(q) * t; bs = (ex * dy - ey * dx) / Math.sqrt(q) / r; bnx = ex / r; bny = ey / r; }
      }
      const al = Math.max(0, Math.min(1, 0.5 - bd));
      if (!al) continue;
      const nz = Math.sqrt(Math.max(0, 1 - bnx * bnx - bny * bny));
      // brins retors : des rayures en biais, plus marquées au milieu du fil
      const ph = (bl / pas + bs * 0.55) * Math.PI * 2, brin = Math.pow(0.5 + 0.5 * Math.cos(ph), 0.7);
      const li = Math.max(0, -0.42 * bnx - 0.55 * bny + 0.72 * nz);
      let v = 0.42 + 0.66 * li;
      v *= 0.8 + 0.24 * brin;
      v *= 0.95 + 0.1 * bruit(x + graine * 17, y * 0.5);
      v *= 0.62 + 0.38 * Math.min(1, nz * 1.9);
      const sp = Math.pow(li, 8) * 0.12 * brin;
      const o = (y * W + x) * 4, A = img[o + 3] / 255;
      for (let c = 0; c < 3; c++) img[o + c] = img[o + c] * (1 - al) + Math.min(255, rgb[c] * v + 255 * sp + 5) * al;
      img[o + 3] = 255 * (al + A * (1 - al));
    }
  }
  function maille(genre, col, w, h, n, ech, g) {
    const q = Math.min(3, ech), pw = Math.max(4, Math.round(w * q)), ph = Math.max(3, Math.round(h * q)), hr = ph / n;
    const cle = genre + col + pw + 'x' + ph + 'x' + n + g;
    let im = cache.get(cle);
    if (im) return im;
    if (cache.size > 900) cache.clear();
    const mx = Math.ceil(pw * 0.16), my = Math.ceil(hr * 0.42), cv = document.createElement('canvas');
    cv.width = pw + 2 * mx; cv.height = ph + 2 * my;
    const c = cv.getContext('2d'), data = c.createImageData(cv.width, cv.height);
    const k = parseInt(col.slice(1), 16), rgb = [k >> 16, (k >> 8) & 255, k & 255], pas = Math.max(3, pw * 0.3);
    if (genre === 'V') {
      for (const s of [-1, 1]) {
        const pts = [];
        for (let i = 0; i <= 14; i++) {
          const t = i / 14, e = t * t * (3 - 2 * t);
          pts.push([mx + pw * (0.5 + s * (0.095 + 0.225 * e + 0.045 * Math.sin(t * Math.PI))), my + ph + hr * 0.2 - (ph + hr * 0.42) * t,
            pw * (0.13 + 0.12 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.86))) / (n > 1 ? 1.12 : 1)]);
        }
        peintFil(data.data, cv.width, cv.height, pts, rgb, pas, g + s);
      }
    } else {
      const arc = (y, a, x0, x1, r) => {
        const pts = [];
        for (let i = 0; i <= 14; i++) { const t = i / 14, x = x0 + (x1 - x0) * t; pts.push([mx + pw * x, my + ph * (y - a * Math.sin(Math.PI * t)), pw * r * (0.7 + 0.3 * Math.sin(Math.PI * t))]); }
        peintFil(data.data, cv.width, cv.height, pts, rgb, pas, g + y);
      };
      arc(0.98, -0.06, -0.16, 0.32, 0.22); arc(0.98, -0.06, 0.68, 1.16, 0.22);
      arc(0.72, 0.4, 0.02, 0.98, 0.25);
    }
    c.putImageData(data, 0, 0);
    im = { cv, mx: mx / pw, my: my / ph };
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

  window.Livre = { PARTIES, CHAPITRES, TITRE, tricot, reduce, shade, vee, bump, fit, onResize, boucle, luluSprite, couleur, LAINES, sommaire };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', barres); else barres();
})();
