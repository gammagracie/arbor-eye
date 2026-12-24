/* (2026-12-24, Grace; chat: "mobile exploration part 2", made in a cloud coding session) About under 1024px: the Mobile Exploration screens
   in About.dc.html (#mx). One screen at a time by the address's # (#biography, #tree, #process, #studio, as the desktop tabs), crossfading;
   one tab bar at the foot; the menu; Dark / Light; Process's and Studio's photos (tap or swipe the photo, or its dots; a film plays while
   it is the one shown); and Tree of Life's five pictures in a lightbox (#mxLb), opened from the fresco. */
(function () {
  var root = document.documentElement, mx = document.getElementById('mx'), menu = document.getElementById('mxMenu'), lb = document.getElementById('mxLb');
  if (!mx || !menu) return;
  var mq = matchMedia('(max-width: 1023px)'), each = function (l, f) { [].forEach.call(l, f); };
  var ids = { '': 'bio', bio: 'bio', biography: 'bio', tree: 'tree', process: 'process', studio: 'studio' }, cur = null;

  function films(sec) { each(mx.querySelectorAll('video'), function (v) {
    var on = mq.matches && sec && sec.contains(v) && v.classList.contains('on');
    if (on) { if (!v.getAttribute('src')) v.src = v.getAttribute('data-src'); var p = v.play(); if (p && p.catch) p.catch(function () {}); } else if (!v.paused) v.pause();
  }); }
  /* the header is white, with the dark gradient behind it, over a photo; Tree of Life's picture is behind it only in Dark */
  function over() { var sec = document.getElementById('mx-' + cur), o = sec && sec.getAttribute('data-over'); mx.classList.toggle('over', o === '' || o === root.getAttribute('data-theme')); }
  function show() {
    var id = ids[location.hash.slice(1)]; if (!id) return;
    var sec = document.getElementById('mx-' + id);
    each(mx.querySelectorAll('.screen'), function (s) { s.classList.toggle('on', s === sec); if (s === sec) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); });
    each(mx.querySelectorAll('.tabs a'), function (a) { if (a.getAttribute('data-tab') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (cur !== id) { if (mq.matches) scrollTo(0, 0); var c = sec.querySelector('.mx-copy'); c.scrollTop = 0; c.classList.remove('up'); }
    cur = id; over(); films(sec);
  }
  addEventListener('hashchange', show); show();
  mq.addEventListener('change', function () { closeMenu(); closeLb(); films(document.getElementById('mx-' + cur)); });

  /* the text fades in under its heading once it has been scrolled */
  each(mx.querySelectorAll('.mx-copy'), function (c) { c.addEventListener('scroll', function () { c.classList.toggle('up', c.scrollTop > 2); }, { passive: true }); });

  /* a row of pictures one over another: go(k) shows one; swipe() calls back with 1 or -1 */
  function swipe(box, f) { var x0 = null, moved = false;
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; moved = false; }, { passive: true });
    box.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) { moved = true; f(dx < 0 ? 1 : -1); } }, { passive: true });
    return function () { var m = moved; moved = false; return m; }; }

  /* Process's and Studio's photos */
  each(mx.querySelectorAll('.photo.car'), function (box) {
    var slides = box.children, sec = box.closest('.screen'), dots = sec.querySelector('.dots'), n = 0;
    for (var i = 0; i < slides.length; i++) dots.insertAdjacentHTML('beforeend', '<button type="button" aria-label="Show picture ' + (i + 1) + ' of ' + slides.length + '"></button>');
    function go(k) { n = (k + slides.length) % slides.length;
      each(slides, function (s, i) { s.classList.toggle('on', i === n); });
      each(dots.children, function (d, i) { if (i === n) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      films(sec); }
    each(dots.children, function (d, i) { d.addEventListener('click', function () { go(i); }); });
    var swiped = swipe(box, function (d) { go(n + d); });
    box.addEventListener('click', function () { if (!swiped()) go(n + 1); });
    go(0);
  });

  /* Tree of Life's pictures, over the whole screen */
  var lbImgs = lb.querySelectorAll('.lb-slides img'), lbN = 0, lbFrom = null;
  function lbGo(k) { lbN = (k + lbImgs.length) % lbImgs.length;
    each(lbImgs, function (im, i) { im.classList.toggle('on', i === lbN); if (Math.abs(i - lbN) <= 1) im.loading = 'eager'; });
    lb.querySelector('.lb-n').textContent = (lbN + 1) + ' / ' + lbImgs.length; }
  function openLb() { lbFrom = document.activeElement; lb.hidden = false; lbGo(0); lb.querySelector('.lb-x').focus(); }
  function closeLb() { if (lb.hidden) return; lb.hidden = true; if (lbFrom && lbFrom.focus) lbFrom.focus(); }
  mx.querySelector('.photo.tree .fig').addEventListener('click', openLb);
  lb.querySelector('.lb-x').addEventListener('click', closeLb);
  lb.querySelector('.lb-prev').addEventListener('click', function () { lbGo(lbN - 1); });
  lb.querySelector('.lb-next').addEventListener('click', function () { lbGo(lbN + 1); });
  var lbSwiped = swipe(lb.querySelector('.lb-slides'), function (d) { lbGo(lbN + d); });
  lb.querySelector('.lb-slides').addEventListener('click', function () { if (!lbSwiped()) lbGo(lbN + 1); });

  /* menu */
  var btn = document.getElementById('mxMenuBtn');
  function closeMenu() { document.body.classList.remove('mx-menu-open'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Menu'); }
  btn.addEventListener('click', function () { var o = document.body.classList.toggle('mx-menu-open'); btn.setAttribute('aria-expanded', o); btn.setAttribute('aria-label', o ? 'Close menu' : 'Menu'); });
  menu.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href') === '#') { e.preventDefault(); return; } if (e.target === menu || a) closeMenu(); });
  mx.querySelector('[data-search-open]').addEventListener('click', closeMenu);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeMenu(); closeLb(); }
    if (!lb.hidden) { if (e.key === 'ArrowRight') lbGo(lbN + 1); if (e.key === 'ArrowLeft') lbGo(lbN - 1); }
  });

  /* dark and light */
  function setMode(m) { root.setAttribute('data-theme', m); over();
    each(menu.querySelectorAll('.mode button'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === m); });
    try { localStorage.setItem('mx-theme', m); } catch (e) {} }
  each(menu.querySelectorAll('.mode button'), function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); }); });
  setMode(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
})();
