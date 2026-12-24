// (since 2026-11-26, Grace) Home on phones held upright (under 768px) (see home-panel.css):
//  - on load, the intro as on desktop: the Tree of Life, then the wordmark; then a slideshow (since 2026-11-26 late, Grace): each
//    painting opens at its full height, then grows and pans (never showing its paper) for 16s, fades, and the next comes up, round all nine, for as long as the page
//    is open (since 2026-12-06, Grace; a tap or swipe used to end it). The first one moves all through the intro. A swipe, thumbnail
//    or arrow goes on from the work it brings up; a tap on the painting only holds it while the title shows
//  - five thumbnails along the bottom, as on desktop: the current work in the middle, two either side, from all nine Home works
//    (in Home's order, Articulation left out as there); a thumbnail tap loads that work
//  - a swipe left or right moves to the next or previous work (the arrows show for 1s)
//  - a tap on the painting brings up the series, title and "View this work" link, then the arrows either side; all fade after 2s.
//    With a mouse they show while the pointer rests on the painting, which goes on moving (since 2026-12-21, Grace).
//    The arrows can be tapped at any time (they sit at the screen's edges, level with the title); a tap brings the type up too
//  - the footer: with a mouse, resting the pointer at the bottom for 1.5s slides the page up so the footer shows and the
//    thumbnails rise with it, and moving off it slides it back; on a phone the page scrolls up the same way with a finger
//  - the header goes back to its usual colours while the mobile menu is open
// Panels Flow (trial; index.html?flow=1, linked from the mobile menu): the painting drifts, slowly growing, shrinking and panning,
// until the visitor first touches, scrolls or presses a key; then it holds still where it is
(() => {
  // title, file, series line, tagline (not shown on phones), the painting's place in its thumbnail (for Home's thumbnail crop),
  // and the paint in the full scan, just inside its ragged edge (left, right, top, bottom), for the full-screen view
  const W = [
    ['Brilliance', 'select_brilliance', 'Series 4 · Select', 'Light reveals what was always there.', [0.118, 0.878, 0.170, 0.830], [0.124, 0.871, 0.176, 0.826]],
    ['Symbiosis', 'core_symbiosis', 'Series 3 · Core', 'Distinct forms exist through mutual relationships.', [0.120, 0.883, 0.188, 0.818], [0.125, 0.878, 0.192, 0.812]],
    ['Emergence', 'core_emergence-no-dedication', 'Series 3 · Core', 'Variation gives rise to complexity.', [0.117, 0.882, 0.172, 0.828], [0.125, 0.875, 0.178, 0.823]],
    ['Script', 'core_script', 'Series 3 · Core', 'Repeated strokes form a visual language.', [0.118, 0.882, 0.177, 0.828], [0.124, 0.872, 0.184, 0.817]],
    ['Habitat', 'core_habitat', 'Series 3 · Core', 'Living forms establish a shared environment.', [0.122, 0.882, 0.177, 0.823], [0.127, 0.877, 0.181, 0.817]],
    ['Chamber', 'core_chamber', 'Series 3 · Core', 'Defined spaces establish internal relationships.', [0.122, 0.877, 0.185, 0.823], [0.126, 0.873, 0.191, 0.815]],
    ['Affinity', 'core_affinity', 'Series 3 · Core', 'Related forms create a unified field.', [0.117, 0.880, 0.175, 0.833], [0.125, 0.872, 0.180, 0.823]],
    ['Conduit', 'core_conduit', 'Series 3 · Core', 'Pathways connect a shared structure.', [0.108, 0.892, 0.163, 0.823], [0.115, 0.885, 0.173, 0.817]],
    ['Upwelling', 'core_upwelling', 'Series 3 · Core', 'Parallel forms organize a living field.', null, [0.082, 0.920, 0.108, 0.899]]];
  const ARROWS_MS = 1000, TAP_MS = 2000, ARROW_LAG = 350, FOOT_HOLD = 1500, FADE_MS = 500;
  // (since 2026-12-07, Grace) half the speed: 16s a work (it was 8s). The first stays up 15s before it fades, moving at half its old speed too (the whole move would take 26s; it was 13s)
  // (since 2026-12-11, Grace) 65% of that speed: 24.6s a work (was 16s); the first up 23s before it fades, its whole move 40s (was 15s and 26s)
  const MOVE_MS = 24600, FIRST_MS = 23000 + FADE_MS, FIRST_MOVE = 40000;
  // each painting's movement (since 2026-12-07, Grace): it opens with its full height on the screen, top edge to bottom edge, so as much of
  // it shows as a narrow screen allows, then slowly grows (GROW) while it pans one screen's width across, to the right and to the left by
  // turns. Never past the paint, so no paper shows. On a screen wider than the painting it opens at its full width instead
  const GROW = 1.18, EASE = 'cubic-bezier(0.3, 0.12, 0.7, 0.88)';
  function poses(bg, n) {
    const [l, r, t, b] = W[cur][5], w = bg.offsetWidth, h = bg.offsetHeight, p = bg.parentElement, sw = p.clientWidth, sh = p.clientHeight;
    const s0 = Math.max(sh / ((b - t) * h), sw / ((r - l) * w)), d = n % 2 ? -1 : 1;
    return [[s0, d], [s0 * GROW, -d]].map(([s, side]) => {
      const x = side * Math.min(sw / 2, Math.max(0, ((r - l) * w * s - sw) / 2)) / w + (0.5 - (l + r) / 2) * s, y = (0.5 - (t + b) / 2) * s;
      return 'translate(' + (x * 100).toFixed(3) + '%, ' + (y * 100).toFixed(3) + '%) scale(' + s.toFixed(4) + ')';
    });
  }
  const CALM = matchMedia('(prefers-reduced-motion: reduce)');
  let auto = false, held = false, move = null, nextT = 0, moveN = 0;
  const FLOW = /[?&]flow=1\b/.test(location.search);
  // (trial, 2026-12-09, Grace) how the thumbnails move on to the new work: ?tx=fade, they fade out and back in with the new set;
  // ?tx=slide, they glide sideways by one place (the one coming in fades in at the end); without it they change at once
  const TX = (location.search.match(/[?&]tx=(fade|slide|none)\b/) || [])[1] || 'slide';   // (since 2026-12-10, Grace) the thumbnails slide by default, eased like the Gallery strip, no blink; ?tx=fade for the old fade, ?tx=none to change at once
  const MQ = matchMedia('(max-width: 1023px)');   // (since 2026-12-03, Grace) every screen under 1024px wide, upright or not
  let cur = 0, swap = 0, arT = 0, x0 = null, y0 = null, warmed = false, started = false;
  const q = s => document.querySelector(s);
  const href = k => 'Gallery.dc.html#' + encodeURIComponent(W[k][0]);
  const mod = k => (k % W.length + W.length) % W.length;
  // Home's thumbnail crop: the scan zoomed so a thin edge of its paper shows (the painting 85.2% of the width, 82% of the height)
  const zoom = f => { if (!f) return ''; const [x0, x1, y0, y1] = f, k = Math.min(0.852 / (x1 - x0), 0.82 / (y1 - y0)), at = (lo, hi) => Math.min(0, Math.max(1 - k, 0.5 - (lo + hi) / 2 * k)) * 100; return 'translate(' + at(x0, x1).toFixed(2) + '%, ' + at(y0, y1).toFixed(2) + '%) scale(' + k.toFixed(4) + ')'; };
  const warm = () => { if (warmed || !MQ.matches) return; warmed = true; W.forEach(w => { new Image().src = '../assets/works/' + w[1] + '.jpg'; }); };
  // the five thumbnails: slots -2..2 around the current work
  let lastCur = 0, txT = 0;   // (the page opens on work 0)
  // (since 2026-12-11, Grace) every thumbnail at the same opacity (1 since later that day; it was 0.75), the current one too (home-panel.css), so a slide no longer ends with the middle one snapping from full to 0.75
  function strip() {
    const prev = lastCur; lastCur = cur;
    if (TX && TX !== 'none' && prev !== null && prev !== cur) {
      let d = mod(cur - prev); if (d > W.length / 2) d -= W.length;   // the shortest way round: + forward, - back
      const bs = [...document.querySelectorAll('.hp-strip button[data-slot]')];
      if (TX === 'fade') {
        bs.forEach(b => b.animate([{ opacity: getComputedStyle(b).opacity }, { opacity: 0 }], { duration: 300, easing: 'ease-in', fill: 'forwards' }));
        clearTimeout(txT); txT = setTimeout(() => { draw(); bs.forEach(b => { b.getAnimations().forEach(a => a.cancel()); b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' }); }); }, 320);
        return;
      }
      // slide (since 2026-12-10, Grace): the whole row glides one way like the Gallery strip; the work leaving slides off and fades,
      // the one arriving slides in from beyond the edge; thumbnails are preloaded, so nothing blinks
      const r1 = bs[1].getBoundingClientRect(), step = bs[2].getBoundingClientRect().left - r1.left, n = Math.max(-2, Math.min(2, d));
      const vis = bs.filter(b => getComputedStyle(b).display !== 'none').map(b => +b.dataset.slot), lo = Math.min(...vis), hi = Math.max(...vis);
      const host = bs[0].parentNode, hr = host.getBoundingClientRect(), EASE = 'cubic-bezier(0.3, 0.05, 0.15, 1)', MS = 1100;
      host.querySelectorAll('.hp-ghost').forEach(g => g.remove());
      bs.forEach(b => { const s = +b.dataset.slot; if (vis.indexOf(s) < 0 || (s - n >= lo && s - n <= hi)) return;
        const r = b.getBoundingClientRect(), g = b.cloneNode(true);
        g.className = 'hp-ghost'; g.removeAttribute('data-slot'); g.removeAttribute('aria-current'); g.setAttribute('aria-hidden', 'true'); g.tabIndex = -1;
        Object.assign(g.style, { position: 'absolute', left: (r.left - hr.left) + 'px', top: (r.top - hr.top) + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, pointerEvents: 'none' });
        host.appendChild(g);
        g.animate([{ transform: 'none', opacity: getComputedStyle(b).opacity }, { transform: 'translateX(' + (-n * step) + 'px)', opacity: 0 }], { duration: MS, easing: EASE, fill: 'forwards' }).onfinish = () => g.remove(); });
      draw();
      bs.forEach(b => { b.getAnimations().forEach(a => a.cancel());
        const s = +b.dataset.slot, from = s + n, edge = from > hi || from < lo;
        b.animate([{ transform: 'translateX(' + (n * step) + 'px)', opacity: edge ? 0 : 1 }, { transform: 'none', opacity: 1 }], { duration: MS, easing: EASE }); });
      return;
    }
    draw();
  }
  let thumbsWarm = false;
  function draw() {
    if (!thumbsWarm) { thumbsWarm = true; W.forEach(w => { new Image().src = '../assets/thumbs/' + w[1] + '.jpg'; }); }   // (since 2026-12-10) every thumbnail loaded ahead, so a slide never shows an empty frame
    document.querySelectorAll('.hp-strip button[data-slot]').forEach(b => {
      const k = mod(cur + +b.dataset.slot), w = W[k], im = b.querySelector('img');
      if (b.dataset.k !== String(k)) { b.dataset.k = k; im.src = '../assets/thumbs/' + w[1] + '.jpg'; im.style.transform = zoom(w[4]); b.setAttribute('aria-label', w[0]); }
      b.setAttribute('aria-current', String(b.dataset.slot === '0'));
    });
  }
  function showArrows(ms) {
    const p = q('.hp'); if (!p) return;
    p.classList.add('arr-on'); clearTimeout(arT); arT = setTimeout(() => p.classList.remove('arr-on'), ms || ARROWS_MS);
  }
  function pick(k, glide) {   // glide (since 2026-11-29, Grace): a thumbnail tap, an arrow or a swipe brings the work in with the slideshow's movement
    const bg = q('.hp-bg'); if (!bg) return;
    k = mod(k); if (k === cur) return; cur = k; const w = W[k];
    strip(); bg.style.opacity = 0; clearTimeout(swap); clearTimeout(nextT); if (over) q('.hp').classList.remove('tx-on');   // (the type fades over to the new work's with it)
    swap = setTimeout(() => {
      // (since 2026-12-11, Grace: a tap was jumpy on phones) the new painting is decoded in full before it shows, so the phone isn't
      // still decoding it while it fades in and moves
      bg.onload = () => { const src = bg.src; (bg.decode ? bg.decode() : Promise.resolve()).catch(() => {}).then(() => requestAnimationFrame(() => { if (bg.src !== src) return; if (auto) play(); else if (glide) play(true); bg.style.opacity = 1; })); };
      bg.onerror = () => { if (auto) { clearTimeout(nextT); nextT = setTimeout(() => pick(cur + 1), 8000); } };
      if (!auto && move) { move.cancel(); move = null; }
      bg.src = '../assets/works/' + w[1] + '.jpg'; bg.alt = w[0];
      q('.hp-k').textContent = w[2]; q('.hp-t').textContent = w[0]; q('.hp-d').textContent = w[3]; q('.hp-btn').href = href(k); if (over) q('.hp').classList.add('tx-on');
    }, FADE_MS);   // (26 Nov late) the new painting goes in only once the old one has faded right out, so nothing pops
  }
  // the slideshow: the painting moves for 16s, fades, and the next one comes up and moves in turn
  function play(once, ms = MOVE_MS, full = ms) {   // once: one move only, with no next work after it (Panels Flow); ms: how long it is up; full: how long the whole move would take (the first fades part-way through)
    const bg = q('.hp-bg'); if (!bg || (!auto && !once)) return;
    const [a, b] = poses(bg, moveN++);
    if (move) move.cancel();
    // the first painting starts from where it already sits (its resting pose, the first move's start), so nothing jumps; the later ones start their own move as they fade in
    const from = moveN === 1 && !once ? getComputedStyle(bg).transform : a;
    bg.style.transform = a;   // where it stays with Reduce Motion on
    if (!CALM.matches && bg.animate) move = bg.animate([{ transform: from, easing: EASE }, { transform: b }], { duration: full, fill: 'forwards' });
    endsAt = performance.now() + ms; clearTimeout(nextT); if (once) return;
    if (held) { left = ms; if (move) move.pause(); } else queue(ms);
  }
  // the phone turned, or the window resized: the same move, fitted to the new shape
  addEventListener('resize', () => { const bg = q('.hp-bg'); if (!bg || !moveN || !MQ.matches || !bg.offsetWidth) return; const [a, b] = poses(bg, moveN - 1); bg.style.transform = a; if (move) move.effect.setKeyframes([{ transform: a, easing: EASE }, { transform: b }]); }, { passive: true });
  // the next work, once this one's move has ms left to run (the fade out ends as the move does)
  let endsAt = 0, left = 0;
  const queue = ms => { endsAt = performance.now() + ms; clearTimeout(nextT); nextT = setTimeout(() => { if (auto) pick(cur + 1); }, Math.max(0, ms - FADE_MS)); };
  // a tap on the painting holds it while its title shows, then it goes on from there
  function hold() { if (!auto || held) return; held = true; clearTimeout(nextT); left = Math.max(FADE_MS, endsAt - performance.now()); if (move) move.pause(); }
  function go() { if (!held) return; held = false; const bg = q('.hp-bg'); if (!auto || !bg || bg.style.opacity === '0') return; if (move && move.playState === 'paused') move.play(); queue(left); }
  // the intro, timed as on desktop (index.html): the tree in from 0.15s, away from 3.55s, the wordmark in from 5.15s, away from
  // 11.15s. A tap, swipe or key cuts it short (a quicker fade)
  let iT = [], inIntro = false;
  function intro() {
    if (!q('.hp')) return; inIntro = true; if (!FLOW) { auto = true; play(false, FIRST_MS, FIRST_MOVE); }
    const at = (ms, f) => iT.push(setTimeout(() => { const n = q('.hp'); if (n) f(n); }, ms));
    at(150, n => n.classList.add('i-tree')); at(3550, n => n.classList.remove('i-tree'));
    at(5150, n => n.classList.add('i-mark')); at(11150, n => n.classList.remove('i-mark')); at(13000, () => { inIntro = false; if (wantOver) hover(true); });
  }
  function endIntro() {
    if (!inIntro) return; inIntro = false; iT.forEach(clearTimeout); iT = [];
    const p = q('.hp'); if (p) { p.classList.add('i-skip'); p.classList.remove('i-tree', 'i-mark'); }
  }
  // a tap: the type, then the arrows; both away after 2s (counted again from each tap)
  // with a mouse (since 2026-12-21, Grace: a desktop browser at a phone's size): the type and arrows show for as long as the pointer rests on the
  // painting, which keeps moving and changing under them. Not until the intro is over, as on desktop. A finger still taps (reveal)
  let over = false, wantOver = false;
  function hover(on) {
    wantOver = on; const p = q('.hp'); if (!p) return; on = on && started && !inIntro; if (on === over) return;
    over = on; rvT.forEach(clearTimeout); clearTimeout(arT); p.classList.toggle('tx-on', on); p.classList.toggle('arr-on', on); go();
  }
  let rvT = [];
  function reveal() {
    const p = q('.hp'); if (!p) return; endIntro(); rvT.forEach(clearTimeout); clearTimeout(arT);
    if (wantOver) { over = true; p.classList.add('tx-on', 'arr-on'); return; }   // a click with the mouse resting on it: nothing to hold or to time
    p.classList.add('tx-on'); hold();
    rvT = [setTimeout(() => p.classList.add('arr-on'), ARROW_LAG), setTimeout(() => { p.classList.remove('tx-on', 'arr-on'); go(); }, TAP_MS)];
  }
  // first showing: once the painting is in. The page rebuilds its markup after it loads, so this looks for the panel afresh
  // every 100ms (for up to 15s) rather than holding on to the first copy it finds
  let tries = 0;
  function start() {
    if (started || !MQ.matches) return;
    if (window.__hpHold) { setTimeout(start, 100); return; }   // (2026-12-19, mobile-test.html) held while Ned's photo opens the page (ned-mobile.js)
    const bg = q('.hp-bg');
    if (bg && bg.complete && bg.naturalWidth && bg.getBoundingClientRect().width) { started = true; if (FLOW) q('.hp').classList.add('flow'); strip(); intro(); return; }
    if (++tries < 150) setTimeout(start, 100);
  }
  start(); MQ.addEventListener('change', () => { tries = 0; start(); });
  const menu = () => { const n = q('nav[data-screen-label="Mobile menu"]'); document.documentElement.classList.toggle('hp-menu', !!n && n.style.visibility === 'visible'); };
  document.addEventListener('click', e => {
    setTimeout(menu, 30);
    const t = e.target.closest ? e.target : null; if (!t || !t.closest('.hp')) return;
    const b = t.closest('.hp-strip button'); if (b) { endIntro(); return pick(cur + +b.dataset.slot, true); }
    if (t.closest('.hp-strip')) return;
    const a = t.closest('.hp-arr'); if (a) { pick(cur + (a.classList.contains('next') ? 1 : -1), true); return reveal(); }
    if (t.closest('a')) return;   // the "View this work" link goes there itself
    reveal();
  });
  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !MQ.matches) return;
    const t = e.target.closest ? e.target : null; hover(!!t && !!t.closest('.hp') && !t.closest('.hp-strip'));
  }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => hover(false));
  document.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { wantOver = over = false; } }, { passive: true });
  document.addEventListener('keydown', () => setTimeout(menu, 30));
  addEventListener('resize', () => setTimeout(menu, 30), { passive: true });
  document.addEventListener('touchstart', e => {
    const inside = e.target.closest && e.target.closest('.hp');   // (since 2026-12-07, Grace) from anywhere on it, the thumbnails too
    x0 = inside ? e.touches[0].clientX : null; y0 = inside ? e.touches[0].clientY : null; warm();
  }, { passive: true });
  document.addEventListener('touchend', e => {
    if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { endIntro(); pick(cur + (dx < 0 ? 1 : -1), true); showArrows(); }
  }, { passive: true });
  // the footer, with a mouse: as footer-peek.js does on desktop, but the page itself slides up (so the thumbnails rise with the
  // footer) after the pointer rests in the bottom 20px for 1.5s, and back down once it moves above the footer
  // (since 2026-12-06) by scrollTop: a11y.js's scrollTo drops the { top } form, so the page never moved
  let fT = 0, fUp = false;
  const slide = y => { const r = document.documentElement; r.style.scrollBehavior = CALM.matches ? 'auto' : 'smooth'; r.scrollTop = y; };
  addEventListener('mousemove', e => {
    if (!MQ.matches || !q('.hp')) return;
    const max = document.documentElement.scrollHeight - innerHeight, f = q('footer'); if (max < 10 || !f) return;
    if (e.clientY >= innerHeight - 20) { if (!fUp && !fT) fT = setTimeout(() => { fT = 0; fUp = true; slide(max); }, FOOT_HOLD); }
    else { clearTimeout(fT); fT = 0; if (fUp && e.clientY < innerHeight - f.offsetHeight - 10) { fUp = false; slide(0); } }
  }, { passive: true });
  document.addEventListener('mouseleave', () => { clearTimeout(fT); fT = 0; });
  // Flow: the first touch, click, scroll or key press stops the drift for good
  const still = () => { const p = q('.hp.flow'); if (p) p.classList.add('still'); };
  ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach(ev => addEventListener(ev, still, { passive: true, capture: true }));
  // the menu's trial link: to Panels Flow, or back to the plain panel while on Flow
  const flowLink = () => { const a = q('a[data-flow-link]'); if (a && FLOW) { a.href = 'index.html'; a.textContent = 'Home: Panels (test)'; } };
  document.addEventListener('click', () => setTimeout(flowLink, 0), true);
  addEventListener('load', () => setTimeout(warm, 1500));
})();
// (since 2026-12-18, Grace) phones and tablets (under 1024px): the thumbnails line up with the logo's left edge and the menu button's right edge
// only when they are already within 30px of it (each side) and the space between them would then be 35px or less. Otherwise they sit together
// in the middle at their usual spacing, never more than 35px between them.
(() => {
  const MQ = matchMedia('(max-width: 1023px)');
  function fit() {
    const s = document.querySelector('.hp-strip'); if (!s) return;
    if (!MQ.matches) { s.style.justifyContent = ''; s.style.gap = ''; return; }
    const bs = [...s.querySelectorAll('button')].filter(b => b.offsetWidth), n = bs.length; if (n < 2) return;
    const cs = getComputedStyle(s), W = s.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), t = bs.reduce((a, b) => a + b.getBoundingClientRect().width, 0);
    const side = matchMedia('(orientation: landscape) and (max-height: 500px)').matches;
    const usual = Math.min(35, side ? 28 : 2 * 1.45 * Math.min(18, Math.max(12, 0.014 * innerWidth + 6)) - 7);   // the spacing they have without lining up
    const spread = (W - t) / (n - 1), off = (W - t - (n - 1) * usual) / 2;
    if (off <= 30 && spread <= 35 && spread >= 0) { s.style.justifyContent = 'space-between'; s.style.gap = '0px'; }
    else { s.style.justifyContent = 'center'; s.style.gap = usual + 'px'; }
  }
  let r = 0; const soon = () => { cancelAnimationFrame(r); r = requestAnimationFrame(fit); };
  addEventListener('resize', soon, { passive: true }); addEventListener('load', soon); document.addEventListener('DOMContentLoaded', soon);
  [300, 1200, 3000].forEach(t => setTimeout(soon, t));
})();
