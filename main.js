'use strict';
{
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DPR = Math.min(devicePixelRatio || 1, 2), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const fit = cv => { cv.width = cv.clientWidth * DPR; cv.height = cv.clientHeight * DPR; const g = cv.getContext('2d'); g.scale(DPR, DPR); return g; };
  const near = new Set();                              // elements on or near the screen
  const io = new IntersectionObserver(l => l.forEach(e => near[e.isIntersecting ? 'add' : 'delete'](e.target)), { rootMargin: '10%' });
  const watch = (el, fn) => { io.observe(el); const f = t => { if (near.has(el)) fn(t); requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const once = (el, fn, m = '-25%') => new IntersectionObserver((l, o) => { if (l.some(e => e.isIntersecting)) { o.disconnect(); fn(); } }, { rootMargin: `0px 0px ${m} 0px` }).observe(el);

  /* ---------- The day passes: one sky, blended as you scroll ---------- */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  let skies = [];
  const measure = () => { skies = $$('[data-sky]').map(e => ({ y: e.getBoundingClientRect().top + scrollY, c: e.dataset.sky.split(',').map(rgb), n: 'night' in e.dataset ? 1 : 0 })); };
  function sky() {
    const y = scrollY + innerHeight * .5, i = Math.max(0, skies.findLastIndex(s => s.y <= y)), a = skies[i], b = skies[i + 1];
    const t = b ? clamp(1 - (b.y - y) / (innerHeight * .32)) : 0;
    const col = k => `rgb(${a.c[k].map((v, j) => Math.round(mix(v, (b || a).c[k][j], t))).join()})`, n = mix(a.n, (b || a).n, t);
    $('#sky').style.background = `linear-gradient(${col(0)}, ${col(1)})`; $('#stars').style.opacity = n; Scarf.night = n;
  }

  /* ---------- Titles are blown into place ---------- */
  function blow(h) {
    const text = h.textContent; h.setAttribute('aria-label', text);
    if (!h.children.length) h.innerHTML = text.split(' ').map(w => `<span class="w" aria-hidden="true">${[...w].map(c => `<span>${c}</span>`).join('')}</span>`).join(' ');
    const L = $$('.w span', h);
    L.forEach((s, i) => s.animate([{ transform: `translate(${90 + Math.random() * 160}px, ${Math.random() * 120 - 80}px) rotate(${Math.random() * 70 - 20}deg)`, opacity: 0 }, { transform: 'translate(-7px, 0) rotate(-3deg)', opacity: 1, offset: .72 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: i * Math.min(34, 750 / L.length), easing: 'cubic-bezier(.15,.75,.3,1)', fill: 'backwards' }));
  }
  if (!calm) for (const h of $$('main h2:not(#gname), #letter h2')) {
    if (h.children.length) continue;
    h.style.opacity = 0; once(h, () => { h.style.opacity = 1; blow(h); Scarf.gust(.5); }, '-12%');
  }

  /* ---------- WorkSim: scrolling is walking ---------- */
  const walk = $('#walk'), film = $$('#film img'), steps = $$('#steps li');
  function stroll() {
    const r = walk.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight)) * (film.length - 1);
    if (r.bottom < -50 || r.top > innerHeight + 50) return;
    film.forEach((im, i) => { const k = clamp((p - i + 1 - .3) / .5); im.style.clipPath = i ? `inset(0 0 0 ${(1 - k) * 100}%)` : 'none'; im.style.transform = `scale(${1.12 - .1 * clamp(p - i + 1, 0, 1.2)}) translateX(${i ? (1 - k) * 6 : 0}%)`; });
    const on = Math.round(p); steps.forEach((s, i) => { s.classList.toggle('on', i === on); s.classList.toggle('past', i < on); });
  }

  /* ---------- PULSE: the visitor is the sensor ---------- */
  const rep = $('#rep'), wave = $('#wave'), repText = $('#reptext'), trail = [];
  let wg, level = .5, target = .5, up = false, reps = 0, driven = 0;
  const move = v => {
    target = clamp(v); driven = performance.now();
    if (!up && target > .74) up = true;
    else if (up && target < .28) {
      up = false; reps = reps >= 8 ? 1 : reps + 1; $('#reps').textContent = reps;
      if (!calm) $('#reps').animate([{ transform: 'scale(1.22) rotate(-4deg)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
      repText.textContent = reps === 8 ? 'Set done. That is how PULSE feels.' : 'Good. Again.';
    }
  };
  rep.addEventListener('pointermove', e => { const b = rep.getBoundingClientRect(); move(1 - (e.clientY - b.top - b.height * .15) / (b.height * .7)); });
  rep.addEventListener('keydown', e => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); move(e.key === 'ArrowUp' ? 1 : 0); } });
  watch(rep, t => {
    if (!wg) return;
    if (t - driven > 1600) target = .5 + .3 * Math.sin(t / 620);
    level += (target - level) * .2; trail.push(level); if (trail.length > 170) trail.shift();
    const W = wave.clientWidth, H = wave.clientHeight, y = v => H - 14 - v * (H - 30);
    wg.clearRect(0, 0, W, H); wg.lineWidth = 9; wg.lineCap = wg.lineJoin = 'round'; wg.strokeStyle = '#a3132b'; wg.beginPath();
    trail.forEach((v, i) => wg.lineTo(i / 170 * (W - 16), y(v))); wg.stroke();
    wg.fillStyle = '#2a0d05'; wg.beginPath(); wg.arc((trail.length - 1) / 170 * (W - 16), y(level), 13, 0, 7); wg.fill();
  });

  /* ---------- Popcorn ---------- */
  const kc = $('#kernels'), fan = $('#fan'), corn = [];
  let kg;
  const puff = (g, s) => { g.fillStyle = '#e2a94c'; g.beginPath(); g.arc(0, s * .25, s * .55, 0, 7); g.fill(); for (const [x, y, r, c] of [[-.5, 0, .55, '#f6e2b8'], [.5, .05, .52, '#f3d9a6'], [0, -.45, .6, '#fff7e4'], [.1, .1, .5, '#fff1d0']]) { g.fillStyle = c; g.beginPath(); g.arc(x * s, y * s, r * s, 0, 7); g.fill(); } };
  const burst = n => { if (calm) return; const b = fan.getBoundingClientRect(), k = kc.getBoundingClientRect(); for (let i = 0; i < n; i++) corn.push({ x: b.left - k.left + b.width * (.3 + Math.random() * .4), y: b.top - k.top + b.height * .9, vx: (Math.random() - .5) * 15, vy: -11 - Math.random() * 15, r: Math.random() * 6, vr: (Math.random() - .5) * .3, s: 9 + Math.random() * 11, b: 0 }); };
  $('#pop').addEventListener('click', () => burst(70));
  once(fan, () => burst(60));
  watch(kc, () => {
    if (!kg) return;
    const H = kc.clientHeight; if (corn.length || kc.dirty) kg.clearRect(0, 0, kc.clientWidth, H); kc.dirty = corn.length > 0;
    for (let i = corn.length; i--;) { const c = corn[i]; c.vy += .46; c.x += c.vx; c.y += c.vy; c.r += c.vr; c.vx *= .992; if (c.y > H - 16 && c.vy > 0 && c.b++ < 2) { c.vy *= -.42; c.vx *= .7; } if (c.y > H + 40) { corn.splice(i, 1); continue; } kg.save(); kg.translate(c.x, c.y); kg.rotate(c.r); puff(kg, c.s); kg.restore(); }
  });
  const fans = $$('img', fan);
  const spread = () => { const r = fan.getBoundingClientRect(), k = calm ? 1 : clamp((innerHeight - r.top) / (innerHeight * .85)); fans.forEach((im, i) => { im.style.transform = `rotate(${[-15, 15, 0][i] * k}deg) translateY(${(1 - k) * 160}px)`; }); };

  /* ---------- The clothesline swings ---------- */
  const line = $('#line'), hung = $$('figure', line).map((el, i) => ({ el, a: 0, v: 0, i }));
  let lastX = 0, lastS = scrollY, grab = null;
  line.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { grab = { x: e.clientX, s: line.scrollLeft }; line.setPointerCapture(e.pointerId); } });
  line.addEventListener('pointermove', e => { if (grab) line.scrollLeft = grab.s - (e.clientX - grab.x) * 1.3; });
  for (const n of ['pointerup', 'pointercancel']) line.addEventListener(n, () => { grab = null; });
  if (!calm) watch(line, t => {
    const dx = line.scrollLeft - lastX, ds = scrollY - lastS; lastX = line.scrollLeft; lastS = scrollY;
    for (const f of hung) { f.v += -f.a * .022 + clamp(dx, -40, 40) * .035 + clamp(ds, -50, 50) * .012 * (f.i % 2 ? 1 : -1) + Math.sin(t / 900 + f.i * 1.4) * .012; f.v *= .965; f.a += f.v; f.el.style.transform = `rotate(${clamp(f.a, -17, 17).toFixed(2)}deg)`; }
  });

  /* ---------- Baytna: spend, and the lights go down ---------- */
  const rooms = $$('.room');
  const spend = v => {
    let low = [], gone = [];
    for (const r of rooms) {
      const left = clamp(1 - v / 100 * r.dataset.r), b = +r.dataset.b, name = $('b', r).textContent.toLowerCase();
      r.style.setProperty('--l', left < .02 ? 0 : (.22 + .78 * left ** .7).toFixed(3));
      $('span', r).textContent = left < .02 ? 'Empty' : `${(Math.round(left * b / 50) * 50).toLocaleString('en')} left`;
      if (left < .02) gone.push(name); else if (left < .3) low.push(name);
    }
    $('#left').textContent = gone.length === rooms.length ? 'The whole house is dark. See you at payday.' : gone.length ? `No money left for the ${gone.join(', ')}. The light is off.` : low.length ? `The ${low.join(', ')} light is getting low.` : 'Every room is lit.';
  };
  $('#spend').addEventListener('input', e => spend(+e.target.value)); spend(12);
  const themes = $$('.themes button');
  for (const b of themes) b.addEventListener('click', () => { themes.forEach(o => o.setAttribute('aria-pressed', o === b)); const im = $('#theme'); im.src = `assets/baytna-${b.dataset.t}.webp`; im.alt = `Baytna home screen, ${b.textContent}`; });

  /* ---------- Games ---------- */
  const GAMES = [
    { n: 'How To Train Your AI', s: ['train-robot', 'train-drift', 'train-route', 'train-lab'], u: 'HowToTrainYourAI-Game', t: 'You lose your job to AI. Then your grandfather leaves you an old house, with a clumsy robot inside.', m: 'Teach it to walk, to save energy and to plan. How well you train it changes the story. Made in a team with Unity 6: I worked on the game UI, the dialogue screens, the house environment and the third mini-game.' },
    { n: 'Galaxy Strike', s: ['galaxy-strike-3', 'galaxy-strike-1', 'galaxy-strike-2'], u: 'galaxy-strike', t: 'A rail shooter with enemy waves and radio chatter.', m: 'The whole flight is directed on a Unity timeline. It began as a learning project and uses licensed art packs.' },
    { n: 'Royal Run', s: ['royal-run-1', 'royal-run-2'], u: 'royal-run', t: 'A king, a road that builds itself, and a clock.', m: 'Apples make him faster, and every barrel costs time. It began as a learning project and uses licensed art packs.' },
    { n: 'Rocket Boost', s: ['rocket-boost-1', 'rocket-boost-2'], u: 'rocket-boost', t: 'Three levels of thrust against gravity.', m: 'Touch nothing but the landing pad. It began as a learning project and uses licensed art packs.' }
  ];
  const shelf = $('#shelf'), bg = $('#bg'); let game = 0, pic = 0;
  shelf.innerHTML = GAMES.map((g, i) => `<button aria-pressed="${!i}"><img src="assets/${g.s[0]}.webp" alt="" loading="lazy">${g.n}</button>`).join('');
  function scene(first) {
    const g = GAMES[game], d = document.createElement('div'); d.style.backgroundImage = `url(assets/${g.s[pic]}.webp)`; bg.append(d);
    if (!calm) { if (!first) d.animate([{ clipPath: 'circle(0 at 20% 90%)' }, { clipPath: 'circle(150% at 20% 90%)' }], { duration: 900, easing: 'cubic-bezier(.4,0,.2,1)' }); d.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.09) translateX(-2%)' }], { duration: 14000, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' }); }
    setTimeout(() => { while (bg.children.length > 1 && bg.firstChild !== d) bg.firstChild.remove(); }, calm ? 0 : 950);
  }
  function choose(i, first) {
    game = i; pic = 0; const g = GAMES[i]; [...shelf.children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    $('#gname').textContent = g.n; $('#gtext').textContent = g.t; $('#gmore').textContent = g.m; $('#glink').href = 'https://github.com/AyaSheta13/' + g.u;
    scene(first); if (!first && !calm) { blow($('#gname')); Scarf.gust(.8); }
  }
  [...shelf.children].forEach((b, i) => b.addEventListener('click', () => { choose(i); if (innerWidth < 760) $('.play').scrollIntoView({ block: 'start' }); }));
  $('#gnext').addEventListener('click', () => { pic = (pic + 1) % GAMES[game].s.length; scene(); });
  choose(0, true);

  /* ---------- Ride the wind ---------- */
  const gc = $('#sky-game'), fly = $('#fly'), keys = {};
  let gg, GW, GH, tail, lights = [], sparks = [], aim, on = false, ends = 0, score = 0, len = 26, best = 0, gx = 0, prevT = 0;
  try { best = +localStorage.getItem('lights') || 0; } catch {} $('#best').textContent = best;
  const light = x => ({ x: x ?? GW + 30, y: 30 + Math.random() * (GH - 60), r: 5 + Math.random() * 4, p: Math.random() * 6, v: 70 + Math.random() * 90 });
  const gameSize = () => { gg = fit(gc); GW = gc.clientWidth; GH = gc.clientHeight; aim = { x: GW * .55, y: GH * .5 }; tail = Array.from({ length: 90 }, (_, i) => ({ x: GW * .55 - i * 7, y: GH * .5 })); lights = Array.from({ length: 11 }, () => light(Math.random() * GW)); };
  const steer = e => { const b = gc.getBoundingClientRect(); aim = { x: e.clientX - b.left, y: e.clientY - b.top }; };
  gc.addEventListener('pointermove', steer);
  const go = () => { on = true; score = 0; len = 26; ends = performance.now() + 30000; $('#score').textContent = 0; fly.textContent = 'Flying'; gc.focus({ preventScroll: true }); };
  fly.addEventListener('click', go); gc.addEventListener('pointerdown', e => { steer(e); if (!on) go(); });
  gc.addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) { e.preventDefault(); keys[e.key] = 1; if (!on) go(); } }); gc.addEventListener('keyup', e => { delete keys[e.key]; }); gc.addEventListener('blur', () => { for (const k in keys) delete keys[k]; });
  watch(gc, now => {
    if (!gg) return; const dt = Math.min(.05, (now - prevT) / 1000); prevT = now; if (calm && !on) { if (gc.still) return; gc.still = 1; }
    const k = 430 * dt; aim.x = clamp(aim.x + ((keys.ArrowRight || 0) - (keys.ArrowLeft || 0)) * k, 0, GW); aim.y = clamp(aim.y + ((keys.ArrowDown || 0) - (keys.ArrowUp || 0)) * k, 0, GH);
    if (!on) aim = { x: GW * (.55 + .2 * Math.sin(now / 1900)), y: GH * (.5 + .28 * Math.sin(now / 1100)) };
    gx += dt * 60;
    const q = gg.createLinearGradient(0, 0, 0, GH); q.addColorStop(0, '#0a1322'); q.addColorStop(.72, '#24405c'); q.addColorStop(1, '#5b6f86'); gg.fillStyle = q; gg.fillRect(0, 0, GW, GH);
    gg.fillStyle = '#f7ead0'; gg.beginPath(); gg.arc(GW * .82, GH * .2, GH * .07, 0, 7); gg.fill();
    [[.8, 26, .35, '#1a3049'], [.88, 18, .8, '#12233a']].forEach(([y, a, s, c]) => { gg.fillStyle = c; gg.beginPath(); gg.moveTo(0, GH); for (let x = 0; x <= GW + 12; x += 12) gg.lineTo(x, GH * y + Math.sin((x + gx * s) / 95) * a + Math.sin((x + gx * s) / 37) * a * .25); gg.lineTo(GW, GH); gg.fill(); });
    const h = tail[0]; h.x += (aim.x - h.x) * Math.min(1, dt * 6.5); h.y += (aim.y - h.y) * Math.min(1, dt * 6.5);
    for (let i = 1; i < tail.length; i++) { const a = tail[i - 1], b = tail[i]; b.x -= 75 * dt; b.y += Math.sin(now / 210 - i * .42) * .55; const d = Math.hypot(b.x - a.x, b.y - a.y) || 1; b.x = a.x + (b.x - a.x) / d * 7; b.y = a.y + (b.y - a.y) / d * 7; }
    for (let i = 0; i < lights.length; i++) {
      const l = lights[i]; l.x -= l.v * dt; l.p += dt * 4; const R = l.r + Math.sin(l.p);
      const w = gg.createRadialGradient(l.x, l.y, 0, l.x, l.y, R * 4.5); w.addColorStop(0, '#fff6d8'); w.addColorStop(.2, 'rgba(255,207,122,.85)'); w.addColorStop(1, 'rgba(255,207,122,0)'); gg.fillStyle = w; gg.beginPath(); gg.arc(l.x, l.y, R * 4.5, 0, 7); gg.fill();
      if (Math.hypot(l.x - h.x, l.y - h.y) < 32) { if (on) { $('#score').textContent = ++score; len = Math.min(tail.length, len + 2); } for (let j = 0; j < 9; j++) sparks.push({ x: l.x, y: l.y, vx: Math.random() * 200 - 100, vy: Math.random() * 200 - 100, t: .5 }); lights[i] = light(); } else if (l.x < -40) lights[i] = light();
    }
    const n = Math.round(len), half = i => 11 * Math.min(1, .45 + i / 7) * (.72 + .28 * Math.cos(i * .33 - now / 330));
    for (let i = n - 2; i >= 0; i--) { const a = tail[i], b = tail[i + 1], ang = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2, A = half(i), B = half(i + 1), c = Math.cos(ang), s = Math.sin(ang), lit = Math.sin(i * .33 - now / 330); gg.fillStyle = gg.strokeStyle = `hsl(350 ${72 + lit * 6}% ${35 + lit * 9 + (i % 2) * 2}%)`; gg.lineWidth = 1; gg.beginPath(); gg.moveTo(a.x + c * A, a.y + s * A); gg.lineTo(b.x + c * B, b.y + s * B); gg.lineTo(b.x - c * B, b.y - s * B); gg.lineTo(a.x - c * A, a.y - s * A); gg.closePath(); gg.fill(); gg.stroke(); }
    const e = tail[n - 1], f = tail[n - 3], ea = Math.atan2(e.y - f.y, e.x - f.x); gg.strokeStyle = '#a3132b'; gg.lineWidth = 2; for (let j = -3; j <= 3; j++) { gg.beginPath(); gg.moveTo(e.x - Math.sin(ea) * j * 3, e.y + Math.cos(ea) * j * 3); gg.lineTo(e.x - Math.sin(ea) * j * 4 + Math.cos(ea) * 14, e.y + Math.cos(ea) * j * 4 + Math.sin(ea) * 14); gg.stroke(); }
    sparks = sparks.filter(p => (p.t -= dt) > 0); for (const p of sparks) { p.x += p.vx * dt; p.y += p.vy * dt; gg.fillStyle = `rgba(255,225,160,${p.t * 2})`; gg.fillRect(p.x, p.y, 3, 3); }
    if (on) { const left = ends - now; gg.fillStyle = '#ffcf7a'; gg.fillRect(0, 0, GW * clamp(left / 30000), 6); if (left <= 0) { on = false; fly.textContent = 'Fly again'; if (score > best) { best = score; $('#best').textContent = best; try { localStorage.setItem('lights', best); } catch {} } } }
  });

  /* ---------- Wet paper ---------- */
  const pc = $('#paint'), about = $('#about'), INKS = [[163, 19, 43], [110, 137, 168], [214, 150, 110], [70, 60, 90]];
  let pg, ink = 0, from = null;
  function dab(x, y, r, c, a = .055) { for (let i = 0; i < 4; i++) { const X = x + (Math.random() - .5) * r, Y = y + (Math.random() - .5) * r, R = r * (.5 + Math.random() * .8), g = pg.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(.78, `rgba(${c},${a * 1.25})`); g.addColorStop(1, `rgba(${c},0)`); pg.fillStyle = g; pg.beginPath(); pg.arc(X, Y, R, 0, 7); pg.fill(); } }
  const wash = () => { pg = fit(pc); const W = pc.clientWidth, H = pc.clientHeight; [[.9, .26, 0], [.8, .36, 2], [.08, .82, 1], [.2, .9, 3]].forEach(([x, y, c]) => { for (let i = 0; i < 9; i++) dab(W * x + (Math.random() - .5) * 170, H * y + (Math.random() - .5) * 120, 70 + Math.random() * 70, INKS[c]); }); };
  about.addEventListener('pointermove', e => {
    if (!pg || e.pointerType !== 'mouse') return; const b = pc.getBoundingClientRect(), p = { x: e.clientX - b.left, y: e.clientY - b.top };
    if (!from) { from = p; ink = (ink + 1) % INKS.length; } const d = Math.hypot(p.x - from.x, p.y - from.y); if (d < 14) return;
    dab(p.x, p.y, 20 + Math.min(34, d * .5), INKS[ink], .05); from = p;
  });
  about.addEventListener('pointerleave', () => { from = null; }); $('#wash').addEventListener('click', wash);

  /* ---------- The letter ---------- */
  const MAIL = 'ayasheta959@gmail.com';
  $('#letter').addEventListener('submit', e => {
    e.preventDefault(); const d = new FormData(e.target), q = encodeURIComponent, topic = d.get('topic');
    const su = q(`About ${topic}, from ${d.get('name')}`), body = q(`Dear Aya,\r\n\r\n${d.get('text')}\r\n\r\n${d.get('name')}`);
    Scarf.gust(2);
    if (matchMedia('(pointer: coarse)').matches) location.href = `mailto:${MAIL}?subject=${su}&body=${body}`;
    else window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${MAIL}&su=${su}&body=${body}`, '_blank', 'noopener');
  });
  $('#copy').addEventListener('click', async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(MAIL); b.textContent = 'Copied'; } catch { b.textContent = 'Select it and copy'; } setTimeout(() => { b.textContent = 'Copy'; }, 2500); });

  /* ---------- Start ---------- */
  const scroll = () => { sky(); stroll(); spread(); };
  let w = 0;
  function layout() {
    measure(); Scarf.layout();
    if (innerWidth !== w) { w = innerWidth; wg = fit(wave); kg = fit(kc); gameSize(); wash(); }
    scroll();
  }
  let q = 0; addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; scroll(); }); }, { passive: true });
  let t; const again = () => { clearTimeout(t); t = setTimeout(layout, 120); };
  addEventListener('resize', again); addEventListener('load', layout); document.fonts?.ready.then(layout);
  new ResizeObserver(again).observe(document.body);
  layout();
}

/* Small learning apps: three toys */
{
  const q = s => document.querySelector(s), names = ['Rock', 'Paper', 'Scissors'];
  let you = 0, site = 0;
  q('#moves').onclick = e => {
    const m = e.target.dataset.m; if (m === undefined) return;
    const r = Math.floor(Math.random() * 3), d = (m - r + 3) % 3;
    if (d === 1) you++; if (d === 2) site++;
    q('#duel').textContent = `I chose ${names[r].toLowerCase()}.\n${['A tie', 'You win', 'I win'][d]}\n${you} : ${site}`;
  };
  const show = (phone, n) => {
    [...phone.children].forEach((im, i) => im.classList.toggle('on', i === n));
    if (phone.parentNode.matches('.caf')) for (const b of q('#sizes').children) { const on = +b.dataset.s === n; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
  };
  for (const phone of document.querySelectorAll('.mini')) phone.onclick = () => show(phone, ([...phone.children].findIndex(i => i.matches('.on')) + 1) % phone.children.length);
  q('#sizes').onclick = e => { if (e.target.dataset.s) show(q('.caf .mini'), +e.target.dataset.s); };
  const memo = q('#memo');
  try { memo.value = localStorage.getItem('memo') || ''; } catch {}
  memo.oninput = () => { try { localStorage.setItem('memo', memo.value); } catch {} };
}
