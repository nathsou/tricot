// Simule un cycle de maille (aiguille à clapet) : fil inextensible, contacts fil-fil, fil-aiguille et fil-fonture.
// CYC=3 node outils/maille-sim.js js/cycle-clapet.js ; BEC=1 CYC=3 node outils/maille-sim.js js/cycle-bec.js
// Unités : l'écartement des aiguilles vaut 1. L'aiguille est couchée le long de z.
const fs = require('fs');
const M = 30, R = 8, RF = +process.env.RF || 0.115, FR = 24, SUB = +process.env.SUB || 24, IT = 10, CYC = +process.env.CYC || 5, L0 = +process.env.L || 4.05, BEC = process.env.BEC;
const G = { tige: 0.085, ht: 0.11, tip: 0, crochet: 0.055 };                      // demi-largeur, demi-hauteur, rayon du fil d'acier
const lisse = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), mix = (a, b, t) => a + (b - a) * t;
const REPOS = 0.75, AVANT = 3.35, RECUL = +process.env.RECUL || -1.3;
const pointe = u => { const k = Math.floor(u), f = lisse(u - k); return [REPOS, mix(REPOS, AVANT, f), AVANT, mix(AVANT, 0.42, f), mix(0.42, RECUL, f), mix(RECUL, REPOS, f)][k]; };
// crochet : suite de points (y, z relatif à la pointe)
const CROCHET = [[0, -1.4], [0, -0.3], [0.03, -0.14], [0.13, -0.03], [0.25, 0], [0.36, -0.05], [0.42, -0.17], [0.42, -0.32]];
const PIV = -1.28, LC = 0.98;                                                     // axe et longueur du clapet
const N = R * M, P = new Float64Array(N * 3), Q = new Float64Array(N * 3), fixe = new Uint8Array(N);
let lon = new Float64Array(R).fill(L0);                                           // longueur de fil par maille, rang par rang (0 : le plus récent)
const id = (r, i) => r * M + i;
// départ : un jersey géométrique
function pose(r, y0, z0) { for (let i = 0; i < M; i++) { const v = i / M, t = (v - 0.5) * 2 * Math.PI, h = (Math.cos(t) + 1) / 2, k = id(r, i) * 3; P[k] = v - 0.5 + 0.2 * Math.sin(2 * t); P[k + 1] = y0 + 1.25 * h; P[k + 2] = z0 + 0.14 * Math.cos(2 * t); } }
for (let r = 1; r < R; r++) pose(r, -0.95 - (r - 1) * 0.86, 0.3); Q.set(P);
const tmp = new Float64Array(3);
function pousse(k, x, y, z) { P[k] += x; P[k + 1] += y; P[k + 2] += z; }
function segseg(a, b, c, d, ox) { // points les plus proches ; b et d déjà décalés de leur période
  const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2], wx = a[0] - c[0], wy = a[1] - c[1], wz = a[2] - c[2];
  const A = ux * ux + uy * uy + uz * uz, B = ux * vx + uy * vy + uz * vz, C = vx * vx + vy * vy + vz * vz, D = ux * wx + uy * wy + uz * wz, E = vx * wx + vy * wy + vz * wz, den = A * C - B * B;
  let s = den > 1e-9 ? (B * E - C * D) / den : 0; s = s < 0 ? 0 : s > 1 ? 1 : s; let t = C > 1e-12 ? (B * s + E) / C : 0; if (t < 0) { t = 0; s = -D / A; } else if (t > 1) { t = 1; s = (B - D) / A; } s = s < 0 ? 0 : s > 1 ? 1 : s;
  return [s, t, wx + ux * s - vx * t, wy + uy * s - vy * t, wz + uz * s - vz * t];
}
const pt = (r, i, o) => { const w = i >= M ? 1 : 0, k = id(r, i - w * M) * 3; return [P[k] + w + o, P[k + 1], P[k + 2]]; };
let clapet = 0, zL = 0;                                                           // angle : 0 fermé, 1 ouvert (couché en arrière)
function outils(tip, k) {                                                         // capsules d'acier : [y0,z0,y1,z1,rayon]
  const S = []; for (let q = 1; q < CROCHET.length; q++) S.push([CROCHET[q - 1][0], CROCHET[q - 1][1] + tip, CROCHET[q][0], CROCHET[q][1] + tip, G.crochet]);
  const a = clapet * 2.72, y0 = 0.07, z0 = tip + PIV, c = Math.cos(0.36 + a), s = Math.sin(0.36 + a);
  if (clapet < 0.04 || clapet > 0.93) S.push([y0, z0, y0 + s * LC, z0 + c * LC, 0.045]);
  return S;
}
let E, S_, tip, phase = 0;
function contacts() {
  for (let r = 0; r < R; r++) { if (!actif(r)) continue; for (let i = 0; i < M; i++) { const n = id(r, i); if (fixe[n]) continue; const k = n * 3; let x = P[k]; const px = Math.round(x); x -= px; const y = P[k + 1], z = P[k + 2];
    // tige plate
    if (!BEC && z < tip - 0.75) { const w = G.tige + RF, h = G.ht + RF, dx = Math.abs(x), dy = Math.abs(y); if (dx < w && dy < h) { const cx = Math.max(0, dx - G.tige), cy = Math.max(0, dy - G.ht); if (cx > 0 && cy > 0) { const l = Math.hypot(cx, cy); if (l < RF) { P[k] += Math.sign(x) * cx / l * (RF - l); P[k + 1] += Math.sign(y) * cy / l * (RF - l); } } else if (w - dx < h - dy) P[k] += (x < 0 ? -1 : 1) * (w - dx); else P[k + 1] += (y < 0 ? -1 : 1) * (h - dy); } }
    // la platine tient le tricot déjà fait devant la fonture ; seule la maille neuve passe entre les dents
    if ((r > 1 || (r === 1 && phase >= 1.4)) && P[k + 2] < RF) P[k + 2] = RF;
    // crochet et clapet
    for (const c of S_) { const vy = c[2] - c[0], vz = c[3] - c[1], t = Math.max(0, Math.min(1, ((y - c[0]) * vy + (z - c[1]) * vz) / (vy * vy + vz * vz))), ey = P[k + 1] - c[0] - vy * t, ez = P[k + 2] - c[1] - vz * t, ex = P[k] - px, d = Math.hypot(ex, ey, ez), m = RF + c[4]; if (d < m && d > 1e-6) pousse(k, ex / d * (m - d), ey / d * (m - d), ez / d * (m - d)); }
    if (BEC && r === 0 && phase < 4) { // les platines descendent entre les aiguilles, puis avancent les boucles
      if ((i < 2 || i > M - 2) && phase >= 1 && phase < 3 && P[k + 1] > E.fond) P[k + 1] = E.fond;
      P[k + 2] = Math.max(E.zn - 0.1, Math.min(E.zn + 0.1, P[k + 2])); continue;
    }
    // dents de la fonture, entre les aiguilles, et bord d'abattage
    const xx = P[k] - Math.floor(P[k]) - 0.5, yy = P[k + 1], zz = P[k + 2];
    if (yy < 0.62 && zz < RF && zz > -0.6 && Math.abs(xx) < 0.09 + RF) { const pz = RF - zz, pxx = 0.09 + RF - Math.abs(xx); if (pz < pxx * 1.6) P[k + 2] += pz; else P[k] += Math.sign(xx) * pxx; }
    if (P[k + 1] < -0.13 && P[k + 2] < RF) { if (-0.13 - P[k + 1] < RF - P[k + 2] && r < 1) P[k + 1] = -0.13; else P[k + 2] = RF; }
  } }
}
let actif = r => true;
/* ----- l'aiguille à bec : elle ne bouge pas, ce sont les platines et la presse qui font avancer les mailles ----- */
// Repère : le tricot. C'est l'aiguille qui paraît bouger ; au dessin, on remet l'aiguille fixe.
const BOUT = 3.5, ZS = 1.35, ZC = 3.05, FIN = -0.55, FOND = -1.62;
function bec(u) { const k = Math.floor(u), f = lisse(u - k);
  return { presse: k === 3 ? f : k === 4 ? 1 : k === 5 ? 1 - lisse(f * 4) : 0, bout: k < 4 ? BOUT : k === 4 ? mix(BOUT, FIN, f) : mix(FIN, BOUT, f), fond: k === 0 ? 0.3 : k === 1 ? mix(0.3, FOND, f) : FOND, zn: k < 2 ? ZS : mix(ZS, ZC, k === 2 ? f : 1) }; }
