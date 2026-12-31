'use strict';
/* One long scarf, from the photo to the last line of the page.
   It follows the <i class="a"> anchors, and wind, scrolling and the pointer move it. */
window.Scarf = (() => {
  const cv = document.getElementById('scarf');
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const DPR = Math.min(devicePixelRatio || 1, 1.75), STEP = 9, ACROSS = 6;
  if (!gl) return { layout() {}, gust() {} };

  const VS = `attribute vec2 p; attribute vec4 q; uniform vec2 res; uniform vec2 off;
    varying vec4 k; void main(){ k=q; vec2 c=(p+off)/res*2.-1.; gl_Position=vec4(c.x,-c.y,0,1); }`;
  const FS = `precision highp float; varying vec4 k; uniform float len, shade, night;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
    float fold(float v,float s){ return .42*sin(v*3.4+2.4*sin(s*.0027))+.34*sin(v*7.9+2.*sin(s*.0043+1.))+.16*sin(v*15.+s*.006)+.2*noise(vec2(v*3.,s*.012)); }
    void main(){
      float s=k.x, v=k.y, w=k.z, turn=k.w, av=abs(v), left=len-s;
      if(shade>.5){ float a=smoothstep(1.,.25,av)*.26*smoothstep(40.,260.,s)*smoothstep(-10.,60.,left); gl_FragColor=vec4(.06,.02,.04,1.)*a; return; }
      float px=v*w;                                    // real distance from the middle
      float edge=1.-(2.2+2.*noise(vec2(s*.32,sign(v)*9.)))/w;
      float a=smoothstep(1.,edge,av);
      // Fringe
      if(left<74.){ float st=abs(fract(px/7.5+.35*sin(left*.07+floor(px/7.5)*2.1))-.5)*2.; a*=mix(1.,smoothstep(.95,.45,st),smoothstep(74.,66.,left))*smoothstep(0.,6.,left-14.*hash(vec2(floor(px/7.5),3.))); }
      float knit=smoothstep(1.4*w,7.*w,s);               // smooth like the photo first, then knitted
      // Folds, lit from the upper left
      float e=.04, sl=(fold(v+e,s)-fold(v-e,s))/(2.*e);
      float sl2=(fold(v,s+6.)-fold(v,s-6.))*.9;
      float light=mix(.62,.6+.085*sl+.3*sl2+.24*turn,.35+.65*knit)-.2*pow(av,7.);
      // Fine stockinette, each stitch a soft leaning loop
      vec2 c=vec2(px/9.6, s/8.); float m=abs(fract(c.x)-.5)*2.;
      float r=fract(c.y+m*.62); float stitch=smoothstep(0.,.35,r)*smoothstep(1.,.6,r)*smoothstep(0.,.28,m)*smoothstep(1.02,.7,m);
      light*=mix(.94,.8+.24*stitch,knit);
      light*=.93+.14*noise(vec2(px*.9,s*.9));          // wool
      vec3 deep=vec3(.17,.012,.035), red=vec3(.62,.03,.075), hi=vec3(.82,.16,.18);
      vec3 col=mix(deep,red,smoothstep(.12,.82,light)); col=mix(col,hi,smoothstep(.86,1.35,light)*.6);
      col*=mix(1.,.82,night); 
      a*=smoothstep(0.,1.6*w,s);
      gl_FragColor=vec4(col*a,a);
    }`;
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const U = n => gl.getUniformLocation(pr, n), uRes = U('res'), uOff = U('off'), uLen = U('len'), uShade = U('shade'), uNight = U('night');
  const vb = gl.createBuffer(), ib = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
  const aP = gl.getAttribLocation(pr, 'p'), aQ = gl.getAttribLocation(pr, 'q');
  gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aQ);
  gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(aQ, 4, gl.FLOAT, false, 24, 8);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let pts = [], W = 0, V = 0, breeze = 0, lastY = scrollY, night = 0;
  const mouse = { x: -999, y: -999, vx: 0, vy: 0 };

  function layout() {
    W = document.documentElement.clientWidth; V = innerHeight;
    cv.width = W * DPR; cv.height = V * DPR; gl.viewport(0, 0, cv.width, cv.height);
    const base = Math.max(27, Math.min(62, W * .043));   // half width
    const A = [...document.querySelectorAll('.a')].filter(e => e.offsetParent).map(e => {
      const r = e.getBoundingClientRect(), d = e.dataset;
      return { x: r.left, y: r.top + scrollY, w: d.photo ? e.offsetParent.offsetWidth * +d.photo : base * +(d.w || 1), k: +(d.k ?? 1) };
    });
    // Catmull-Rom through the anchors, then resample at an even step
    const raw = [];
    for (let i = 0; i < A.length - 1; i++) {
      const p = [A[Math.max(0, i - 1)], A[i], A[i + 1], A[Math.min(A.length - 1, i + 2)]];
      const n = Math.max(8, Math.hypot(p[2].x - p[1].x, p[2].y - p[1].y) / 6 | 0);
      for (let j = 0; j < n; j++) {
        const t = j / n, f = q => .5 * (2 * p[1][q] + (p[2][q] - p[0][q]) * t + (2 * p[0][q] - 5 * p[1][q] + 4 * p[2][q] - p[3][q]) * t * t + (3 * p[1][q] - p[0][q] - 3 * p[2][q] + p[3][q]) * t ** 3);
        const e = t * t * (3 - 2 * t);
        raw.push({ x: f('x'), y: f('y'), w: p[1].w + (p[2].w - p[1].w) * e, k: p[1].k + (p[2].k - p[1].k) * e });
      }
    }
    pts = []; let run = 0, s = 0;
    for (let i = 1; i < raw.length; i++) {
      const a = raw[i - 1], b = raw[i], d = Math.hypot(b.x - a.x, b.y - a.y);
      while (run <= d && d > 0) { const t = run / d; pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t, k: a.k + (b.k - a.k) * t, s, ox: 0, oy: 0 }); s += STEP; run += STEP; }
      run -= d;
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      pts[i].nx = -(b.y - a.y) / l; pts[i].ny = (b.x - a.x) / l;
    }
    // A bend tighter than the cloth is wide would fold over itself, so pull in its inner edge
    const bend = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 5)], b = pts[Math.min(pts.length - 1, i + 5)];
      return Math.asin(Math.max(-1, Math.min(1, a.nx * b.ny - a.ny * b.nx))) / Math.max(STEP, b.s - a.s);
    });
    for (const side of [1, -1]) {
      const room = bend.map((c, i) => c * side > 0 ? Math.min(1, .8 / (c * side * pts[i].w)) : 1);
      const low = room.map((_, i) => Math.min(...room.slice(Math.max(0, i - 6), i + 7)));
      pts.forEach((p, i) => { const n = low.slice(Math.max(0, i - 6), i + 7); p[side > 0 ? 'inR' : 'inL'] = n.reduce((x, y) => x + y) / n.length; });
    }
    draw(performance.now());
  }

  function draw(now) {
    const t = calm.matches ? 0 : now / 2600, top = scrollY, M = 420;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const v = [], idx = []; let n = 0, prevIn = false;
    const P = i => {                              // where stitch row i is right now
      const p = pts[i], s = p.s, k = p.k, amp = k * (13 + breeze * 26);
      const wave = amp * (Math.sin(s * .0062 - t * 1.5) + .55 * Math.sin(s * .0137 - t * 2.3 + 1) + .25 * Math.sin(s * .031 - t * 3.7));
      return [p.x + p.nx * wave + p.ox, p.y + p.ny * wave + p.oy - top];
    };
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], y = p.y - top;
      if (y < -M || y > V + M) { prevIn = false; continue; }
      const dx = p.x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 170) { const f = (1 - d / 170) ** 2 * p.k; p.ox += mouse.vx * f * .22; p.oy += mouse.vy * f * .22; }
      p.ox *= .93; p.oy *= .93;
      const a = P(Math.max(0, i - 1)), b = P(Math.min(pts.length - 1, i + 1)), c = P(i);
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
      const th = p.k * (.95 * Math.sin(p.s * .0033 - t * .55) + .5 * Math.sin(p.s * .0081 + t * .8));
      const w = p.w * (.52 + .48 * Math.abs(Math.cos(th))), turn = Math.sin(th) * .55 + (nx * -.35 + ny * -.5) * .25;
      for (let j = 0; j <= ACROSS; j++) { const u = j / ACROSS * 2 - 1, e = w * u * (u > 0 ? p.inR : p.inL); v.push(c[0] + nx * e, c[1] + ny * e, p.s, u, w, turn); }
      if (prevIn) for (let j = 0; j < ACROSS; j++) { const q = n + j, r = q - ACROSS - 1; idx.push(r, r + 1, q, r + 1, q + 1, q); }
      n += ACROSS + 1; prevIn = true;
    }
    if (!idx.length) return;
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.DYNAMIC_DRAW);
    gl.uniform2f(uRes, W, V); gl.uniform1f(uLen, pts[pts.length - 1].s); gl.uniform1f(uNight, night);
    gl.uniform1f(uShade, 1); gl.uniform2f(uOff, 12, 26); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    gl.uniform1f(uShade, 0); gl.uniform2f(uOff, 0, 0); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  }

  addEventListener('pointermove', e => { mouse.vx = Math.max(-26, Math.min(26, e.movementX || 0)); mouse.vy = Math.max(-26, Math.min(26, e.movementY || 0)); mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  function frame(now) {
    const v = Math.abs(scrollY - lastY); lastY = scrollY;
    breeze += (Math.min(.7, v / 90) - breeze) * .025;
    draw(now); mouse.vx *= .8; mouse.vy *= .8;
    requestAnimationFrame(frame);
  }
  if (calm.matches) addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true });
  else requestAnimationFrame(frame);
  return { layout, gust(n) { breeze = Math.min(2, breeze + n); }, get breeze() { return breeze; }, get path() { return pts; }, set night(n) { night = n; } };
})();
