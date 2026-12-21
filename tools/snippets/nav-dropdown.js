// "Program" dropdown in the site nav, added to every page by tools/build-from-design.py (add_nav_dropdown):
//   * desktop: the nav's "Program" link gets a dropdown arrow; clicking it (or Enter / Space / Arrow Down) slides a
//     frosted-glass menu down under it with the two pages: "PBL for Schools" (the Genesis Program, /program) and
//     "PBL for Parents" (the Home Project Series, /home-project-series). Clicking again, clicking outside or Esc
//     closes it. "Program" itself no longer navigates: both pages are in the menu.
//   * mobile menu: "Program" gets the same arrow and slides the two pages open under it.
// The design's runtime owns the nav (and rewrites a link's attributes on hover), so nothing inside it is changed:
// the arrows are style rules, the desktop menu is our own fixed layer, and the mobile list sits after the link.
// Clicks on "Program" are caught in the capture phase, before the page curtain's own link handling.
(function () {
  if (window.__gesNavDropdown) return; window.__gesNavDropdown = true;
  var PAGES = [
    { href: '/program', title: 'PBL for Schools', sub: 'The Genesis Program · Grades 4–8', icon: 'school' },
    { href: '/home-project-series', title: 'PBL for Parents', sub: 'Home Project Series · Ages 4–10', icon: 'home', tag: 'New' }
  ];
  var ICONS = {
    school: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/><path d="M22 9v6"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>'
  };
  var DESK = '[data-nav-header] nav[aria-label="Main"] > a[data-nav-link][href="/program"]';
  var MOB = 'nav[aria-label="Main"] > a[href="/program"]:not([data-nav-link])';
  var ARROW = 'content:"";position:absolute;top:50%;width:6px;height:6px;margin-top:-5px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;' +
    'transform:rotate(45deg);transition:transform 260ms cubic-bezier(0.22,1,0.36,1),margin-top 260ms ease;opacity:.8';

  var css = document.createElement('style');
  css.setAttribute('data-ges-nav-dropdown', '');
  css.textContent =
    DESK + '{padding-right:30px!important;cursor:pointer}' +
    DESK + '::after{' + ARROW + ';right:13px}' +
    'html[data-ges-dd-open] ' + DESK + '::after{transform:rotate(225deg);margin-top:-1px}' +
    // the menu slides down from under the nav: it unrolls from the top while it drops into place
    '[data-ges-dd]{position:fixed;z-index:1005;width:340px;box-sizing:border-box;padding:8px;border-radius:20px;font-family:var(--font-sans,Lato,system-ui,sans-serif);' +
      'background:linear-gradient(135deg,rgba(255,255,255,0.92) 0%,rgba(255,255,255,0.75) 55%,rgba(255,255,255,0.86) 100%);' +
      'backdrop-filter:blur(24px) saturate(185%);-webkit-backdrop-filter:blur(24px) saturate(185%);border:1px solid rgba(255,255,255,0.85);' +
      'box-shadow:inset 0 1px 0 rgba(255,255,255,0.95),0 24px 48px -18px rgba(15,107,102,0.45),0 2px 6px rgba(20,40,40,0.06);' +
      'visibility:hidden;opacity:0;transform:translateY(-14px);clip-path:inset(0 0 100% 0 round 20px);-webkit-clip-path:inset(0 0 100% 0 round 20px);' +
      'transition:clip-path 300ms cubic-bezier(0.4,0,1,1),-webkit-clip-path 300ms cubic-bezier(0.4,0,1,1),transform 300ms ease-in,opacity 220ms ease 80ms,visibility 0s linear 300ms}' +
    '[data-ges-dd][data-open]{visibility:visible;opacity:1;transform:none;clip-path:inset(-30px -30px -60px -30px round 20px);-webkit-clip-path:inset(-30px -30px -60px -30px round 20px);' +
      'transition:clip-path 460ms cubic-bezier(0.22,1,0.36,1),-webkit-clip-path 460ms cubic-bezier(0.22,1,0.36,1),transform 460ms cubic-bezier(0.22,1,0.36,1),opacity 160ms ease,visibility 0s}' +
    '[data-ges-dd] a{display:grid;grid-template-columns:44px 1fr;gap:12px;align-items:center;padding:12px;border-radius:14px;text-decoration:none;color:#202828;' +
      'transition:background-color 160ms ease,transform 420ms cubic-bezier(0.22,1,0.36,1),opacity 300ms ease;opacity:0;transform:translateY(-10px)}' +
    '[data-ges-dd][data-open] a{opacity:1;transform:none}' +
    '[data-ges-dd][data-open] a:nth-child(1){transition-delay:0s,70ms,70ms}' +
    '[data-ges-dd][data-open] a:nth-child(2){transition-delay:0s,140ms,140ms}' +
    '[data-ges-dd] a:hover,[data-ges-dd] a:focus-visible{background:rgba(15,107,102,0.08);outline:none}' +
    '[data-ges-dd] a[aria-current]{background:rgba(15,107,102,0.1)}' +
    '[data-ges-dd] i{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:#0F6B66;color:#fff;font-style:normal}' +
    '[data-ges-dd] a + a i{background:#F16356}' +
    '[data-ges-dd] svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '[data-ges-dd] b{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;line-height:1.3}' +
    '[data-ges-dd] em,[data-ges-subnav] em{font-style:normal;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#fff;background:#3BC0D5;border-radius:999px;padding:2px 8px}' +
    '[data-ges-dd] small{display:block;font-size:13px;line-height:1.35;color:rgba(32,40,40,0.65);margin-top:2px}' +
    '@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){[data-ges-dd]{background:rgba(255,255,255,0.97)}}' +
    // mobile menu: "Program" slides the two pages open under it
    MOB + '{position:relative;padding-right:44px!important}' +
    MOB + '::after{' + ARROW + ';right:20px;width:8px;height:8px}' +
    MOB + '[data-ges-sub-open]::after{transform:rotate(225deg);margin-top:-1px}' +
    '[data-ges-subnav]{display:grid;grid-template-rows:0fr;transition:grid-template-rows 380ms cubic-bezier(0.22,1,0.36,1)}' +
    '[data-ges-subnav][data-open]{grid-template-rows:1fr}' +
    '[data-ges-subnav]>div{overflow:hidden;min-height:0}' +
    '[data-ges-subnav]>div>div{display:flex;flex-direction:column;gap:4px;padding:6px 0 10px 14px;border-bottom:1px solid var(--border-default,#e3e7e6)}' +
    '[data-ges-subnav] a{display:block;font-size:16px;color:#202828;text-decoration:none;padding:10px 12px;border-left:3px solid #0F6B66;border-radius:0 8px 8px 0}' +
    '[data-ges-subnav] a + a{border-left-color:#F16356}' +
    '[data-ges-subnav] a b{display:flex;align-items:center;gap:8px;font-weight:700}' +
    '[data-ges-subnav] a small{display:block;font-size:13px;color:rgba(32,40,40,0.65)}' +
    '[data-ges-subnav] a[aria-current]{background:rgba(15,107,102,0.08)}' +
    '@media (prefers-reduced-motion: reduce){[data-ges-dd],[data-ges-dd][data-open],[data-ges-dd] a,[data-ges-subnav]{transition:opacity 120ms ease,visibility 0s!important;transform:none!important}' +
      '[data-ges-dd],[data-ges-dd][data-open]{clip-path:none!important;-webkit-clip-path:none!important}}';
  (document.head || document.documentElement).appendChild(css);

  var here = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  function cur(p) { return here === p.href ? ' aria-current="page"' : ''; }
  function tag(p) { return p.tag ? '<em>' + p.tag + '</em>' : ''; }

  /* ---------- desktop menu ---------- */
  var panel = null, link = null;
  function build() {
    if (panel) return panel;
    panel = document.createElement('div');
    panel.setAttribute('data-ges-dd', '');
    panel.setAttribute('role', 'menu');
    panel.setAttribute('aria-label', 'Program');
    panel.innerHTML = PAGES.map(function (p) {
      return '<a role="menuitem" href="' + p.href + '"' + cur(p) + '><i aria-hidden="true"><svg viewBox="0 0 24 24">' + ICONS[p.icon] + '</svg></i>' +
        '<span><b>' + p.title + tag(p) + '</b><small>' + p.sub + '</small></span></a>';
    }).join('');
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
          (next || link).focus();
        }
      }
    });
    document.body.appendChild(panel);
    return panel;
  }
  function place() {
    if (!link || !panel) return;
    var r = link.getBoundingClientRect();
    var w = panel.offsetWidth, left = Math.round(r.left + r.width / 2 - w / 2);
    panel.style.left = Math.max(12, Math.min(left, innerWidth - w - 12)) + 'px';
    var hdr = document.querySelector('[data-nav-header]');
    panel.style.top = Math.round(Math.max(r.bottom, hdr ? hdr.getBoundingClientRect().bottom : r.bottom) + 10) + 'px';
  }
  function open(l) {
    link = l;
    build();
    place();
    void panel.offsetWidth; // start the slide from the closed state
    panel.setAttribute('data-open', '');
    document.documentElement.setAttribute('data-ges-dd-open', '');
  }
  function close() {
    if (panel) panel.removeAttribute('data-open');
    document.documentElement.removeAttribute('data-ges-dd-open');
  }
  function isOpen() { return !!(panel && panel.hasAttribute('data-open')); }
  function deskLink(el) { return el && el.closest && el.closest(DESK); }

  /* ---------- mobile menu ---------- */
  function subOf(a) { var n = a.nextElementSibling; return n && n.hasAttribute('data-ges-subnav') ? n : null; }
  function toggleSub(a, force) {
    var sub = subOf(a);
    if (!sub) return;
    var on = force === undefined ? !sub.hasAttribute('data-open') : force;
    if (on) { sub.setAttribute('data-open', ''); a.setAttribute('data-ges-sub-open', ''); }
    else { sub.removeAttribute('data-open'); a.removeAttribute('data-ges-sub-open'); }
  }
  function addSubnav() {
    Array.prototype.forEach.call(document.querySelectorAll(MOB), function (a) {
      if (subOf(a)) return;
      var sub = document.createElement('div');
      sub.setAttribute('data-ges-subnav', '');
      sub.innerHTML = '<div><div>' + PAGES.map(function (p) {
        return '<a href="' + p.href + '"' + cur(p) + '><b>' + p.title + tag(p) + '</b><small>' + p.sub + '</small></a>';
      }).join('') + '</div></div>';
      a.parentNode.insertBefore(sub, a.nextSibling);
      // already on one of the two pages: show where you are
      if (PAGES.some(function (p) { return p.href === here; })) toggleSub(a, true);
    });
  }

  /* ---------- clicks and keys ---------- */
  document.addEventListener('click', function (e) {
    var l = deskLink(e.target);
    if (l) { e.preventDefault(); e.stopPropagation(); if (isOpen()) close(); else open(l); return; }
    var m = e.target.closest && e.target.closest(MOB);
    if (m) { e.preventDefault(); e.stopPropagation(); toggleSub(m); return; }
    if (isOpen() && !(panel && panel.contains(e.target))) close();
  }, true);
  document.addEventListener('keydown', function (e) {
    var l = deskLink(e.target);
    if (l && (e.key === 'ArrowDown' || e.key === ' ')) {
      e.preventDefault(); open(l); if (e.key === 'ArrowDown') setTimeout(function () { panel.querySelector('a').focus(); }, 60);
    } else if (l && e.key === 'Tab' && !e.shiftKey && isOpen()) {
      e.preventDefault(); panel.querySelector('a').focus();
    } else if (e.key === 'Escape' && isOpen()) close();
  });
  addEventListener('scroll', function () { if (isOpen()) place(); }, { passive: true });
  addEventListener('resize', function () { if (isOpen()) { if (!document.querySelector(DESK)) close(); else place(); } });

  var queued = false;
  new MutationObserver(function () {
    if (queued) return; queued = true;
    requestAnimationFrame(function () { queued = false; addSubnav(); if (isOpen() && !document.querySelector(DESK)) close(); });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
