// "Program" dropdown in the site nav, added to every page by tools/build-from-design.py (add_nav_dropdown):
//   * desktop: the nav's "Program" link gets a small chevron, and hovering it (or focusing it, or tapping it on a
//     touch screen) opens a frosted-glass panel under it with the two programmes: the Genesis Program for
//     schools (/program) and the Home Project Series for families (/home-project-series);
//   * mobile menu: the two pages are listed under "Program".
// The design's runtime owns the nav (and rewrites a link's attributes on hover), so nothing inside it is changed:
// the chevron is a style rule, the panel is our own fixed layer, and the mobile sub-links sit after the link.
(function () {
  if (window.__gesNavDropdown) return; window.__gesNavDropdown = true;
  var PAGES = [
    { href: '/program', title: 'Genesis Program', sub: 'Structured PBL for schools · Grades 4–8', icon: 'school' },
    { href: '/home-project-series', title: 'Home Project Series', sub: 'Structured PBL at home · Ages 4–10', icon: 'home', tag: 'New' }
  ];
  var ICONS = {
    school: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/><path d="M22 9v6"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>'
  };
  var DESK = '[data-nav-header] nav[aria-label="Main"] > a[data-nav-link][href="/program"]';

  var css = document.createElement('style');
  css.setAttribute('data-ges-nav-dropdown', '');
  css.textContent =
    DESK + '{padding-right:28px!important}' +
    DESK + '::after{content:"";position:absolute;right:12px;top:50%;width:6px;height:6px;margin-top:-5px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;' +
      'transform:rotate(45deg);transition:transform 220ms ease,margin-top 220ms ease;opacity:.75}' +
    'html[data-ges-dd-open] ' + DESK + '::after{transform:rotate(225deg);margin-top:-1px}' +
    '[data-ges-dd]{position:fixed;z-index:1005;width:340px;box-sizing:border-box;padding:8px;border-radius:20px;font-family:var(--font-sans,Lato,system-ui,sans-serif);' +
      'background:linear-gradient(135deg,rgba(255,255,255,0.9) 0%,rgba(255,255,255,0.72) 55%,rgba(255,255,255,0.84) 100%);' +
      'backdrop-filter:blur(24px) saturate(185%);-webkit-backdrop-filter:blur(24px) saturate(185%);border:1px solid rgba(255,255,255,0.85);' +
      'box-shadow:inset 0 1px 0 rgba(255,255,255,0.95),0 24px 48px -18px rgba(15,107,102,0.45),0 2px 6px rgba(20,40,40,0.06);' +
      'opacity:0;visibility:hidden;transform:translateY(-8px) scale(.98);transform-origin:50% 0;' +
      'transition:opacity 200ms ease,transform 260ms cubic-bezier(0.22,1,0.36,1),visibility 0s linear 260ms}' +
    '[data-ges-dd][data-open]{opacity:1;visibility:visible;transform:none;transition:opacity 200ms ease,transform 300ms cubic-bezier(0.22,1,0.36,1),visibility 0s}' +
    '[data-ges-dd]::before{content:"";position:absolute;left:0;right:0;top:-14px;height:14px}' + // keeps the hover alive across the gap
    '[data-ges-dd] a{display:grid;grid-template-columns:44px 1fr;gap:12px;align-items:center;padding:12px;border-radius:14px;text-decoration:none;color:#202828;transition:background-color 160ms ease}' +
    '[data-ges-dd] a:hover,[data-ges-dd] a:focus-visible{background:rgba(15,107,102,0.08);outline:none}' +
    '[data-ges-dd] a[aria-current]{background:rgba(15,107,102,0.1)}' +
    '[data-ges-dd] i{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:#0F6B66;color:#fff;font-style:normal}' +
    '[data-ges-dd] a + a i{background:#F16356}' +
    '[data-ges-dd] svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '[data-ges-dd] b{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;line-height:1.3}' +
    '[data-ges-dd] em{font-style:normal;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#fff;background:#3BC0D5;border-radius:999px;padding:2px 8px}' +
    '[data-ges-dd] small{display:block;font-size:13px;line-height:1.35;color:rgba(32,40,40,0.65);margin-top:2px}' +
    '@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){[data-ges-dd]{background:rgba(255,255,255,0.97)}}' +
    '@media (prefers-reduced-motion: reduce){[data-ges-dd],[data-ges-dd][data-open]{transform:none!important;transition:opacity 120ms ease,visibility 0s!important}}' +
    // mobile menu: the two pages under "Program"
    '[data-ges-subnav]{display:flex;flex-direction:column;padding:4px 0 8px 14px;border-bottom:1px solid var(--border-default,#e3e7e6)}' +
    '[data-ges-subnav] a{display:flex;align-items:center;gap:10px;font-size:16px;color:#202828;text-decoration:none;padding:10px 12px;border-left:3px solid #3BC0D5;border-radius:0 8px 8px 0}' +
    '[data-ges-subnav] a + a{border-left-color:#F16356}' +
    '[data-ges-subnav] a[aria-current]{background:rgba(15,107,102,0.08);font-weight:700}' +
    '[data-ges-subnav] em{font-style:normal;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#fff;background:#3BC0D5;border-radius:999px;padding:2px 8px}';
  (document.head || document.documentElement).appendChild(css);

  var here = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  function item(p) {
    var cur = here === p.href ? ' aria-current="page"' : '';
    return '<a href="' + p.href + '"' + cur + '><i aria-hidden="true"><svg viewBox="0 0 24 24">' + ICONS[p.icon] + '</svg></i>' +
      '<span><b>' + p.title + (p.tag ? '<em>' + p.tag + '</em>' : '') + '</b><small>' + p.sub + '</small></span></a>';
  }

  /* ---------- desktop panel ---------- */
  var panel = null, link = null, closeT = 0;
  function build() {
    if (panel) return panel;
    panel = document.createElement('div');
    panel.setAttribute('data-ges-dd', '');
    panel.setAttribute('role', 'menu');
    panel.setAttribute('aria-label', 'Programmes');
    panel.innerHTML = PAGES.map(item).join('');
    Array.prototype.forEach.call(panel.querySelectorAll('a'), function (a) { a.setAttribute('role', 'menuitem'); });
    panel.addEventListener('pointerenter', function () { clearTimeout(closeT); });
    panel.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') later(); });
    panel.addEventListener('keydown', function (e) {
      var items = Array.prototype.slice.call(panel.querySelectorAll('a')), i = items.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); close(); if (link) link.focus(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      else if (e.key === 'Tab') {
        // back into the nav's own tab order: before "Program", or after it
        if (e.shiftKey && i === 0) { e.preventDefault(); close(); if (link) link.focus(); }
        else if (!e.shiftKey && i === items.length - 1) {
          e.preventDefault(); close();
          var next = link && link.nextElementSibling;
          while (next && next.tagName !== 'A') next = next.nextElementSibling;
          if (next) next.focus(); else if (link) link.focus();
        }
      }
    });
    panel.addEventListener('focusout', function (e) {
      if (!panel.contains(e.relatedTarget) && e.relatedTarget !== link) later();
    });
    document.body.appendChild(panel);
    return panel;
  }
  function place() {
    if (!link || !panel) return;
    var r = link.getBoundingClientRect();
    var w = panel.offsetWidth, left = Math.round(r.left + r.width / 2 - w / 2);
    left = Math.max(12, Math.min(left, innerWidth - w - 12));
    panel.style.left = left + 'px';
    var hdr = document.querySelector('[data-nav-header]');
    var bottom = hdr ? hdr.getBoundingClientRect().bottom : r.bottom;
    panel.style.top = Math.round(Math.max(r.bottom, bottom) + 10) + 'px';
  }
  function open(l) {
    clearTimeout(closeT);
    link = l;
    build();
    place();
    panel.setAttribute('data-open', '');
    document.documentElement.setAttribute('data-ges-dd-open', '');
  }
  function close() {
    clearTimeout(closeT);
    if (panel) panel.removeAttribute('data-open');
    document.documentElement.removeAttribute('data-ges-dd-open');
  }
  function isOpen() { return !!(panel && panel.hasAttribute('data-open')); }
  function later() { clearTimeout(closeT); closeT = setTimeout(close, 220); }
  function deskLink(el) { return el && el.closest && el.closest(DESK); }

  document.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    var l = deskLink(e.target);
    if (l) open(l);
  });
  document.addEventListener('pointerout', function (e) {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    if (deskLink(e.target) && !(panel && panel.contains(e.relatedTarget)) && !deskLink(e.relatedTarget)) later();
  });
  // touch: the first tap on "Program" opens the panel; a tap on a page in it (or a second tap) goes there
  document.addEventListener('click', function (e) {
    var l = deskLink(e.target);
    if (l && !isOpen() && (e.pointerType === 'touch' || (window.matchMedia && matchMedia('(hover: none)').matches))) {
      e.preventDefault(); e.stopPropagation(); open(l); return;
    }
    if (isOpen() && !deskLink(e.target) && !(panel && panel.contains(e.target))) close();
  }, true);
  document.addEventListener('focusin', function (e) {
    var l = deskLink(e.target);
    if (l && e.target.matches(':focus-visible')) open(l);
    else if (isOpen() && !(panel && panel.contains(e.target))) later();
  });
  document.addEventListener('keydown', function (e) {
    var l = deskLink(e.target);
    if (!l) { if (e.key === 'Escape' && isOpen()) close(); return; }
    if (e.key === 'ArrowDown' || (e.key === 'Tab' && !e.shiftKey && isOpen())) {
      e.preventDefault(); open(l); panel.querySelector('a').focus();
    } else if (e.key === 'Escape') close();
  });
  addEventListener('scroll', function () { if (isOpen()) place(); }, { passive: true });
  addEventListener('resize', function () { if (isOpen()) { if (!document.querySelector(DESK)) close(); else place(); } });

  /* ---------- mobile menu ---------- */
  function addSubnav() {
    var links = document.querySelectorAll('nav[aria-label="Main"] > a[href="/program"]:not([data-nav-link])');
    Array.prototype.forEach.call(links, function (a) {
      var n = a.nextElementSibling;
      if (n && n.hasAttribute('data-ges-subnav')) return;
      var sub = document.createElement('div');
      sub.setAttribute('data-ges-subnav', '');
      sub.innerHTML = PAGES.map(function (p) {
        return '<a href="' + p.href + '"' + (here === p.href ? ' aria-current="page"' : '') + '>' + p.title + (p.tag ? '<em>' + p.tag + '</em>' : '') + '</a>';
      }).join('');
      a.parentNode.insertBefore(sub, a.nextSibling);
    });
  }
  var queued = false;
  new MutationObserver(function () {
    if (queued) return; queued = true;
    requestAnimationFrame(function () { queued = false; addSubnav(); if (isOpen() && !document.querySelector(DESK)) close(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
