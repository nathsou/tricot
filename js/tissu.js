/* Le tissu du livre : une nappe de mailles calculée par la carte graphique (ou dessinée à plat si elle manque),
   et de quoi écrire dedans avec l'alphabet de js/lettres.js. */
(function () {
  const L = window.LETTRES;
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
uniform sampler2D uT;uniform vec2 uN,uR,uB;uniform float uC,uFait,uTps,uAmp,uSouris;uniform vec2 uS;uniform vec4 uO[3];uniform vec2 uSol;
const float RAP=.86;
float ond(vec2 p){float t=uTps;
  float h=sin(p.x*.085+t*.55+sin(p.y*.06+t*.3)*.9)*.55+sin(p.x*.041-p.y*.07-t*.42)*.6+sin(p.x*.19+p.y*.05+t*.8)*.13;
  h*=uAmp;
  vec2 d=p-uS;h+=uSouris*2.6*exp(-dot(d,d)/60.);
  for(int i=0;i<3;i++){vec4 o=uO[i];float r=distance(p,o.xy);h+=o.w*1.5*sin((r-o.z*22.)*.55)*exp(-pow((r-o.z*22.)*.16,2.));}
  return h;}
float bruit(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// une jambe de maille : hauteur du fil et abscisse le long du brin
vec3 jambe(vec2 q,float s){
  q.x-=.5+s*(.235+.05*q.y);q.y-=.5;
  float a=.42*s,c=cos(a),n=sin(a);vec2 r=vec2(c*q.x-n*q.y,n*q.x+c*q.y);
  float e=dot(r/vec2(.215,.78),r/vec2(.215,.78));
  return vec3(1.-e,r.x/.215,r.y);}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y)/uC;px.y/=RAP;px.x+=uB.x;
  float e=.6,h=ond(px);vec2 g=vec2(ond(px+vec2(e,0.))-h,ond(px+vec2(0.,e))-h)/e;
  vec2 p=px-g*1.9;p.y+=uN.y-uFait;p.y-=uB.y;
  vec2 cel=floor(p),f=fract(p);f.y=1.-f.y;
  float mieux=-1.,br=0.,le=0.;vec2 mc=cel;
  for(int j=-1;j<=1;j++){vec2 q=f+vec2(0.,float(j));vec2 cc=cel+vec2(0.,float(j));
    if(cc.y<0.||cc.y>=uN.y)continue;
    for(int k=0;k<2;k++){float s=k==0?-1.:1.;vec3 v=jambe(q,s);
      float z=v.x>0.?sqrt(v.x)+v.z*-.55:-1.;
      if(v.x>0.&&z>mieux){mieux=z;br=v.y;le=v.z*s;mc=cc;}}}
  float dehors=0.;
  if(p.y>uN.y+.2||p.y<-.4)dehors=1.;
  if(mieux<=-1.&&dehors<.5){vec3 b=texture2D(uT,(vec2(cel.x,clamp(cel.y,0.,uN.y-1.))+.5)/uN).rgb;gl_FragColor=vec4(b*mix(.3,.66,smoothstep(.45,.85,dot(b,vec3(.33)))),1.);return;}
  if(dehors>.5&&mieux<=-1.){float o=p.y>uN.y?.42*exp(-(p.y-uN.y)*.42):0.;gl_FragColor=vec4(0.,0.,0.,o);return;}
  vec3 col=texture2D(uT,(mc+.5)/uN).rgb;
  float nz=sqrt(max(0.,1.-br*br));
  float brin=.5+.5*cos((le*3.1+br*.5*sign(le+.0001))*6.283);
  vec3 N=normalize(vec3(br*.62-g.x*1.5,-.1+g.y*-1.5,nz+.35));
  float li=max(0.,dot(N,normalize(vec3(-.42,.5,.78))));
  float v=(.36+.82*li)*(.86+.17*brin)*(.6+.4*smoothstep(0.,.75,nz))*(.95+.08*bruit(floor(gl_FragCoord.xy/1.5)));
  v*=1.-.13*clamp(-h,-1.,1.4);
  v=mix(v,.42+.62*v,smoothstep(.4,.85,dot(col,vec3(.33))));
  col=col*v+vec3(1.)*pow(li,9.)*.07*brin;
  gl_FragColor=vec4(col,1.);}`;
  const rgb = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));

  /* cv : le canvas. dessin(cols) → { rangs: [[couleur…]…] du haut vers le bas, cell? }. */
  function Tissu(cv, o) {
    const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let gl = null, U, R, cell, cols, fait = 0, t = 0, vis = false, raf = 0, t0 = 0, vieux = 0, W, H, dernier = 0;
    const s = { x: 0, y: 0, f: 0, c: 0 }, ondes = [[0, 0, 9, 0], [0, 0, 9, 0], [0, 0, 9, 0]]; let io = 0;
    try { gl = cv.getContext('webgl', { premultipliedAlpha: false, antialias: false, alpha: true }); } catch (e) { /* tant pis */ }
    if (gl) {
      const p = gl.createProgram();
      for (const [k, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(k); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
      gl.linkProgram(p); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
      U = new Proxy({}, { get: (c, k) => (k in c ? c[k] : (c[k] = gl.getUniformLocation(p, k))) });
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    }
    function mesure() {
      W = cv.parentElement.clientWidth;
      cell = o.maille(W); cols = Math.ceil(W / cell);
      R = o.dessin(cols, cell, W); if (R.cell) { cell = R.cell; cols = R.rangs[0].length; }
      R = R.rangs; H = Math.round(R.length * cell * 0.86 + (o.bas === undefined ? cell * 3 : o.bas));
      const q = gl ? Math.min(2, Math.max(devicePixelRatio || 1, cell < 9 ? 2 : 1.5)) : Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(W * q); cv.height = Math.round(H * q); cv.style.height = H + 'px';
      if (gl) {
        const n = R[0].length, d = new Uint8Array(n * R.length * 4);
        R.forEach((r, j) => r.forEach((c, i) => { const k = (j * n + i) * 4, v = rgb(c); d[k] = v[0]; d[k + 1] = v[1]; d[k + 2] = v[2]; d[k + 3] = 255; }));
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, R.length, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
        gl.viewport(0, 0, cv.width, cv.height);
        gl.uniform2f(U.uN, n, R.length); gl.uniform2f(U.uR, cv.width, cv.height); gl.uniform1f(U.uC, cell * cv.width / W); gl.uniform2f(U.uB, 0, 0);
      }
    }
    function peins() {
      const n = R.length, k = reduit || o.fixe ? n : fait;
      if (gl) {
        gl.uniform1f(U.uFait, k); gl.uniform1f(U.uTps, t); gl.uniform1f(U.uAmp, o.amp === undefined ? 0.75 : o.amp);
        gl.uniform2f(U.uS, s.x, s.y); gl.uniform1f(U.uSouris, s.f); gl.uniform4fv(U.uO, new Float32Array(ondes.flat()));
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else {
        const c = cv.getContext('2d'), q = cv.width / W; c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, W, H);
        window.Livre.tricot(c, R.slice(n - Math.round(k)), 0, 0, cell, cell * 0.86);
      }
    }
    function tick(now) {
      const dt = Math.min(50, t0 ? now - t0 : 16) / 1000; t0 = now;
      const n = R.length;
      if (fait < n) { fait = Math.min(n, fait + dt * Math.max(7, (n - fait) * 2.6)); vieux = 0; }
      t += dt; vieux += dt;
      s.f += (s.c - s.f) * Math.min(1, dt * 6);
      ondes.forEach(w => { if (w[2] < 4) { w[2] += dt; w[3] = Math.max(0, 1 - w[2] / 2.2); vieux = 0; } });
      if (s.c) vieux = 0;
      peins();
      // au repos, le tissu s'immobilise : inutile de faire chauffer le téléphone
      raf = vis && vieux < 9 ? requestAnimationFrame(tick) : 0;
    }
    const marche = () => { if (!raf && vis && !reduit && gl) { t0 = 0; vieux = 0; raf = requestAnimationFrame(tick); } };
    const pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / cell, (e.clientY - b.top) / cell / 0.86]; };
    const zone = o.zone || cv;
    zone.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; [s.x, s.y] = pos(e); s.c = 1; marche(); });
    zone.addEventListener('pointerleave', () => { s.c = 0; });
    zone.addEventListener('pointerdown', e => { const [x, y] = pos(e); ondes[io++ % 3] = [x, y, 0, 1]; marche(); });
    addEventListener('scroll', () => { if (scrollY !== dernier) { dernier = scrollY; if (vis) marche(); } }, { passive: true });
    mesure(); if (!gl) fait = R.length; peins();
    let lw = W;
    new ResizeObserver(() => { const w = cv.parentElement.clientWidth; if (w !== lw) { lw = w; const fini = fait >= R.length; mesure(); if (fini) fait = R.length; peins(); } }).observe(cv.parentElement);
    new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; marche(); }).observe(cv);
    return { refait: () => { fait = 0; marche(); }, repeint: () => { mesure(); peins(); marche(); } };
  }

  /* ---------- écrire en mailles ---------- */
  const large = t => [...t].reduce((n, c) => n + (c === ' ' ? 3 : ((L[c] || L['?'])[0].length + 1)), 0) - 1;
  function coupe(texte, max) {
    const l = []; let c = '';
    texte.toUpperCase().replace(/\u00a0/g, ' ').split(' ').forEach(m => { const e = c ? c + ' ' + m : m; if (c && large(e) > max) { l.push(c); c = m; } else c = e; });
    l.push(c); return l;
  }
  // Pose une ligne dans la grille. y : rang du haut des capitales.
  function ecris(g, ligne, x, y, col, e) {
    e = e || 1;
    for (const ch of [...ligne]) {
      if (ch === ' ') { x += 3 * e; continue; }
      const m = L[ch] || L['?'], dy = ch === 'Ç' ? 0 : (7 - m.length) * e;
      for (let j = 0; j < m.length * e; j++) for (let i = 0; i < m[0].length * e; i++) if (m[Math.floor(j / e)][Math.floor(i / e)] === '#' && g[y + dy + j] && x + i >= 0 && x + i < g[0].length) g[y + dy + j][x + i] = col;
      x += (m[0].length + 1) * e;
    }
    return x;
  }
  const nappe = (cols, n, c) => Array.from({ length: n }, () => Array(cols).fill(c));
  // Un motif répété sur toute la largeur, centré.
  function bande(cols, nom, fond, dessin, dec) {
    const m = window.TRICOT.MOTIFS[nom].grid, p = 24, d = dec === undefined ? Math.floor((p - cols % p) / 2) : dec;
    return m.map(r => Array.from({ length: cols }, (_, i) => (r[(i + d) % p] ? dessin : fond)));
  }
  window.Tissu = { Tissu, large, coupe, ecris, nappe, bande };
})();
