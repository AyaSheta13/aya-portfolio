'use strict';
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = s => document.querySelector(s);
  // The scarf follows the page as pictures and fonts settle
  let t; const again = () => { clearTimeout(t); t = setTimeout(() => Scarf.layout(), 120); };
  Scarf.night = document.body.classList.contains('dark') ? .6 : 0;
  addEventListener('resize', again); addEventListener('load', again); document.fonts?.ready.then(again);
  new ResizeObserver(again).observe(document.body); Scarf.layout();

  // A game clip plays only while it is on the screen, and never on its own if motion is turned off
  const v = $('.screen video');
  if (v && !calm) { let mine = false; new IntersectionObserver(l => { if (l[0].isIntersecting) { mine = true; v.play().catch(() => {}); } else if (mine) v.pause(); }, { threshold: .3 }).observe(v); }

  // Each step slides in from its own side
  if (!calm) {
    const io = new IntersectionObserver(l => l.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const x = e.target.getBoundingClientRect().left < innerWidth / 3 ? -60 : 60; e.target.animate([{ opacity: 0, transform: `translateX(${x}px) rotate(${x / 20}deg)` }, { opacity: 1, transform: 'none' }], { duration: 800, easing: 'cubic-bezier(.15,.75,.3,1)' }); }), { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.walk figure img, .pics img').forEach(e => io.observe(e));
  }

  // Baytna: the number behind "you can spend today"
  if ($('#budget')) {
    const n = x => x.toLocaleString('en-US'), m = $('#m'), d = $('#d');
    const f = () => { $('#mo').textContent = n(+m.value); $('#do').textContent = d.value; $('#sum').textContent = n(Math.floor(m.value / d.value)); };
    m.oninput = d.oninput = f; f();
  }
}
