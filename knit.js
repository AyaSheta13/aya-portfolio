'use strict';
{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const DPR = Math.min(devicePixelRatio || 1, 2);

  /* ---------- One stitch ----------
     A knit stitch is a V: two leaves of yarn, lit from the left.
     Each colour is drawn once and then stamped. */
  const stamps = new Map();
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const css = (c, k) => `rgb(${c.map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join()})`;

  function stamp(c, w, h) {
    const key = c.join() + '|' + w + '|' + h;
    let s = stamps.get(key);
    if (s) return s;
    if (stamps.size > 6000) stamps.clear();
    s = document.createElement('canvas');
    s.width = Math.ceil(w); s.height = Math.ceil(h * 1.5);
    const g = s.getContext('2d'), H = h * 1.45;
    const leaf = (dir, k) => {
      const x0 = dir < 0 ? w * .04 : w * .96, mid = w / 2;
      g.fillStyle = css(c, k);
      g.beginPath();
      g.moveTo(x0, 0);
      g.bezierCurveTo(mid - dir * -w * .12, H * .1, mid, H * .5, mid, H);
      g.bezierCurveTo(mid + dir * w * .2, H * .92, x0, H * .62, x0, 0);
      g.fill();
    };
    g.fillStyle = css(c, .62); g.fillRect(0, 0, s.width, h);
    leaf(-1, 1.1); leaf(1, .9);
    stamps.set(key, s);
    return s;
  }

  const fit = (cv, w, h) => {
    cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
    return cv.getContext('2d');
  };

  /* ---------- Knitting charts, one letter per stitch ---------- */
  const YARN = {
    r: '#c8203a', w: '#fff4ee', k: '#1c0a10', o: '#ff5f3a', y: '#ffc93c', p: '#d57bea',
    b: '#6fa8ff', n: '#151f4d', c: '#5fe3e6', s: '#35405a', t: '#c98a4b', g: '#58c9a5', d: '#0c3038', u: '#6d2b82', a: '#aab3c4'
  };
  const CHART = {
    office: { ground: 's', rows: ['...........', '.ttttttttt.', '.tbbbtbbbt.', '.tbbbtbbbt.', '.ttttttttt.', '.twwwwwwwt.', '.twkkkkkwt.', '.twkyykkwt.', '.twkkkkkwt.', '.ttttttttt.', '...........'] },
    bolt: { ground: 'k', rows: ['...........', '......oo...', '.....oo....', '....ooo....', '...ooo.....', '..ooooooo..', '.....ooo...', '....ooo....', '....oo.....', '...oo......', '...........'] },
    popcorn: { ground: 'u', rows: ['...........', '...yww.w...', '..wywwyww..', '.wwwywwwyw.', '.wywwwywww.', '.rwrwrwrwr.', '.rwrwrwrwr.', '..rwrwrwr..', '..rwrwrwr..', '..rwrwrwr..', '...........'] },
    house: { ground: 'n', rows: ['.....w.....', '....www....', '...wwwww...', '..wwwwwww..', '.wwwwwwwww.', '.wyywwppww.', '.wyywwppww.', '.wwwwwwwww.', '.wbbwwyyww.', '.wbbwwyyww.', '.wwwwwyyww.'] },
    robot: { ground: 'd', rows: ['.a.......a.', '..a.....a..', '..wwwwwww..', '.wwwwwwwww.', 'awkkkkkkkwa', 'awkckkkckwa', 'awkckkkckwa', '.wkkkkkkkw.', '..wwwwwww..', '...aaaaa...', '..ww...ww..'] },
    ship: { ground: 'n', rows: ['..y........', '.....b...y.', '.....b.....', '....bbb....', '....bwb....', '.y..bwb....', '...bbbbb...', '..bbbbbbb..', '.bbb.b.bbb.', '....o.o..y.', '...........'] },
    crown: { ground: 'r', rows: ['...........', '...........', '.y...y...y.', '.y..yyy..y.', '.yy.yyy.yy.', '.yyyyyyyyy.', '.yybyyybyy.', '.yyyyyyyyy.', '.wwwwwwwww.', '...........', '...........'] },
    rocket: { ground: 'd', rows: ['.....r.....', '....rrr....', '....www....', '...wwwww...', '...wbbbw...', '...wbbbw...', '...wwwww...', '..rwwwwwr..', '..rrwwwrr..', '....yoy....', '.....y.....'] },
    heart: { ground: 'w', rows: ['...........', '..rr...rr..', '.rrrr.rrrr.', '.rrrrrrrrr.', '.rrrrrrrrr.', '..rrrrrrr..', '...rrrrr...', '....rrr....', '.....r.....', '...........', '...........'] }
  };
  const colour = (chart, x, y, ground) => {
    const ch = (chart.rows[y] || '')[x] || '.';
    return hex(YARN[ch === '.' ? ground || chart.ground : ch]);
  };

  /* ---------- Swatches beside each title ---------- */
  function drawSwatch(cv, upto = 1) {
    if (!cv.clientWidth) return;
    const chart = CHART[cv.dataset.motif], size = cv.clientWidth, n = 11;
    const g = fit(cv, size, size), half = cv.classList.contains('half');
    const w = size * DPR / (n + 2), h = w * .93;
    const from = half ? 5 : 0;                       // Baytna is only half knitted
    for (let y = 0; y < n + 2; y++) for (let x = 0; x < n + 2; x++) {
      if (y - 1 < from && half) continue;
      if (y * (n + 2) + x > upto * (n + 2) ** 2) return;
      const edge = x === 0 || y === 0 || x === n + 1 || y === n + 1;
      const c = edge ? hex(YARN[chart.ground]).map(v => v * .8 + 26) : colour(chart, x - 1, y - 1);
      g.drawImage(stamp(c.map(Math.round), Math.ceil(w), Math.ceil(h)), Math.floor(x * w), Math.floor(y * h));
    }
    if (!half) return;
    // The part still to come: dotted outline, needle and a loose strand.
    const top = (from + 1) * h;
    g.fillStyle = 'rgba(21,31,77,.3)';
    for (let y = 0; y < from; y++) for (let x = 0; x < n; x++) if (chart.rows[y][x] !== '.') {
      g.beginPath(); g.arc((x + 1.5) * w, (y + 1.5) * h, w * .17, 0, 7); g.fill();
    }
    g.lineCap = 'round'; g.lineWidth = w * .55; g.strokeStyle = '#c98a4b';
    g.beginPath(); g.moveTo(w * .4, top + h * .2); g.lineTo(size * DPR - w * .6, top - h * .35); g.stroke();
    g.fillStyle = '#a5122a'; g.beginPath(); g.arc(size * DPR - w * .75, top - h * .35, w * .62, 0, 7); g.fill();
  }

  /* ---------- Hero: name and portrait, knitted ---------- */
  const hero = $('.hero'), knit = $('#knit'), photo = $('#photo');
  let H = null;

  function buildHero() {
    const W = hero.clientWidth, V = hero.clientHeight, small = W < 760;
    const cw = small ? 6.5 : Math.max(8, Math.min(11, W / 140));
    const w = Math.ceil(cw * DPR), h = Math.ceil(cw * .86 * DPR);
    const g = fit(knit, W, V);
    const cols = Math.ceil(knit.width / w), rows = Math.ceil(knit.height / h);

    // Where the portrait sits
    const S = Math.floor(small ? Math.min(W * .94, V * .5) : Math.min(V * .84, W * .46, 720));
    const px = small ? (W - S) / 2 : W - S - W * .045, py = small ? 104 : (V - S) / 2 + 24;
    Object.assign(photo.style, { left: px + 'px', top: py + 'px', width: S + 'px', height: S + 'px' });

    const pc = document.createElement('canvas'); pc.width = cols; pc.height = rows;
    const p = pc.getContext('2d', { willReadFrequently: true });
    p.imageSmoothingQuality = 'high';
    const kx = DPR / w, ky = DPR / h;
    p.drawImage(photo, px * kx, py * ky, S * kx, S * ky);
    const pix = p.getImageData(0, 0, cols, rows).data;

    // The name, set in type and then read back as stitches
    const tc = document.createElement('canvas'); tc.width = cols; tc.height = rows;
    const t = tc.getContext('2d', { willReadFrequently: true });
    t.fillStyle = '#fff'; t.textBaseline = 'middle'; t.direction = 'rtl';
    const fs = small ? cols * .4 : Math.min(cols * .25, rows * .48);
    t.font = `800 ${fs}px "Baloo Bhaijaan 2", Tahoma, sans-serif`;
    t.textAlign = 'center';
    t.save(); t.translate(small ? cols * .5 : (px * kx) * .52, small ? (py + S) * ky - fs * .02 : rows * .35);
    t.scale(1, .86 ** -1 * .9); t.fillText('آية', 0, 0); t.restore();
    const txt = t.getImageData(0, 0, cols, rows).data;

    const cells = new Array(cols * rows);
    const wool = hex('#fff4ee');
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = y * cols + x, n = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1, r = Math.abs(n);
      const k = .93 + r * .12;
      let c = [165 * k, 18 * k + 4, 42 * k];
      const X = x * w / DPR, Y = y * h / DPR;
      const edge = Math.min(X - px, px + S - X, Y - py, py + S - Y) / S;
      let clear = false;                              // inside: the photo itself
      if (edge > 0 && r < edge * 14) {
        const q = v => Math.round(v / 10) * 10;
        c = [q(pix[i * 4] * 1.06), q(pix[i * 4 + 1] * 1.04), q(pix[i * 4 + 2] * 1.04)];
        clear = edge > .045 + r * .06;
      }
      if (txt[i * 4 + 3] > 120) { c = wool.map(v => v * (.96 + r * .04)); clear = false; }
      cells[i] = { c: c.map(Math.round), clear, yarn: 0 };
    }
    H = { g, w, h, cols, rows, cells, W, V, built: rows };
    if (calm.matches || introDone) { paint(0, 0, cols, rows); photo.style.opacity = 1; return; }
    introDone = true; intro();
  }

  let introDone = false;
  function intro() {
    const me = H, needle = $('#needle'), T = 1700;
    H.built = 0; H.cells.forEach(s => { s.yarn = 1; });
    photo.style.opacity = 0; needle.hidden = false;
    let t0 = 0, done = 0;
    const row = now => {
      if (H !== me) { needle.hidden = true; photo.style.opacity = 1; return; }
      t0 ||= now;
      const k = Math.min(1, (now - t0) / T), to = Math.ceil(k * me.rows);
      if (to > done) { me.built = to; paint(0, done, me.cols, to + 1); done = to; }
      needle.style.transform = `translate(${Math.sin(now / 90) * 26}px, ${to * me.h / DPR}px) rotate(-1.5deg)`;
      if (k < 1) { requestAnimationFrame(row); return; }
      needle.hidden = true; photo.style.opacity = 1;
      // The stitches let go from the middle outwards
      const b = photo.getBoundingClientRect(), o = knit.getBoundingClientRect();
      const cx = (b.left - o.left + b.width / 2) * DPR / me.w, cy = (b.top - o.top + b.height * .45) * DPR / me.h, R = b.width * .7 * DPR / me.w;
      me.cells.forEach((s, i) => {
        s.yarn = 0;
        if (!s.clear) return;
        s.yarn = .3 + Math.hypot(i % me.cols - cx, (i / me.cols | 0) - cy) / R * 1.1 + Math.random() * .22; open.add(i);
      });
      if (!pulling) { pulling = true; last = now; requestAnimationFrame(mend); }
    };
    requestAnimationFrame(row);
  }

  function paint(x0, y0, x1, y1) {
    const { g, w, h, cols, rows, cells } = H;
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(cols, x1); y1 = Math.min(rows, H.built, y1);
    g.save(); g.beginPath(); g.rect(x0 * w, y0 * h, (x1 - x0) * w, (y1 - y0) * h); g.clip();
    g.clearRect(x0 * w, y0 * h, (x1 - x0) * w, (y1 - y0) * h);
    for (let y = Math.max(0, y0 - 1); y < y1; y++) for (let x = x0; x < x1; x++) {
      const s = cells[y * cols + x];
      if (s.clear && s.yarn <= 0) continue;
      g.drawImage(stamp(s.c, w, h), x * w, y * h);
    }
    g.restore();
  }

  // The photo is clear; the pointer knits it, then the stitches slip off again.
  const open = new Set();
  let pulling = false;
  function pull(e) {
    if (!H || H.built < H.rows) return;
    const b = knit.getBoundingClientRect();
    const cx = (e.clientX - b.left) * DPR / H.w, cy = (e.clientY - b.top) * DPR / H.h, R = H.W < 760 ? 7 : 9;
    for (let y = Math.floor(cy - R); y <= cy + R; y++) for (let x = Math.floor(cx - R); x <= cx + R; x++) {
      if (x < 0 || y < 0 || x >= H.cols || y >= H.rows) continue;
      const i = y * H.cols + x, s = H.cells[i], d = Math.hypot(x - cx, y - cy);
      if (d < R && s.clear) { s.fresh ||= s.yarn <= 0; s.yarn = .5 + (1 - d / R) * 1.2; open.add(i); }
    }
    if (open.size && !pulling) { pulling = true; last = performance.now(); requestAnimationFrame(mend); }
  }
  function restitch(i) {
    const { g, w, h, cols, cells } = H, x = (i % cols) * w, y = (i / cols | 0) * h;
    const on = s => s && !(s.clear && s.yarn <= 0), draw = (s, Y) => { if (on(s)) g.drawImage(stamp(s.c, w, h), x, Y); };
    g.clearRect(x, y, w, h);
    if (!on(cells[i + cols])) g.clearRect(x, y + h, w, h);   // the tip that hung below
    if (on(cells[i])) draw(cells[i], y); else draw(cells[i - cols], y - h);
    draw(cells[i + cols], y + h);
  }
  let last = 0;
  function mend(now) {
    const dt = Math.min(.5, (now - last) / 1000); last = now;
    const changed = [];                    // only these are redrawn, never the whole piece
    for (const i of open) {
      const s = H.cells[i];
      if (!s) { open.delete(i); continue; }
      if (s.fresh) { s.fresh = false; changed.push(i); }
      s.yarn -= dt * .9;
      if (s.yarn <= 0) { s.yarn = 0; open.delete(i); changed.push(i); }
    }
    for (const i of changed) restitch(i);
    if (open.size) requestAnimationFrame(mend); else pulling = false;
  }
  hero.addEventListener('pointermove', pull);
  hero.addEventListener('pointerdown', pull);

  /* ---------- The scarf: grows one row at a time as you scroll ---------- */
  const scarf = $('#scarf'), COLS = 13;
  let marks = [], sg = null, sw = 0, sh = 0;
  function buildScarf() {
    const W = scarf.clientWidth;
    if (!W) { sg = null; return; }
    sg = fit(scarf, W, innerHeight);
    sw = Math.ceil(W * DPR / COLS); sh = Math.ceil(sw * .9);
    marks = $$('.patch').map(p => ({ row: Math.round((p.offsetTop + 90) * DPR / sh), chart: CHART[p.dataset.motif] }));
    drawScarf();
  }
  function drawScarf() {
    if (!sg) return;
    const top = scrollY * DPR, view = scarf.height;
    const first = Math.floor(top / sh), end = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const tip = Math.floor((top + view * (.5 + end * .5)) / sh);
    sg.clearRect(0, 0, scarf.width, view);
    for (let r = first - 1; r <= Math.min(tip, first + view / sh + 1); r++) {
      const m = marks.find(m => r >= m.row && r < m.row + 11);
      const stripe = marks.some(m => r === m.row - 2 || r === m.row + 12);
      for (let x = 0; x < COLS; x++) {
        let c = hex(stripe ? YARN.w : (r % 2 ? '#a91730' : '#b21c36'));
        if (m && x > 0 && x < COLS - 1) {
          const ch = m.chart.rows[r - m.row][x - 1];
          if (ch !== '.') c = hex(YARN[ch]);
        }
        sg.drawImage(stamp(c, sw, sh), x * sw, r * sh - top);
      }
    }
    if (end < .985) {
      const y = tip * sh - top + sh, w = scarf.width;
      sg.lineCap = 'round'; sg.lineWidth = 7 * DPR; sg.strokeStyle = '#d9a066';
      sg.beginPath(); sg.moveTo(3 * DPR, y + 7 * DPR); sg.lineTo(w - 12 * DPR, y - 3 * DPR); sg.stroke();
      sg.fillStyle = '#1c0a10'; sg.beginPath(); sg.arc(w - 10 * DPR, y - 3 * DPR, 8 * DPR, 0, 7); sg.fill();
    }
  }
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { ticking = false; drawScarf(); });
  }, { passive: true });

  /* ---------- The knitted game ---------- */
  const cv = $('#game'), scoreEl = $('#score'), bestEl = $('#best'), play = $('#play');
  const GW = 56, GH = 32;
  const ROCKET = ['.r...', 'orww.', 'yowbw', 'orww.', '.r...'];
  const C = { sky: hex('#0f3f49'), sky2: hex('#0d3841'), wall: hex('#c8203a'), wall2: hex('#fff4ee'), star: hex('#5fe3e6') };
  let gg = null, gw = 0, gh = 0, st = null, held = false, best = 0;
  try { best = +localStorage.getItem('best') || 0; } catch {}
  bestEl.textContent = best;

  const fresh = () => ({ y: 13, v: 0, t: 0, score: 0, walls: [], next: 26, alive: false, over: false });
  function sizeGame() {
    if (!cv.clientWidth) return;           // the game is not on the screen yet
    gg = fit(cv, cv.clientWidth, cv.clientWidth / 2);
    gw = Math.ceil(cv.width / GW); gh = Math.ceil(cv.height / GH);
    drawGame();
  }
  function drawGame() {
    if (!gg) return;
    const ox = Math.floor(st.t), ry = Math.round(st.y);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      const X = x + ox;
      let c = (X * 7 + y * 13) % 97 === 0 ? C.star : (y % 2 ? C.sky : C.sky2);
      const wall = st.walls.find(o => X >= o.x && X < o.x + 5);
      if (wall && (y < wall.gap || y >= wall.gap + wall.size)) {
        const lip = y === wall.gap - 1 || y === wall.gap + wall.size;
        c = lip || (X - wall.x + y) % 4 === 0 ? C.wall2 : C.wall;
      }
      const ch = x >= 8 && x < 13 && y >= ry && y < ry + 5 ? ROCKET[y - ry][x - 8] : '.';
      if (ch !== '.' && !(ch === 'y' && !held)) c = hex(YARN[ch]);
      if (st.over && ch !== '.') c = hex(YARN.k);
      gg.drawImage(stamp(c, gw, gh), Math.floor(x * cv.width / GW), Math.floor(y * cv.height / GH));
    }
  }
  function step(dt) {
    const speed = 13 + Math.min(12, st.score * .7);
    st.t += speed * dt;
    st.v += (held ? -46 : 34) * dt;
    st.v = Math.max(-17, Math.min(19, st.v));
    st.y += st.v * dt;
    if (st.t + GW > st.next) {
      const size = Math.max(10, 15 - Math.floor(st.score / 4));
      st.walls.push({ x: Math.floor(st.next + 4), size, gap: 3 + Math.floor(Math.random() * (GH - size - 6)) });
      st.next += 24;
    }
    const nose = Math.floor(st.t) + 8, ry = Math.round(st.y);
    for (const w of st.walls) {
      if (!w.done && w.x + 5 < nose) { w.done = true; scoreEl.textContent = ++st.score; }
      if (nose + 4 >= w.x && nose < w.x + 5 && (ry + 1 < w.gap || ry + 3 >= w.gap + w.size)) end();
    }
    st.walls = st.walls.filter(w => w.x + 5 > st.t);
    if (st.y < -1 || st.y > GH - 4) end();
  }
  function end() {
    if (!st.alive) return;
    st.alive = false; st.over = true; held = false; play.textContent = 'Play again';
    if (st.score > best) { best = st.score; bestEl.textContent = best; try { localStorage.setItem('best', best); } catch {} }
  }
  let prev = 0;
  function loop(now) {
    const dt = Math.min(.04, (now - prev) / 1000); prev = now;
    if (document.hidden) { requestAnimationFrame(loop); return; }
    step(dt); drawGame();
    if (st.alive) requestAnimationFrame(loop);
  }
  function start() {
    if (st.alive) return;
    st = fresh(); st.alive = true; scoreEl.textContent = 0; play.textContent = 'Flying';
    cv.focus({ preventScroll: true }); prev = performance.now(); requestAnimationFrame(loop);
  }
  play.addEventListener('click', start);
  cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); if (!st.alive) start(); held = true; });
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { held = false; });
  const lift = e => e.code === 'Space' || e.code === 'ArrowUp';
  cv.addEventListener('keydown', e => { if (!lift(e)) return; e.preventDefault(); if (!st.alive && !e.repeat) start(); held = true; });
  cv.addEventListener('keyup', e => { if (lift(e)) held = false; });
  cv.addEventListener('blur', () => { held = false; });

  // A still from mid-flight, so the board is never empty
  st = fresh(); st.t = 4; st.walls = [{ x: 28, gap: 9, size: 14 }, { x: 52, gap: 4, size: 14 }];

  /* ---------- Small controls ---------- */
  const press = (all, one) => all.forEach(o => o.setAttribute('aria-pressed', o === one));
  const show = (link, name, alt) => {
    const img = $('img', link);
    link.href = img.src = `assets/${name}.webp`; img.alt = alt;
  };
  const stops = $$('.stops button');
  const walker = $('#walker'), day = $('#dayshot');
  const PERSON = ['..kkk..', '.kkkkk.', '.kttt k'.replace(' ', '.'), '..ttt..', '.rrrrr.', 'trrrrrt', '..nnn..', '..n.n..', '..k.k..'];
  function drawWalker() {
    const g = fit(walker, 35, 45), w = 5 * DPR;
    PERSON.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') g.drawImage(stamp(hex(YARN[ch]), Math.ceil(w), Math.ceil(w)), Math.floor(x * w), Math.floor(y * w)); }));
  }
  function goTo(b) {
    press(stops, b);
    walker.style.top = b.offsetParent.offsetTop + b.offsetTop + 4 + 'px';
    if (calm.matches) { show(day, b.dataset.shot, b.dataset.alt); return; }
    for (const [side, dir] of [['::before', -1], ['::after', 1]]) day.animate(
      [{ transform: `translateX(${dir * 101}%)` }, { transform: 'none', offset: .35 }, { transform: 'none', offset: .5 }, { transform: `translateX(${dir * 101}%)` }],
      { duration: 1000, easing: 'ease-in-out', pseudoElement: side });
    setTimeout(() => { if (b.getAttribute('aria-pressed') === 'true') show(day, b.dataset.shot, b.dataset.alt); }, 400);
  }
  let tour = 0;
  const stopTour = () => { clearInterval(tour); tour = 0; };
  for (const b of stops) b.addEventListener('click', () => { stopTour(); goTo(b); });
  for (const n of ['pointerover', 'focusin']) $('.day').addEventListener(n, stopTour);
  const seg = $$('.seg button');
  for (const b of seg) b.addEventListener('click', () => { press(seg, b); show($('#house'), 'baytna-' + b.dataset.src, b.dataset.alt); });

  /* ---------- The phone ---------- */
  const APPS = {
    pulse: { name: 'PULSE', shots: ['welcome', 'home', 'workout', 'active', 'sensor'] },
    popcorn: { name: 'Popcorn Time', shots: ['welcome', 'discover', 'trailers', 'favorites'] }
  };
  const app = $('#appscreen'), launcher = $('#homescreen'), count = $('#count');
  let running = null, at = 0;
  const slide = dir => { if (!calm.matches) app.firstElementChild.animate([{ transform: `translateX(${dir * 100}%)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
  function view() {
    app.hidden = !running; launcher.hidden = !!running;
    if (!running) { count.textContent = 'Home'; return; }
    const a = APPS[running], img = $('img', app);
    img.src = `assets/${running}-${a.shots[at]}.webp`;
    img.alt = `${a.name}, ${a.shots[at]} screen. Tap for the next one.`;
    count.textContent = `${at + 1} of ${a.shots.length}`;
  }
  for (const b of $$('[data-open]')) b.addEventListener('click', () => {
    running = b.dataset.open; at = 0; view();
    if (!calm.matches) {
      const from = running === 'pulse' ? '18% 86%' : '50% 86%';
      app.animate([{ clipPath: `circle(5% at ${from})` }, { clipPath: `circle(150% at ${from})` }], { duration: 520, easing: 'cubic-bezier(.3,.1,.2,1)' });
    }
    $('#device').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
  });
  app.addEventListener('click', () => { at = (at + 1) % APPS[running].shots.length; view(); slide(1); });
  $('#back').addEventListener('click', () => { if (at > 0) { at--; view(); slide(-1); } else { running = null; view(); } });
  $('#home').addEventListener('click', () => { running = null; at = 0; view(); });
  const bench = $('.bench'), device = $('#device');
  if (matchMedia('(hover: hover)').matches && !calm.matches) {
    bench.addEventListener('pointermove', e => {
      const b = device.getBoundingClientRect(), k = (v, m) => Math.max(-m, Math.min(m, v));
      device.style.transform = `perspective(900px) rotateY(${k((e.clientX - b.left - b.width / 2) / 28, 16)}deg) rotateX(${k((b.top + b.height / 2 - e.clientY) / 40, 9)}deg)`;
    });
    bench.addEventListener('pointerleave', () => { device.style.transform = ''; });
  }
  const tick = () => { const d = new Date(); $('#clock').textContent = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
  tick(); setInterval(tick, 20000);

  /* ---------- The design table: drag with a mouse ---------- */
  for (const f of $$('.frame, .note')) f.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button) return;
    e.preventDefault(); f.setPointerCapture(e.pointerId); f.classList.add('held');
    const board = $('#board'), x = e.clientX - f.offsetLeft, y = e.clientY - f.offsetTop;
    const move = m => {
      f.style.left = Math.max(0, Math.min(board.clientWidth - f.offsetWidth, m.clientX - x)) + 'px';
      f.style.top = Math.max(0, Math.min(board.clientHeight - 60, m.clientY - y)) + 'px';
    };
    const stop = () => { f.classList.remove('held'); f.removeEventListener('pointermove', move); };
    f.addEventListener('pointermove', move);
    f.addEventListener('lostpointercapture', stop, { once: true });
  });

  /* ---------- Cartridges ---------- */
  const carts = $$('.cart'), tv = $('#tvimg');
  let cart = carts[0], pic = 0;
  function insert(c, n = 0) {
    cart = c; press(carts, c);
    const shots = (c.dataset.shots || '').split(',').filter(Boolean), knitted = !shots.length;
    if (!knitted) end();
    tv.hidden = knitted; cv.hidden = !knitted; play.hidden = !knitted; $('#scores').hidden = !knitted;
    $('.pics').hidden = $('#tvlink').hidden = knitted;
    $('#tvtext').textContent = c.dataset.text;
    if (knitted) { sizeGame(); return; }
    pic = (n + shots.length) % shots.length;
    tv.src = `assets/${shots[pic]}.webp`;
    tv.alt = `${c.textContent.trim()}, picture ${pic + 1} of ${shots.length}`;
    $('#tvlink').href = c.dataset.link;
  }
  function load(c) {
    if (calm.matches || c === cart) { insert(c); return; }
    const a = $('.swatch', c).getBoundingClientRect(), b = $('.tv').getBoundingClientRect(), fly = $('.swatch', c).cloneNode();
    fly.getContext('2d').drawImage($('.swatch', c), 0, 0);
    fly.className = 'fly'; Object.assign(fly.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    document.body.append(fly);
    const x = b.left + b.width / 2 - a.left - a.width / 2, y = b.top + b.height / 2 - a.top - a.height / 2;
    fly.animate([{ transform: 'none' }, { transform: `translate(${x * .5}px, ${y - 90}px) rotate(200deg) scale(1.5)`, offset: .6 }, { transform: `translate(${x}px, ${y}px) rotate(360deg) scale(.2)` }], { duration: 560, easing: 'ease-in-out' }).onfinish = () => {
      fly.remove(); insert(c);
      (tv.hidden ? cv : tv).animate([{ clipPath: 'inset(49.5% 0)', filter: 'brightness(9)' }, { clipPath: 'inset(49% 0)', filter: 'brightness(5)', offset: .3 }, { clipPath: 'inset(0)', filter: 'none' }], { duration: 480, easing: 'ease-out' });
    };
  }
  for (const c of carts) c.addEventListener('click', () => { load(c); $('.console').scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); });
  $('#prev').addEventListener('click', () => insert(cart, pic - 1));
  $('#next').addEventListener('click', () => insert(cart, pic + 1));

  /* ---------- The postcard: finishes in the visitor's own Gmail ---------- */
  const MAIL = 'ayasheta959@gmail.com';
  $('#letter').addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(e.target), q = encodeURIComponent;
    const su = q(`${d.get('topic')}, from ${d.get('name')}`), body = q(`Hi Aya,\r\n\r\n${d.get('text')}\r\n\r\n${d.get('name')}`);
    // Phones hand the message to the mail app; computers open Gmail in a tab.
    if (matchMedia('(pointer: coarse)').matches) location.href = `mailto:${MAIL}?subject=${su}&body=${body}`;
    if (!calm.matches) $('.post').animate([{ transform: 'none' }, { transform: 'translateY(20px) scale(.96) rotate(-2deg)', offset: .3 }, { transform: 'translate(60vw, -70vh) scale(.2) rotate(24deg)', offset: .8 }, { transform: 'translate(60vw, -70vh) scale(.2) rotate(24deg)' }], { duration: 1300, easing: 'ease-in' });
    if (!matchMedia('(pointer: coarse)').matches) window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${MAIL}&su=${su}&body=${body}`, '_blank', 'noopener');
  });
  $('#copy').addEventListener('click', async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(MAIL); b.textContent = 'Copied'; } catch { b.textContent = MAIL; }
    setTimeout(() => { b.textContent = 'Copy my email'; }, 2500);
  });

  /* ---------- Each section arrives in its own way ----------
     Animations wait on their first frame and play once, when seen. */
  const seen = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { seen.unobserve(e.target); e.target.arrive.forEach(f => f()); }
  }), { rootMargin: '0px 0px -18% 0px' });
  const onSee = (el, fn) => { (el.arrive ||= []).push(fn); seen.observe(el); };
  function arrive(trigger, items, frames, opts = {}) {
    const all = items.map((el, i) => {
      const a = el.animate(typeof frames === 'function' ? frames(el, i) : frames, { duration: 700, delay: i * 90, easing: 'cubic-bezier(.2,.9,.25,1.15)', fill: 'backwards', ...opts, ...(opts.gap ? { delay: i * opts.gap } : {}) });
      a.pause(); return a;
    });
    onSee(trigger, () => all.forEach(a => a.play()));
  }
  function choreograph() {
    drawWalker();
    walker.style.top = stops[0].offsetParent.offsetTop + stops[0].offsetTop + 4 + 'px';
    if (calm.matches) return;
    // Swatches knit themselves
    for (const s of $$('.swatch')) {
      drawSwatch(s, 0);
      onSee(s, () => {
        const t0 = performance.now();
        const f = now => { const k = Math.min(1, Math.max(0, (now - t0) / 1100)); drawSwatch(s, k); if (k < 1) requestAnimationFrame(f); };
        requestAnimationFrame(f);
      });
    }
    // WorkSim: the doors open, then one walk through the day
    onSee($('.day'), () => {
      goTo(stops[0]); let i = 0;
      tour = setInterval(() => { if (++i >= stops.length) stopTour(); else goTo(stops[i]); }, 3200);
    });
    // Android: the phone spins up from the bench, the apps slide out from behind it
    arrive(bench, [device], [{ transform: 'perspective(900px) translateY(260px) rotateX(50deg) rotateZ(-14deg)', opacity: 0 }, { transform: 'perspective(900px)', opacity: 1 }], { duration: 1000 });
    if (innerWidth > 1050) $$('.app').forEach((el, i) => arrive(el, [el], [{ transform: `translateX(${i ? -70 : 70}%) scale(.8)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { delay: 420 }));
    // Design: frames are dealt out from one pile
    const board = $('#board');
    arrive(board, $$('.frame, .note'), (el, i) => [
      { transform: `translate(${board.clientWidth / 2 - el.offsetLeft - el.offsetWidth / 2}px, ${board.clientHeight - el.offsetTop}px) rotate(${i % 2 ? 24 : -24}deg) scale(.5)`, opacity: 0 },
      { opacity: 1, offset: .3 }, {}], { duration: 900, gap: 110 });
    // Games: cartridges drop onto the shelf
    arrive($('.carts'), carts, (el, i) => [{ transform: `translateY(-340px) rotate(${i * 16 - 32}deg)`, opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'translateY(0)', offset: .7 }, { transform: 'translateY(-26px) rotate(3deg)', offset: .84 }, {}], { duration: 950, easing: 'ease-in', gap: 120 });
    arrive($('.levels'), $$('.levels li'), [{ transform: 'translateX(90px)', opacity: 0 }, {}], { gap: 180 });
    // Journal: opens like a book, then the paint lands
    const pages = $$('.page');
    if (innerWidth > 860) arrive($('.journal'), [pages[1]], [{ transform: 'perspective(1800px) rotateY(-172deg)' }, { transform: 'perspective(1800px) rotateY(0)' }], { duration: 1300, easing: 'cubic-bezier(.5,0,.2,1)' });
    if (innerWidth > 860) arrive($('.journal'), [...pages[1].children], [{ opacity: 0 }, { opacity: 1 }], { duration: 350, delay: 750 });
    arrive($('.journal'), [$('.taped')], [{ transform: 'translateY(-160px) rotate(-22deg) scale(1.3)', opacity: 0 }, {}], { delay: 700 });
    $$('.paint').forEach((el, i) => {
      const a = el.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.35)', offset: .6 }, { transform: 'none' }], { duration: 600, delay: (innerWidth > 860 ? 1100 : 100) + i * 160, fill: 'backwards', pseudoElement: '::before' });
      a.pause(); onSee(el, () => a.play());
    });
    // Postcard: slides in, and the stamp comes down hard
    arrive($('.post'), [$('.post')], [{ transform: 'translateX(-40%) rotate(-12deg)', opacity: 0 }, {}], { duration: 900 });
    arrive($('.address'), [$('.stamp')], [{ transform: 'scale(3.4) rotate(30deg)', opacity: 0 }, { transform: 'scale(.86) rotate(-3deg)', opacity: 1, offset: .7 }, {}], { duration: 520, delay: 900, easing: 'ease-in' });
  }

  /* ---------- Picture viewer ---------- */
  const viewer = $('#viewer');
  document.addEventListener('click', e => {
    const a = e.target.closest('.shot, .phone');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || !viewer.showModal) return;
    e.preventDefault();
    const img = $('img', viewer);
    img.src = a.getAttribute('href'); img.alt = $('img', a).alt;
    viewer.showModal();
  });
  viewer.addEventListener('click', e => { if (e.target.tagName !== 'IMG') viewer.close(); });

  /* ---------- Start ---------- */
  let lastW = 0, moved = false;
  function layout() {
    if (innerWidth !== lastW) {            // phones change height while scrolling
      lastW = innerWidth; open.clear();
      buildHero(); $$('.swatch').forEach(s => drawSwatch(s)); sizeGame();
    }
    buildScarf();
    if (!moved) { moved = true; choreograph(); }
  }
  let timer;
  addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(layout, 120); });
  addEventListener('load', () => buildScarf());
  const ready = photo.decode ? photo.decode().catch(() => {}) : Promise.resolve();
  const font = document.fonts ? Promise.race([document.fonts.load('800 40px "Baloo Bhaijaan 2"', 'آية'), new Promise(r => setTimeout(r, 2500))]).catch(() => {}) : 0;
  Promise.all([ready, font]).then(layout);
}
