/* (2026-12-26, Grace; chat: "mobile exploration part 2", made in a cloud coding session) TEST: the script for m-gallery.html. The screen is chosen by
   the address: #list, #grid, #look=FILE (one work picked from the list), #work=FILE (the work's page). Works and the backdrop set are in m-works.js. */
(function () {
  var root = document.documentElement, mx = document.getElementById('mx'), menu = document.getElementById('mxMenu');
  function $(id) { return document.getElementById(id); }
  function each(l, f) { Array.prototype.forEach.call(l, f); }
  var THUMB = 'assets/gal-thumbs-m70/', FULL = 'assets/works-m70-2000/';
  var ARROW = '<svg class="arr" viewBox="0 0 17.6 15" aria-hidden="true"><path d="M1 7.5h15.6M10.1 1 16.6 7.5 10.1 14"/></svg>';
  var byFile = {}; MX_WORKS.forEach(function (w) { byFile[w.f] = w; });
  if (/[?&]nav=arrows/.test(location.search)) mx.classList.add('arrows');

  /* the series shown (remembered while the tab is open) and the works in it, in the Gallery's order */
  var series = 'All'; try { series = sessionStorage.getItem('mx-series') || 'All'; } catch (e) {}
  if (series !== 'All' && MX_SERIES.indexOf(series) < 0) series = 'All';
  if (!/^#(look|work)=/.test(location.hash)) series = 'All';   /* (since 2026-12-27, Grace) arriving from the menu: All Works, whatever series was looked at before */
  function shown() { return MX_WORKS.filter(function (w) { return series === 'All' || (series === 'Limited Edition' ? w.l : w.s === series); }); }

  /* the moving picture: two images, one fading over the other when the work changes */
  var bgs = mx.querySelectorAll('.bg img'), bgN = 0, bgFile = null;
  function setBg(w) { if (!w || w.f === bgFile) return; bgFile = w.f; var next = bgs[1 - bgN], old = bgs[bgN];
    next.className = w.r < 1 ? 'tall' : ''; next.onload = function () { next.classList.add('on'); old.classList.remove('on'); };
    next.src = FULL + w.f; bgN = 1 - bgN; markRow(); }
  var pool = (typeof MX_BACKDROPS !== 'undefined' && MX_BACKDROPS.length ? MX_BACKDROPS.map(function (f) { return byFile[f]; }).filter(Boolean) : MX_WORKS);
  var first = pool[Math.floor(Math.random() * pool.length)];

  /* list and two columns */
  var list = $('mxList'), grid = $('mxGrid');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function build() { var ws = shown();
    list.innerHTML = ws.map(function (w) { return '<a href="#look=' + w.f + '" data-f="' + w.f + '"><span class="th"><img src="' + THUMB + w.f + '" alt="" loading="lazy"></span><span><span class="t">' + esc(w.t) + '</span><span class="cap sub" hidden>View full work</span></span>' + ARROW + '</a>'; }).join('');
    grid.innerHTML = ws.map(function (w) { return '<a href="#work=' + w.f + '"><span class="box"><img src="' + THUMB + w.f + '" alt="' + esc(w.t) + '" loading="lazy"></span><span class="t">' + esc(w.t) + '</span></a>'; }).join('');
    $('mxSeries').firstElementChild.textContent = series === 'All' ? 'All Works' : series;
    each($('mxDrop').children, function (b) { if (b.getAttribute('data-s') === series) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    markRow(); }
  /* the row of the work in the picture says View full work, and opens its page at once */
  function markRow() { each(list.children, function (a) { var on = a.getAttribute('data-f') === bgFile;
    a.querySelector('.sub').hidden = !on; a.style.fontWeight = on ? '700' : ''; a.setAttribute('href', (on ? '#work=' : '#look=') + a.getAttribute('data-f')); }); }
  function rowIntoView() { var a = list.querySelector('a[data-f="' + bgFile + '"]'); if (a) list.scrollTop = Math.max(0, a.offsetTop - list.offsetTop); }

  /* the series menu */
  var drop = $('mxDrop'), sBtn = $('mxSeries');
  drop.innerHTML = ['All'].concat(MX_SERIES).map(function (s) { return '<button type="button" role="menuitem" data-s="' + s + '">' + (s === 'All' ? 'All Works' : s) + '</button>'; }).join('');
  function closeDrop() { mx.classList.remove('drop-open'); sBtn.setAttribute('aria-expanded', 'false'); }
  sBtn.addEventListener('click', function (e) { e.stopPropagation(); sBtn.setAttribute('aria-expanded', mx.classList.toggle('drop-open')); });
  function setSeries(s) { series = s; try { sessionStorage.setItem('mx-series', s); } catch (e) {} build(); list.scrollTop = 0; grid.scrollTop = 0; }
  drop.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; setSeries(b.getAttribute('data-s')); closeDrop();
    if (mode === 'look') location.hash = '#list'; });
  document.addEventListener('click', function (e) { if (!e.target.closest('#mxDrop')) closeDrop(); });

  /* list / two columns */
  var view = 'list'; try { view = sessionStorage.getItem('mx-view') === 'grid' ? 'grid' : 'list'; } catch (e) {}
  each(mx.querySelectorAll('.views button'), function (b) { b.addEventListener('click', function () { location.hash = '#' + b.getAttribute('data-view'); }); });

  /* a work's neighbours: within the series shown, or the whole Gallery when the work is not in it */
  function around(w, d) { var ws = shown(), i = ws.indexOf(w); if (i < 0) { ws = MX_WORKS; i = ws.indexOf(w); } return ws[(i + d + ws.length) % ws.length]; }

  var mode = 'list', cur = null;
  function route() { var h = decodeURIComponent(location.hash.replace('#', '')), m = /^(look|work)=(.+)$/.exec(h), w = m && byFile[m[2]];
    closeDrop();
    if (w && m[1] === 'look') { mode = 'look'; cur = w; setBg(w);
      $('lookTitle').textContent = w.t; $('lookThumb').src = THUMB + w.f; $('lookGo').setAttribute('href', '#work=' + w.f);
    } else if (w) { mode = 'work'; cur = w; setBg(w);
      var img = $('workImg'); img.src = FULL + w.f; img.alt = w.t + ', ' + w.m.toLowerCase() + ' by Ned Church';
      $('workLtd').hidden = !w.l; $('workYear').textContent = w.y; $('workTitle').textContent = w.t; $('workQuote').textContent = w.q; $('workQuote').hidden = !w.q;
      $('workSeries').textContent = w.sl; $('workSize').textContent = w.z; $('workMedium').textContent = w.m;
      $('workMail').setAttribute('href', 'mailto:NSChurch@gmail.com?subject=' + encodeURIComponent('Inquiry: ' + w.t));
      var n = around(w, 1); $('workNext').setAttribute('href', '#work=' + n.f); $('nextThumb').src = THUMB + n.f; $('nextTitle').textContent = n.t;
      $('workScroll').scrollTop = 0; $('mxBack').setAttribute('href', '#' + view);
    } else { mode = h === 'grid' ? 'grid' : h === 'list' ? 'list' : view; view = mode; try { sessionStorage.setItem('mx-view', view); } catch (e) {}
      each(mx.querySelectorAll('.views button'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-view') === view); });
      /* (since 2026-12-27, Grace) arriving at the Gallery (from the menu, or any fresh load) the list starts at its top, the first works in the Gallery's order; only coming back from a work does it return to that work's row */
      var fresh = !bgFile; if (fresh) setBg(first); if (mode === 'list') setTimeout(fresh ? function () { list.scrollTop = 0; } : rowIntoView, 0); }
    mx.setAttribute('data-mode', mode); }
  $('lookUp').addEventListener('click', function () { if (cur && series !== 'All' && series !== cur.s && !(series === 'Limited Edition' && cur.l)) setSeries('All'); if (cur && series === 'All') setSeries(cur.s); view = 'list'; location.hash = '#list'; });
  $('mxPrev').addEventListener('click', function () { if (cur) location.hash = '#work=' + around(cur, -1).f; });
  $('mxNext').addEventListener('click', function () { if (cur) location.hash = '#work=' + around(cur, 1).f; });

  /* Expand */
  var zoom = $('mxZoom'), zImg = zoom.querySelector('img'), zRange = zoom.querySelector('input'), zVal = zoom.querySelector('.zs span'), zs = 1;
  /* (since 2026-12-27, Grace) the magnify slider: the work fitted to the screen is 1x, the slider takes it to 5x about the middle of what is in view */
  function zSet(s) { s = Math.max(1, Math.min(5, s)); var W = zoom.clientWidth, H = zoom.clientHeight, r = cur ? cur.r : 1, w0 = Math.min(W, H * r);
    var cx = (zoom.scrollLeft + W / 2) / Math.max(zoom.scrollWidth, 1), cy = (zoom.scrollTop + H / 2) / Math.max(zoom.scrollHeight, 1);
    zs = s; zImg.style.width = Math.round(w0 * s) + 'px'; zImg.style.height = Math.round(w0 * s / r) + 'px'; zRange.value = s; zVal.textContent = (Math.round(s * 10) / 10) + 'x'; zoom.classList.toggle('big', s > 1);
    zoom.scrollLeft = cx * zoom.scrollWidth - W / 2; zoom.scrollTop = cy * zoom.scrollHeight - H / 2; }
  function openZoom() { if (!cur) return; zImg.src = FULL + cur.f; zImg.alt = cur.t; zoom.hidden = false; zoom.scrollLeft = zoom.scrollTop = 0; zSet(1); }
  function closeZoom() { zoom.hidden = true; }
  zImg.addEventListener('click', function () { zSet(zs > 1 ? 1 : 2.5); });
  zRange.addEventListener('input', function () { zSet(+zRange.value); });
  each(zoom.querySelectorAll('.zs button'), function (b) { b.addEventListener('click', function () { zSet(zs + 0.5 * b.getAttribute('data-z')); }); });
  addEventListener('resize', function () { if (!zoom.hidden) zSet(zs); });
  zoom.querySelector('.x').addEventListener('click', closeZoom);
  /* (since 2026-12-27, Grace) Gallery always opens the same way: All Works, the list from its first row (Brilliance). That holds for Gallery in the menu
     tapped while already here, for the page brought back by the browser's Back, and against the browser putting an old scroll position back. */
  function home() { closeMenu(); touched = false; if (series !== 'All') setSeries('All'); view = 'list'; if (location.hash !== '#list') location.hash = '#list'; else route();
    [0, 60, 300, 900].forEach(function (t) { setTimeout(function () { if (mode === 'list' && !touched) list.scrollTop = 0; }, t); }); }
  var touched = false; ['touchstart', 'wheel', 'mousedown', 'keydown'].forEach(function (n) { mx.addEventListener(n, function () { touched = true; }, { passive: true }); });   /* once the visitor has touched the page it is theirs to scroll */
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  each(document.querySelectorAll('#mxMenu a[href="m-gallery.html"]'), function (a) { a.addEventListener('click', function (e) { e.preventDefault(); home(); }); });
  addEventListener('pageshow', function (e) { if (e.persisted) home(); });
  if (!/^#(look|work)=/.test(location.hash)) [60, 300, 900].forEach(function (t) { setTimeout(function () { if (mode === 'list' && !touched) list.scrollTop = 0; }, t); });
  /* (since 2026-12-27, Grace) a swipe left goes to the next work in the line-up, a swipe right to the one before: on the list the moving painting changes
     (and its row comes to the top), on Detail and on the work's page the screen changes to that work */
  var sx = null, sy = 0;
  mx.addEventListener('touchstart', function (e) { sx = e.touches.length === 1 ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive: true });
  mx.addEventListener('touchend', function (e) { if (sx === null) return; var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
    if (Math.abs(dx) < 50 || Math.abs(dx) < 1.5 * Math.abs(dy) || document.body.classList.contains('mx-menu-open') || mx.classList.contains('drop-open')) return;
    var d = dx < 0 ? 1 : -1;
    if (mode === 'look' && cur) location.hash = '#look=' + around(cur, d).f;
    else if (mode === 'work' && cur) location.hash = '#work=' + around(cur, d).f;
    else if (mode === 'list' && bgFile && byFile[bgFile]) { setBg(around(byFile[bgFile], d)); rowIntoView(); } }, { passive: true });
  /* (since 2026-12-27, Grace) a tap on the moving painting behind the list opens that work's Detail screen, so one can tell what it is */
  $('v-list').addEventListener('click', function (e) { if (e.target === this && bgFile) location.hash = '#look=' + bgFile; });
  $('mxExpand').addEventListener('click', openZoom); $('workImg').addEventListener('click', openZoom);

  /* menu, Dark / Light (remembered, shared with the About pages) */
  var btn = $('mxMenuBtn');
  function closeMenu() { document.body.classList.remove('mx-menu-open'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Menu'); }
  btn.addEventListener('click', function () { var o = document.body.classList.toggle('mx-menu-open'); btn.setAttribute('aria-expanded', o); btn.setAttribute('aria-label', o ? 'Close menu' : 'Menu'); });
  menu.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href') === '#') { e.preventDefault(); return; } if (e.target === menu || a) closeMenu(); });
  mx.querySelector('[data-search-open]').addEventListener('click', closeMenu);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); closeDrop(); closeZoom(); } });
  function setMode(m) { root.setAttribute('data-theme', m); each(menu.querySelectorAll('.mode button'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === m); }); try { localStorage.setItem('mx-theme', m); } catch (e) {} }
  each(menu.querySelectorAll('.mode button'), function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); }); });
  setMode(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

  build(); addEventListener('hashchange', route); route();
})();
