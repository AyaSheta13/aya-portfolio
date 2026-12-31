'use strict';
{
  const AR = document.documentElement.lang === 'ar', say = (en, ar) => AR ? ar : en;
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
    if (!h.children.length) h.innerHTML = text.split(' ').map(w => `<span class="w" aria-hidden="true">${(AR ? [w] : [...w]).map(c => `<span>${c}</span>`).join('')}</span>`).join(' ');
    const L = $$('.w span', h);
    L.forEach((s, i) => s.animate([{ transform: `translate(${90 + Math.random() * 160}px, ${Math.random() * 120 - 80}px) rotate(${Math.random() * 70 - 20}deg)`, opacity: 0 }, { transform: 'translate(-7px, 0) rotate(-3deg)', opacity: 1, offset: .72 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: i * Math.min(34, 750 / L.length), easing: 'cubic-bezier(.15,.75,.3,1)', fill: 'backwards' }));
  }
  if (!calm) for (const h of $$('main h2:not(#gname), #letter h2')) {
    if (h.children.length) continue;
    h.style.opacity = 0; once(h, () => { h.style.opacity = 1; blow(h); Scarf.gust(.5); }, '-12%');
  }

  /* ---------- WorkSim: swipe or tap through the day ---------- */
  const film = $('#film'), frames = $$('figure', film), stops = $$('#steps button'); let day = -1;
  const show = i => {
    if (i === day) return; day = i; const s = stops[i];
    frames.forEach((f, j) => f.classList.toggle('on', i === j)); stops.forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    $('#told b').textContent = s.textContent; $('#told span').textContent = s.dataset.t;
  };
  const goTo = i => { const f = frames[clamp(i, 0, frames.length - 1)]; film.scrollTo({ left: f.offsetLeft - (film.clientWidth - f.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); };
  film.addEventListener('scroll', () => { const c = film.scrollLeft + film.clientWidth / 2; show(frames.map((f, i) => [Math.abs(f.offsetLeft + f.offsetWidth / 2 - c), i]).sort((a, b) => a[0] - b[0])[0][1]); }, { passive: true });
  film.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); goTo(day + (AR ? -d : d)); } });
  stops.forEach((b, i) => b.addEventListener('click', () => goTo(i))); frames.forEach((f, i) => f.addEventListener('click', () => goTo(i)));
  show(0);

  /* ---------- PULSE: the visitor is the sensor ---------- */
  const rep = $('#rep'), wave = $('#wave'), repText = $('#reptext'), trail = [];
  let wg, level = .5, target = .5, up = false, reps = 0, driven = 0;
  const move = v => {
    target = clamp(v); driven = performance.now();
    if (!up && target > .74) up = true;
    else if (up && target < .28) {
      up = false; reps = reps >= 8 ? 1 : reps + 1; $('#reps').textContent = reps;
      if (!calm) $('#reps').animate([{ transform: 'scale(1.22) rotate(-4deg)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
      repText.textContent = reps === 8 ? say('Set done. That is how PULSE feels.', 'اكتملت المجموعة. هذا هو إحساس PULSE.') : say('Good. Again.', 'ممتاز. مرة أخرى.');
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

  /* ---------- Through my glasses ---------- */
  const look = $('#look'), real = $('#real'), specs = $('#specs'), LENS = [
    'M22 14H172Q184 14 183 28L174 96Q171 116 150 116H54Q32 116 28 96L12 28Q10 14 22 14Z', 'M228 14H378Q390 14 388 28L372 96Q368 116 346 116H250Q229 116 226 96L217 28Q216 14 228 14Z'].map(d => d.match(/[A-Z]|[\d.]+/g));
  let want = null, at = null, touched = false, seen = '';
  // The same lens outline, moved and scaled to where the glasses are
  const lens = (cmds, x, y, k) => { let up = '', flip = 0; return cmds.map(c => { if (/[A-Z]/.test(c)) { up = c; flip = 0; return c; } const isX = up === 'H' || !(flip++ % 2); return (isX ? x + c * k : y + c * k).toFixed(1); }).join(' '); };
  const wear = (x, y) => {
    const W = look.clientWidth, H = look.clientHeight, gw = innerWidth < 760 ? W * .8 : clamp(W * .38, 330, 560), k = gw / 400;
    x = clamp(x, 0, W); y = clamp(y, 0, H); const X = x - gw / 2, Y = y - 65 * k;
    look.style.setProperty('--gw', gw + 'px'); specs.style.transform = `translate(${X}px, ${Y}px)`;
    real.style.clipPath = `path("${LENS.map(l => lens(l, X, Y, k)).join(' ')}")`;
    const near = $$('img', real).map(i => [Math.hypot(Math.max(0, Math.abs(i.offsetLeft + i.offsetWidth / 2 - x) - i.offsetWidth / 2), Math.max(0, Math.abs(i.offsetTop + i.offsetHeight / 2 - y) - i.offsetHeight / 2)), i.dataset.n]).sort((a, b) => a[0] - b[0])[0][1];
    if (near !== seen && !look.matches('.all')) $('#seen').textContent = seen = near;
  };
  const aimAt = e => { const b = look.getBoundingClientRect(); touched = true; want = { x: e.clientX - b.left, y: e.clientY - b.top }; if (calm) wear(want.x, want.y); };
  look.addEventListener('pointermove', aimAt); look.addEventListener('pointerdown', aimAt);
  look.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); touched = true; want = { x: clamp((want || at).x + d[0] * 50, 0, look.clientWidth), y: clamp((want || at).y + d[1] * 50, 0, look.clientHeight) }; if (calm) { at = want; wear(want.x, want.y); } });
  $('#off').addEventListener('click', e => { const on = look.classList.toggle('all'); e.target.setAttribute('aria-pressed', on); e.target.textContent = on ? say('Back to the glasses', 'العودة إلى النظارة') : say('Show it all', 'عرض الكل'); $('#seen').textContent = on ? say('WorkSim, PULSE and Baytna', 'WorkSim وPULSE وبيتنا') : seen; });
  const rest = () => { const W = look.clientWidth, H = look.clientHeight; at = want = { x: W * .3, y: H * .5 }; wear(at.x, at.y); };
  if (!calm) watch(look, t => {
    if (!at) return; if (!touched) want = { x: look.clientWidth * (.5 + .36 * Math.sin(t / 3800 - .6)), y: look.clientHeight * (.5 + .14 * Math.sin(t / 2300)) };
    at = { x: mix(at.x, want.x, .16), y: mix(at.y, want.y, .16) }; wear(at.x, at.y);
  });

  /* ---------- Baytna: spend, and the lights go down ---------- */
  const rooms = $$('.room');
  const spend = v => {
    let low = [], gone = [];
    for (const r of rooms) {
      const left = clamp(1 - v / 100 * r.dataset.r), b = +r.dataset.b, name = $('b', r).textContent.toLowerCase();
      r.style.setProperty('--l', left < .02 ? 0 : (.22 + .78 * left ** .7).toFixed(3));
      $('span', r).textContent = left < .02 ? say('Empty', 'انتهت') : say('', 'الباقي ') + (Math.round(left * b / 50) * 50).toLocaleString('en') + say(' left', '');
      if (left < .02) gone.push(name); else if (left < .3) low.push(name);
    }
    $('#left').textContent = AR ? (gone.length === rooms.length ? 'البيت كله مظلم. الموعد يوم القبض.' : gone.length ? `انتهت ميزانية ${gone.join(' و')}، وانطفأ النور.` : low.length ? `النور يخفت في ${low.join(' و')}.` : 'كل الغرف مضاءة.') : gone.length === rooms.length ? 'The whole house is dark. See you at payday.' : gone.length ? `No money left for the ${gone.join(', ')}. The light is off.` : low.length ? `The ${low.join(', ')} light is getting low.` : 'Every room is lit.';
  };
  $('#spend').addEventListener('input', e => spend(+e.target.value)); spend(12);
  const themes = $$('.themes button');
  for (const b of themes) b.addEventListener('click', () => { themes.forEach(o => o.setAttribute('aria-pressed', o === b)); const im = $('#theme'); im.src = `assets/baytna-${b.dataset.t}.webp`; im.alt = say('Baytna home screen, ', 'الشاشة الرئيسية في بيتنا، ') + b.textContent; });

  /* ---------- Games: four small screens ---------- */
  const big = $('#big'), bigv = $('#bigv'), tvs = $$('.screen video');
  const onAir = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !calm) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: .3 });
  tvs.forEach(v => onAir.observe(v));
  for (const b of $$('.screen')) b.addEventListener('click', () => { const v = $('video', b); bigv.src = v.src; bigv.poster = v.poster; big.showModal(); bigv.play().catch(() => {}); });
  $('#shut').addEventListener('click', () => big.close()); big.addEventListener('click', e => { if (e.target === big) big.close(); }); big.addEventListener('close', () => { bigv.pause(); });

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
    const su = q(say(`About ${topic}, from ${d.get('name')}`, `بخصوص: ${topic}، من ${d.get('name')}`)), body = q(`${say('Dear Aya,', 'عزيزتي آية،')}\r\n\r\n${d.get('text')}\r\n\r\n${d.get('name')}`);
    Scarf.gust(2);
    if (matchMedia('(pointer: coarse)').matches) location.href = `mailto:${MAIL}?subject=${su}&body=${body}`;
    else window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${MAIL}&su=${su}&body=${body}`, '_blank', 'noopener');
  });
  $('#copy').addEventListener('click', async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(MAIL); b.textContent = say('Copied', 'تم النسخ'); } catch { b.textContent = say('Select it and copy', 'النسخ يدويًا من العنوان'); } setTimeout(() => { b.textContent = say('Copy', 'نسخ'); }, 2500); });

  /* ---------- Start ---------- */
  const scroll = () => { sky(); spread(); };
  let w = 0;
  function layout() {
    measure(); Scarf.layout();
    if (innerWidth !== w) { w = innerWidth; wg = fit(wave); kg = fit(kc); rest(); wash(); }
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
  const q = s => document.querySelector(s), AR = document.documentElement.lang === 'ar', names = AR ? ['الحجر', 'الورقة', 'المقص'] : ['Rock', 'Paper', 'Scissors'];
  let you = 0, site = 0;
  q('#moves').onclick = e => {
    const m = e.target.dataset.m; if (m === undefined) return;
    const r = Math.floor(Math.random() * 3), d = (m - r + 3) % 3;
    if (d === 1) you++; if (d === 2) site++;
    q('#duel').textContent = AR ? `اخترتُ ${names[r]}\n${['تعادل', 'الفوز لك', 'الفوز لي'][d]}\nأنت ${you}، أنا ${site}` : `I chose ${names[r].toLowerCase()}.\n${['A tie', 'You win', 'I win'][d]}\n${you} : ${site}`;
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
