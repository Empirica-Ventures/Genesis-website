// Floating "Explore our programmes" button, added to every public page by tools/build-from-design.py
// (patch_page). It links to /products (products.html). Once the intro video and the page curtain are gone it
// pops up from the bottom edge, then stays fixed near the bottom, centred. It sits above the design's mobile
// bottom bar (WhatsApp / Book a walkthrough) and the cookie notice, and hides while the search or the mobile
// menu is open. A fixed layer at z-index 1001, like the school cards, above the page's z-index 1000 wrappers.
(function () {
  if (window.__gesProductsFab) return; window.__gesProductsFab = true;
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css =
    '[data-ges-fab]{position:fixed;left:50%;bottom:calc(var(--ges-fab-b,0px) + 18px + env(safe-area-inset-bottom));z-index:1001;' +
      'display:inline-flex;align-items:center;gap:10px;box-sizing:border-box;max-width:calc(100vw - 32px);' +
      'padding:12px 14px 12px 20px;border-radius:999px;background:#F16356;color:#fff;text-decoration:none;white-space:nowrap;' +
      'font-family:Lato,system-ui,sans-serif;font-size:16px;font-weight:900;letter-spacing:.01em;line-height:1;' +
      'box-shadow:0 14px 34px rgba(32,40,40,.28),0 3px 8px rgba(32,40,40,.16),inset 0 0 0 1px rgba(255,255,255,.18);' +
      'transform:translate(-50%,calc(100% + 40px + var(--ges-fab-b,0px)));opacity:0;pointer-events:none;' +
      'transition:transform 700ms cubic-bezier(.34,1.56,.64,1),opacity 300ms ease,bottom 350ms cubic-bezier(.22,1,.36,1),background-color 200ms ease}' +
    '[data-ges-fab][data-on]{transform:translate(-50%,0);opacity:1;pointer-events:auto}' +
    '[data-ges-fab][data-on][data-away]{transform:translate(-50%,calc(100% + 40px + var(--ges-fab-b,0px)));opacity:0;pointer-events:none;' +
      'transition:transform 350ms cubic-bezier(.4,0,1,1),opacity 250ms ease}' +
    '[data-ges-fab]:hover{background:#e2483a}' +
    '[data-ges-fab]:focus-visible{outline:3px solid #0F6B66;outline-offset:3px}' +
    '[data-ges-fab] i{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;' +
      'background:#fff;color:#F16356;font-weight:900;font-style:normal;font-size:16px;transition:transform 200ms ease}' +
    '[data-ges-fab]:hover i{transform:translateX(3px)}' +
    '@media (max-width:420px){[data-ges-fab]{font-size:15px;padding:11px 12px 11px 18px}}' +
    '@media (prefers-reduced-motion:reduce){[data-ges-fab],[data-ges-fab][data-on][data-away]{transition:opacity 200ms ease!important;transform:translate(-50%,0)}}';
  var style = document.createElement('style');
  style.textContent = css;
  (document.head || root).appendChild(style);

  var fab;
  function build() {
    if (fab || !document.body) return;
    fab = document.createElement('a');
    fab.href = '/products';
    fab.setAttribute('data-ges-fab', '');
    fab.innerHTML = '<span>Explore our programmes</span><i aria-hidden="true">→</i>';
    document.body.appendChild(fab);
  }

  function visible(el) {
    if (!el) return false;
    var s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.05) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.top < innerHeight;
  }

  // keep clear of the design's own bottom elements, and step aside while an overlay is open
  function place() {
    if (!fab) return;
    var lift = 0;
    var bar = document.querySelector('[data-cta="sticky-book"]');
    bar = bar && bar.parentElement;
    var cookie = document.querySelector('[aria-label="Cookie notice"]');
    [bar, cookie].forEach(function (el) {
      if (visible(el)) lift = Math.max(lift, innerHeight - el.getBoundingClientRect().top);
    });
    fab.style.setProperty('--ges-fab-b', Math.round(lift) + 'px');
    var menu = document.querySelector('button[aria-label="Menu"][aria-expanded="true"]');
    var away = !!menu || !!document.querySelector('[data-search-panel][data-open="1"]');
    if (away) fab.setAttribute('data-away', ''); else fab.removeAttribute('data-away');
  }

  // show once nothing covers the page (the intro and the curtain start a moment after the first render)
  var clear = 0, t0 = Date.now();
  var poll = setInterval(function () {
    build();
    var covered = root.hasAttribute('data-intro') || root.hasAttribute('data-curtain') ||
      document.querySelector('[data-site-intro]:not([data-out])');
    clear = fab && !covered ? clear + 1 : 0;
    if (clear >= 3 || (fab && Date.now() - t0 > 15000)) {
      clearInterval(poll);
      place();
      setTimeout(function () { fab.setAttribute('data-on', ''); }, reduce ? 0 : 450);
      setInterval(place, 400);
      addEventListener('resize', place);
      addEventListener('scroll', place, { passive: true });
    }
  }, 120);
})();
