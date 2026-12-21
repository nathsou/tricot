// Petit moteur 3D du livre (WebGL 2, sans bibliothèque) : fil, métal, plastique, bois et vrai tricot, avec ombres portées.
(function () {
  const hex = h => [0, 1, 2].map(k => Math.pow(parseInt(h.slice(1 + 2 * k, 3 + 2 * k), 16) / 255, 2.2)); // vers la lumière linéaire
  const MAT = { plastique: 0, metal: 1, fil: 2, bois: 3, mat: 4, image: 5, tissu: 6, verre: 7 };

  /* ---------- matrices ---------- */
  function mul(a, b) {
    const o = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; }
    return o;
  }
  function perspective(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), q = 1 / (n - f); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * q, -1, 0, 0, 2 * f * n * q, 0]; }
  function ortho(l, r, b, t, n, f) { return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]; }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function regarde(e, c, u) { const z = nrm(sub(e, c)), x = nrm(crx(u, z)), y = crx(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; }
  const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const place = (x, y, z, sx = 1) => [sx, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];

  /* ---------- fabrique de formes : 12 nombres par sommet (position, normale, couleur, matière, uv) ---------- */
  class Geo {
    constructor(cap = 4096) { this.v = new Float32Array(cap * 12); this.i = new Uint32Array(cap * 6); this.nv = 0; this.ni = 0; }
    vide() { this.nv = this.ni = 0; return this; }
    place(nv, ni) {
      if ((this.nv + nv) * 12 > this.v.length) { const a = new Float32Array(Math.max(this.v.length * 2, (this.nv + nv) * 12)); a.set(this.v); this.v = a; }
      if (this.ni + ni > this.i.length) { const a = new Uint32Array(Math.max(this.i.length * 2, this.ni + ni)); a.set(this.i); this.i = a; }
    }
    s(x, y, z, a, b, c, col, m, u, w) { const v = this.v, k = this.nv++ * 12; v[k] = x; v[k + 1] = y; v[k + 2] = z; v[k + 3] = a; v[k + 4] = b; v[k + 5] = c; v[k + 6] = col[0]; v[k + 7] = col[1]; v[k + 8] = col[2]; v[k + 9] = m; v[k + 10] = u; v[k + 11] = w; }
    t(a, b, c) { this.i[this.ni++] = a; this.i[this.ni++] = b; this.i[this.ni++] = c; }
    quad(a, b, c, d, col, m = 4, uv = [0, 0, 1, 0, 1, 1, 0, 1]) {
      if (typeof col === 'string') col = hex(col);
      const n = nrm(crx(sub(b, a), sub(c, a))), k = this.nv; this.place(4, 6);
      [a, b, c, d].forEach((p, q) => this.s(p[0], p[1], p[2], n[0], n[1], n[2], col, m, uv[q * 2], uv[q * 2 + 1]));
      this.t(k, k + 1, k + 2); this.t(k, k + 2, k + 3); return this;
    }
    // boîte aux arêtes arrondies
    boite(x0, y0, z0, x1, y1, z1, col, m = 0, r = 0.15, S = 3) {
      if (typeof col === 'string') col = hex(col);
      const C = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], D = [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2]; r = Math.min(r, ...D);
      const P = []; for (let k = 0; k <= S; k++) P.push([-1, Math.tan((k / S - 1) * Math.PI / 4)]); for (let k = 0; k <= S; k++) P.push([1, Math.tan(k / S * Math.PI / 4)]);
      const N = P.length; this.place(6 * N * N, 36 * (N - 1) * (N - 1));
      for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) {
        const b = (ax + 1) % 3, c = (ax + 2) % 3, k0 = this.nv;
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const q = [0, 0, 0]; q[ax] = sg; q[b] = P[i][1]; q[c] = P[j][1]; const n = nrm(q), p = [0, 0, 0];
          p[ax] = C[ax] + sg * (D[ax] - r) + n[ax] * r; p[b] = C[b] + P[i][0] * (D[b] - r) + n[b] * r; p[c] = C[c] + P[j][0] * (D[c] - r) + n[c] * r;
          const u = ax === 0 ? p[2] : p[0], w = ax === 1 ? p[2] : p[1];
          this.s(p[0], p[1], p[2], n[0], n[1], n[2], col, m, u, w);
        }
        for (let i = 0; i < N - 1; i++) for (let j = 0; j < N - 1; j++) { const a = k0 + i * N + j, e = a + N; if (sg > 0) { this.t(a, e, e + 1); this.t(a, e + 1, a + 1); } else { this.t(a, e + 1, e); this.t(a, a + 1, e + 1); } }
      }
      return this;
    }
    // solide de révolution le long d'un axe ; profil : liste de [rayon, hauteur]
    tour(axe, cx, cy, cz, prof, col, m = 0, seg = 28) {
      if (typeof col === 'string') col = hex(col);
      const P = []; for (let k = 0; k < prof.length - 1; k++) P.push([prof[k], prof[k + 1]]);
      const M = (a, b, h) => (axe === 'y' ? [a, h, -b] : axe === 'x' ? [h, a, b] : [a, b, h]);
      for (const [A, B] of P) {
        const dr = B[0] - A[0], dh = B[1] - A[1], l = Math.hypot(dr, dh) || 1, k0 = this.nv; this.place(2 * (seg + 1), 6 * seg);
        for (let k = 0; k <= seg; k++) { const t = k / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), n = M(c * dh / l, s * dh / l, -dr / l); for (const Q of [A, B]) { const p = M(c * Q[0], s * Q[0], Q[1]); this.s(cx + p[0], cy + p[1], cz + p[2], n[0], n[1], n[2], col, m, t * Q[0], Q[1]); } }
        for (let k = 0; k < seg; k++) { const a = k0 + 2 * k; this.t(a, a + 2, a + 3); this.t(a, a + 3, a + 1); }
      }
      return this;
    }
    cyl(axe, x, y, z, r, h, col, m = 0, seg = 24, bi = 0.12) { bi = Math.min(bi, r * 0.4, h * 0.4); return this.tour(axe, x, y, z, [[0, 0], [r - bi, 0], [r, bi], [r, h - bi], [r - bi, h], [0, h]], col, m, seg); }
    // tube le long d'une courbe ; pts : [[x, y, z], …] ; r : rayon, ou fonction de l'avancée
    tube(pts, r, col, m = 2, seg = 8, u0 = 0) {
      if (typeof col === 'string') col = hex(col);
      const n = pts.length, k0 = this.nv; if (n < 2) return this; this.place(n * (seg + 1), (n - 1) * seg * 6);
      let T = nrm(sub(pts[1], pts[0])), N = nrm(crx(T, Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), len = u0;
      for (let i = 0; i < n; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], T2 = nrm(sub(b, a)), p = pts[i], rr = typeof r === 'function' ? r(i / (n - 1)) : r;
        if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1], p[2] - pts[i - 1][2]);
        const d = dot(N, T2); N = nrm([N[0] - T2[0] * d, N[1] - T2[1] * d, N[2] - T2[2] * d]); const B = crx(T2, N);
        for (let k = 0; k <= seg; k++) { const t = k / seg * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), x = N[0] * c + B[0] * s, y = N[1] * c + B[1] * s, z = N[2] * c + B[2] * s; this.s(p[0] + x * rr, p[1] + y * rr, p[2] + z * rr, x, y, z, col, m, len / (rr || 1), k / seg); }
      }
      for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const a = k0 + i * (seg + 1) + k, e = a + seg + 1; this.t(a, a + 1, e + 1); this.t(a, e + 1, e); }
      return this;
    }
  }
  // courbe lisse passant par des points (Catmull-Rom)
  function courbe(P, n = 6) {
    const o = [], L = P.length, g = i => P[Math.max(0, Math.min(L - 1, i))];
    for (let i = 0; i < L - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); o.push([0, 1, 2].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); }
    o.push(P[L - 1].slice(0, 3)); return o;
  }

  /* ---------- un vrai tricot, maille par maille ----------
     rangs : du bas vers le haut, chacun une liste de fils { c, ops }. ops : k endroit, p envers, s glissée, t chargée,
     - le fil passe derrière sans rien changer (jacquard), > maille reportée sur sa voisine, . rien.
     o : { w, h, r (rayon du fil), prof, pas, plis } ; rend aussi, pour chaque fil, la courbe suivie. */
  function tricot3d(rangs, o = {}, g = new Geo()) {
    const w = o.w || 1, H = o.h || 0.82 * w, r = o.r || 0.158 * w, d = (o.prof || 1.12) * r, hh = (o.haut || 0.84) * H, n = o.pas || 26, NC = Math.max(...rangs.map(R => R[0].ops.length)), x0 = -NC * w / 2, y0 = o.y0 ?? -rangs.length * H / 2;
    const op = (k, j) => { const R = rangs[k]; if (!R) return ''; for (const f of R) { const c = f.ops[j]; if (c && c !== '-') return c; } return '-'; };
    const courbes = [];
    rangs.forEach((R, k) => R.forEach((f, nf) => {
      const pts = [], sens = c => (c === 'p' || c === 'T' ? -1 : 1);
      for (let j = 0; j < NC; j++) {
        const c = f.ops[j] || '.'; if (c === '.') continue;
        const cg = f.ops[j - 1], cd = f.ops[j + 1], sg = sens(c), zg = cg && cg !== '.' ? (sens(cg) + sg) / 2 : sg, zd = cd && cd !== '.' ? (sens(cd) + sg) / 2 : sg;
        // la maille attend-elle un ou plusieurs rangs avant d'être tricotée ?
        let att = 0; if ('kp><'.includes(c)) while ('stT'.includes(op(k + 1 + att, j) || '?')) att++;
        for (let q = pts.length ? 1 : 0; q <= n; q++) {
          const t = (q / n - 0.5) * Math.PI * 2, u = (Math.cos(t) + 1) / 2; let x = x0 + (j + q / n) * w, y = y0 + k * H, z;
          const cote = q / n < 0.5 ? zg : zd, bord = Math.max(0, Math.abs(q / n - 0.5) * 4 - 1.1), sig = sg + (cote - sg) * Math.min(1, bord * bord);
          if (c === '-' || c === 's') { y += -hh + (R.length > 1 ? (nf - 0.5) * 0.3 * H : 0) * Math.sin(Math.PI * q / n) + 0.1 * H * Math.sin(Math.PI * q / n) * (c === 's' ? 1 : 0.4); z = -d * (1 + 0.75 * Math.sin(Math.PI * q / n)); }
          else {
            x += (o.a ?? 0.19) * w * Math.sin(2 * t) * (1 - 0.35 * Math.min(1, att)); y += -hh + u * (2 * hh + att * H); z = -d * Math.cos(2 * t) * sig;
            if (c === 't' || c === 'T') { z = -d * (1 + 0.95 * u) * sg; y -= u * 0.1 * H; }
            if (c === '>' || c === '<') x += (c === '>' ? 1 : -1) * w * u * u * 0.92, z -= d * 0.7 * u * u;
          }
          pts.push(o.plis ? o.plis(x, y, z) : [x, y, z]);
        }
      }
      if (pts.length > 1) { g.tube(pts, r, f.c, 2, o.seg || 8); courbes.push({ k, pts, c: f.c }); }
    }));
    g.courbes = courbes; return g;
  }

  /* ---------- programmes ---------- */
  const COM = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in float aM; layout(location=4) in vec2 aU;
