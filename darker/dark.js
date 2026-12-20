/* Darker trial (2026-12-17, Grace): phones only. Every page dark gray, one painting drifting right to left behind it.
   The drift's place comes from the clock, so it carries on from page to page instead of restarting. */
(function () {
  var Q = matchMedia('(max-width: 767px), (max-height: 500px) and (orientation: landscape)');
  var root = document.documentElement;
  var SPEED = 6;               // px per second: barely moving
  var RATIO = 1400 / 723;      // drift.jpg width / height
  // (2026-12-18, Grace) the homepage stays exactly as the main site's phone homepage: no gray, no drift
  var HOME = /\/darker\/(index\.html)?$/.test(location.pathname);
  // (2026-12-19, Grace) a light / dark switch in the phone menu; the choice is kept from page to page
  var KEY = 'dk-mode';
  function light() { try { return localStorage.getItem(KEY) === 'light'; } catch (e) { return false; } }
  function apply() { root.classList.toggle('dk', Q.matches && !HOME && !light()); root.classList.toggle('dkl', Q.matches && light()); time(); label(); }   // dkl: light chosen, the open menu goes white too
  function label() {
    document.querySelectorAll('.dk-mode').forEach(function (b) {
      var on = !light(); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.querySelector('.dk-lbl').textContent = on ? 'Dark' : 'Light';
    });
  }
  function toggle() { var l = !light(); try { localStorage.setItem(KEY, l ? 'light' : 'dark'); } catch (e) {} apply(); }
  function modeBtn() {
    document.querySelectorAll('nav.menu, nav[data-screen-label="Mobile menu"]').forEach(function (n) {
      if (n.querySelector('.dk-mode')) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'dk-mode';
      b.innerHTML = '<span><span class="dk-lbl"></span> mode</span><span class="dk-sw" aria-hidden="true"></span>';
      b.addEventListener('click', toggle); n.appendChild(b);
    });
    label();
  }
  function time() {
    var el = document.querySelector('.dk-drift-strip'); if (!el) return;
    var h = Math.max(screen.height, screen.width, innerHeight) ; // the tallest the page gets, so the strip never resizes mid-drift
    var w = Math.round(h * RATIO);                               // one painting
    var dur = (2 * w) / SPEED;                                   // a painting and its mirror pass by once
    root.style.setProperty('--dk-w', w + 'px');
    root.style.setProperty('--dk-dur', dur + 's');
    root.style.setProperty('--dk-delay', -((Date.now() / 1000) % dur) + 's');
  }
  function build() {
    if (document.querySelector('.dk-drift')) return;
    var d = document.createElement('div'); d.className = 'dk-drift'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<div class="dk-drift-strip"></div>';
    document.body.insertBefore(d, document.body.firstChild);
    var n = document.createElement('a'); n.className = 'dk-note'; n.href = location.href.replace('/darker/', '/');
    n.textContent = 'Darker trial: open on a phone'; document.body.appendChild(n);
    time(); bars();
    // the templated pages (About, Contact, one work) redraw themselves after loading: look again whenever the page changes
    var due = 0, soon = function () { if (!due) due = setTimeout(function () { due = 0; bars(); modeBtn(); }, 200); };
    modeBtn();
    new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    addEventListener('scroll', soon, { passive: true });
  }
  // anything that stays put while the page scrolls (About's tabs and the like) gets the painting inside it too, like the header
  function bars() {
    if (!root.classList.contains('dk')) return;
    document.querySelectorAll('body *').forEach(function (e) {
      if (e.hasAttribute('data-dk-bar') || e.closest('.dk-drift') || e.tagName === 'NAV') return;
      if (getComputedStyle(e).position === 'sticky') e.setAttribute('data-dk-bar', '');
    });
  }
  apply(); (Q.addEventListener ? Q.addEventListener('change', apply) : Q.addListener(apply));
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
  addEventListener('pageshow', time); addEventListener('resize', bars);
})();
