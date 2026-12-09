// (2026-12-09, Grace) Desktop homepage trials after the phone homepage: home-desk-1.html (data-mode="1") and home-desk-2.html (data-mode="2").
// Desktop only (1024px and wider, with a mouse); phones and tablets keep the homepage as it is.
//  1: after the intro, the framed painting slowly zooms in and pans across for 8s, then fades to the next work in the thumbnail
//     line-up (the tray moves on with it), round all nine, until the visitor uses a thumbnail, an arrow, a key or the scroll wheel.
//     Hovering the painting holds it and shows its series, title and tagline; a click opens the work.
//  2: the same cycle, but full screen under the header, the paint edge to edge (no paper, no frame), the intro over it. Moving the
//     pointer over it slowly shrinks it into the homepage's framed painting with its thumbnails, where it stays; moving off the
//     painting and thumbnails (or the scroll wheel) grows it back to full screen and the cycle goes on from that work.
(() => {
  if (!matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)').matches) return;
  const MODE = document.currentScript.dataset.mode === '2' ? 2 : 1;
  const ARTS = [
    ['Brilliance', 'brilliance', 'Series 4 · Select', 'Light reveals what was always there.', [0.118, 0.878, 0.170, 0.830]],
    ['Symbiosis', 'symbiosis', 'Series 3 · Core', 'Distinct forms exist through mutual relationships.', [0.120, 0.883, 0.188, 0.818]],
    ['Emergence', 'emergence', 'Series 3 · Core', 'Variation gives rise to complexity.', [0.117, 0.882, 0.172, 0.828]],
    ['Script', 'script', 'Series 3 · Core', 'Repeated strokes form a visual language.', [0.118, 0.882, 0.177, 0.828]],
    ['Habitat', 'habitat', 'Series 3 · Core', 'Living forms establish a shared environment.', [0.122, 0.882, 0.177, 0.823]],
    ['Chamber', 'chamber', 'Series 3 · Core', 'Defined spaces establish internal relationships.', [0.122, 0.877, 0.185, 0.823]],
    ['Affinity', 'affinity', 'Series 3 · Core', 'Related forms create a unified field.', [0.117, 0.880, 0.175, 0.833]],
    ['Conduit', 'conduit', 'Series 3 · Core', 'Pathways connect a shared structure.', [0.108, 0.892, 0.163, 0.823]],
    ['Upwelling', 'upwelling', 'Series 3 · Core', 'Parallel forms organize a living field.', [0.075, 0.927, 0.090, 0.910]]];
  const N = ARTS.length, HOLD = 8000, XFADE = 1200, MORPH = 2200, ZOOM = 1.6, GROW = 1.2, INSET = 0.012;
  const EASE = 'cubic-bezier(0.3, 0.12, 0.7, 0.88)', SOFT = 'cubic-bezier(0.45, 0, 0.25, 1)';
  const src = k => 'assets/home-h4/' + ARTS[k][1] + '.jpg';
  const css = document.createElement('style');
  css.textContent = `
  [data-rail] { z-index: 4; }
  .hd-ov { position: absolute; inset: 0; overflow: hidden; z-index: 2; pointer-events: none; }
  .hd-fs { position: fixed; inset: 0; z-index: 25; pointer-events: none; }
  .hd-fs.on { pointer-events: auto; cursor: pointer; }
  .hd-ly { position: absolute; inset: 0; overflow: hidden; }
  .hd-ly img { position: absolute; left: 0; top: 0; transform-origin: 0 0; max-width: none; filter: saturate(1.12); will-change: transform; user-select: none; -webkit-user-drag: none; }
  .hd-info { position: absolute; left: 0; right: 0; bottom: 0; z-index: 3; padding: 90px 4% 6%; background: linear-gradient(to top, rgba(10,10,10,0.55), rgba(10,10,10,0.28) 55%, rgba(10,10,10,0)); color: #FDFDFB; opacity: 0; transition: opacity 0.5s ease; pointer-events: none; text-align: left; }
  main section > a:hover .hd-info { opacity: 1; }
  .hd-info .k { margin: 0 0 8px; font-size: calc(11px * var(--fs)); letter-spacing: 0.22em; text-transform: uppercase; }
  .hd-info .t { margin: 0; font-family: 'EB Garamond', Georgia, serif; font-weight: 400; font-size: calc(34px * var(--fs)); line-height: 1.1; }
  .hd-info .d { margin: 8px 0 14px; font-size: calc(14px * var(--fs)); line-height: 1.45; opacity: 0.92; }
  .hd-info .v { display: inline-block; font-size: calc(11px * var(--fs)); letter-spacing: 0.18em; text-transform: uppercase; border-bottom: 1px solid rgba(253,253,251,0.7); padding-bottom: 3px; }
  .hd-intro { position: absolute; left: 0; right: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; }
  .hd-intro img { position: absolute; transition: opacity 3.2s cubic-bezier(0.4, 0, 0.6, 1); opacity: 0; }
  .hd-intro .w { width: min(46vw, 900px); transition-duration: 1.8s; filter: drop-shadow(rgba(0,0,0,0.55) 0 0.1vw 0.35vw); }`;
  document.head.appendChild(css);

  let A, cur = 0, on = 1, live = null, hoverHold = false, stopped = false, fs, state = MODE === 2 ? 'full' : 'idle';
  const frameA = () => document.querySelector('main section > a');
  const box = el => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const dcIndex = () => { const t = decodeURIComponent((frameA().getAttribute('href') || '').split('#')[1] || ''); const k = ARTS.findIndex(a => a[0] === t); return k < 0 ? cur : k; };
  const dcNext = () => dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));   // the homepage's own step: the tray moves on

  // the info shown on hover (series, title, tagline), inside the painting's link
  function info(k) {
    let el = A.querySelector('.hd-info');
    if (!el) { el = document.createElement('div'); el.className = 'hd-info'; el.setAttribute('aria-hidden', 'true'); A.appendChild(el); }
    el.innerHTML = `<p class="k">${ARTS[k][2]}</p><h2 class="t">${ARTS[k][0]}</h2><p class="d">${ARTS[k][3]}</p><span class="v">View this work</span>`;
  }

  // poses: where the scan sits, in the coordinates of the layer's parent. The scan is drawn at the frame's size (R) and scaled.
  //  frame: the scan filling the frame; zoom: ZOOM x, its view at one side of the paint; full: the paint covering box F
  function pFrame(R, o) { return { x: R.x - o.x, y: R.y - o.y, s: 1 }; }
  function pZoom(R, o, k, side) {
    const [l, r, t, b] = ARTS[k][4], v = 1 / ZOOM, vx = side > 0 ? r - v - INSET : l + INSET, vy = (t + b) / 2 - v / 2;
    return { x: R.x - o.x - Math.max(0, Math.min(1 - v, vx)) * ZOOM * R.w, y: R.y - o.y - Math.max(0, Math.min(1 - v, vy)) * ZOOM * R.h, s: ZOOM };
  }
  function pFull(R, F, k, grow, side) {
    const [l0, r0, t0, b0] = ARTS[k][4], l = l0 + INSET, r = r0 - INSET, t = t0 + INSET, b = b0 - INSET;
    const s = Math.max(F.w / ((r - l) * R.w), F.h / ((b - t) * R.h)) * grow, pw = (r - l) * R.w * s, cx = (l + r) / 2 * R.w * s, cy = (t + b) / 2 * R.h * s;
    const shift = side * Math.max(0, (pw - F.w) / 2);
    return { x: F.x + F.w / 2 - cx - shift, y: F.y + F.h / 2 - cy, s };
  }
  const tf = p => `translate(${p.x}px, ${p.y}px) scale(${p.s})`;

  function layer(parent, k, R, pose, opacity) {
    const ly = document.createElement('div'); ly.className = 'hd-ly'; ly.style.opacity = opacity;
    const im = document.createElement('img'); im.src = src(k); im.alt = ''; im.draggable = false;
    im.style.width = R.w + 'px'; im.style.height = R.h + 'px'; im.style.transform = tf(pose);
    ly.appendChild(im); parent.appendChild(ly); ly.k = k; return ly;
  }
  const decoded = ly => { const im = ly.querySelector('img'); return (im.decode ? im.decode() : Promise.resolve()).catch(() => {}); };

  // ---------- the cycle (both modes): the current layer moves for 8s, then the next fades in over it ----------
  let cycleId = 0;
  function host() { return MODE === 1 ? A.querySelector('.hd-ov') : fs; }
  function geo() { const R = box(A), P = MODE === 1 ? box(A) : { x: 0, y: 0 }, hb = document.querySelector('header').getBoundingClientRect().bottom;
    return { R, o: { x: P.x, y: P.y }, F: { x: 0, y: hb, w: innerWidth, h: innerHeight - hb } }; }
  function moveFor(k, n) { const { R, o, F } = geo(), side = n % 2 ? -1 : 1;
    return MODE === 1 ? [pFrame(R, o), pZoom(R, o, k, side)] : [pFull(R, F, k, 1, -side), pFull(R, F, k, GROW, side)]; }
  function play(ly, n, dur) {
    const [a, b] = moveFor(ly.k, n), im = ly.querySelector('img');
    live = im.animate([{ transform: tf(a) }, { transform: tf(b) }], { duration: dur, easing: EASE, fill: 'forwards' });
    if (hoverHold) live.pause();
    const id = cycleId;
    live.finished.then(() => { if (id === cycleId && !stopped) step(ly, n); }, () => {});
  }
  function step(old, n) {
    const k = (old.k + 1) % N, { R } = geo(), ly = layer(host(), k, R, moveFor(k, n + 1)[0], 0), id = cycleId;
    decoded(ly).then(() => {
      if (id !== cycleId) { ly.remove(); return; }
      cur = k; info(k); dcNext();
      ly.animate([{ opacity: 0 }, { opacity: 1 }], { duration: XFADE, easing: 'ease-in-out', fill: 'forwards' }).finished.then(() => { if (old.parentNode) old.remove(); }, () => {});
      play(ly, n + 1, HOLD + XFADE);
    });
  }

  // ---------- mode 1: the framed painting ----------
  function start1() {
    const ov = document.createElement('div'); ov.className = 'hd-ov'; A.appendChild(ov);
    cur = dcIndex(); info(cur);
    const ly = layer(ov, cur, box(A), moveFor(cur, 0)[0], 1);
    decoded(ly).then(() => play(ly, 0, HOLD));
    A.addEventListener('mouseenter', () => { hoverHold = true; if (live) live.pause(); });
    A.addEventListener('mouseleave', () => { hoverHold = false; if (live && !stopped) live.play(); });
    const stop = e => { if (!e.isTrusted || stopped) return; stopped = true; cycleId++; if (live) live.pause();
      ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease', fill: 'forwards' }).finished.then(() => ov.remove()); };
    document.querySelector('[data-rail]').addEventListener('click', stop, true);
    addEventListener('keydown', stop); addEventListener('wheel', stop, { passive: true });
    addEventListener('resize', () => { if (!stopped) { stopped = true; cycleId++; ov.remove(); } });
  }

  // ---------- mode 2: full screen, shrinking into the frame on hover ----------
  let introEls = [], leaveT = 0;
  function intro() {
    const { F } = geo(), wrap = document.createElement('div'); wrap.className = 'hd-intro'; wrap.style.top = F.y + 'px'; wrap.style.height = F.h + 'px';
    wrap.innerHTML = '<img class="tr" src="uploads/arbor-mark-white.svg" alt="" style="height: 38%; transform: translateX(25px)"><img class="w" src="uploads/intro-logo-spaced.png" alt="">';
    fs.appendChild(wrap); introEls = [wrap];
    const [tr, w] = wrap.querySelectorAll('img'), T = (ms, f) => setTimeout(f, ms);
    T(150, () => tr.style.opacity = 1); T(3550, () => tr.style.opacity = 0); T(5150, () => w.style.opacity = 1); T(11150, () => w.style.opacity = 0);
    T(13200, () => wrap.remove());
  }
  function start2() {
    fs = document.createElement('div'); fs.className = 'hd-fs on'; document.body.appendChild(fs);
    fs.style.background = '#FDFDFB';
    cur = 0; info(cur);
    const ly = layer(fs, cur, box(A), moveFor(cur, 0)[0], 0);
    decoded(ly).then(() => { if (state !== 'full' || !ly.parentNode) return; ly.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease', fill: 'forwards' }); fs.style.background = 'transparent'; play(ly, 0, 13000 + HOLD / 2); intro(); });
    fs.addEventListener('mousemove', e => { if (e.isTrusted && state === 'full' && (Math.abs(e.movementX) + Math.abs(e.movementY)) > 2) shrink(); });
    fs.addEventListener('click', () => { if (state === 'full') location.href = 'Gallery.dc.html#' + encodeURIComponent(ARTS[cur][0]); });
    const sec = A.parentElement;
    sec.addEventListener('mouseleave', () => { clearTimeout(leaveT); leaveT = setTimeout(() => { if (state === 'frame') grow(); }, 900); });
    sec.addEventListener('mouseenter', () => clearTimeout(leaveT));
    addEventListener('wheel', e => { if (state === 'frame') grow(); }, { passive: true });
  }
  function current() { const ls = [...fs.querySelectorAll('.hd-ly')]; return ls[ls.length - 1]; }
  function shrink() {
    state = 'morph'; cycleId++; if (live) live.pause();
    introEls.forEach(e => e.remove()); introEls = [];
    const ly = current(); [...fs.querySelectorAll('.hd-ly')].forEach(l => { if (l !== ly) l.remove(); });
    ly.getAnimations().forEach(a => { a.finish?.(); }); ly.style.opacity = 1;
    const im = ly.querySelector('img'), from = getComputedStyle(im).transform; if (live) live.cancel(); im.style.transform = from;
    if (dcIndex() !== ly.k) { /* keep the homepage on the same work */ let g = 0; while (dcIndex() !== ly.k && g++ < N) dcNext(); }
    const { R, F } = geo();
    const anim = [
      im.animate([{ transform: from }, { transform: tf(pFrame(R, { x: 0, y: 0 })) }], { duration: MORPH, easing: SOFT, fill: 'forwards' }),
      ly.animate([{ clipPath: `inset(${F.y}px 0px 0px 0px)` }, { clipPath: `inset(${R.y}px ${innerWidth - R.x - R.w}px ${innerHeight - R.y - R.h}px ${R.x}px)` }], { duration: MORPH, easing: SOFT, fill: 'forwards' })];
    Promise.all(anim.map(a => a.finished)).then(() => { state = 'frame'; fs.classList.remove('on'); fs.style.visibility = 'hidden'; ly.remove(); }, () => {});
  }
  function grow() {
    clearTimeout(leaveT); state = 'morph'; cur = dcIndex(); info(cur);
    const { R, F } = geo(); fs.style.visibility = 'visible'; fs.classList.add('on');
    const ly = layer(fs, cur, R, pFrame(R, { x: 0, y: 0 }), 1), im = ly.querySelector('img'), to = moveFor(cur, 0)[0];
    const anim = [
      im.animate([{ transform: tf(pFrame(R, { x: 0, y: 0 })) }, { transform: tf(to) }], { duration: MORPH, easing: SOFT, fill: 'forwards' }),
      ly.animate([{ clipPath: `inset(${R.y}px ${innerWidth - R.x - R.w}px ${innerHeight - R.y - R.h}px ${R.x}px)` }, { clipPath: `inset(${F.y}px 0px 0px 0px)` }], { duration: MORPH, easing: SOFT, fill: 'forwards' })];
    Promise.all(anim.map(a => a.finished)).then(() => { if (state !== 'morph') return; state = 'full'; ly.getAnimations().forEach(a => { a.commitStyles?.(); a.cancel(); }); cycleId++; play(ly, 0, HOLD); }, () => {});
  }

  function boot() {
    A = frameA(); if (!A || !document.querySelector('[data-rail]')) return setTimeout(boot, 100);
    if (MODE === 1) setTimeout(start1, 13000); else start2();
  }
  if (document.readyState !== 'loading') boot(); else addEventListener('DOMContentLoaded', boot);   // not 'load': that waits for all nine paintings
})();