layout(location=5) in vec4 aI;
uniform mat4 uPV, uM, uL; uniform vec2 uPiv; uniform float uTour;
vec3 pose(out vec3 n){ vec3 p=aP; n=aN; float a=aI.w*uTour; float c=cos(a),s=sin(a); if(uTour!=0.0){ vec2 q=p.yz-uPiv; p.yz=uPiv+vec2(c*q.x-s*q.y,s*q.x+c*q.y); n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);} return p+aI.xyz; }`;
  const VS = COM + `
out vec3 vN,vC,vW; out vec4 vL; out vec2 vU; flat out int vM;
void main(){ vec3 n; vec3 p=pose(n); vec4 w=uM*vec4(p,1.); vW=w.xyz; vN=mat3(uM)*n; vC=aC; vU=aU; vM=int(aM+.5); vL=uL*w; gl_Position=uPV*w; }`;
  const VO = COM + `
out vec2 vU; flat out int vM;
void main(){ vec3 n; vec3 p=pose(n); vU=aU; vM=int(aM+.5); gl_Position=uPV*uM*vec4(p,1.); }`;
  const TISSU = `
uniform sampler2D uG, uH; uniform vec2 uGr; // mailles en largeur, rangs en mémoire
vec4 grille(sampler2D s, float i, float r){ return texelFetch(s, ivec2(int(i), int(mod(r,uGr.y))), 0); }`;
  const FO = `#version 300 es
