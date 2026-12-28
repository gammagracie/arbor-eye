/* (2026-12-24, Grace; chat: "mobile exploration part 2", made in a cloud coding session) About under 1024px: the Mobile Exploration screens
   in About.dc.html (#mx). One screen at a time by the address's # (#biography, #tree, #process, #studio, as the desktop tabs), crossfading;
   one tab bar at the foot; the menu; Process's and Studio's photos (tap or swipe the photo, or its dots; a film plays while
   it is the one shown). */
(function () {
  var root = document.documentElement, mx = document.getElementById('mx'), menu = document.getElementById('mxMenu');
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
  /* (since 2026-12-27, Grace) how Tree of Life opens: the sculpture moves aside as the fresco comes in (.tol2 in about-mobile.css). The opening before it is still at About.dc.html?tol=1#tree
     (2026-12-28, Grace) no movement any more: the picture it ended on is there at once (.tol-still); the moving one is kept at About.dc.html?tol=2#tree, on the More page as Mobile animated ToL */
  if (!/[?&]tol=1\b/.test(location.search)) { mx.classList.add('tol2'); if (!/[?&]tol=2\b/.test(location.search)) mx.classList.add('tol-still'); mx.querySelector('#mx-tree .fig').insertAdjacentHTML('beforeend', '<img class="pin" src="uploads/about/tree-of-life-pin.webp" alt="The small steel tree">'); }
  addEventListener('hashchange', show); show();
  mq.addEventListener('change', function () { closeMenu(); films(document.getElementById('mx-' + cur)); });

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

  /* menu */
  var btn = document.getElementById('mxMenuBtn');
  function closeMenu() { document.body.classList.remove('mx-menu-open'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Menu'); }
  btn.addEventListener('click', function () { var o = document.body.classList.toggle('mx-menu-open'); btn.setAttribute('aria-expanded', o); btn.setAttribute('aria-label', o ? 'Close menu' : 'Menu'); });
  menu.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href') === '#') { e.preventDefault(); return; } if (e.target === menu || a) closeMenu(); });
  mx.querySelector('[data-search-open]').addEventListener('click', closeMenu);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

})();