function outilsBec(e) { const p = e.presse, BOUT = e.bout, P = [[0, -9], [0, BOUT - 0.3], [0.05, BOUT - 0.1], [0.17, BOUT], [0.31, BOUT - 0.06], [mix(0.38, 0.33, p), BOUT - 0.25], [mix(0.41, 0.2, p), BOUT - 1.15], [mix(0.4, 0.1, p), BOUT - 1.95]];
  const S = []; for (let q = 1; q < P.length; q++) S.push([P[q - 1][0], P[q - 1][1], P[q][0], P[q][1], q < 2 ? 0.085 : 0.05]); return S; }
function pas(u, dt) {
  tip = pointe(u); phase = u; const ph = Math.floor(u);
  // où est l'ancienne maille par rapport au clapet ? c'est elle qui l'ouvre et le ferme
  { let m = 0, c = 0; for (let i = M / 2 - 2; i <= M / 2 + 2; i++) { m += P[id(1, i) * 3 + 2]; c++; } zL = m / c; }
  const s = tip + PIV - zL;                                                       // > 0 : la maille est derrière l'axe
  if (ph < 3) clapet = Math.max(clapet, lisse((s + 0.86) / 0.8)); else if (ph === 3) clapet = Math.min(clapet, 1 - lisse((0.92 - s) / 0.86)); else clapet = 0; if (ph === 0) clapet = 0;
  if (BEC) { E = bec(u); tip = E.bout; S_ = outilsBec(E); clapet = E.presse; } else S_ = outils(tip, ph);
  // vitesse et forces
  for (let r = 0; r < R; r++) { if (!actif(r)) continue; for (let i = 0; i < M; i++) { const n = id(r, i), k = n * 3; if (fixe[n]) { Q[k] = P[k]; Q[k + 1] = P[k + 1]; Q[k + 2] = P[k + 2]; continue; } const am = 0.86, bas = r === R - 1 && (i < 3 || i > M - 3); for (let c = 0; c < 3; c++) { let v = (P[k + c] - Q[k + c]) * am; v = Math.max(-0.02, Math.min(0.02, v)); Q[k + c] = P[k + c]; P[k + c] += v; } P[k + 1] -= (r ? 0.00006 : 0.00001) + (bas ? 0.0032 : 0); } }
  // paires proches
  const paires = [];
  for (let r = 0; r < R; r++) if (actif(r)) for (let r2 = r; r2 < Math.min(R, r + 3); r2++) for (let i = 0; i < M; i++) { const a = pt(r, i, 0), b = pt(r, i + 1, 0), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, mz = (a[2] + b[2]) / 2; for (let j = 0; j < M; j++) for (let o = -1; o <= 1; o++) { if (r2 === r) { const di = Math.abs(j + o * M - i); if (di < Math.max(5, 0.62 * M / lon[r]) || (o === 0 && j <= i) || o === -1) continue; } const c = pt(r2, j, o), d = pt(r2, j + 1, o), dx = mx - (c[0] + d[0]) / 2, dy = my - (c[1] + d[1]) / 2, dz = mz - (c[2] + d[2]) / 2; if (dx * dx + dy * dy + dz * dz < 0.25) paires.push([r, i, r2, j, o]); } }
  for (let it = 0; it < IT; it++) {
    for (let r = 0; r < R; r++) { if (!actif(r)) continue; const l = lon[r] / M; for (let i = 0; i < M; i++) { const a = id(r, i), b = id(r, (i + 1) % M), w = i + 1 === M ? 1 : 0, ka = a * 3, kb = b * 3; let dx = P[kb] + w - P[ka], dy = P[kb + 1] - P[ka + 1], dz = P[kb + 2] - P[ka + 2]; const d = Math.hypot(dx, dy, dz) || 1e-9, wa = fixe[a] ? 0 : 1, wb = fixe[b] ? 0 : 1; if (!(wa + wb)) continue; const e = (d - l) / d / (wa + wb); pousse(ka, dx * e * wa, dy * e * wa, dz * e * wa); pousse(kb, -dx * e * wb, -dy * e * wb, -dz * e * wb);
        // raideur du fil en flexion
        const c = id(r, (i + 2) % M), w2 = i + 2 >= M ? 1 : 0, kc = c * 3; dx = P[kc] + w2 - P[ka]; dy = P[kc + 1] - P[ka + 1]; dz = P[kc + 2] - P[ka + 2]; const dd = Math.hypot(dx, dy, dz) || 1e-9, mi = 1.93 * l; if (dd < mi && !fixe[a] && !fixe[c]) { const q = (dd - mi) / dd * 0.5 * 0.35; pousse(ka, dx * q, dy * q, dz * q); pousse(kc, -dx * q, -dy * q, -dz * q); } } }
    for (const [r, i, r2, j, o] of paires) { const a = pt(r, i, 0), b = pt(r, i + 1, 0), c = pt(r2, j, o), d = pt(r2, j + 1, o), [s, t, x, y, z] = segseg(a, b, c, d), l = Math.hypot(x, y, z), m = 2 * RF * 0.97; if (l < m && l > 1e-7) { const n = [id(r, i), id(r, (i + 1) % M), id(r2, j), id(r2, (j + 1) % M)], w = [1 - s, s, -(1 - t), -t], iw = n.map((q, e) => (fixe[q] ? 0 : w[e] * w[e])), S = iw[0] + iw[1] + iw[2] + iw[3]; if (!S) continue; const g = (m - l) / l / S; n.forEach((q, e) => { if (!fixe[q]) pousse(q * 3, x * g * w[e], y * g * w[e], z * g * w[e]); }); } }
    // la symétrie gauche-droite de la maille évite les dérives
    for (let r = 0; r < R; r++) if (actif(r)) for (let i = 1; i < M / 2; i++) { const a = id(r, i) * 3, b = id(r, M - i) * 3, x = (P[a] - P[b]) / 2, y = (P[a + 1] + P[b + 1]) / 2, z = (P[a + 2] + P[b + 2]) / 2; P[a] = x; P[b] = -x; P[a + 1] = P[b + 1] = y; P[a + 2] = P[b + 2] = z; }
    for (let r = 0; r < R; r++) if (actif(r)) { P[id(r, 0) * 3] = -0.5; P[id(r, M / 2) * 3] = 0; }
    contacts();
  }
}
// la longueur qu'il faut pour aller d'une dent à l'autre en passant par le crochet
const besoin = zc => Math.min(L0, 1.003 + (zc < RF ? 2 * Math.hypot(0.4, zc - RF) - 0.8 + 0.12 * Math.min(1, (RF - zc) * 3) : 0) * 1.12);
const mesure = r => { let L = 0; for (let i = 0; i < M; i++) { const a = pt(r, i, 0), b = pt(r, i + 1, 0); L += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); } return L; };
let images = [];
for (let c = 0; c < CYC; c++) {
  images = []; const ang = [];
  actif = r => r > 0;
  for (let f = 0; f < 6 * FR; f++) {
    for (let s = 0; s < SUB; s++) {
      const u = (f + s / SUB) / FR, ph = Math.floor(u);
      if (BEC) {
        if (ph === 0) { actif = () => true; const y = mix(2.4, 0.085 + RF + 0.01, lisse(Math.min(1, u * 1.15))); for (let i = 0; i < M; i++) { const n = id(0, i), k = n * 3; fixe[n] = 1; P[k] = i / M - 0.5; P[k + 1] = y; P[k + 2] = ZS; Q[k] = P[k]; Q[k + 1] = y; Q[k + 2] = ZS; } lon[0] = 1; }
        if (f === FR && s === 0) fixe.fill(0);
        if (ph === 1) lon[0] = Math.max(lon[0], Math.min(L0, 1.003 + 2 * (Math.hypot(0.4, Math.max(0, 0.21 - bec(u).fond)) - 0.4)));
        if (ph > 1) lon[0] = mix(lon[0], L0, 0.01);
        pas(Math.min(u, 5.9999), 1); continue;
      }
      if (ph === 2) { // le guide-fil pose le fil : une ligne droite qui descend dans le crochet ouvert
        actif = () => true; const y = mix(2.4, G.ht + RF + 0.02, lisse(Math.min(1, (u - 2) * 1.15))); for (let i = 0; i < M; i++) { const n = id(0, i), k = n * 3; fixe[n] = 1; P[k] = i / M - 0.5; P[k + 1] = y; P[k + 2] = AVANT - 0.62; Q[k] = P[k]; Q[k + 1] = y; Q[k + 2] = P[k + 2]; } lon[0] = 1;
      }
      if (ph === 3 && s === 0 && f === 3 * FR) fixe.fill(0);
      if (ph === 3 || ph === 4) lon[0] = Math.max(lon[0], besoin(pointe(u) - 0.17)); // le cône donne du fil tant que l'aiguille tire
      if (ph === 5) lon[0] = mix(lon[0], L0, 0.01);
      pas(Math.min(u, 5.9999), 1);
    }
    images.push(Array.from(P)); ang.push(clapet); if (process.env.V && f % 12 === 11) console.log(c, ((f + 1) / FR).toFixed(1), 'tip', tip.toFixed(2), 'clapet', clapet.toFixed(2), 'zL', zL.toFixed(2), 'lon', lon[0].toFixed(2), 'têtes y', [0, 1, 2, 3, 4].map(r => P[id(r, M / 2) * 3 + 1].toFixed(2)).join(' '), 'z', [0, 1, 2, 3].map(r => P[id(r, M / 2) * 3 + 2].toFixed(2)).join(' '), 'étir', (mesure(1) / lon[1]).toFixed(3));
  }
  const RG = 6, H = M / 2 + 1, B = new Int16Array(images.length * RG * H * 3); let q = 0;          // la moitié gauche suffit : l'autre est son reflet
  for (const I of images) for (let r = 0; r < RG; r++) for (let i = 0; i < H; i++) for (let c = 0; c < 3; c++) B[q++] = Math.max(-32767, Math.min(32767, Math.round(I[(r * M + i) * 3 + c] * 6000)));
  const nom = process.env.NOM || (BEC ? "bec" : "clapet");
  fs.writeFileSync(process.argv[2], `// Calculé par outils/maille-sim.js : la position du fil, image par image, pendant un cycle.\n(window.CYCLES = window.CYCLES || {}).${nom} = ${JSON.stringify({ M, RG, FR, RF, ang: ang.map(a => +a.toFixed(3)), b: Buffer.from(B.buffer).toString('base64') })};\n`);
  // le rang neuf devient l'ancien
  for (let r = R - 1; r > 0; r--) { for (let i = 0; i < M * 3; i++) { P[r * M * 3 + i] = P[(r - 1) * M * 3 + i]; Q[r * M * 3 + i] = Q[(r - 1) * M * 3 + i]; } lon[r] = lon[r - 1]; }
}
