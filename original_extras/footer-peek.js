// (since 2026-11-13, Grace) desktop, every page: the footer stays out of sight below the window's bottom edge. When the pointer
// reaches the bottom 20px of the window and rests there 1.5s it slides up (since 2026-11-26; 2.5s from 25 Nov, at once before); once the pointer moves off it, it slides back down. It also shows while
// something in it has keyboard focus. Phones and touch screens keep the footer as before.
(() => {
  const MQ = '(min-width: 1024px) and (hover: hover) and (pointer: fine)';
  const st = document.createElement('style');
  st.textContent = '@media ' + MQ + ' { html.fp footer { position: fixed !important; left: 0 !important; right: 0 !important; top: auto !important; bottom: 0 !important; margin: 0 !important; z-index: 60 !important; transform: translateY(100%); transition: transform 0.45s cubic-bezier(0.25, 0.1, 0.25, 1); } html.fp.fp-up footer { transform: none; } }';
  document.head.appendChild(st);
  const root = document.documentElement; root.classList.add('fp');
  const mq = matchMedia(MQ); let up = false, wait = 0;
  const HOLD = 1500;   // (since 2026-11-26, Ned via Grace; 2.5s from 25 Nov) how long the pointer stays in the bottom 20px before the footer slides up
  const set = v => { if (v !== up) { up = v; root.classList.toggle('fp-up', v); } };
  addEventListener('mousemove', e => {
    if (!mq.matches) return;
    const f = document.querySelector('footer'); if (!f) return;
    if (e.clientY >= innerHeight - 20) { if (!up && !wait) wait = setTimeout(() => { wait = 0; set(true); }, HOLD); }
    else { clearTimeout(wait); wait = 0; }
    if (up && e.clientY >= innerHeight - 20) return;
    else if (up && e.clientY < innerHeight - f.offsetHeight) set(false);
  }, { passive: true });
  document.addEventListener('mouseleave', () => { clearTimeout(wait); wait = 0; set(false); });
  document.addEventListener('focusin', e => set(!!(e.target.closest && e.target.closest('footer'))));
  // (since 2026-12-06, Grace) under 1024px, with a mouse: the footer keeps its place at the end of the page, and resting the pointer at the
  // bottom of the window brings it up there too, over the page. (The homepage has its own, home-panel.js; a touch screen has no pointer to rest.)
  const SMALL = matchMedia('(max-width: 1023px)'); let sUp = false, sT = 0, anim = null;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const slide = (f, a, b) => { if (anim) anim.cancel(); anim = f.animate([{ transform: a }, { transform: b }], { duration: calm.matches ? 1 : 450, easing: 'cubic-bezier(0.25, 0.1, 0.25, 1)' }); return anim; };
  const st2 = document.createElement('style');
  st2.textContent = '@media (max-width: 1023px) { html.fp-small footer { position: fixed !important; left: 0 !important; right: 0 !important; top: auto !important; bottom: 0 !important; margin: 0 !important; z-index: 18 !important; } }';
  document.head.appendChild(st2);
  const down = now => { clearTimeout(sT); sT = 0; if (!sUp) return; sUp = false; const f = document.querySelector('footer');
    if (now || !f) { if (anim) anim.cancel(); root.classList.remove('fp-small'); return; }
    slide(f, 'none', 'translateY(100%)').onfinish = () => { if (!sUp) root.classList.remove('fp-small'); }; };
  addEventListener('pointermove', e => {
    if (!SMALL.matches || e.pointerType !== 'mouse' || document.querySelector('.hp')) return;
    const f = document.querySelector('footer'); if (!f) return;
    if (e.clientY >= innerHeight - 20) { if (!sUp && !sT) sT = setTimeout(() => { sT = 0; if (f.getBoundingClientRect().top < innerHeight - 4) return;   // already on screen
      sUp = true; root.classList.add('fp-small'); slide(f, 'translateY(100%)', 'none'); }, HOLD); }
    else { clearTimeout(sT); sT = 0; if (sUp && e.clientY < innerHeight - f.offsetHeight) down(); }
  }, { passive: true });
  document.addEventListener('mouseleave', () => down());
  SMALL.addEventListener('change', () => down(true));
})();
