// La machine à tricoter en 3D : elle tricote pour de bon, maille par maille.
(function () {
  const { boucle, reduce, shade } = window.Livre, { PROJETS } = window.TRICOT, { Scene, Geo, courbe, orbite, place, mul } = window.Fil3D;
  const $ = id => document.getElementById(id), cv = $('gl');
  let S;
  try { S = new Scene(cv, { ciel: [0.66, 0.6, 0.6], sol: [0.32, 0.2, 0.18], soleil: [-0.42, 0.86, 0.5], dpr: 2 }); }
  catch (e) { console.warn(e); $('scene').innerHTML = '<p class="sans3d">Ce navigateur ne sait pas afficher la 3D (WebGL 2). Essaie avec un navigateur récent : Firefox, Chrome, Edge ou Safari.</p>'; return; }

  const lisse = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), mix = (a, b, t) => a + (b - a) * t;
  // Mesures en centimètres. Les crochets regardent vers +z, la tricoteuse est assise du côté -z.
  const NB = 180, PAS = 0.5, xA = i => (i - (NB - 1) / 2) * PAS;
  const YN = 5.78, HZ = 11.6, ZF = 11.15, RH = 0.4, RF = 0.082, SOL = -70;
  const BLANC = '#f1ece1', BRUN = '#5b2d22', OR = '#b48a58', ACIER = '#d4d9df', ROUGE = '#b3202a';

  /* ---------- la scène fixe ---------- */
  const fx = new Geo();
  fx.boite(-46.6, 4.3, -11.4, 46.6, 5.5, 10.35, OR, 1, 0.08);                                  // la fonture
  fx.boite(-47, 6.2, -10.9, 47, 6.75, -10.1, '#8a6038', 1, 0.12).boite(-47, 6.2, 5.6, 47, 6.75, 6.4, '#8a6038', 1, 0.12); // les deux rails
  fx.boite(-47, 3.2, -12.2, 47, 4.35, 9.6, BLANC, 0, 0.3);
  for (const s of [-1, 1]) {
    fx.boite(s > 0 ? 46.8 : -54.5, 3.1, -13, s > 0 ? 54.5 : -46.8, 7.7, 10.2, BLANC, 0, 1);      // les joues blanches
    fx.boite(s * 50 - 1.4, 7.62, -9, s * 50 + 1.4, 7.78, 4, BRUN, 0, 0.08);
    // le pied : deux jambes en acier de chaque côté
    for (const [z, zb] of [[-8, -26], [5, 24]]) fx.tube([[s * 45, 3.4, z], [s * 45, SOL + 1, zb]], 1.05, ACIER, 1, 14);
    fx.tube([[s * 45, SOL + 1.1, -31], [s * 45, SOL + 1.1, 29]], 1.05, ACIER, 1, 14);
    for (const z of [-31.5, 29.5]) fx.tour('z', s * 45, SOL + 1.1, z - 0.6, [[0, 0], [1.4, 0.1], [1.4, 1.1], [0, 1.2]], '#2a2220', 0, 16);
  }
  fx.tube([[-45, SOL + 6, -24], [45, SOL + 6, -24]], 0.9, ACIER, 1, 14);
  // le mât et ses ressorts
  fx.boite(-3.4, 5.6, -14.4, 3.4, 7.4, -11.6, BLANC, 0, 0.3).cyl('y', 0, 7.3, -13, 0.42, 51, ACIER, 1, 16);
  fx.boite(-9, 57.6, -13.5, 9, 58.5, -12.5, ACIER, 1, 0.2);
  for (const x of [-7, 7]) { fx.cyl('y', x, 58.4, -13, 1.1, 0.35, ACIER, 1).cyl('y', x, 58.85, -13, 1.1, 0.35, ACIER, 1).cyl('y', x, 59.2, -13, 0.4, 0.8, '#2a2220', 0); fx.tube(courbe([[x, 58.6, -12.6], [x, 63, -12], [x, 67.5, -8], [x, 67.2, -4.5], [x, 66.4, -4.8]], 8), 0.09, ACIER, 1, 6); }
  // deux petites tables : le lecteur à gauche, les cônes à droite
  for (const [x, l] of [[-80, 21], [82, 17]]) { fx.boite(x - l, -2.4, -31, x + l, 0, 5, '#c28d55', 3, 0.7).cyl('y', x, SOL + 2, -13, 1.7, 66, ACIER, 1).tour('y', x, SOL, -13, [[0, 0], [15, 0], [15.4, 0.5], [14, 1.4], [3, 3], [0, 3]], '#4a4340', 1, 40); }
  // le lecteur de feuilles
  fx.boite(-94, 0, -25, -66, 6, -3, BLANC, 0, 1.1).boite(-92, 5.6, -23.4, -68, 6.25, -17.4, BRUN, 0, 0.25);
  for (let k = 0; k < 5; k++) fx.boite(-79 + k * 2, 6.2, -21.2, -78 + k * 2, 6.7, -19.6, BLANC, 0, 0.15);
  fx.cyl('x', -93.4, 7.2, -10.8, 1.35, 26.8, '#3b3230', 0, 28).cyl('x', -96.4, 7.2, -10.8, 1.7, 2.4, BLANC, 0, 24);
  for (const x of [-94.2, -66.6]) fx.boite(x, 5.6, -12.6, x + 0.8, 8.9, -9, BLANC, 0, 0.3);
  fx.tube(courbe([[-66.5, 1.5, -14], [-61, 0.6, -13], [-58, -5, -9], [-55, -2, -6], [-54, 4.6, -5]], 8), 0.32, '#2a2220', 0, 8);
  const FIXE = S.mesh(fx);

  // le parquet, qui se fond dans la page
  const pq = document.createElement('canvas'); pq.width = pq.height = 1024;
  { const x = pq.getContext('2d'); for (let r = 0; r < 52; r++) for (let q = -1; q < 6; q++) { const v = (r * 7 + q * 13) % 9; x.fillStyle = `hsl(${19 + v * 0.5} ${34 + v}% ${40 + v * 0.7}%)`; x.fillRect(q * 200 + (r * 83) % 200, r * 20, 199, 19.2); x.fillStyle = 'rgba(40,15,5,.05)'; for (let k = 0; k < 6; k++) x.fillRect(q * 200 + (r * 83) % 200, r * 20 + 2 + k * 3 + ((k * r) % 2), 198, 1); }
    x.globalCompositeOperation = 'destination-in'; const g = x.createRadialGradient(512, 512, 180, 512, 512, 510); g.addColorStop(0, '#000'); g.addColorStop(0.55, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); }
  const TPQ = S.image(pq), PARQUET = S.mesh(new Geo().quad([-230, SOL, 230], [230, SOL, 230], [230, SOL, -230], [-230, SOL, -230], '#ffffff', 5));

  // les nervures de la fonture et ses platines, entre les aiguilles
  const COTES = S.mesh(new Geo(600).boite(-0.1, 5.4, -10, 0.1, 5.86, 10.3, '#c49a66', 1, 0.03, 1).boite(-0.075, 5.4, 10.2, 0.075, 6.28, 10.95, '#4a2a20', 0, 0.05, 2), { inst: NB + 1 });
  for (let i = 0; i <= NB; i++) COTES.inst[i * 4] = xA(i) - PAS / 2; S.majInst(COTES);
  // l'aiguille : tige, talon, crochet ; et son clapet, à part, qui pivote
  const ga = new Geo(900).boite(-0.055, YN - 0.08, -4, 0.055, YN + 0.08, HZ - 0.5, ACIER, 1, 0.03, 1).boite(-0.055, YN, 1.35, 0.055, YN + 0.92, 1.95, ACIER, 1, 0.04, 1);
  ga.tube(courbe([[0, YN, HZ - 0.6], [0, YN, HZ - 0.24], [0, YN + 0.03, HZ - 0.09], [0, YN + 0.13, HZ], [0, YN + 0.24, HZ - 0.07], [0, YN + 0.27, HZ - 0.2], [0, YN + 0.22, HZ - 0.3]], 4), t => 0.062 - 0.022 * t, ACIER, 1, 9);
  const AIG = S.mesh(ga, { inst: NB }), PIV = [YN + 0.03, HZ - 0.92];
  const gc = new Geo(300).tube(courbe([[0, PIV[0], PIV[1]], [0, YN + 0.12, PIV[1] + 0.22], [0, YN + 0.2, PIV[1] + 0.48], [0, YN + 0.25, PIV[1] + 0.66]], 4), t => 0.034 + 0.03 * lisse((t - 0.6) * 2.5), '#e8c98f', 1, 8).tube([[-0.075, PIV[0], PIV[1]], [0.075, PIV[0], PIV[1]]], 0.05, '#8a6a3a', 1, 8);
  const CLAP = S.mesh(gc, { inst: NB });

  /* ---------- le chariot ---------- */
  const gr = new Geo(), gp = new Geo();        // la coque et les poignées ; la plaque avant
  gr.boite(-11, 6.95, -12.4, 11, 9.5, 7.4, BLANC, 0, 0.9, 5);
  gr.tour('y', 0, 9.45, -3.4, [[0, 0], [3.5, 0], [3.5, 0.45], [3.3, 0.6], [2.5, 0.6], [2.4, 0.5], [0, 0.5]], BRUN, 0, 48).tour('y', 0, 9.9, -3.4, [[0, 0], [2.25, 0], [2.05, 0.8], [1.8, 0.95], [0, 1]], BLANC, 0, 40).boite(-0.13, 10.8, -5.3, 0.13, 10.98, -3.4, ROUGE, 0, 0.05);
  for (const s of [-1, 1]) {
    gr.boite(s * 5.9 - 1.2, 9.45, -2.6, s * 5.9 + 1.2, 10.4, -1.2, BLANC, 0, 0.35).tour('y', s * 8.8, 9.45, -5, [[0, 0], [1, 0], [0.85, 0.9], [0, 1]], BLANC, 0, 24).cyl('y', s * 8.8, 10.4, -5, 0.4, 0.16, BRUN, 0);
    gp.boite(s * 7.2 - 1.6, 7.1, 6.6, s * 7.2 + 1.6, 8.5, 10.6, BLANC, 0, 0.4);
    gp.boite(s * 8 - 1.3, 7.2, 9.4, s * 8 + 1.3, 14.2, 13.2, BLANC, 0, 0.8, 5).boite(s * 6.75 - 0.12, 9.4, 9.9, s * 6.75 + 0.12, 13.6, 12.7, BRUN, 0, 0.1).boite(s * 9.3 - 0.08, 7.8, 9.9, s * 9.3 + 0.08, 13.6, 12.7, BRUN, 0, 0.08);
  }
  gp.boite(-7.2, 7.4, 9.8, 7.2, 9, 12.4, BLANC, 0, 0.45).boite(-8.6, YN + 0.95, 9.2, 8.6, 7.5, 13.3, '#3b2620', 0, 0.2);
  const COQUE = S.mesh(gr), PLAQUE = S.mesh(gp), GUIDE = S.mesh(new Geo().tour('y', 0, YN + 0.72, 0, [[0.09, 0], [0.2, 0.05], [0.24, 0.3], [0.3, 1.4], [0.12, 1.4], [0.09, 0]], '#e9c27a', 1, 18));
  // les cames : deux parois qui forment le couloir où passent les talons
  const POS_A = -1.6, POS_B = 0, POS_D = 0.75, POS_E = 2.15, TIRE = -0.78;
  function came(s, avant, apres) { // s : distance au milieu du chariot, positive devant lui
    if (s > 9) return avant;
    if (s > 4.5) return mix(avant, POS_E, lisse((9 - s) / 4.5));
    if (s > 2.6) return POS_E;
    if (s > -1.8) return mix(POS_E, TIRE, lisse((2.6 - s) / 4.4));
    if (s > -8) return mix(TIRE, apres, lisse((-1.8 - s) / 6.2));
    return apres;
  }
  const gk = new Geo();
  { const paroi = (s0, s1, dz, av, col) => { // un mur qui suit le chemin, à la distance dz
      const N = 40, y0 = YN + 0.28, y1 = 6.98, f = s => { const z = 1.65 + came(s, av, av), p = (came(s + 0.02, av, av) - came(s - 0.02, av, av)) / 0.04, l = Math.hypot(1, p); return [[s + -p / l * dz, z + dz / l], [s + -p / l * (dz + Math.sign(dz) * 0.42), z + (dz + Math.sign(dz) * 0.42) / l]]; };
      for (let k = 0; k < N; k++) { const [a, b] = f(mix(s0, s1, k / N)), [c, d] = f(mix(s0, s1, (k + 1) / N)), P = (q, y) => [q[0], y, q[1]];
        gk.quad(P(a, y0), P(b, y0), P(d, y0), P(c, y0), col, 1).quad(P(a, y1), P(c, y1), P(d, y1), P(b, y1), col, 1).quad(P(a, y0), P(c, y0), P(c, y1), P(a, y1), col, 1).quad(P(b, y0), P(b, y1), P(d, y1), P(d, y0), col, 1); } };
    paroi(9.6, 2.7, -0.42, 0, '#c8323a');  // came de montée
    paroi(2.4, -2.4, 0.46, 0, '#e6b34a');  // came de maille
    paroi(-2.2, -9.4, -0.42, 0, '#c8323a'); // came de montée du retour
    paroi(9.6, 4.6, 0.6, 0.75, '#a9b0b8'); }
  const CAMES = S.mesh(gk);

  /* ---------- petites pancartes ---------- */
  const eti = document.createElement('canvas'); eti.width = 512; eti.height = 256; const TETI = S.image(eti);
  function pancarte(rang) {
    const x = eti.getContext('2d'); x.clearRect(0, 0, 512, 256); x.fillStyle = '#5b2d22'; x.font = '700 60px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; try { x.letterSpacing = '14px'; } catch (e) {} x.fillText('LULU', 128, 64); try { x.letterSpacing = '0px'; } catch (e) {}
    x.fillStyle = '#1c1512'; x.beginPath(); x.roundRect(270, 20, 230, 92, 14); x.fill(); x.fillStyle = '#f7f1e4'; x.font = '700 76px ui-monospace,Menlo,monospace'; x.fillText(String(rang % 1000).padStart(3, '0'), 385, 70);
    // chiffres du cadran
    x.save(); x.translate(128, 192 - 0); x.restore();
    const gl = S.gl; gl.bindTexture(gl.TEXTURE_2D, TETI); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, eti); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
  }
  const PANC = S.mesh(new Geo().quad([53.4, 7.8, 9], [48, 7.8, 9], [48, 7.8, 6], [53.4, 7.8, 6], '#fff', 5, [0, 0, 0.5, 0, 0.5, 0.5, 0, 0.5]).quad([2.6, 5.8, -14.46], [-2.6, 5.8, -14.46], [-2.6, 7.2, -14.46], [2.6, 7.2, -14.46], '#fff', 5, [0.5, 0.48, 1, 0.48, 1, 0.04, 0.5, 0.04]));

  /* ---------- l'ouvrage ---------- */
  let ouv, Wk, i0, G, feuille = {}, CONES = [], couleurs = '';
  const POIDS = S.mesh(null), etat = { k: 0, dir: 1, cx: 0, pause: 0, marche: !reduce, unRang: false, fini: 0, fx: 0 };
  const rang = n => ouv.liste[((n % ouv.liste.length) + ouv.liste.length) % ouv.liste.length];
  const coul = (n, j) => { const r = rang(n); return r.bits[Wk - 1 - j] ? r.c : ouv.fond; };  // aiguille j
  function charge(nom) {
    let p;
    if (nom === 'atelier') {
      let s = null; try { s = JSON.parse(localStorage.getItem('tricot.atelier')); } catch (e) {}
      if (!s || !s.rows || !s.rows.length) { $('projet').value = 'echarpe'; return charge('echarpe'); }
      const L = s.rows[0].length;
      p = { fond: s.fond || '#1e3c35', largeur: L <= 30 ? L * 2 : Math.min(L, 160), titre: s.nom || 'mon motif', rangs: s.rows.slice().reverse().map(r => ({ r: [...r].map(c => (c === '#' ? 1 : 0)), c: s.motif || '#ece6d6' })) };
      const une = p.rangs; while (p.rangs.length < 60) p.rangs = p.rangs.concat(une);  // un petit motif se répète
    } else p = Object.assign({ titre: { echarpe: "l'écharpe de Lulu", pull: 'le pull', bonnet: 'le bonnet de Lulu' }[nom] }, PROJETS[nom]);
    ouv = p; Wk = p.largeur; i0 = Math.floor(NB / 2 - Wk / 2);
    ouv.liste = p.rangs.map(r => ({ bits: Array.from({ length: Wk }, (_, i) => r.r[i % r.r.length]), c: r.c }));
    const H = ouv.liste.length;
    if (G) G.jette(); G = S.grille(Wk, H + 4);
    // la feuille du lecteur, en noir sur film transparent
    const FC = 8, f = document.createElement('canvas'); f.width = Wk * FC; f.height = H * FC; const x = f.getContext('2d');
    x.fillStyle = 'rgba(214,232,238,.5)'; x.fillRect(0, 0, f.width, f.height); x.strokeStyle = 'rgba(50,110,150,.35)'; x.beginPath(); for (let i = 0; i <= Wk; i++) { x.moveTo(i * FC + 0.5, 0); x.lineTo(i * FC + 0.5, f.height); } for (let k = 0; k <= H; k++) { x.moveTo(0, k * FC + 0.5); x.lineTo(f.width, k * FC + 0.5); } x.stroke();
    x.fillStyle = 'rgba(16,14,18,.94)'; ouv.liste.forEach((r, k) => r.bits.forEach((b, i) => { if (b) x.fillRect(i * FC + 0.5, (H - 1 - k) * FC + 0.5, FC - 1, FC - 1); }));
    if (feuille.tex) S.gl.deleteTexture(feuille.tex); feuille.tex = S.image(f); feuille.H = H;
    // le peigne et ses poids
    const P = new Geo(), a = xA(i0) - 1.2, b = xA(i0 + Wk - 1) + 1.2; P.boite(a, -0.55, -0.3, b, 0.1, 0.35, '#8e959d', 1, 0.12);
    for (let q = a + 0.5; q < b - 0.2; q += 1) P.tube(courbe([[q, 0, 0], [q, 0.75, 0.05], [q, 0.95, 0.2], [q, 0.8, 0.34]], 3), 0.05, ACIER, 1, 5);
    for (const q of [a + 2.6, (a + b) / 2, b - 2.6]) { P.tube(courbe([[q, -0.4, 0], [q, -1.8, 0.15], [q, -2.6, -0.1], [q, -3.2, 0]], 4), 0.13, ACIER, 1, 7); P.boite(q - 1.5, -9.6, -1.1, q + 1.5, -3.1, 1.1, BRUN, 0, 0.45); }
    S.maj(POIDS, P);
    recommence(Math.min(H - 1, nom === 'bonnet' ? 8 : 26));
  }
  function recommence(av) {
    etat.k = 0; etat.fini = 0; etat.pause = 0; etat.dir = 1; G.a.fill(0); G.b.fill(0); G.sale = true;
    for (let n = 0; n < av; n++) { pose(n); etat.k++; etat.dir = -etat.dir; }
    etat.cx = etat.fx = etat.dir > 0 ? deb() : fin(); statut();
  }
  // le rang n rejoint le tricot
  function pose(n) { const r = rang(n), uni = r.bits.every(v => v === r.bits[0]); for (let i = 0; i < Wk; i++) { const b = r.bits[i]; G.met(i, n, b ? r.c : ouv.fond, uni ? null : b ? ouv.fond : r.c); } }
  const deb = () => xA(i0) - 14, fin = () => xA(i0 + Wk - 1) + 14;

  /* ---------- le mouvement ---------- */
  const vitesse = () => (cam.vise === 'ralenti' ? 0.35 + $('vitesse').value * 0.045 : cam.vise === 'dessous' ? 2 + $('vitesse').value * 0.22 : 5 + $('vitesse').value * 1.7);
  function avance(dt) {
    if (etat.fini) { etat.fini = Math.min(1, etat.fini + dt / 2600); return; }
    const cible = etat.cx + etat.dir * 2.75; etat.fx = mix(etat.fx, cible, Math.min(1, dt / 90)); if (!etat.pause) etat.fx = cible;
    if (!etat.marche && !etat.unRang) return;
    if (etat.pause > 0) { etat.pause = Math.max(0, etat.pause - dt); return; }
    etat.cx += etat.dir * vitesse() * dt / 1000;
    if (etat.dir > 0 ? etat.cx >= fin() : etat.cx <= deb()) {
      etat.cx = etat.dir > 0 ? fin() : deb(); pose(etat.k); etat.k++; etat.dir = -etat.dir; etat.pause = 260; etat.unRang = false;
      if (etat.k >= ouv.liste.length) { etat.fini = 0.001; choisir('fini'); } statut();
    }
  }
  const S_ = x => (x - etat.cx) * etat.dir, prog = s => lisse((0.9 - s) / 3);
  const Z = new Float32Array(NB);
  function aiguilles() {
    const n = etat.k, r = rang(n), s2 = rang(n + 1), A = AIG.inst, C = CLAP.inst;
    for (let i = 0; i < NB; i++) {
      const j = i - i0; let z = POS_A;
      if (j >= 0 && j < Wk && !etat.fini) { const c = Wk - 1 - j; z = came(S_(xA(i)), r.bits[c] ? POS_D : POS_B, s2.bits[c] ? POS_D : POS_B); }
      Z[i] = z; const rel = ZF - (PIV[1] + z), o = j >= 0 && j < Wk ? lisse((0.22 - rel) / 0.75) : 0.15;
      A[i * 4] = C[i * 4] = xA(i); A[i * 4 + 2] = C[i * 4 + 2] = z; C[i * 4 + 3] = -o * 2.95;
    }
    S.majInst(AIG); S.majInst(CLAP);
  }

  /* ---------- le fil et le tricot ---------- */
  const gb = new Geo(20000), gt = new Geo(12000), gf = new Geo(3000), gm = new Geo(600);
  const BOUCLES = S.mesh(null, { dyn: true }), TISSU = S.mesh(null, { dyn: true }), FILS = S.mesh(null, { dyn: true }), FEUILLE = S.mesh(null, { dyn: true });
  const cHex = {}, lin = h => cHex[h] || (cHex[h] = window.Fil3D.hex(h));
  let bas = 0, temps = 0;
  // une boucle : pied à gauche et à droite (yg, yd), tête en (yt, zt)
  function boucleFil(x, yg, yd, yt, zt, col, np, seg, ouvert = 0.19) {
    const pts = [];
    for (let q = 0; q <= np; q++) { const v = q / np, t = (v - 0.5) * 2 * Math.PI, u = (Math.cos(t) + 1) / 2, yb = mix(yg, yd, v); pts.push([x + (v - 0.5) * PAS + ouvert * PAS * Math.sin(2 * t), yb + (yt - yb) * u, ZF + RF * 1.15 * Math.cos(2 * t) + (zt - ZF) * u * u * u]); }
    gb.tube(pts, RF, lin(col), 2, seg, x * 3);
  }
  const pied = YN - 0.4;
  function tissu() {
    const n = etat.k, fini = etat.fini > 0, H = ouv.liste.length, np = Wk > 80 ? 10 : 14, seg = Wk > 80 ? 5 : 7;
    const p = new Float32Array(Wk + 2); for (let j = -1; j <= Wk; j++) p[j + 1] = fini ? 0 : prog(S_(xA(i0 + j))); if (!fini) { p[0] = p[1]; p[Wk + 1] = p[Wk]; }
    const bord = b => (p[b] + p[b + 1]) / 2;       // entre deux aiguilles
    gb.vide();
    for (let j = 0; j < Wk; j++) {
      const x = xA(i0 + j), q = p[j + 1], pg = bord(j), pd = bord(j + 1), s = S_(x), hz = HZ + Z[i0 + j];
      // maille B : l'avant-dernier rang, déjà passé
      if (n > 1) boucleFil(x, pied - (1 + pg) * RH - RH * 0.24, pied - (1 + pd) * RH - RH * 0.24, pied - q * RH + 0.13, ZF, coul(n - 2, j), np, seg);
      // maille A : celle que tient l'aiguille, et qui va tomber
      if (n > 0) { const zt = Math.min(ZF, hz - 0.12); boucleFil(x, pied - pg * RH - RH * 0.24, pied - pd * RH - RH * 0.24, fini ? pied + RH + 0.1 : mix(YN + 0.17, pied - (q - 1) * RH + 0.13 - RH, q), mix(q > 0.5 ? ZF : zt, ZF, q), coul(n - 1, j), np, seg, 0.19 - 0.05 * (1 - q)); }
      // maille neuve : le crochet tire le fil à travers l'ancienne
      if (!fini && s < 2.5) { const h = lisse((2.5 - s) / 0.8), y0 = YN + 0.15; boucleFil(x, mix(y0, pied - RH * 0.24, pg), mix(y0, pied - RH * 0.24, pd), y0 + 0.02 * h, mix(ZF + 0.35 * (1 - q), Math.min(hz - 0.13, ZF + 1.2), h), coul(n, j), np, seg, 0.17 * q); }
    }
    S.maj(BOUCLES, gb);
    // le reste : une nappe, une colonne de points par maille
    const nb = Math.min(n - 2, H), vis = Math.max(0, nb), M = Math.min(30, Math.max(2, Math.ceil(vis / 3))); gt.vide();
    if (vis > 0) {
      gt.place((Wk + 1) * (M + 1), Wk * M * 6); const L0 = vis * RH, bal = fini ? 0 : Math.sin(temps * 0.0011) * 0.12 + (etat.marche && !etat.pause ? Math.sin(temps * 0.004) * 0.06 : 0);
      for (let j = 0; j <= Wk; j++) for (let k = 0; k <= M; k++) {
        const q = bord(j), v = k / M, rho = mix(n - 2 + q, 0, v), y = pied - (n - 1 + q - rho) * RH, L = pied - y, bx = Math.min(j, Wk - j) * PAS, roule = Math.exp(-bx / 0.55) * Math.min(1, L / 5) * (1 - v * v * 0.8) * 0.55;
        const x = xA(i0) - PAS / 2 + j * PAS, f = Math.min(1, L / 20), z = ZF + roule + f * f * bal * (L / 12) + Math.sin(x * 0.32 + 1) * 0.16 * f * (1 - v * 0.7);
        const nx = -Math.cos(x * 0.32 + 1) * 0.05 * f + (roule > 0.01 ? (j < Wk / 2 ? -1 : 1) * roule * 1.1 : 0), l = Math.hypot(nx, 1);
        gt.s(x + (j < Wk / 2 ? 1 : -1) * roule * 0.35, y, z, nx / l, 0, -1 / l, [1, 1, 1], 6, Wk - j, rho);
      }
      for (let j = 0; j < Wk; j++) for (let k = 0; k < M; k++) { const a = j * (M + 1) + k, b = a + M + 1; gt.t(a, b, b + 1); gt.t(a, b + 1, a + 1); }
    }
    S.maj(TISSU, gt); let moy = 0; for (let j = 0; j < Wk; j++) moy += p[j + 1] / Wk; bas = pied - (Math.max(1, n - 1) + moy) * RH;
    // les fils : cône, ressort du mât, guide-fil, dernière maille
    gf.vide();
    if (!fini) {
      const r = rang(n), bout = Math.max(xA(i0) - PAS / 2, Math.min(xA(i0 + Wk - 1) + PAS / 2, etat.cx + etat.dir * 2.5)), dedans = S_(bout) < 2.55 && S_(bout) > -30, d = etat.dir;
      [[ouv.fond, -7, 76, -0.12], [r.c, 7, 89, 0.12]].forEach(([c, mx, cxx, dx], q) => {
        const gx = etat.fx + dx * 1.6, haut = [mx, 66.4, -4.8];
        gf.tube(courbe([[cxx, 21.5, -13], [cxx * 0.62, 50, -13], [mx, 58.75, -12.6]], 14), RF, c, 2, 6);
        gf.tube(courbe([[mx, 58.75, -12.6], [mx, 63, -11], haut], 5), RF, c, 2, 6);
        gf.tube(courbe([haut, [mix(haut[0], gx, 0.5), 34.5 - 1.2, 3.1], [gx, 9, ZF + 0.62 + q * 0.2], [gx, YN + 0.75, ZF + 0.62 + q * 0.2]], 12), RF, c, 2, 6);
        const j = Math.round((bout - xA(i0)) / PAS - 0.5 * d) , yb = YN + 0.15;
        gf.tube(courbe([[gx, YN + 0.76, ZF + 0.62 + q * 0.2], [mix(gx, bout, 0.55), YN + 0.36, ZF + 0.6], [bout, dedans ? yb : pied, ZF + 0.12]], 6), RF, c, 2, 6);
      });
    }
    S.maj(FILS, gf);
    // la feuille de Mylar : elle s'enroule sur le rouleau, monte et retombe
    gm.vide(); const FH = feuille.H, kk = Math.min(etat.k, FH), vb = 1 - kk / FH, N = 26, long = 34, pente = [];
    for (let k = 0; k <= N; k++) { const a = k / N * long; let y, z; if (a < 3.4) { const t = a / 1.45 - 1.1; y = 7.2 - Math.cos(t) * 1.45 * -Math.sin(1.2) + 0; y = 7.2 + Math.sin(t + 0.35) * 1.47; z = -10.8 - Math.cos(t + 0.35) * -1.47; } else { const q = (a - 3.4) / (long - 3.4); y = 8.55 + 19 * Math.sin(q * 1.9) / 1.05; z = -10 + 9.5 * (1 - Math.cos(q * 1.75)); } pente.push([y, z]); }
    for (let k = 0; k < N; k++) { const [y0, z0] = pente[k], [y1, z1] = pente[k + 1], v0 = vb - (k / N - 0.06) * long / 0.42 / FH, v1 = vb - ((k + 1) / N - 0.06) * long / 0.42 / FH; if (v1 < -0.02) break; gm.quad([-68, y0, z0], [-92.5, y0, z0], [-92.5, y1, z1], [-68, y1, z1], '#ffffff', 5, [0, v0, 1, v0, 1, v1, 0, v1]); }
    S.maj(FEUILLE, gm);
  }
  function cones() { // de vrais cônes bobinés : une hélice de fil
    const cle = ouv.fond + rang(etat.k).c; if (cle === couleurs) return; couleurs = cle;
    [[76, ouv.fond], [89, rang(etat.k).c]].forEach(([x, c], q) => {
      const g = new Geo(9000), pts = [], T = 46; for (let k = 0; k <= T * 20; k++) { const v = k / (T * 20), a = k / 20 * Math.PI * 2, r = 4.6 - 3 * v; pts.push([x + Math.cos(a) * r, 1.1 + v * 17, -13 + Math.sin(a) * r]); }
      g.tube(pts, 0.24, c, 2, 5).tour('y', x, 0, -13, [[0, 0], [5.4, 0], [5.4, 0.5], [5, 0.8], [4.5, 0.9], [1.45, 18.2], [1.2, 19.4], [0, 19.4]], '#d8c3a0', 4, 28);
      CONES[q] = CONES[q] ? S.maj(CONES[q], g) : S.mesh(g);
    });
  }

  /* ---------- caméra et vues ---------- */
  const VUES = {
    ensemble: { t: [0, 8, 0], yaw: 0.4, pitch: 0.24, d: 192, r: 100 },
    place: { t: [0, 4, 0], yaw: Math.PI - 0.2, pitch: 0.62, d: 118, r: 80 },
    chariot: { suit: () => [etat.cx, 7, 3], yaw: 0.55, pitch: 0.5, d: 58, r: 34 },
    ralenti: { suit: () => [etat.cx + etat.dir * 0.4, YN - 0.12, ZF + 0.1], yaw: 0.5, pitch: 0.36, d: 8.6, r: 7, verre: 1 },
    dessous: { suit: () => [etat.cx, 6, 3.2], yaw: 0, pitch: 1.02, d: 36, r: 22, verre: 1 },
    tricot: { suit: () => [0, Math.max(-24, (bas + pied) / 2), ZF], yaw: 0.22, pitch: 0.06, d: 66, r: 40 },
    endroit: { suit: () => [0, Math.max(-24, (bas + pied) / 2) - 3, ZF], yaw: Math.PI - 0.25, pitch: -0.16, d: 60, r: 40 },
    lecteur: { t: [-80, 13, -8], yaw: Math.PI - 0.5, pitch: 0.42, d: 62, r: 36 },
    fini: { suit: () => [0, 5, 48], yaw: 0.2, pitch: 0.05, get d() { return Math.max(60, (pied - bas) * 1.95 + 14); }, r: 45 },
  };
  const cam = { t: [-2, -10, 0], yaw: 1.15, pitch: 0.42, d: 330, vise: 'ensemble', libre: false, r: 105, verre: 0 }, oeil = orbite(cv, cam, { dmin: 3.2, dmax: 420, pmin: -0.6 });
  cv.addEventListener('dblclick', () => choisir(cam.vise));
  cv.addEventListener('keydown', e => { if (e.key === ' ') { lecture(); e.preventDefault(); } });
  const EXPLIC = {
    ensemble: "<b>L'ensemble.</b> La fonture et ses 180 aiguilles, le chariot qui va et vient, le mât d'où descendent les deux fils. À gauche, le lecteur et sa feuille de Mylar. Le tricot pend du côté des crochets, tiré par son peigne et ses poids.",
    place: "<b>À la place de la tricoteuse.</b> C'est à peu près la vue de la photo : le cadran et les boutons du chariot sont tournés vers elle, les crochets pointent de l'autre côté. Le tricot descend derrière la fonture, hors de vue.",
    chariot: "<b>Suivre le chariot.</b> La plaque sombre passe au-dessus des crochets : elle guide les deux fils et empêche les mailles de remonter. Au-dessus, les deux cornes brunes et blanches servent de poignées.",
    ralenti: "<b>Une maille, au ralenti.</b> Le chariot est devenu transparent. Regarde un crochet : l'aiguille avance, sa maille ouvre le clapet et glisse sur la tige ; le crochet attrape le fil ; l'aiguille recule, la vieille maille referme le clapet, passe par-dessus et tombe. La neuve a pris sa place.",
    dessous: "<b>Sous le chariot.</b> Les pièces rouges et dorées sont les cames. Le talon de chaque aiguille est obligé de suivre leur couloir : les rouges le font monter, la dorée le ramène en arrière. Toute la vague des aiguilles vient de là.",
    tricot: "<b>L'envers.</b> Du côté des crochets, on voit l'envers du tricot : les petites bosses, et les flottés, ces fils qui filent derrière quand ils ne servent pas.",
    endroit: "<b>L'endroit.</b> La caméra est passée sous la machine, du côté de la tricoteuse. Voici les V, et le motif à l'endroit : c'est Lulu !",
    lecteur: "<b>Le lecteur.</b> La feuille transparente avance d'un rang à chaque passage du chariot. Case noire, le fil du motif ; case claire, le fil du fond.",
    fini: "<b>Rabattu, c'est fini !</b> L'ouvrage quitte les aiguilles et se retourne pour montrer son endroit. Choisis un autre ouvrage, ou recommence celui-ci.",
  };
  function choisir(v) {
    if (v !== 'fini' && etat.fini) { recommence(0); }
    cam.vise = v; cam.libre = false; let y = VUES[v].yaw; while (y - cam.yaw > Math.PI) y -= 2 * Math.PI; while (cam.yaw - y > Math.PI) y += 2 * Math.PI; cam.but = y;
    document.querySelectorAll('[data-vue]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vue === v)); $('explic').innerHTML = EXPLIC[v];
  }
  document.querySelectorAll('[data-vue]').forEach(b => (b.onclick = () => choisir(b.dataset.vue)));

  /* ---------- étiquettes, boutons, son ---------- */
  const ETIQ = [['Le chariot', () => [etat.cx, 15, 3]], ['La fonture', () => [-34, 7, 2]], ['Le lecteur de Mylar', () => [-80, 28, -4]], ['Le mât', () => [0, 69, -8]], ['Les cônes de fil', () => [82, 23, -13]], ['Le tricot', () => [xA(i0 + Wk - 1) + 5, (YN + bas) / 2, ZF]], ['Le peigne et les poids', () => [xA(i0) - 6, bas - 4, ZF]]];
  const divs = ETIQ.map(([t]) => { const d = document.createElement('div'); d.className = 'etiq'; d.textContent = t; $('etiquettes').appendChild(d); return d; });
  let montre = true; $('etiq').onclick = () => { montre = !montre; $('etiq').setAttribute('aria-pressed', montre); };
  let verre = false; $('verre').onclick = () => { verre = !verre; $('verre').setAttribute('aria-pressed', verre); };
  const libelle = () => ($('lecture').textContent = etat.fini ? '↺ Recommencer' : etat.marche ? '❚❚ Pause' : '▶ Tricoter');
  function lecture() { if (etat.fini) { recommence(0); etat.marche = true; choisir('ensemble'); } else etat.marche = !etat.marche; libelle(); }
  $('lecture').onclick = lecture;
  $('unRang').onclick = () => { if (etat.fini) return; etat.marche = false; etat.unRang = true; libelle(); };
  $('finir').onclick = () => { if (etat.fini) return; while (etat.k < ouv.liste.length) { pose(etat.k); etat.k++; } etat.fini = 0.001; choisir('fini'); statut(); };
  $('projet').onchange = e => { charge(e.target.value); if (cam.vise === 'fini') choisir('ensemble'); };
  function statut() { const T = ouv.liste.length; $('statut').textContent = ouv.titre[0].toUpperCase() + ouv.titre.slice(1) + (etat.fini ? ' · terminé' : ` · rang ${etat.k + 1} sur ${T}`); pancarte(etat.k); cones(); libelle(); }
  let son = null; $('son').onclick = () => {
    if (son) { son.ctx.close(); son = null; } else { try { const c = new (window.AudioContext || window.webkitAudioContext)(), n = c.sampleRate * 2, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const ph = (i / c.sampleRate * 60) % 1; d[i] = (Math.random() * 2 - 1) * (0.25 + 0.75 * Math.exp(-ph * 9)); } const s = c.createBufferSource(); s.buffer = b; s.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2100; f.Q.value = 0.7; const g = c.createGain(); g.gain.value = 0; s.connect(f).connect(g).connect(c.destination); s.start(); son = { ctx: c, s, g }; } catch (e) { son = null; } }
    $('son').setAttribute('aria-pressed', !!son); $('son').textContent = son ? 'Son : oui' : 'Son : non';
  };

  /* ---------- le dessin ---------- */
  let lent = 0, vu = 0;
  function dessine(dt) {
    const V = VUES[cam.vise], T = V.suit ? V.suit() : V.t, k = Math.min(1, dt / 330), vite = V.suit && (cam.vise === 'ralenti' || cam.vise === 'chariot' || cam.vise === 'dessous') && Math.abs(cam.t[0] - T[0]) < 6;
    for (let i = 0; i < 3; i++) cam.t[i] = mix(cam.t[i], T[i], vite ? Math.min(1, dt / (cam.vise === 'ralenti' ? 60 : 110)) : k);
    if (!cam.libre) { cam.yaw = mix(cam.yaw, cam.but, k); cam.pitch = mix(cam.pitch, V.pitch, k); cam.d = Math.exp(mix(Math.log(cam.d), Math.log(V.d), k)); }
    cam.r = mix(cam.r, V.r, k); cam.verre = mix(cam.verre, verre || V.verre ? 1 : 0, Math.min(1, dt / 220));
    const W = cv.clientWidth, H = cv.clientHeight, D0 = cam.d, asp = cam.vise === 'ralenti' ? 1 : Math.max(1, (cam.vise === 'ensemble' ? 1.15 : 1.3) / (W / H)); cam.d *= asp; const eye = oeil(); cam.d = D0;
    const MC = place(etat.cx, 0, 0), MD = place(etat.cx, 0, 0, etat.dir), al = 1 - cam.verre * 0.86, f = lisse(etat.fini), a = Math.PI * f, co = Math.cos(a), si = Math.sin(a), haut = (pied - bas) / 2 + 4;
    // l'ouvrage terminé quitte la machine, avance et se retourne
    const MT = etat.fini ? [co, 0, -si, 0, 0, 1, 0, 0, si, 0, co, 0, -si * ZF, f * (haut + 1 - pied), ZF + f * 37 - co * ZF, 1] : null;
    const L = [{ m: PARQUET, tex: TPQ, transp: true }, { m: FIXE }, { m: COTES }, { m: AIG }, { m: CLAP, tour: 1, piv: PIV }, { m: PANC, tex: TETI, transp: true, profond: true, ombre: false }, { m: CAMES, M: MD }, { m: GUIDE, M: place(etat.fx, 0, ZF + 0.72) }, { m: CONES[0] }, { m: CONES[1] }, { m: FILS }, { m: BOUCLES, M: MT, relief: 0.03 }, { m: TISSU, M: MT, grille: G }];
    if (!etat.fini) L.push({ m: POIDS, M: place(0, bas - 0.55, ZF - 0.1) });
    L.push({ m: FEUILLE, tex: feuille.tex, transp: true }, { m: COQUE, M: MC, alpha: al > 0.99 ? 1 : al, profond: al > 0.5 }, { m: PLAQUE, M: MC, alpha: al > 0.99 ? 1 : al, profond: al > 0.5 });
    S.rend(L, { oeil: eye, cible: cam.t, fov: 0.6, n: Math.max(0.4, cam.d * 0.04), f: 1400 }, { c: cam.t, r: cam.r * Math.max(1, Math.min(1.6, asp)) });
    const pris = [];
    ETIQ.forEach(([, g], i) => { const p = montre && !etat.fini && ['ensemble', 'tricot'].includes(cam.vise) ? S.ecran(g()) : null, d = divs[i], ok = p && p[0] > 40 && p[0] < W - 40 && p[1] > 34 && p[1] < H - 12 && !pris.some(o => Math.abs(o[0] - p[0]) < (o[2] + d.offsetWidth) / 2 + 4 && Math.abs(o[1] - p[1]) < 34); if (ok) pris.push([p[0], p[1], d.offsetWidth]); d.style.opacity = ok ? 1 : 0; if (ok) d.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-100%)`; });
  }

  charge($('projet').value = new URLSearchParams(location.search).get('motif') === 'atelier' ? 'atelier' : 'echarpe'); choisir('ensemble');
  if (reduce) { cam.yaw = 0.42; cam.pitch = 0.24; cam.d = 192; }
  window.__m3 = { etat, cam, choisir, VUES };
  boucle(cv, dt => {
    const vrai = dt; dt = Math.min(dt, 50); temps += dt; avance(dt); aiguilles(); tissu(); dessine(dt);
    if (son) son.g.gain.setTargetAtTime(etat.marche && !etat.pause && !etat.fini ? 0.02 + 0.05 * Math.min(1, vitesse() / 90) : 0, son.ctx.currentTime, 0.03);
    // sur un appareil lent, on allège l'image
    if (++vu > 20) { lent = lent * 0.95 + vrai * 0.05; if (vu > 90 && lent > 30 && S.opt.dpr > 1) { S.opt.dpr = Math.max(1, S.opt.dpr - 0.5); vu = 0; lent = 0; } }
  });
})();
