// (2026-12-09, Grace) Desktop homepage trials after the phone homepage: home-desk-1.html (data-mode="1") and home-desk-2.html (data-mode="2").
// Desktop only (1024px and wider, with a mouse); phones and tablets keep the homepage as it is.
//  1: after the intro, the framed painting slowly zooms in and pans across for 8s, then fades to the next work in the thumbnail
//     line-up (the tray moves on with it), round all nine, until the visitor uses a thumbnail, an arrow, a key or the scroll wheel.
//     Hovering the painting holds it and shows its series, title and tagline; a click opens the work.
//  2: (2026-12-11, Grace) opens straight on the full-screen painting under the header, the paint edge to edge (no paper, no frame),
//     the intro over it and the thumbnails over its foot (lifted to sit fully on screen); a thumbnail or an arrow key brings that work up full screen. Moving the
//     pointer over the painting slowly shrinks it into the homepage's framed painting, where it stays; moving off the painting and
//     thumbnails (or the scroll wheel) grows it back to full screen and the cycle goes on from that work.
// Everything here is drawn in its own layer on top of the page (the homepage redraws its own painting link, so nothing is put inside it).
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
  [data-rail] { z-index: 30; }
  html.hd-full [data-rail] { translate: 0 var(--hd-lift, 0px); }
  [data-rail] { transition: opacity 0.5s ease, translate 1s cubic-bezier(0.45, 0, 0.25, 1) !important; }
  .hd-fs { position: fixed; inset: 0; z-index: 25; pointer-events: none; }
  .hd-hit { position: absolute; left: 0; right: 0; bottom: 0; cursor: pointer; pointer-events: none; }
  .hd-fs.on .hd-hit { pointer-events: auto; }
  .hd-ly { position: absolute; inset: 0; overflow: hidden; }
  .hd-ly img { position: absolute; left: 0; top: 0; transform-origin: 0 0; max-width: none; filter: saturate(1.12); will-change: transform; user-select: none; -webkit-user-drag: none; }
  .hd-info { position: absolute; z-index: 3; padding: 90px 4% 4%; box-sizing: border-box; background: linear-gradient(to top, rgba(10,10,10,0.55), rgba(10,10,10,0.28) 55%, rgba(10,10,10,0)); color: #FDFDFB; opacity: 0; transition: opacity 0.5s ease; pointer-events: none; text-align: left; }
  .hd-info.show { opacity: 1; }
  .hd-info .k { margin: 0 0 8px; font-size: calc(11px * var(--fs)); letter-spacing: 0.22em; text-transform: uppercase; }
  .hd-info .t { margin: 0; font-family: 'EB Garamond', Georgia, serif; font-weight: 400; font-size: calc(34px * var(--fs)); line-height: 1.1; }
  .hd-info .d { margin: 8px 0 14px; font-size: calc(14px * var(--fs)); line-height: 1.45; opacity: 0.92; }
  .hd-info .v { display: inline-block; font-size: calc(11px * var(--fs)); letter-spacing: 0.18em; text-transform: uppercase; border-bottom: 1px solid rgba(253,253,251,0.7); padding-bottom: 3px; }
`;
  document.head.appendChild(css);

  let fs, hit, infoEl, cur = 0, live = null, hoverHold = false, stopped = false, state = MODE === 2 ? 'full' : 'idle', cycleId = 0;
  const frameA = () => document.querySelector('main section > a');   // looked up each time: the homepage replaces it
  const box = el => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const dcIndex = () => { const a = frameA(), t = decodeURIComponent(((a && a.getAttribute('href')) || '').split('#')[1] || ''); const k = ARTS.findIndex(x => x[0] === t); return k < 0 ? cur : k; };
  const dcStep = d => dispatchEvent(new KeyboardEvent('keydown', { key: d < 0 ? 'ArrowLeft' : 'ArrowRight' }));   // the homepage's own step: the tray moves on
  const sync = k => { let g = 0; while (dcIndex() !== k && g++ < N) dcStep(1); };

  // poses: where the scan sits on the screen. The scan is drawn at the frame's size (R) and scaled.
  //  frame: the scan filling the frame; zoom: ZOOM x, its view at one side of the paint; full: the paint covering box F
  const pFrame = R => ({ x: R.x, y: R.y, s: 1 });
  function pZoom(R, k, side) {
    const [l, r, t, b] = ARTS[k][4], v = 1 / ZOOM, vx = side > 0 ? r - v - INSET : l + INSET, vy = (t + b) / 2 - v / 2;
    return { x: R.x - Math.max(0, Math.min(1 - v, vx)) * ZOOM * R.w, y: R.y - Math.max(0, Math.min(1 - v, vy)) * ZOOM * R.h, s: ZOOM };
  }
  function pFull(R, F, k, grow, side) {
    const [l0, r0, t0, b0] = ARTS[k][4], l = l0 + INSET, r = r0 - INSET, t = t0 + INSET, b = b0 - INSET;
    const s = Math.max(F.w / ((r - l) * R.w), F.h / ((b - t) * R.h)) * grow, pw = (r - l) * R.w * s, cx = (l + r) / 2 * R.w * s, cy = (t + b) / 2 * R.h * s;
    const shift = side * Math.max(0, (pw - F.w) / 2);
    return { x: F.x + F.w / 2 - cx - shift, y: F.y + F.h / 2 - cy, s };
  }
  const tf = p => `translate(${p.x}px, ${p.y}px) scale(${p.s})`;
  const clipR = R => `inset(${R.y}px ${innerWidth - R.x - R.w}px ${innerHeight - R.y - R.h}px ${R.x}px)`;
  const clipF = F => `inset(${F.y}px 0px 0px 0px)`;
  function geo() { const hb = document.querySelector('header').getBoundingClientRect().bottom;
    return { R: box(frameA()), F: { x: 0, y: hb, w: innerWidth, h: innerHeight - hb } }; }

  function layer(k, R, pose, opacity) {
    const ly = document.createElement('div'); ly.className = 'hd-ly'; ly.style.opacity = opacity;
    ly.style.clipPath = MODE === 1 ? clipR(R) : clipF(geo().F);
    const im = document.createElement('img'); im.src = src(k); im.alt = ''; im.draggable = false;
    im.style.width = R.w + 'px'; im.style.height = R.h + 'px'; im.style.transform = tf(pose);
    ly.appendChild(im); fs.insertBefore(ly, hit); ly.k = k; return ly;
  }
  const decoded = ly => { const im = ly.querySelector('img'); return (im.decode ? im.decode() : Promise.resolve()).catch(() => {}); };
  const layers = () => [...fs.querySelectorAll('.hd-ly')];
  const current = () => layers().pop();

  // ---------- the cycle (both modes): the current layer moves for 8s, then the next fades in over it ----------
  function moveFor(k, n) { const { R, F } = geo(), side = n % 2 ? -1 : 1;
    return MODE === 1 ? [pFrame(R), pZoom(R, k, side)] : [pFull(R, F, k, 1, -side), pFull(R, F, k, GROW, side)]; }
  function play(ly, n, dur) {
    const [a, b] = moveFor(ly.k, n), im = ly.querySelector('img');
    if (live) live.cancel();
    live = im.animate([{ transform: tf(a) }, { transform: tf(b) }], { duration: dur, easing: EASE, fill: 'forwards' });
    if (hoverHold) live.pause();
    const id = cycleId, me = live;
    live.finished.then(() => { if (id === cycleId && !stopped) step(ly, n, (ly.k + 1) % N, true); }, () => {});
    return me;
  }
  // bring work k up over the current one; tray: move the homepage's tray on with it
  function step(old, n, k, tray) {
    const id = ++cycleId, { R } = geo(), ly = layer(k, R, moveFor(k, n + 1)[0], 0);
    decoded(ly).then(() => {
      if (id !== cycleId) { ly.remove(); return; }
      cur = k; setInfo(k); if (tray) sync(k);
      layers().forEach(l => { if (l !== ly && l !== old) l.remove(); });
      ly.animate([{ opacity: 0 }, { opacity: 1 }], { duration: XFADE, easing: 'ease-in-out', fill: 'forwards' }).finished.then(() => { if (old && old.parentNode) old.remove(); }, () => {});
      play(ly, n + 1, HOLD + XFADE);
    });
  }

  // ---------- mode 1: over the framed painting ----------
  function setInfo(k) {
    if (MODE !== 1) return;
    infoEl.innerHTML = `<p class="k">${ARTS[k][2]}</p><h2 class="t">${ARTS[k][0]}</h2><p class="d">${ARTS[k][3]}</p><span class="v">View this work</span>`;
  }
  function start1() {
    infoEl = document.createElement('div'); infoEl.className = 'hd-info'; infoEl.setAttribute('aria-hidden', 'true'); fs.appendChild(infoEl);
    const { R } = geo(); Object.assign(infoEl.style, { left: R.x + 'px', top: R.y + R.h / 2 + 'px', width: R.w + 'px', height: R.h / 2 + 'px' });
    cur = dcIndex(); setInfo(cur);
    const ly = layer(cur, R, moveFor(cur, 0)[0], 0);
    decoded(ly).then(() => { ly.style.opacity = 1; play(ly, 0, HOLD); });
    addEventListener('mousemove', e => {   // hover: hold the movement and show the info (the page's own link still takes the click)
      if (stopped) return; const a = frameA(), on = !!(a && a.contains(e.target));
      if (on === hoverHold) return; hoverHold = on; infoEl.classList.toggle('show', on);
      if (live) on ? live.pause() : live.play();
    });
    const stop = e => { if (!e.isTrusted || stopped) return; stopped = true; cycleId++; if (live) live.pause();
      fs.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease', fill: 'forwards' }).finished.then(() => fs.remove()); };
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-rail]')) stop(e); }, true);
    addEventListener('keydown', stop); addEventListener('wheel', stop, { passive: true });
    addEventListener('resize', () => { if (!stopped) { stopped = true; cycleId++; fs.remove(); } });
  }

  // ---------- mode 2: full screen, shrinking into the frame on hover ----------
  function lift(on) {   // full screen: the thumbnails lifted to sit 28px above the foot of the screen
    const h = document.documentElement, rail = document.querySelector('[data-rail]');
    if (on && rail) { const was = h.classList.contains('hd-full') ? parseFloat(h.style.getPropertyValue('--hd-lift')) || 0 : 0;
      h.style.setProperty('--hd-lift', Math.min(0, innerHeight - 28 - (rail.getBoundingClientRect().bottom - was)) + 'px'); }
    h.classList.toggle('hd-full', on);
  }
  let introEls = [], leaveT = 0;
  function intro() {
    const { F } = geo(), wrap = document.createElement('div'); wrap.className = 'hd-intro'; wrap.style.top = F.y + 'px'; wrap.style.height = F.h + 'px';
    wrap.innerHTML = '<img class="tr" src="uploads/arbor-mark-white.svg" alt="" style="height: 38%; transform: translateX(25px)"><img class="w" src="uploads/intro-logo-spaced.png" alt="">';
    fs.insertBefore(wrap, hit); introEls = [wrap];
    const [tr, w] = wrap.querySelectorAll('img'), T = (ms, f) => setTimeout(f, ms);
    T(150, () => tr.style.opacity = 1); T(3550, () => tr.style.opacity = 0); T(5150, () => w.style.opacity = 1); T(11150, () => w.style.opacity = 0);
    T(13200, () => wrap.remove());
  }
  function start2() {
    fs.classList.add('on'); lift(true); setTimeout(() => { if (state === 'full') lift(true); }, 3500);   // again once the tray is in place
    cur = dcIndex();
    const ly = layer(cur, geo().R, moveFor(cur, 0)[0], 0);
    decoded(ly).then(() => {
      if (state !== 'full' || !ly.parentNode) return;
      ly.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease', fill: 'forwards' });
      document.documentElement.classList.add('hd-go');   // the framed painting may show from now on (it is under the full-screen one)
      play(ly, 0, 13000 + HOLD / 2); intro();
    });
    hit.addEventListener('mousemove', e => { if (e.isTrusted && state === 'full' && (Math.abs(e.movementX) + Math.abs(e.movementY)) > 2) shrink(); });
    hit.addEventListener('click', () => { if (state === 'full') location.href = 'Gallery.dc.html#' + encodeURIComponent(ARTS[cur][0]); });
    // a thumbnail or an arrow key while full screen: that work comes up full screen
    const follow = () => setTimeout(() => { const k = dcIndex(); if (state === 'full' && k !== cur) { introEls.forEach(e => e.remove()); introEls = []; step(current(), 0, k, false); } }, 60);
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-rail]')) follow(); }, true);
    addEventListener('keydown', e => { if (e.isTrusted && /^Arrow(Left|Right)$/.test(e.key)) follow(); });
    // off the painting and thumbnails for 0.9s, or the scroll wheel: back to full screen
    addEventListener('mousemove', e => {
      if (state !== 'frame') return;
      const a = frameA(), rail = document.querySelector('[data-rail]'), sec = a && a.parentElement;
      if (sec && (sec.contains(e.target) || (rail && rail.contains(e.target)))) { clearTimeout(leaveT); leaveT = 0; }
      else if (!leaveT) leaveT = setTimeout(() => { leaveT = 0; if (state === 'frame') grow(); }, 900);
    });
    addEventListener('wheel', () => { if (state === 'frame') grow(); }, { passive: true });
  }
  function shrink() {
    state = 'morph'; cycleId++; lift(false);
    introEls.forEach(e => e.remove()); introEls = [];
    const ly = current(); layers().forEach(l => { if (l !== ly) l.remove(); });
    ly.getAnimations().forEach(a => { a.commitStyles?.(); a.cancel(); }); ly.style.opacity = 1;
    const im = ly.querySelector('img'); im.getAnimations().forEach(a => { a.commitStyles?.(); a.cancel(); }); live = null;
    const from = im.style.transform;
    sync(ly.k);   // keep the homepage on the same work
    const { R, F } = geo();
    const anim = [
      im.animate([{ transform: from }, { transform: tf(pFrame(R)) }], { duration: MORPH, easing: SOFT, fill: 'forwards' }),
      ly.animate([{ clipPath: clipF(F) }, { clipPath: clipR(R) }], { duration: MORPH, easing: SOFT, fill: 'forwards' })];
    Promise.all(anim.map(a => a.finished)).then(() => { state = 'frame'; fs.classList.remove('on'); ly.remove(); }, () => {});
  }
  function grow() {
    clearTimeout(leaveT); leaveT = 0; state = 'morph'; cur = dcIndex();
    const { R, F } = geo(); fs.classList.add('on'); lift(true);
    const ly = layer(cur, R, pFrame(R), 1), im = ly.querySelector('img'), to = moveFor(cur, 0)[0];
    ly.style.clipPath = clipR(R);
    const anim = [
      im.animate([{ transform: tf(pFrame(R)) }, { transform: tf(to) }], { duration: MORPH, easing: SOFT, fill: 'forwards' }),
      ly.animate([{ clipPath: clipR(R) }, { clipPath: clipF(F) }], { duration: MORPH, easing: SOFT, fill: 'forwards' })];
    Promise.all(anim.map(a => a.finished)).then(() => {
      if (state !== 'morph') return; state = 'full';
      ly.getAnimations().forEach(a => { a.commitStyles?.(); a.cancel(); }); im.getAnimations().forEach(a => { a.commitStyles?.(); a.cancel(); });
      cycleId++; play(ly, 0, HOLD);
    }, () => {});
  }

  function boot() {
    const a = frameA();
    if (!a || !document.querySelector('[data-rail]') || a.getBoundingClientRect().width < 200) return setTimeout(boot, 60);
    fs = document.createElement('div'); fs.className = 'hd-fs'; document.body.appendChild(fs);
    hit = document.createElement('div'); hit.className = 'hd-hit'; hit.style.top = geo().F.y + 'px'; fs.appendChild(hit);
    if (MODE === 1) setTimeout(start1, 13000); else start2();
  }
  if (document.readyState !== 'loading') boot(); else addEventListener('DOMContentLoaded', boot);   // not 'load': that waits for all nine paintings
})();
