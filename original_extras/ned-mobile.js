/* (2026-12-19, Grace) mobile-test.html: phones (under 1024px) open on the photo of Ned at his window, as desktop Trial 4 (home-drift.js
   data-mode 4): it fades in over 1s, zooms slowly (to 1.17x over 7s), flashes to white (0.8s, from 5.2s), and the white fades off (1.3s)
   onto the phone homepage's moving painting, whose opening (home-panel.js) waits for the flash. A tap skips it. */
(() => {
  if (!matchMedia('(max-width: 1023px)').matches) return;
  window.__hpHold = true;
  const css = document.createElement('style');
  css.textContent = '.nm { position: fixed; inset: 0; z-index: 19; overflow: hidden; background: #fff; opacity: 0; }' +
    '.nm img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 46% 50%; transform-origin: 45% 30%; will-change: transform; }' +
    '.nm i { position: absolute; inset: 0; background: #fff; opacity: 0; }';
  document.head.appendChild(css);
  const release = () => { window.__hpHold = false; };
  const build = () => {
    const w = document.createElement('div'), im = new Image(), fl = document.createElement('i');
    w.className = 'nm'; w.setAttribute('aria-hidden', 'true'); im.alt = ''; im.draggable = false;
    im.sizes = '100vw'; im.srcset = '../assets/hero-1600.webp 1600w, ../assets/hero-2400.webp 2400w';
    w.append(im, fl); document.body.appendChild(w);
    const run = (e, k, d, delay, easing) => e.animate(k, { duration: d, delay: delay || 0, easing: easing || 'ease', fill: 'forwards' });
    let done = false;
    const finish = (quick) => { if (done) return; done = true; release();
      w.getAnimations().forEach(a => a.pause());
      run(w, [{ opacity: getComputedStyle(w).opacity }, { opacity: 0 }], quick ? 400 : 1300, quick ? 0 : 150, 'cubic-bezier(0.3, 0, 0.3, 1)').finished.then(() => w.remove()); };
    Promise.race([im.decode(), new Promise((_, no) => setTimeout(no, 5000))]).then(() => {
      if (done) return;
      run(w, [{ opacity: 0 }, { opacity: 1 }], 1000);
      run(im, [{ transform: 'scale(1)' }, { transform: 'scale(1.17)' }], 7000, 0, 'cubic-bezier(0.3, 0.1, 0.7, 0.9)');
      run(fl, [{ opacity: 0 }, { opacity: 1 }], 800, 5200, 'cubic-bezier(0.45, 0, 0.55, 1)').finished.then(() => finish(false));
    }).catch(() => { done = true; release(); w.remove(); });
    w.addEventListener('click', () => finish(true)); w.addEventListener('touchstart', () => finish(true), { passive: true });
  };
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
