/* (2026-12-24, Grace; chat: "mobile exploration part 2", made in a cloud coding session) About under 1024px: the Mobile Exploration screens
   in About.dc.html (#mx). One screen at a time by the address's # (#biography, #tree, #process, #studio, as the desktop tabs), the menu,
   Dark / Light, and each screen's photos (tap or swipe the photo, or its dots; a film plays while it is the one shown). */
(function () {
  var root = document.documentElement, mx = document.getElementById('mx'), menu = document.getElementById('mxMenu');
  if (!mx || !menu) return;
  var mq = matchMedia('(max-width: 1023px)'), each = function (l, f) { [].forEach.call(l, f); };
  var ids = { '': 'bio', bio: 'bio', biography: 'bio', tree: 'tree', process: 'process', studio: 'studio' }, cur = null;

  function films(sec) { each(mx.querySelectorAll('video'), function (v) {
    var on = mq.matches && sec && sec.contains(v) && v.classList.contains('on');
    if (on) { if (!v.getAttribute('src')) v.src = v.getAttribute('data-src'); var p = v.play(); if (p && p.catch) p.catch(function () {}); } else if (!v.paused) v.pause();
  }); }
  function show() {
    var id = ids[location.hash.slice(1)]; if (!id) return;
    var sec = document.getElementById('mx-' + id);
    each(mx.querySelectorAll('.screen'), function (s) { s.classList.toggle('on', s === sec); });
    mx.classList.toggle('over', sec.hasAttribute('data-over'));
    if (cur !== id && mq.matches) { scrollTo(0, 0); var b = sec.querySelector('.bio'); if (b) b.scrollTop = 0; }
    cur = id; films(sec);
  }
  addEventListener('hashchange', show); show();
  mq.addEventListener('change', function () { closeMenu(); films(document.getElementById('mx-' + cur)); });

  /* each screen's photos */
  each(mx.querySelectorAll('.photo.car'), function (box) {
    var slides = box.children, sec = box.closest('.screen'), dots = sec.querySelector('.dots'), n = 0, x0 = null, moved = false;
    for (var i = 0; i < slides.length; i++) dots.insertAdjacentHTML('beforeend', '<button type="button" aria-label="Show picture ' + (i + 1) + ' of ' + slides.length + '"></button>');
    function go(k) { n = (k + slides.length) % slides.length;
      each(slides, function (s, i) { s.classList.toggle('on', i === n); });
      each(dots.children, function (d, i) { if (i === n) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      films(sec); }
    each(dots.children, function (d, i) { d.addEventListener('click', function () { go(i); }); });
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; moved = false; }, { passive: true });
    box.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) { moved = true; go(n + (dx < 0 ? 1 : -1)); } }, { passive: true });
    box.addEventListener('click', function () { if (moved) { moved = false; return; } go(n + 1); });
    go(0);
  });

  /* menu */
  var btn = document.getElementById('mxMenuBtn');
  function closeMenu() { document.body.classList.remove('mx-menu-open'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Menu'); }
  btn.addEventListener('click', function () { var o = document.body.classList.toggle('mx-menu-open'); btn.setAttribute('aria-expanded', o); btn.setAttribute('aria-label', o ? 'Close menu' : 'Menu'); });
  menu.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href') === '#') { e.preventDefault(); return; } if (e.target === menu || a) closeMenu(); });
  mx.querySelector('[data-search-open]').addEventListener('click', closeMenu);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* dark and light */
  function setMode(m) { root.setAttribute('data-theme', m);
    each(menu.querySelectorAll('.mode button'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === m); });
    try { localStorage.setItem('mx-theme', m); } catch (e) {} }
  each(menu.querySelectorAll('.mode button'), function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); }); });
  setMode(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
})();