precision highp float; in vec2 vU; flat in int vM;` + TISSU + `
void main(){ if(vM==6){ if(vU.x<0.||vU.x>=uGr.x) discard; if(grille(uG,floor(vU.x),floor(vU.y)).a<.5) discard; } if(vM==7) discard; }`;
  const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vN,vC,vW; in vec4 vL; in vec2 vU; flat in int vM;
uniform vec3 uE,uSol,uCiel,uTo; uniform sampler2D uT; uniform sampler2DShadow uS; uniform float uA,uRe,uOm; uniform float uFlou;` + TISSU + `
out vec4 o;
float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float bruit(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
// ombre portée, adoucie
float ombre(vec3 n, vec3 L){ if(uOm<.5) return 1.; vec3 p=vL.xyz/vL.w*.5+.5; if(p.x<.002||p.y<.002||p.x>.998||p.y>.998||p.z>1.) return 1.; float b=.0006+.0016*(1.-max(dot(n,L),0.)); vec2 e=uFlou/vec2(textureSize(uS,0)); float s=0.; for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) s+=texture(uS,vec3(p.xy+vec2(i,j)*e,p.z-b)); return s/9.; }
// un studio simple : ciel, sol, deux boîtes à lumière
vec3 decor(vec3 r, float fl){ vec3 c=mix(uSol,uCiel,smoothstep(-.35-fl,.55+fl,r.y)); float a=smoothstep(.80-fl*.5,.90+fl*.3,dot(r,normalize(vec3(-.5,.75,.55)))); float b=smoothstep(.86-fl*.5,.94+fl*.3,dot(r,normalize(vec3(.75,.35,-.35)))); return c+vec3(2.6,2.45,2.2)*a+vec3(.9,.95,1.1)*b; }
vec3 releve(vec3 n, float h, float k){ vec3 dx=dFdx(vW),dy=dFdy(vW); float hx=dFdx(h),hy=dFdy(h); vec3 a=cross(dy,n),b=cross(n,dx); float d=dot(dx,a); vec3 g=sign(d)*(hx*a+hy*b); return normalize(abs(d)*n-k*g); }

// une maille vue de près : jambes de l'endroit, bosses de l'envers, flottés. Rend la hauteur, la normale (dans le plan) et la couleur.
void jambe(vec2 q, float s, float pri, vec3 c, inout float H, inout vec3 N, inout vec3 C, inout vec2 F){ float t=clamp((q.y+.24)/1.48,0.,1.), e=t*t*(3.-2.*t); float x=.5+s*(.085+.235*e+.04*sin(t*3.14159)); float dxdt=s*(.235*6.*t*(1.-t)+.04*3.14159*cos(t*3.14159))/1.48; float r=.225*sqrt(max(0.,1.-pow(abs(t*2.-1.),5.))); if(r<=0.01||q.y<-.24||q.y>1.24) return; float d=(q.x-x)/sqrt(1.+dxdt*dxdt)/r; if(abs(d)>=1.) return; float z=sqrt(1.-d*d); float h=pri-t*.5+z*.35; if(h>H){ H=h; N=vec3(d,-dxdt*d-.42*(t-.45),z); C=c; F=vec2(q.y*4.2,d*.5); } }
void bosse(vec2 q, float sg, float y0, float amp, float pri, vec3 c, inout float H, inout vec3 N, inout vec3 C, inout vec2 F){ float a=(q.x-.5)*6.28318; float y=y0+sg*amp*cos(a), sl=-sg*amp*6.28318*sin(a), l=sqrt(1.+sl*sl*.6); float d=(q.y-y)/l/.25; if(abs(d)>=1.) return; float z=sqrt(1.-d*d), h=pri+z*.35+.12*sg*cos(a); if(h>H){ H=h; N=vec3(-sl*d*.6,d,z); C=c; F=vec2(q.x*4.4+q.y,d*.5); } }
void main(){
  vec3 V=normalize(uE-vW), n=normalize(vN); bool dos=!gl_FrontFacing; if(dos) n=-n;
  vec3 c=vC; float rug=.42, met=0., ao=1., duvet=0., alpha=1.; vec3 L=normalize(uTo);
  if(vM==2){ // fil retors
    float ph=vU.x*.24+vU.y*3.; float w=fwidth(ph), f=1.-smoothstep(.35,1.1,w); float br=.5+.5*cos(6.28318*ph);
    float fi=bruit(vec2(vU.x*7.+vU.y*20.,vU.y*46.-vU.x*3.)); n=releve(n,(br*.5+fi*.12)*f*uRe,1.);
    c*=mix(.86,(.66+.4*br)*(.9+.2*fi),f); rug=.92; duvet=1.;
  } else if(vM==6){ // tricot
    float i=floor(vU.x), r=floor(vU.y); if(vU.x<0.||vU.x>=uGr.x) discard; vec4 g=grille(uG,i,r); if(g.a<.5) discard;
    vec2 q=vec2(fract(vU.x),fract(vU.y)); vec2 fw=fwidth(vU); float loin=smoothstep(.28,.75,max(fw.x,fw.y));
    vec3 cc=pow(g.rgb,vec3(2.2)), C=cc*.12; float H=-9.; vec3 N=vec3(0,0,1); vec2 F=vec2(0);
    bool ev=dos; float plat=.8;
    if(!ev){ for(int k=-1;k<=1;k++){ vec4 gk=grille(uG,i,r+float(k)); if(gk.a<.5) continue; vec3 ck=pow(gk.rgb,vec3(2.2)); vec2 qk=q-vec2(0.,float(k)); jambe(qk,-1.,float(k)*.5,ck,H,N,C,F); jambe(qk,1.,float(k)*.5,ck,H,N,C,F); } }
    else { for(int k=-1;k<=1;k++){ vec4 gk=grille(uG,i,r+float(k)); if(gk.a<.5) continue; vec3 ck=pow(gk.rgb,vec3(2.2)); vec2 qk=q-vec2(0.,float(k)); bosse(qk,1.,.62,.27,0.,ck,H,N,C,F); bosse(qk,-1.,.16,.2,-.12,ck,H,N,C,F); }
      vec4 f=grille(uH,i,r); if(f.a>.5){ float d=(q.y-.44-.05*sin(vU.x*.9))/.14; if(abs(d)<1.){ N=vec3(0,d,sqrt(1.-d*d)); C=pow(f.rgb,vec3(2.2)); H=1.; F=vec2(vU.x*4.4,d*.5);} } }
    float creux=smoothstep(-1.2,.35,H);
    vec3 tx=normalize(dFdx(vW)*dFdy(vU.y)-dFdy(vW)*dFdx(vU.y)); vec3 ty=normalize(dFdy(vW)*dFdx(vU.x)-dFdx(vW)*dFdy(vU.x)); float dt=dFdx(vU.x)*dFdy(vU.y)-dFdy(vU.x)*dFdx(vU.y); if(dt<0.){ tx=-tx; ty=-ty; }
    if(H>-8.){ float ph=F.x*.62+F.y*1.1, w=max(fwidth(F.x),fwidth(vU.x)*4.)*.62, ff=1.-smoothstep(.3,.8,w); float br=.5+.5*cos(6.28318*ph); C*=mix(.86,.68+.38*br,ff); C*=.9+.2*bruit(vU*vec2(26.,18.)); }
    vec3 nn=normalize(tx*N.x+ty*N.y+n*max(N.z,.12)*1.15);
    vec3 moy=cc; if(ev){ vec4 f=grille(uH,i,r); if(f.a>.5) moy=mix(cc,pow(f.rgb,vec3(2.2)),.38); }
    c=mix(C,moy*.74,loin); n=normalize(mix(nn,n,loin*.85)); ao=mix(.35+.65*creux,1.,loin); rug=.95; duvet=1.;
  } else if(vM==1){ met=1.; rug=.26; c*=.96+.08*bruit(vec2(vW.x*1.5,vW.z*30.)); }
  else if(vM==3){ float v=bruit(vec2(vW.x*.12,vW.z*1.4+bruit(vW.xz*.25)*2.))*.5+bruit(vec2(vW.x*.7,vW.z*9.))*.3; c*=.72+.5*v; rug=.55; }
  else if(vM==4){ rug=.85; }
  else if(vM==5){ vec4 t=texture(uT,vU); if(t.a<.02) discard; c=pow(t.rgb/max(t.a,.01),vec3(2.2)); alpha=t.a; rug=.5; }
  else if(vM==7){ alpha=.34; rug=.12; }
  float nl=dot(n,L), nv=max(dot(n,V),.02), so=ombre(normalize(vN)*(dos?-1.:1.),L);
  float wr=duvet>.5?.35:0.; float di=max(0.,(nl+wr)/(1.+wr)); vec3 lum=vec3(3.1,2.95,2.7);
  vec3 H2=normalize(L+V); float a2=pow(rug,4.), nh=max(dot(n,H2),0.), D=a2/(3.14159*pow(nh*nh*(a2-1.)+1.,2.)); float k=pow(rug+1.,2.)/8.; float G=1./((nv*(1.-k)+k)*(max(nl,0.)*(1.-k)+k)); vec3 F0=mix(vec3(.04),c,met); vec3 Fr=F0+(1.-F0)*pow(1.-max(dot(H2,V),0.),5.);
  vec3 sp=min(D*G*.25,12.)*Fr*max(nl,0.);
  vec3 amb=mix(uSol,uCiel,n.y*.5+.5)*.62;
  vec3 col=(1.-met)*c*(amb*ao+lum*di*mix(.0,1.,so)*.318*mix(1.,ao,.6))+sp*lum*so*(duvet>.5?.25:1.);
  vec3 R=reflect(-V,n); vec3 Fe=F0+(max(vec3(1.-rug),F0)-F0)*pow(1.-nv,5.); if(duvet<.5) col+=decor(R,rug*.8)*Fe*mix(.55,1.,so)*(met>.5?.85:.7);
  if(duvet>.5) col+=c*pow(1.-nv,2.5)*(.35+.5*so)*(uCiel*.6+.25);
  col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14); col=pow(clamp(col,0.,1.),vec3(1./2.2));
  alpha*=uA; if(vM==7) alpha=clamp(alpha+pow(1.-nv,3.)*.5+dot(sp,vec3(.33)),0.,1.);
  o=vec4(col*alpha,alpha);
}`;

  class Scene {
    constructor(cv, opt = {}) {
      const gl = this.gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
      if (!gl) throw new Error('webgl2');
      this.cv = cv; this.opt = Object.assign({ ciel: [0.62, 0.6, 0.62], sol: [0.34, 0.24, 0.22], soleil: [-0.45, 0.85, 0.55], ombre: 2048 }, opt);
      this.P = this.prog(VS, FS); this.PO = this.prog(VO, FO);
      gl.enable(gl.DEPTH_TEST);
      const t = this.st = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      const N = this.opt.ombre; gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, N, N);
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      this.blanc = this.image(null);
    }
    prog(v, f) {
      const gl = this.gl, p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const U = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let k = 0; k < n; k++) { const u = gl.getActiveUniform(p, k).name; U[u] = gl.getUniformLocation(p, u); }
      return { p, U };
    }
    // maillage ; dyn : il change souvent ; inst : nombre d'exemplaires (positions et angle dans m.inst)
    mesh(g, { dyn = false, inst = 0 } = {}) {
      const gl = this.gl, m = { vao: gl.createVertexArray(), vb: gl.createBuffer(), ib: gl.createBuffer(), dyn, n: 0, nb: inst };
      gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); let o = 0;
      [3, 3, 3, 1, 2].forEach((k, l) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, gl.FLOAT, false, 48, o); o += k * 4; });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
      if (inst) { m.inst = new Float32Array(inst * 4); m.jb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.jb); gl.enableVertexAttribArray(5); gl.vertexAttribPointer(5, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(5, 1); }
      gl.bindVertexArray(null); if (g) this.maj(m, g); return m;
    }
    maj(m, g) { const gl = this.gl, u = m.dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW; gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferData(gl.ARRAY_BUFFER, g.v.subarray(0, g.nv * 12), u); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.i.subarray(0, g.ni), u); m.n = g.ni; gl.bindVertexArray(null); return m; }
    majInst(m, from) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, (from || m).jb); gl.bufferData(gl.ARRAY_BUFFER, m.inst, gl.DYNAMIC_DRAW); }
    image(src, lisse = true) {
      const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (src && lisse) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, src && lisse ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, src ? gl.REPEAT : gl.CLAMP_TO_EDGE); return t;
    }
    // grille de tricot : couleur de chaque maille, et couleur du fil qui flotte derrière
    grille(w, h) {
      const gl = this.gl, G = { w, h, a: new Uint8Array(w * h * 4), b: new Uint8Array(w * h * 4), sale: true, ta: gl.createTexture(), tb: gl.createTexture() };
      for (const t of [G.ta, G.tb]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); }
      G.met = (i, r, c, f) => { const k = ((((r % h) + h) % h) * w + i) * 4, p = (A, q) => { if (!q) { A[k + 3] = 0; return; } A[k] = parseInt(q.slice(1, 3), 16); A[k + 1] = parseInt(q.slice(3, 5), 16); A[k + 2] = parseInt(q.slice(5, 7), 16); A[k + 3] = 255; }; p(G.a, c); p(G.b, f); G.sale = true; };
      G.jette = () => { gl.deleteTexture(G.ta); gl.deleteTexture(G.tb); };
      return G;
    }
    envoieGrille(G) { if (!G.sale) return; const gl = this.gl; for (const [t, d] of [[G.ta, G.a], [G.tb, G.b]]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, G.w, G.h, gl.RGBA, gl.UNSIGNED_BYTE, d); } G.sale = false; }
    /* liste : [{ m, M (matrice), tour, piv, tex, grille, alpha, ombre }] ; cam : { oeil, cible, fov, n, f } ; lum : { c, r } zone éclairée */
    rend(liste, cam, lum) {
      const gl = this.gl, cv = this.cv, W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, this.opt.dpr || 2);
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      const S = nrm(this.opt.soleil), r = lum.r, O = [lum.c[0] + S[0] * r * 2, lum.c[1] + S[1] * r * 2, lum.c[2] + S[2] * r * 2], uL = mul(ortho(-r, r, -r, r, r * 0.2, r * 4), regarde(O, lum.c, Math.abs(S[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0]));
      const PV = this.PV = mul(perspective(cam.fov || 0.6, W / H, cam.n || 0.5, cam.f || 1500), regarde(cam.oeil, cam.cible, [0, 1, 0]));
      for (const e of liste) if (e.grille) this.envoieGrille(e.grille);
      const passe = (Q, mat, omb) => {
        const U = Q.U; gl.useProgram(Q.p); gl.uniformMatrix4fv(U.uPV, false, mat); gl.uniform1i(U.uG, 2); gl.uniform1i(U.uH, 3);
        if (!omb) { gl.uniformMatrix4fv(U.uL, false, uL); gl.uniform3fv(U.uE, cam.oeil); gl.uniform3fv(U.uSol, this.opt.sol); gl.uniform3fv(U.uCiel, this.opt.ciel); gl.uniform3fv(U.uTo, S); gl.uniform1i(U.uT, 0); gl.uniform1i(U.uS, 1); gl.uniform1f(U.uFlou, lum.flou || 1.2); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.st); }
        for (const e of liste) {
          if (!e.m || !e.m.n || (omb && (e.ombre === false || (e.alpha ?? 1) < 0.9))) continue;
          const al = e.alpha ?? 1, tr = !omb && (e.transp || al < 1); if (tr) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); if (!e.profond) gl.depthMask(false); }
          gl.uniformMatrix4fv(U.uM, false, e.M || ID); gl.uniform1f(U.uTour, e.tour || 0); gl.uniform2fv(U.uPiv, e.piv || [0, 0]);
          if (!omb) { gl.uniform1f(U.uA, al); gl.uniform1f(U.uRe, e.relief ?? 0.05); gl.uniform1f(U.uOm, e.sansOmbre ? 0 : 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, e.tex || this.blanc); }
          if (e.grille) { gl.uniform2f(U.uGr, e.grille.w, e.grille.h); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, e.grille.ta); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, e.grille.tb); }
          gl.bindVertexArray(e.m.vao); if (e.m.nb) gl.drawElementsInstanced(gl.TRIANGLES, e.m.n, gl.UNSIGNED_INT, 0, e.m.nb); else { gl.vertexAttrib4f(5, 0, 0, 0, 0); gl.drawElements(gl.TRIANGLES, e.m.n, gl.UNSIGNED_INT, 0); }
          if (tr) { gl.disable(gl.BLEND); gl.depthMask(true); }
        }
      };
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.opt.ombre, this.opt.ombre); gl.clear(gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); passe(this.PO, uL, true); gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); passe(this.P, PV, false); gl.bindVertexArray(null);
    }
    // position à l'écran d'un point
    ecran(p) { const m = this.PV, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w <= 0) return null; return [(((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w) * 0.5 + 0.5) * this.cv.clientWidth, (0.5 - ((m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w) * 0.5) * this.cv.clientHeight]; }
  }

  /* ---------- caméra qui tourne autour d'un point, au doigt ou à la souris ---------- */
  function orbite(cv, c, lim = {}) {
    const doigts = new Map(), L = Object.assign({ dmin: 4, dmax: 600, pmin: -1.2, pmax: 1.45 }, lim), z = f => { c.d = Math.max(L.dmin, Math.min(L.dmax, c.d * f)); c.libre = true; };
    cv.style.touchAction = lim.page ? 'pan-y' : 'none';
    cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (_) {} doigts.set(e.pointerId, [e.clientX, e.clientY]); });
    cv.addEventListener('pointermove', e => {
      const a = doigts.get(e.pointerId); if (!a) return; doigts.set(e.pointerId, [e.clientX, e.clientY]);
      if (doigts.size === 2) { const p = [...doigts].find(([k]) => k !== e.pointerId)[1], u = Math.hypot(a[0] - p[0], a[1] - p[1]), v = Math.hypot(e.clientX - p[0], e.clientY - p[1]); if (u && v) z(u / v); return; }
      c.yaw -= (e.clientX - a[0]) * 0.008; c.pitch = Math.max(L.pmin, Math.min(L.pmax, c.pitch + (e.clientY - a[1]) * 0.006)); c.libre = true; L.bouge && L.bouge();
    });
    for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => doigts.delete(e.pointerId));
    if (!lim.page) cv.addEventListener('wheel', e => { e.preventDefault(); z(Math.exp(e.deltaY * 0.0012)); }, { passive: false });
    cv.addEventListener('keydown', e => { const k = e.key; if (k === 'ArrowLeft') c.yaw += 0.1; else if (k === 'ArrowRight') c.yaw -= 0.1; else if (k === 'ArrowUp') c.pitch = Math.min(L.pmax, c.pitch + 0.08); else if (k === 'ArrowDown') c.pitch = Math.max(L.pmin, c.pitch - 0.08); else if (k === '+' || k === '=') z(0.9); else if (k === '-') z(1.1); else return; c.libre = true; e.preventDefault(); });
    return () => [c.t[0] + c.d * Math.cos(c.pitch) * Math.sin(c.yaw), c.t[1] + c.d * Math.sin(c.pitch), c.t[2] + c.d * Math.cos(c.pitch) * Math.cos(c.yaw)];
  }

  /* ---------- une petite vitrine : un objet qu'on tourne du doigt, avec des étiquettes ---------- */
  function vitrine(cv, o = {}) {
    const { boucle, reduce } = window.Livre; let S;
    const boite = document.createElement('div'); boite.className = 'vitrine'; cv.replaceWith(boite); boite.appendChild(cv); cv.style.height = (o.H || 380) + 'px';
    try { S = new Scene(cv, { ciel: [0.7, 0.64, 0.62], sol: [0.34, 0.2, 0.18], soleil: o.soleil || [-0.5, 0.75, 0.75], dpr: 2 }); }
    catch (e) { console.warn(e); boite.innerHTML = '<p class="sans3d">Ce navigateur ne sait pas afficher la 3D (WebGL 2).</p>'; return null; }
    cv.tabIndex = 0; const cam = { t: (o.t || [0, 0, 0]).slice(), yaw: o.yaw || 0, pitch: o.pitch || 0, d: o.d || 12 }, but = { yaw: cam.yaw, pitch: cam.pitch, d: cam.d };
    const oeil = orbite(cv, cam, { page: true, dmin: 1, dmax: 400, pmin: -1.3, pmax: 1.3, bouge: () => { sale = 2; } }), etiq = []; let sale = 2, liste = [], larg = 0;
    const V = { S, cam, oeil, montre(l) { liste = l; sale = 2; }, redessine() { sale = 2; }, vers(b) { Object.assign(but, b); cam.libre = false; if (reduce) Object.assign(cam, b); sale = 2; },
      etiquette(texte, ou, dec) { const d = document.createElement('div'); d.className = dec ? 'etiq loin' : 'etiq'; const tr = dec && document.createElement('i'); if (dec) { tr.className = 'trait'; boite.appendChild(tr); } d.innerHTML = texte; boite.appendChild(d); const e = { d, ou, dec, tr, on: true }; etiq.push(e); return e; }, anime: null };
    boucle(cv, dt => {
      dt = Math.min(dt, 50); if (V.anime && V.anime(dt)) sale = 2;
      if (cv.clientWidth !== larg) { larg = cv.clientWidth; sale = 2; }
      if (cam.libre) Object.assign(but, { yaw: cam.yaw, pitch: cam.pitch, d: cam.d });
      else { const k = Math.min(1, dt / 220); for (const q of ['yaw', 'pitch', 'd']) { const e = but[q] - cam[q]; if (Math.abs(e) > 0.002) { cam[q] += e * k; sale = 2; } } }
      if (!sale) return; sale--;
      const W = cv.clientWidth, H = cv.clientHeight, D = cam.d, f = Math.max(1, (o.ratio || 1.5) / (W / H)); cam.d *= f; const p = oeil(); cam.d = D;
      { const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), l = o.soleil || [-0.5, 0.75, 0.75]; S.opt.soleil = [l[0] * c + l[2] * s, l[1], l[2] * c - l[0] * s]; }
      S.rend(liste, { oeil: p, cible: cam.t, fov: o.fov || 0.5, n: D * 0.1, f: D * f * 4 }, { c: cam.t, r: o.r || D * 0.5 });
      for (const e of etiq) { const q = e.on && e.ou && S.ecran(e.ou()); e.d.style.opacity = q ? 1 : 0; if (e.tr) e.tr.style.opacity = q ? 1 : 0; if (q && e.dec) { const lx = Math.max(e.d.offsetWidth / 2 + 4, Math.min(W - e.d.offsetWidth / 2 - 4, q[0] + e.dec[0] * W)), ly = Math.max(16, Math.min(H - 16, q[1] + e.dec[1] * H)); e.d.style.transform = `translate(${lx}px,${ly}px) translate(-50%,-50%)`; e.tr.style.width = Math.hypot(lx - q[0], ly - q[1]) + 'px'; e.tr.style.transform = `translate(${q[0]}px,${q[1]}px) rotate(${Math.atan2(ly - q[1], lx - q[0])}rad)`; }
        else if (q) e.d.style.transform = `translate(${Math.max(e.d.offsetWidth / 2 + 4, Math.min(W - e.d.offsetWidth / 2 - 4, q[0]))}px,${q[1]}px) translate(-50%,-100%)`; }
    });
    return V;
  }

  window.Fil3D = { vitrine, Scene, tricot3d, Geo, MAT, hex, courbe, orbite, place, mul, ID };
})();
