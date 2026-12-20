// Le livre des machines à tricoter : sommaire, navigation et petits outils de dessin partagés.
(function () {
  const CHAPITRES = [
    { f: 'maille.html', t: 'La maille', s: "Ce qu'est une maille, et pourquoi un tricot s'étire" },
    { f: 'lee.html', t: 'Le métier de William Lee', s: '1589 : un pasteur anglais invente la première machine' },
    { f: 'clapet.html', t: "L'aiguille à clapet", s: '1849 : la petite languette qui a tout changé' },
    { f: 'chariot.html', t: 'Le chariot et ses cames', s: "D'un seul geste, un rang entier" },
    { f: 'cartes.html', t: 'Du trou à la maille', s: 'Cartes perforées, jacquard, et les tricots de la maison' },
    { f: 'points.html', t: 'Mailles chargées, glissées, ajourées', s: "Ce qu'une aiguille peut faire d'autre que tricoter" },
    { f: 'fontures.html', t: 'Deux fontures', s: 'Côtes, Lamb, Dubied et Passap' },
    { f: 'frise.html', t: 'La frise du temps', s: "Mille ans de mailles, de l'Égypte à Mulhouse" },
    { f: 'musee.html', t: 'Le musée de la maison', s: 'Les machines de la collection' },
    { f: 'machine3d.html', t: 'La machine en 3D', s: "Une machine de la maison tricote l'écharpe de Lulu" },
    { f: 'atelier.html', t: "L'atelier de motifs", s: 'Dessiner, vérifier, imprimer, calculer' },
    { f: 'lexique.html', t: 'Petit lexique', s: 'Les mots de la maille, en français et en allemand' },
    { f: 'sources.html', t: 'Sources', s: "D'où viennent les faits de ce livre" },
  ];
  const TITRE = 'Maille après maille';
  const page = (location.pathname.split('/').pop() || 'index.html');
  const i = CHAPITRES.findIndex(c => c.f === page);

  const pelote = '<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="9" fill="#d9302b" stroke="#fbe9e5" stroke-width="1.4"/><path d="M4 8c5 2 9 2 14 0M3.5 12c5 2.5 10 2.5 15 0M6 17c3-5 7-9 10-13" fill="none" stroke="#fbe9e5" stroke-width="1.2"/></svg>';

  function barres() {
    if (page === 'index.html') return;
    const top = document.createElement('nav');
    top.className = 'topbar';
    top.setAttribute('aria-label', 'Livre');
    top.innerHTML = `<a class="titre" href="index.html">${pelote}<span>${TITRE}</span></a>` +
      (i >= 0 ? `<a href="index.html#sommaire">Chapitre ${i + 1} sur ${CHAPITRES.length} · Sommaire</a>` : '<a href="index.html#sommaire">Sommaire</a>');
    document.body.prepend(top);
    if (i < 0) return;
    const prev = CHAPITRES[i - 1], next = CHAPITRES[i + 1];
    const foot = document.createElement('nav');
    foot.className = 'band fin';
    foot.setAttribute('aria-label', 'Chapitres');
    foot.innerHTML = '<div class="wrap chapnav">' +
      (prev ? `<a href="${prev.f}"><small>← Chapitre ${i}</small>${prev.t}</a>` : `<a href="index.html"><small>← Couverture</small>${TITRE}</a>`) +
      (next ? `<a class="suiv" href="${next.f}"><small>Chapitre ${i + 2} →</small>${next.t}</a>` : `<a class="suiv" href="index.html"><small>Retour →</small>La couverture</a>`) +
      '</div>';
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
  // Une maille endroit : deux jambes en V. n > 1 : maille étirée sur n rangs (maille glissée ou chargée).
  function vee(ctx, x, y, w, h, col, n) {
    n = n || 1;
    const hr = h / n, rot = 0.52 / Math.pow(n, 0.9);
    const cy = y + hr * 0.56 + (h - hr) * 0.5, ry = hr * 0.7 + (h - hr) * 0.5;
    ctx.fillStyle = col;
    ctx.strokeStyle = shade(col, -0.35);
    ctx.lineWidth = Math.max(0.6, w * 0.06);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(x + w * (0.5 + s * 0.2), cy, w * 0.25, ry, s * rot, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    if (w > 7) {
      ctx.fillStyle = shade(col, 0.28);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(x + w * (0.5 + s * 0.24), cy - ry * 0.2, w * 0.07, ry * 0.43, s * rot, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // Une maille envers : la petite bosse.
  function bump(ctx, x, y, w, h, col) {
    ctx.fillStyle = col;
    ctx.strokeStyle = shade(col, -0.35);
    ctx.lineWidth = Math.max(0.6, w * 0.06);
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.5, w * 0.52, h * 0.36, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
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
    g.forEach((r, y) => r.forEach((v, x) => { if (v && x >= 2 && x < 21) s.fillRect(x - 1, y + 1, 1, 1); }));
  }

  window.Livre = { CHAPITRES, TITRE, reduce, shade, vee, bump, fit, onResize, boucle, luluSprite, couleur };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', barres); else barres();
})();
