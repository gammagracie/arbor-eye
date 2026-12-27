/* (2026-12-26, Grace; chat: "mobile exploration part 2", made in a cloud coding session) Contact under 1024px: the script for the block #mx
   in Contact-tabs.dc.html (tabs, the form, menu, Dark / Light). Styles in contact-mobile.css. */
(function () {
  var root = document.documentElement, mx = document.getElementById('mx'), menu = document.getElementById('mxMenu');
  function each(l, f) { Array.prototype.forEach.call(l, f); }
  /* the two views, by the address: #contact (also nothing) and #shipping */
  function show() { var id = location.hash.replace('#', '') === 'shipping' ? 'shipping' : 'contact';
    each(mx.querySelectorAll('.screen'), function (s) { var on = s.id === 'mx-' + id; s.classList.toggle('on', on); if (on) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true'); });
    each(mx.querySelectorAll('.tabs a'), function (a) { if (a.getAttribute('data-tab') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }); }
  addEventListener('hashchange', show); show();
  each(mx.querySelectorAll('.copy'), function (c) { c.addEventListener('scroll', function () { c.classList.toggle('up', c.scrollTop > 2); }, { passive: true }); });
  /* the form, as on the Contact page today: with no sending key it opens the visitor's mail app, headed "Website Inquiry" */
  var form = document.getElementById('mxForm'), note = document.getElementById('mxNote');
  form.addEventListener('submit', function (e) { e.preventDefault();
    var n = form.name.value.trim(), m = form.email.value.trim(), t = form.message.value.trim();
    if (!n || !m || !t) { note.textContent = 'Please fill in your name, email and message.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m)) { note.textContent = 'Please check your email address.'; return; }
    location.href = 'mailto:NSChurch@gmail.com?subject=' + encodeURIComponent('Website Inquiry') + '&body=' + encodeURIComponent(t + '\n\n' + n + '\n' + m);
    note.textContent = 'Thank you. Your mail app has your note ready to send.'; });
  /* menu, Dark / Light (remembered, shared with the About pages) */
  var btn = document.getElementById('mxMenuBtn');
  function closeMenu() { document.body.classList.remove('mx-menu-open'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Menu'); }
  btn.addEventListener('click', function () { var o = document.body.classList.toggle('mx-menu-open'); btn.setAttribute('aria-expanded', o); btn.setAttribute('aria-label', o ? 'Close menu' : 'Menu'); });
  menu.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href') === '#') { e.preventDefault(); return; } if (e.target === menu || a) closeMenu(); });
  mx.querySelector('[data-search-open]').addEventListener('click', closeMenu);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  function setMode(m) { root.setAttribute('data-theme', m); each(menu.querySelectorAll('.mode button'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === m); }); try { localStorage.setItem('mx-theme', m); } catch (e) {} }
  each(menu.querySelectorAll('.mode button'), function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); }); });
  setMode(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
})();
/* (since 2026-12-27, Grace) the Contact photo starts its slow zoom once it has loaded */
(function () { var i = document.querySelector("#mx .photo:not(.tol) img"); if (!i) return; function go() { requestAnimationFrame(function () { requestAnimationFrame(function () { i.classList.add("zoom"); }); }); } if (i.complete && i.naturalWidth) go(); else i.addEventListener("load", go); })();
