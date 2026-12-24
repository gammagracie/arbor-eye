// (since 2026-12-07, Grace: "make all mobile carousels also swipeable") one swipe for every carousel under 1024px: the picture follows
// the finger (or a mouse drag) and the next one slides in. Up and down still scrolls the page.
// Swipe.add(selector, { go(d, el), can(el), media(el) }): go moves one on (1) or back (-1). Without media, the carousel's children are its
// slides, stacked on one another, the current one at opacity 1 (About); with media, it shows one picture at a time, which media returns.
(() => {
  const MQ = matchMedia('(max-width: 1023px)'), CALM = matchMedia('(prefers-reduced-motion: reduce)'), list = [];
  const css = document.createElement('style');
  css.textContent = '.sw-drag { overflow: hidden !important; } .sw-drag.sw-stack > * { transition: none !important; } .sw-drag .sw-near { opacity: 1 !important; }';
  document.head.append(css);
  let s = null, busy = false, swiped = 0;
  const put = (el, x) => { if (el) el.style.translate = x ? x + 'px 0' : ''; };
  const glide = (el, from, to) => el && el.animate && !CALM.matches ? el.animate([{ translate: from + 'px 0' }, { translate: to + 'px 0' }], { duration: 260, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)', fill: 'forwards' }) : null;
  const done = a => a ? Promise.race([a.finished.catch(() => {}), new Promise(r => setTimeout(r, 400))]) : Promise.resolve();
  const frames = () => new Promise(r => { const t = setTimeout(r, 120); requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(t); r(); })); });
  function near(d) {   // the slide coming in on this side
    if (s.o.media) return null;
    const k = [...s.el.children], n = k.length; return n > 1 ? k[(k.indexOf(s.cur) + d + n) % n] : null;
  }
  function start() {
    s.on = true; s.w = s.el.clientWidth; s.el.classList.add('sw-drag');
    if (s.o.media) s.cur = s.o.media(s.el);
    else { s.el.classList.add('sw-stack'); s.cur = [...s.el.children].find(c => c.style.opacity === '1') || s.el.children[0]; }
  }
  function drag(dx) {
    const d = dx < 0 ? 1 : -1, n = near(d);
    if (s.n && s.n !== n) { s.n.classList.remove('sw-near'); put(s.n, 0); }
    s.n = n; s.dx = dx; put(s.cur, dx);
    if (n) { n.classList.add('sw-near'); put(n, dx + d * s.w); }
  }
  async function end(move) {
    const t = s; s = null; if (!t.on) return;
    busy = true; swiped = performance.now();
    const d = t.dx < 0 ? 1 : -1, anims = [], run = (el, a, b) => { const x = glide(el, a, b); if (x) anims.push(x); return done(x); };
    try {
      if (move) {
        await Promise.all([run(t.cur, t.dx, -d * t.w), run(t.n, t.dx + d * t.w, 0)]);
        t.o.go(d, t.el); await frames();
        if (t.o.media) { anims.forEach(a => a.cancel()); put(t.cur, 0); await run(t.o.media(t.el), d * t.w, 0); }
      } else await Promise.all([run(t.cur, t.dx, 0), run(t.n, t.dx + d * t.w, d * t.w)]);
    } finally {
      anims.forEach(a => a.cancel()); put(t.cur, 0); put(t.n, 0); if (t.n) t.n.classList.remove('sw-near');
      await frames(); t.el.classList.remove('sw-drag', 'sw-stack'); busy = false;
    }
  }
  addEventListener('pointerdown', e => {
    if (s) { if (!e.isPrimary) end(false); return; }   // a second finger: a pinch, not a swipe
    if (busy || !MQ.matches || !e.isPrimary || e.button !== 0 || !e.target.closest) return;
    for (const [sel, o] of list) {
      const el = e.target.closest(sel);
      if (el) { if (!o.can || o.can(el)) s = { el, o, id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, on: false }; return; }
    }
  }, true);
  addEventListener('pointermove', e => {
    if (!s || e.pointerId !== s.id) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    if (!s.on) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; if (Math.abs(dy) >= Math.abs(dx)) { s = null; return; } start(); }
    drag(dx);
  }, true);
  addEventListener('pointerup', e => { if (s && e.pointerId === s.id) end(Math.abs(s.dx) > 40 || (Math.abs(s.dx) > 15 && Math.abs(s.dx) / (performance.now() - s.t) > 0.4)); }, true);
  addEventListener('pointercancel', e => { if (s && e.pointerId === s.id) end(false); }, true);
  // the click that ends a mouse drag is not a tap; a picture is never picked up as a file
  addEventListener('click', e => { if (swiped && performance.now() - swiped < 350 && e.detail) { e.stopPropagation(); e.preventDefault(); } swiped = 0; }, true);
  addEventListener('dragstart', e => { if (MQ.matches && e.target.closest && list.some(([sel]) => e.target.closest(sel))) e.preventDefault(); }, true);
  window.Swipe = { add(sel, o) {
    list.push([sel, o]);
    if (!o.noTouch) css.textContent += ' @media (max-width: 1023px) { ' + sel + ' { touch-action: pan-y pinch-zoom; user-select: none; -webkit-user-select: none; } ' + sel + ' img { -webkit-touch-callout: default; } }';
  } };
})();
