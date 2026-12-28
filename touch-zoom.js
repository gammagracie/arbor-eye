// (since 2026-12-08, Grace: the magnified view jumped on a real phone and its slider could not be dragged) the zoom on touch screens
// (phones and tablets), for the artwork page's magnified view (Gallery.dc.html) and the shared one (zoom-view.js). The picture is moved
// and sized in one step, never by scrolling, so nothing jumps: two fingers pinch it about the point between them and move it, one finger
// moves it once enlarged, the slider follows the finger from anywhere on its line, + and - glide. 1x to 5x; let go past an edge and it
// eases back. Computers with a mouse keep their own zoom (window.TouchZoom is null there).
// TouchZoom({ box, scale, range, val, bars }): selectors of the view, its scale, slider, level and every control that steps aside.
// Returns { level, aim, reset, to, glide, busy, pinchFrom }.
window.TouchZoom = !matchMedia('(pointer: coarse)').matches ? null : function (o) {
  let MAX = 5;   // (since 2026-12-27, Grace) the most it enlarges: 5x, or what the view asks for (max, below; Buy the Print 8x)
  const TOP = 56, FOOT = 200, CALM = matchMedia('(prefers-reduced-motion: reduce)');   // TOP, FOOT: the room above the picture and, for the controls, below
  const css = document.createElement('style');
  css.textContent = `${o.box} { overflow: hidden !important; touch-action: none !important; overscroll-behavior: none; -webkit-user-select: none; user-select: none; }
${o.box} img { position: absolute !important; left: 0; top: 0; margin: 0 !important; max-width: none !important; box-sizing: border-box !important; transition: none !important; transform-origin: 0 0; will-change: transform; touch-action: none !important; -webkit-touch-callout: none; }
${o.bars} { touch-action: none; -webkit-user-select: none; user-select: none; } :is(${o.bars}) button { touch-action: manipulation; }
${o.range} { height: 44px !important; margin: -7px 0 !important; touch-action: none; }
body.tz-moving :is(${o.bars}) { opacity: 0; pointer-events: none; }`;
  document.head.append(css);
  const $ = q => document.querySelector(q), box = () => { const b = $(o.box); return b && !b.hidden ? b : null; }, pic = () => { const b = box(); return b && b.querySelector('img'); };
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  let s = 1, x = 0, y = 0, drawn = 1, B = null, look = null, ratio = 1.5, raf = 0, goal = null, g = null, sl = null;   // s the level; x, y the picture's corner on the screen; drawn the level it is laid out at
  const px = (str, k) => str.replace(/(-?[\d.]+)px/g, (_, n) => +(n * k).toFixed(2) + 'px');
  function measure() {   // the screen, and the picture's size at 1x
    const b = box(), el = pic(); if (!el) return B = null;
    if (el.naturalWidth) ratio = el.naturalWidth / el.naturalHeight;
    if (!look || look.el !== el || look.src !== el.src || look.mat !== el.dataset.mat) {
      ['border-width', 'padding', 'box-shadow'].forEach(p => { if (look && look.el === el && look.mat === el.dataset.mat && look.own[p] != null) el.style.setProperty(p, look.own[p]); });
      const c = getComputedStyle(el); look = { el, src: el.src, mat: el.dataset.mat, f: parseFloat(c.borderLeftWidth) + parseFloat(c.paddingLeft), border: parseFloat(c.borderLeftWidth), pad: parseFloat(c.paddingLeft), shadow: c.boxShadow, own: { 'border-width': el.style.borderWidth, padding: el.style.padding, 'box-shadow': el.style.boxShadow } };
    }
    if (look.mat) {   // (since 2026-12-27, Grace) a framed work (data-mat: its width and height in inches): frame and mat keep their share of it
      const k = look.mat.split(',').map(Number), w = Math.min(b.clientWidth * 0.9, Math.max(120, b.clientHeight - TOP - FOOT) * k[0] / k[1]);
      return B = { W: b.clientWidth, H: b.clientHeight, w, h: w * k[1] / k[0], mx: b.clientWidth * 0.05, inch: w / k[0] };
    }
    const W = b.clientWidth, H = b.clientHeight, f = 2 * look.f, w = Math.min(W * 0.9, (Math.max(120, H - TOP - FOOT) - f) * ratio + f);
    return B = { W, H, w, h: (w - f) / ratio + f, mx: W * 0.05 };
  }
  function edges(k) {   // where the corner may rest at level k: centred while it fits, else no edge further in than the margins
    const w = B.w * k, h = B.h * k, room = B.H - TOP - FOOT, cx = (B.W - w) / 2, cy = TOP + (room - h) / 2;
    return { x0: w > B.W - 2 * B.mx ? B.W - B.mx - w : cx, x1: w > B.W - 2 * B.mx ? B.mx : cx, y0: h > room ? B.H - FOOT - h : cy, y1: h > room ? TOP : cy };
  }
  const keep = (k, X, Y) => { const e = edges(k); return [lim(X, e.x0, e.x1), lim(Y, e.y0, e.y1)]; };
  function put() {
    const el = pic(); if (!el || !B) return;
    el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(s / drawn).toFixed(5)})`;
    const r = $(o.range), v = $(o.val), k = lim(s, 1, MAX); if (r) r.value = String(Math.round(k * 100) / 100);
    if (v) { let t = v; while (t.firstChild) t = t.firstChild; const label = Math.round(k * 10) / 10 + 'x'; if (t.nodeType === 3) { if (t.nodeValue !== label) t.nodeValue = label; } else t.textContent = label; }
  }
  function lay() {   // at rest: laid out at its level, so it is sharp; frame and shadow in proportion. Same place, same size
    const el = pic(); if (!el || !B) return; drawn = Math.min(s, 5);   // (past 5x the scan has no more detail: it is laid out at 5x and enlarged, so a phone's memory is spared)
    el.style.setProperty('width', (B.w * drawn).toFixed(2) + 'px', 'important');
    if (B.inch) el.style.padding = [2.25, 2.5, 2.75].map(n => (n * B.inch * drawn).toFixed(2) + 'px').join(' ');
    else if (look.f) { el.style.borderWidth = look.border * drawn + 'px'; el.style.padding = look.pad * drawn + 'px'; }
    if (look.shadow && look.shadow !== 'none') el.style.boxShadow = px(look.shadow, drawn);
    put();
  }
  const stop = () => { cancelAnimationFrame(raf); raf = 0; goal = null; };
  function ease(ms, step) {   // step(0 to 1), then at rest
    stop(); if (CALM.matches) ms = 0; const t0 = performance.now();
    const tick = now => { if (!pic()) return stop(); const t = ms ? lim((now - t0) / ms, 0, 1) : 1; step(1 - Math.pow(1 - t, 3)); put(); if (t < 1) raf = requestAnimationFrame(tick); else { stop(); lay(); } };
    raf = requestAnimationFrame(tick);
  }
  function rest(X, Y, k, ms) { const a = [s, x, y]; ease(ms, t => { s = a[0] + (k - a[0]) * t; x = a[1] + (X - a[1]) * t; y = a[2] + (Y - a[2]) * t; }); }
  const middle = () => { const cx = B.W / 2, cy = (B.H - 104) / 2; return { cx, cy, fx: (cx - x) / s, fy: (cy - y) / s }; };
  const about = (k, F) => { s = k; [x, y] = keep(k, F.cx - F.fx * k, F.cy - F.fy * k); };   // level k, the point F kept where it is
  function glide(to) { if (!measure()) return; const from = s, F = middle(); to = lim(to, 1, MAX); ease(450, t => about(from + (to - from) * t, F)); goal = to; }
  let wt = 0;
  function to(k, cx, cy) {   // at once, about a point (a trackpad)
    if (g || !measure()) return; stop(); about(lim(k, 1, MAX), { cx, cy, fx: (cx - x) / s, fy: (cy - y) / s }); put(); clearTimeout(wt); wt = setTimeout(() => { if (!g && !raf) lay(); }, 160);
  }
  function reset() { stop(); g = sl = null; document.body.classList.remove('tz-moving'); s = 1; if (!measure()) return; [x, y] = keep(1, 0, 0); lay(); }
  // fingers. Past an edge one finger pulls the picture a third as far (give, and back: take)
  const GIVE = 0.35, give = (v, a, b) => v < a ? a + (v - a) * GIVE : v > b ? b + (v - b) * GIVE : v, take = (v, a, b) => v < a ? a + (v - a) / GIVE : v > b ? b + (v - b) / GIVE : v;
  const mid = t => t.length > 1 ? { n: 2, x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2, d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1 } : { n: 1, x: t[0].clientX, y: t[0].clientY, d: 1 };
  function grab(t) {   // a finger more or fewer: go on from exactly where the picture is
    const c = mid(t); stop(); if (!measure()) return;
    const e = edges(s); g = { c, t: [...t], s, x: c.n > 1 ? x : take(x, e.x0, e.x1), y: c.n > 1 ? y : take(y, e.y0, e.y1), last: c, at: performance.now(), vx: 0, vy: 0, two: c.n > 1 || !!(g && g.two) };
  }
  function drag(t) {
    const c = mid(t); if (c.n !== g.c.n) return grab(t);
    if (c.n > 1) {
      let k = g.s * c.d / g.c.d; k = k < 1 ? Math.pow(k, 0.4) : k > MAX ? MAX * Math.pow(k / MAX, 0.3) : k;   // it resists past 1x and 5x
      s = k; x = c.x - (g.c.x - g.x) * k / g.s; y = c.y - (g.c.y - g.y) * k / g.s;
    } else {
      if (s <= 1.01) return;   // at 1x one finger swipes to the next work (swipe.js)
      const e = edges(s), now = performance.now(), dt = Math.max(1, now - g.at);
      x = give(g.x + c.x - g.c.x, e.x0, e.x1); y = give(g.y + c.y - g.c.y, e.y0, e.y1);
      g.vx = g.vx * 0.6 + (c.x - g.last.x) / dt * 0.4; g.vy = g.vy * 0.6 + (c.y - g.last.y) / dt * 0.4; g.at = now;
    }
    g.last = c; g.t = [...t]; document.body.classList.add('tz-moving'); put();
  }
  function drop() {
    const was = g; g = null; document.body.classList.remove('tz-moving'); if (!was || !measure()) return;
    const k = lim(s, 1, MAX), c = was.last; let X = c.x - (c.x - x) * k / s, Y = c.y - (c.y - y) * k / s;
    const flung = was.c.n === 1 && s > 1.01 && performance.now() - was.at < 60 && Math.hypot(was.vx, was.vy) > 0.15;
    if (flung) { X += was.vx * 220; Y += was.vy * 220; }
    [X, Y] = keep(k, X, Y);
    if (Math.abs(X - x) + Math.abs(Y - y) < 0.5 && Math.abs(k - s) < 0.002) { s = k; x = X; y = Y; lay(); } else rest(X, Y, k, flung ? 600 : 280);
  }
  const on = (ev, f) => addEventListener(ev, f, { passive: false, capture: true }), stopEv = e => { if (e.cancelable) e.preventDefault(); };
  // the slider: the picture's level follows the finger, smoothly, about the middle of what is showing
  const want = cx => { const r = $(o.range).getBoundingClientRect(), th = 16; return 1 + (MAX - 1) * lim((cx - r.left - th / 2) / (r.width - th), 0, 1); };
  function follow() { const d = sl.to - s; about(Math.abs(d) < 0.004 ? sl.to : s + d * (CALM.matches ? 1 : 0.3), sl.F); put();
    if (s === sl.to && sl.up) { sl = null; raf = 0; lay(); } else raf = requestAnimationFrame(() => sl && pic() ? follow() : stop()); }
  on('touchstart', e => {
    if (!pic() || !e.target.closest) return;
    if (e.target.closest(o.range)) { stopEv(e); if (sl && !sl.up) return; stop(); if (!measure()) return; const t = e.changedTouches[0]; sl = { id: t.identifier, to: want(t.clientX), F: middle(), up: false }; follow(); return; }
    if (e.target.closest(o.box)) { if (e.touches.length > 1) stopEv(e); if (sl) { if (!sl.up) return; sl = null; } grab(e.touches); }
  });
  on('touchmove', e => {
    if (sl && !sl.up) { const t = [...e.touches].find(t => t.identifier === sl.id); if (t) { stopEv(e); sl.to = want(t.clientX); } return; }
    if (g) { stopEv(e); drag(e.touches); } else if (box() && !(e.target.closest && e.target.closest('button'))) stopEv(e);   // (the page behind never scrolls)
  });
  ['touchend', 'touchcancel'].forEach(ev => on(ev, e => {
    if (sl && !sl.up && ![...e.touches].some(t => t.identifier === sl.id)) { if (e.target.closest && e.target.closest(o.range)) stopEv(e); sl.up = true; return; }
    if (g) { if (e.touches.length) grab(e.touches); else drop(); }
  }));
  // a mouse or trackpad on a tablet: a drag moves the picture
  on('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && pic() && s > 1.01 && e.target.closest && e.target.closest(o.box)) { grab([e]); g.mouse = true; } });
  on('pointermove', e => { if (g && g.mouse && e.pointerType === 'mouse') drag([e]); });
  on('pointerup', e => { if (g && g.mouse && e.pointerType === 'mouse') drop(); });
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => on(ev, e => { if (box()) { stopEv(e); e.stopImmediatePropagation(); } }));   // Safari never zooms the page under it
  addEventListener('load', e => { if (e.target === pic() && !sl && !raf) { if (g) { measure(); [x, y] = keep(s, x, y); lay(); grab(g.t); return; } if (s === 1) reset(); else if (measure()) { [x, y] = keep(s, x, y); lay(); } } }, true);
  addEventListener('resize', () => { if (!pic() || g || sl) return; stop(); if (measure()) { [x, y] = keep(s, x, y); lay(); } });
  return {
    get max() { return MAX; }, set max(v) { MAX = v; },
    get level() { return s; }, get aim() { return goal != null ? goal : s; }, get busy() { return !!g && g.two; }, reset, to, glide,
    // a pinch that began on the page's own picture: pinching out opens the view and the same two fingers go on enlarging it
    pinchFrom(sel, open) {
      let p = null; const st = document.createElement('style'); st.textContent = `${sel} { touch-action: pan-y !important; } ${sel} img { touch-action: pan-y !important; }`; document.head.append(st);
      const both = e => e.touches.length === 2 && [...e.touches].every(t => t.target.closest && t.target.closest(sel));
      on('touchstart', e => { p = !box() && both(e) ? mid(e.touches) : null; if (p) stopEv(e); });
      on('touchmove', e => { if (!p || e.touches.length !== 2) return; stopEv(e); if (mid(e.touches).d / p.d < 1.06) return;
        const t = [...e.touches]; p = null; open(() => { if (pic()) { reset(); grab(t); } }); });
      ['touchend', 'touchcancel'].forEach(ev => on(ev, () => { p = null; }));
      on('gesturestart', e => { if (e.target.closest && e.target.closest(sel)) stopEv(e); });
    }
  };
};
