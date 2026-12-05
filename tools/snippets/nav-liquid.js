// Nav bar look, added to every page by tools/build-from-design.py:
//   * glassmorphism on the design's floating header ([data-nav-header]);
//   * a "liquid" hover highlight: one stormy-teal drop sits behind the desktop nav links, flows to the
//     link under the pointer with a springy overshoot, squashes and wobbles as it lands, and
//     shrinks away when the pointer leaves the nav. The current page's link keeps its own style.
// The drop is created lazily inside the nav, so it survives React re-rendering the header.
(function () {
  if (window.__gesNavLiquid) return; window.__gesNavLiquid = true;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css = document.createElement('style');
  css.setAttribute('data-ges-nav-liquid', '');
  css.textContent =
    // glass header (the design sets these inline, hence !important)
    '[data-nav-header]{background-color:rgba(255,255,255,0.58)!important;' +
      'background-image:linear-gradient(135deg,rgba(255,255,255,0.78) 0%,rgba(255,255,255,0.42) 55%,rgba(255,255,255,0.6) 100%)!important;' +
      'backdrop-filter:blur(22px) saturate(185%)!important;-webkit-backdrop-filter:blur(22px) saturate(185%)!important;' +
      'border:1px solid rgba(255,255,255,0.7)!important;' +
      'box-shadow:inset 0 1px 0 rgba(255,255,255,0.95),inset 0 -1px 0 rgba(15,107,102,0.07),0 1px 2px rgba(20,40,40,0.05),0 14px 36px -14px rgba(15,107,102,0.32)!important}' +
    '@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){[data-nav-header]{background-color:rgba(255,255,255,0.94)!important}}' +
    // the drop and the links above it
    '[data-nav-header] nav[aria-label="Main"]{position:relative}' +
    '[data-nav-header] nav[aria-label="Main"] [data-nav-link]{z-index:1}' +
    '[data-nav-header] [data-nav-link]:not([aria-current]):hover{background-color:transparent!important}' +
    '[data-nav-blob]{position:absolute;left:0;top:0;z-index:0;box-sizing:border-box;pointer-events:none;border-radius:999px;opacity:0;' +
      // stormy teal (#0F6B66) with a glassy top sheen so it still reads as liquid
      'background:linear-gradient(180deg,#2A8A84 0%,#0F6B66 52%,#0C5B57 100%);' +
      'border:1px solid rgba(255,255,255,0.28);' +
      'box-shadow:inset 0 1px 0 rgba(255,255,255,0.35),inset 0 -2px 5px rgba(0,0,0,0.12),0 8px 18px -8px rgba(15,107,102,0.65);' +
      'transition:transform 560ms cubic-bezier(0.34,1.56,0.64,1),width 560ms cubic-bezier(0.34,1.56,0.64,1),height 300ms ease,opacity 220ms ease,scale 320ms cubic-bezier(0.34,1.56,0.64,1)}' +
    '[data-nav-blob][data-on]{opacity:1}' +
    '@media (prefers-reduced-motion: reduce){[data-nav-blob]{transition:opacity 150ms ease!important}}';
  (document.head || document.documentElement).appendChild(css);
  // white text on the link under the drop. The design's runtime rewrites a link's attributes when it is
  // hovered, so the link is targeted by position from a style rule we own instead of marking it.
  var hot = document.createElement('style');
  hot.setAttribute('data-ges-nav-liquid-hot', '');
  (document.head || document.documentElement).appendChild(hot);
  function setHot(link) {
    if (!link) { hot.textContent = ''; return; }
    var i = Array.prototype.indexOf.call(link.parentNode.querySelectorAll(':scope > a[data-nav-link]'), link) + 1;
    hot.textContent = i ? '[data-nav-header] nav[aria-label="Main"]>a[data-nav-link]:nth-of-type(' + i + '),' +
      '[data-nav-header] nav[aria-label="Main"]>a[data-nav-link]:nth-of-type(' + i + '):hover{color:#FFFFFF!important}' : '';
  }

  function navOf(el) { return el && el.closest && el.closest('[data-nav-header] nav[aria-label="Main"]'); }
  function blobIn(nav) {
    var b = nav.querySelector(':scope > [data-nav-blob]');
    if (!b) {
      b = document.createElement('span');
      b.setAttribute('data-nav-blob', '');
      b.setAttribute('aria-hidden', 'true');
      nav.insertBefore(b, nav.firstChild);
    }
    return b;
  }
  function place(b, nav, link, jump) {
    var n = nav.getBoundingClientRect(), r = link.getBoundingClientRect();
    if (jump) { b.style.transition = 'none'; }
    b.style.width = r.width + 'px';
    b.style.height = r.height + 'px';
    b.style.transform = 'translate3d(' + (r.left - n.left) + 'px,' + (r.top - n.top) + 'px,0)';
    if (jump) { void b.offsetWidth; b.style.transition = ''; }
  }
  function wobble(b, distance) {
    if (reduce || !b.animate) return;
    var s = Math.min(0.22, 0.08 + distance / 900); // longer trips stretch more
    b.animate([
      { scale: '1 1' },
      { scale: (1 + s) + ' ' + (1 - s * 0.7), offset: 0.28 },
      { scale: (1 - s * 0.35) + ' ' + (1 + s * 0.45), offset: 0.55 },
      { scale: (1 + s * 0.12) + ' ' + (1 - s * 0.1), offset: 0.78 },
      { scale: '1 1' }
    ], { duration: 640, easing: 'ease-out' });
  }

  var last = null;
  document.addEventListener('pointerover', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    var link = e.target.closest && e.target.closest('[data-nav-link]');
    var nav = navOf(link);
    if (!nav || link === last) return;
    var b = blobIn(nav);
    var wasOn = b.hasAttribute('data-on');
    var prev = wasOn && last ? last.getBoundingClientRect() : null;
    place(b, nav, link, !wasOn);
    if (!wasOn) {
      // pop in where the pointer arrived
      if (!reduce && b.animate) b.animate([{ scale: '0.55 0.55', opacity: 0 }, { scale: '1.08 0.94', opacity: 1, offset: 0.6 }, { scale: '1 1', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(0.34,1.56,0.64,1)' });
      b.setAttribute('data-on', '');
    } else if (prev) {
      wobble(b, Math.abs(link.getBoundingClientRect().left - prev.left));
    }
    setHot(link);
    last = link;
  });
  document.addEventListener('pointerout', function (e) {
    var nav = navOf(e.target);
    if (!nav || (e.relatedTarget && nav.contains(e.relatedTarget))) return;
    var b = nav.querySelector(':scope > [data-nav-blob]');
    if (b) {
      if (!reduce && b.animate) b.animate([{ scale: '1 1' }, { scale: '0.7 0.7' }], { duration: 220, easing: 'ease-in' });
      b.removeAttribute('data-on');
    }
    setHot(null);
    last = null;
  });
})();
