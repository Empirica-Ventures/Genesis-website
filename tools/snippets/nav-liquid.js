// Nav bar look, added to every page by tools/build-from-design.py:
//   * glassmorphism on the design's floating header ([data-nav-header]) and on the search (button, panel, field);
//   * a "liquid" hover highlight: one stormy-teal drop sits behind the desktop nav links, flows to the
//     link under the pointer with a soft overshoot and a gentle squash as it lands, and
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
    // glass search: the round search button, the search panel and its field (the design sets these inline);
    // the page behind the panel is only lightly blurred, so the panel's own frosting shows
    '[data-search-btn]{background-color:rgba(255,255,255,0.5)!important;border-color:rgba(255,255,255,0.8)!important;' +
      'backdrop-filter:blur(12px) saturate(170%);-webkit-backdrop-filter:blur(12px) saturate(170%);' +
      'box-shadow:inset 0 1px 0 rgba(255,255,255,0.9),0 6px 16px -8px rgba(15,107,102,0.35)}' +
    '[data-search-backdrop]{background:rgba(15,107,102,0.10)!important;' +
      'backdrop-filter:blur(3px) saturate(115%)!important;-webkit-backdrop-filter:blur(3px) saturate(115%)!important}' +
    // the frosting sits on the panel itself: the design fades and clips it, which would stop a blur on the card inside
    '[data-search-panel]{border-radius:22px;background:linear-gradient(135deg,rgba(255,255,255,0.84) 0%,rgba(255,255,255,0.62) 55%,rgba(255,255,255,0.76) 100%);' +
      'backdrop-filter:blur(28px) saturate(190%);-webkit-backdrop-filter:blur(28px) saturate(190%)}' +
    '[data-search-panel]>div{background:transparent!important;border:1px solid rgba(255,255,255,0.8)!important;' +
      'box-shadow:inset 0 1px 0 rgba(255,255,255,0.95),inset 0 -1px 0 rgba(15,107,102,0.07)!important}' +
    '[data-search-input]:not(:focus){background-color:rgba(255,255,255,0.5)!important;border-color:rgba(255,255,255,0.85)!important;' +
      'box-shadow:inset 0 1px 2px rgba(15,107,102,0.08)}' +
    '[data-search-result]:hover,[data-search-result]:focus-visible{background-color:rgba(255,255,255,0.55)!important}' +
    '@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){[data-search-panel]{background:rgba(255,255,255,0.96)}}' +
    // the drop and the links above it
    '[data-nav-header] nav[aria-label="Main"]{position:relative}' +
    '[data-nav-header] nav[aria-label="Main"] [data-nav-link]{z-index:1}' +
    '[data-nav-header] [data-nav-link]:not([aria-current]):hover{background-color:transparent!important}' +
    '[data-nav-blob]{position:absolute;left:0;top:0;z-index:0;box-sizing:border-box;pointer-events:none;border-radius:999px;opacity:0;' +
      // stormy teal (#0F6B66) with a glassy top sheen so it still reads as liquid
      'background:linear-gradient(180deg,#2A8A84 0%,#0F6B66 52%,#0C5B57 100%);' +
      'border:1px solid rgba(255,255,255,0.28);' +
      'box-shadow:inset 0 1px 0 rgba(255,255,255,0.35),inset 0 -2px 5px rgba(0,0,0,0.12),0 8px 18px -8px rgba(15,107,102,0.65);' +
      // soft: a slight overshoot on the move, none on the width, so the drop never spills over the next link
      'transition:transform 520ms cubic-bezier(0.33,1.18,0.55,1),width 420ms cubic-bezier(0.25,1,0.5,1),height 300ms ease,opacity 220ms ease,scale 300ms ease-out}' +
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
    var s = Math.min(0.07, 0.025 + distance / 3000); // a gentle squash; longer trips stretch a little more
    b.animate([
      { scale: '1 1' },
      { scale: (1 + s * 0.6) + ' ' + (1 - s), offset: 0.3 },
      { scale: (1 - s * 0.2) + ' ' + (1 + s * 0.4), offset: 0.62 },
      { scale: '1 1' }
    ], { duration: 560, easing: 'ease-out' });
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
      if (!reduce && b.animate) b.animate([{ scale: '0.8 0.8', opacity: 0 }, { scale: '1.015 0.985', opacity: 1, offset: 0.65 }, { scale: '1 1', opacity: 1 }], { duration: 380, easing: 'ease-out' });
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
      if (!reduce && b.animate) b.animate([{ scale: '1 1' }, { scale: '0.85 0.85' }], { duration: 200, easing: 'ease-in' });
      b.removeAttribute('data-on');
    }
    setHot(null);
    last = null;
  });
})();
