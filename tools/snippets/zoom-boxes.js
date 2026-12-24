// Hover-to-zoom glass boxes (window.__gesZoomBoxes), used by the internal training pages (Genesis Ignite).
// Any [data-zoom] box: hovering it with a mouse charges a light bar along its bottom edge, then the box
// morphs out to cover the whole screen as a frosted stormy-teal card (clip-path from the box's own rectangle),
// its kicker, title and text rising in line by line, plus any hidden [data-zx] extra (a verdict, a comparison).
// A dashed frame marks where the box was: move the cursor out of that frame and the card folds back into the box.
// Touch / pen: tap to open, tap again to close. Keyboard: Enter or Space opens, Esc (or Enter) closes.
// The box's parts: [data-zk] kicker, [data-zt] title, [data-zb] body, [data-zx] extra (hidden in the box).
// The boxes also tilt towards the cursor and rise into view one after another (skipped with reduced motion).
(function () {
  if (window.__gesZoomBoxes) return;
  window.__gesZoomBoxes = 1;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var E = 'cubic-bezier(0.65, 0, 0.35, 1)', OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  var GRID = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='72'%3E%3Cpath d='M72 0H0v72' fill='none' stroke='white' stroke-opacity='0.09'/%3E%3C/svg%3E\")";
  var css = [
    'html.zx-ready [data-zoom]{opacity:0;transform:translate3d(0,34px,0) scale(.965)}',
    'html.zx-ready [data-zoom].zx-in{opacity:1;transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) translate3d(0,var(--ty,0px),0);',
    '  transition:opacity 700ms ' + OUT + ' var(--zd,0ms),transform 900ms ' + OUT + ' var(--zd,0ms),box-shadow 400ms ease,background-color 400ms ease,border-color 400ms ease}',
    'html.zx-ready [data-zoom].zx-in.zx-settled{transition:opacity 300ms ease,transform 450ms ' + OUT + ',box-shadow 400ms ease,background-color 400ms ease,border-color 400ms ease}',
    '[data-zoom]{position:relative;isolation:isolate;overflow:hidden;cursor:zoom-in;border-radius:24px;box-sizing:border-box;min-width:0;outline-offset:4px;',
    '  -webkit-backdrop-filter:blur(16px) saturate(150%);backdrop-filter:blur(16px) saturate(150%)}',
    '[data-glass="teal"]{background-color:rgba(255,255,255,0.07);background-image:linear-gradient(150deg,rgba(255,255,255,0.16) 0%,rgba(255,255,255,0.02) 55%,rgba(59,192,213,0.10) 100%);',
    '  border:1px solid rgba(255,255,255,0.22);box-shadow:inset 0 1px 0 rgba(255,255,255,0.28),0 24px 48px -28px rgba(0,0,0,0.55);color:#FFFFFF}',
    '[data-glass="blue"]{background-color:rgba(255,255,255,0.30);background-image:linear-gradient(150deg,rgba(255,255,255,0.55) 0%,rgba(255,255,255,0.18) 60%,rgba(15,107,102,0.06) 100%);',
    '  border:1px solid rgba(255,255,255,0.65);box-shadow:inset 0 1px 0 rgba(255,255,255,0.8),0 24px 48px -28px rgba(15,107,102,0.6);color:#0F6B66}',
    '[data-glass="solid"]{background-color:#0F6B66;background-image:linear-gradient(150deg,rgba(255,255,255,0.14) 0%,rgba(255,255,255,0) 55%);border:1px solid rgba(255,255,255,0.3);',
    '  box-shadow:inset 0 1px 0 rgba(255,255,255,0.3),0 24px 48px -26px rgba(15,107,102,0.75);color:#FFFFFF}',
    '[data-zoom]:hover{--ty:-6px}',
    '[data-glass="teal"]:hover{background-color:rgba(255,255,255,0.12);border-color:rgba(59,192,213,0.75)}',
    '[data-glass="blue"]:hover{background-color:rgba(255,255,255,0.45);border-color:#FFFFFF}',
    // light sweep across the glass, and the charging bar along the bottom edge
    '[data-zoom]::before{content:"";position:absolute;inset:-1px;z-index:-1;pointer-events:none;border-radius:inherit;',
    '  background:radial-gradient(420px circle at var(--mx,50%) var(--my,0%),rgba(255,255,255,0.22),transparent 60%);opacity:0;transition:opacity 300ms ease}',
    '[data-zoom]:hover::before{opacity:1}',
    '[data-zoom]::after{content:"";position:absolute;left:0;right:0;bottom:0;height:4px;pointer-events:none;transform:scaleX(0);transform-origin:left;',
    '  background:linear-gradient(90deg,#3BC0D5,#FFFFFF,#3BC0D5);transition:transform 160ms ease}',
    '[data-glass="blue"]::after{background:linear-gradient(90deg,#0F6B66,#3BC0D5,#0F6B66)}',
    '[data-zoom].zx-charge::after{transform:scaleX(1);transition:transform 420ms linear}',
    '[data-zoom].zx-src{opacity:0 !important;transition:opacity 160ms ease !important}',
    '[data-zx]{display:none !important}',
    '.zx-hint{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;letter-spacing:0.06em;opacity:.75}',
    // the full-screen layer
    '.zx-layer{position:fixed;inset:0;z-index:3000;pointer-events:none}',
    '.zx-layer.zx-live{pointer-events:auto}',
    '.zx-veil{position:absolute;inset:0;background:rgba(10,54,52,0.35);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);opacity:0}',
    '.zx-card{position:absolute;inset:clamp(8px,1.6vw,20px);overflow:hidden;border-radius:32px;color:#FFFFFF;font-family:var(--font-sans,Lato,sans-serif);',
    '  background-color:#0F6B66;background-image:radial-gradient(900px circle at var(--gx,80%) var(--gy,10%),rgba(59,192,213,0.55),transparent 60%),' + GRID + ',',
    '  linear-gradient(140deg,#13807A 0%,#0F6B66 45%,#0B5652 100%);background-size:auto,72px 72px,auto;',
    '  border:1px solid rgba(255,255,255,0.28);box-shadow:inset 0 1px 0 rgba(255,255,255,0.35),0 40px 120px -30px rgba(0,0,0,0.6);will-change:clip-path}',
    // blue tone: Pacific blue light washing in from the right over stormy teal, so white text keeps its contrast
    '.zx-card.zx-blue{background-image:radial-gradient(900px circle at var(--gx,80%) var(--gy,10%),rgba(59,192,213,0.75),transparent 62%),' + GRID + ',',
    '  linear-gradient(115deg,#0F6B66 0%,#117379 45%,#2A9FB0 100%)}',
    '@keyframes zx-drift{to{background-position:0 0,72px 72px,0 0}}',
    '.zx-card{animation:zx-drift 9s linear infinite}',
    '.zx-scroll{position:absolute;inset:0;overflow:auto;overscroll-behavior:contain;display:flex}',
    '.zx-inner{position:relative;margin:auto;width:min(1100px,100%);box-sizing:border-box;padding:clamp(56px,8vh,96px) clamp(24px,6vw,88px);display:flex;flex-direction:column;gap:clamp(16px,2.6vh,28px)}',
    '.zx-ghost-k{position:absolute;right:clamp(-20px,2vw,40px);bottom:-0.18em;font-size:clamp(160px,38vh,420px);font-weight:900;line-height:1;letter-spacing:-0.04em;',
    '  color:transparent;-webkit-text-stroke:2px rgba(255,255,255,0.16);pointer-events:none;user-select:none}',
    '.zx-m{overflow:hidden;padding-bottom:.08em}',
    '.zx-i{display:block;transform:translate3d(0,110%,0);opacity:0}',
    '.zx-k{display:inline-flex;align-self:flex-start;align-items:center;gap:10px;padding:8px 16px;border-radius:999px;background:rgba(255,255,255,0.14);',
    '  border:1px solid rgba(255,255,255,0.35);font-size:14px;font-weight:900;letter-spacing:0.12em;text-transform:uppercase}',
    '.zx-k::before{content:"";width:9px;height:9px;border-radius:50%;background:#3BC0D5;box-shadow:0 0 0 4px rgba(59,192,213,0.25)}',
    '.zx-card.zx-blue .zx-k::before{background:#FFFFFF;box-shadow:0 0 0 4px rgba(255,255,255,0.3)}',
    '.zx-t{margin:0;font-size:clamp(36px,6.4vw,84px);font-weight:900;line-height:1.02;letter-spacing:-0.03em;text-wrap:balance}',
    '.zx-b{margin:0;font-size:clamp(19px,2.2vw,28px);font-weight:400;line-height:1.5;max-width:900px;text-wrap:pretty}',
    '.zx-b ul,.zx-b ol{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:.5em}',
    '.zx-b li{position:relative;padding-left:1.2em}.zx-b li::before{content:"";position:absolute;left:0;top:.62em;width:.42em;height:.42em;border-radius:50%;background:#3BC0D5}',
    '.zx-card.zx-blue .zx-b li::before{background:#FFFFFF}',
    '.zx-x{margin-top:clamp(4px,1vh,12px)}',
    '.zx-x [data-zx]{display:block !important}',
    '.zx-close{position:absolute;top:clamp(16px,2.4vw,28px);right:clamp(16px,2.4vw,28px);z-index:2;display:flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;',
    '  font:700 13px/1 var(--font-sans,Lato,sans-serif);letter-spacing:.04em;color:#FFFFFF;background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.35);cursor:pointer;opacity:0}',
    '.zx-close:hover{background:rgba(255,255,255,0.24)}',
    '.zx-frame{position:absolute;border:2px dashed rgba(255,255,255,0.45);border-radius:24px;pointer-events:none;opacity:0;box-shadow:0 0 0 9999px rgba(0,0,0,0)}',
    '.zx-frame span{position:absolute;left:50%;top:100%;transform:translate(-50%,10px);white-space:nowrap;padding:6px 12px;border-radius:999px;font:700 12px/1 var(--font-sans,Lato,sans-serif);',
    '  letter-spacing:.04em;color:#0F6B66;background:rgba(255,255,255,0.9)}',
    '.zx-frame.zx-up span{top:auto;bottom:100%;transform:translate(-50%,-10px)}',
    '@media (prefers-reduced-motion: reduce){.zx-card{animation:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  if (!reduce) document.documentElement.classList.add('zx-ready');

  // rise into view one after another
  var io = 'IntersectionObserver' in window && !reduce ? new IntersectionObserver(function (es) {
    var n = 0;
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      var b = e.target; io.unobserve(b);
      b.style.setProperty('--zd', (n++ * 90) + 'ms'); b.classList.add('zx-in');
      setTimeout(function () { b.classList.add('zx-settled'); b.style.removeProperty('--zd'); }, 1200 + n * 90);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }) : null;
  // a WeakSet, not an attribute: the design runtime copies rendered nodes, attributes included
  var seen = typeof WeakSet === 'function' ? new WeakSet() : { has: function (b) { return b.__zx; }, add: function (b) { b.__zx = 1; } };
  function scan() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-zoom]'), function (b) {
      if (seen.has(b)) return;
      seen.add(b);
      if (!b.hasAttribute('tabindex')) b.tabIndex = 0;
      b.setAttribute('role', 'button');
      var t = b.querySelector('[data-zt]'); b.setAttribute('aria-label', 'Open ' + (t ? t.textContent.trim() : 'box') + ' full screen');
      if (io) io.observe(b); else b.classList.add('zx-in', 'zx-settled');
    });
  }
  new MutationObserver(function () { clearTimeout(scan.t); scan.t = setTimeout(scan, 60); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', scan); scan();

  var cur = null, layer = null, rect = null, timer = null, charging = null, closing = false, opened = 0, lastType = 'mouse';
  document.addEventListener('pointerdown', function (e) { lastType = e.pointerType || 'mouse'; }, true);

  // tilt towards the cursor, and the light that follows it
  document.addEventListener('pointermove', function (e) {
    if (cur) { followClose(e); return; }
    var b = e.target.closest && e.target.closest('[data-zoom]');
    if (!b || e.pointerType !== 'mouse') return;
    var r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    b.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); b.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    if (!reduce) { b.style.setProperty('--ry', ((x - 0.5) * 7).toFixed(2) + 'deg'); b.style.setProperty('--rx', ((0.5 - y) * 7).toFixed(2) + 'deg'); }
  }, { passive: true });

  document.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse' || cur) return;
    var b = e.target.closest && e.target.closest('[data-zoom]');
    if (!b || b === charging) return;
    stopCharge();
    charging = b; b.classList.add('zx-charge');
    timer = setTimeout(function () { var c = charging; stopCharge(); if (c) open(c); }, 440);
  });
  document.addEventListener('pointerout', function (e) {
    var b = e.target.closest && e.target.closest('[data-zoom]');
    if (!b || b.contains(e.relatedTarget)) return;
    if (b === charging) stopCharge();
    b.style.removeProperty('--rx'); b.style.removeProperty('--ry');
  });
  function stopCharge() { clearTimeout(timer); if (charging) charging.classList.remove('zx-charge'); charging = null; }

  // touch / pen / mouse click, and keyboard
  document.addEventListener('click', function (e) {
    if (cur) return;
    var b = e.target.closest && e.target.closest('[data-zoom]');
    if (!b || e.target.closest('a,button,input')) return;
    stopCharge(); open(b);
  });
  document.addEventListener('keydown', function (e) {
    if (cur) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); close(); } return; }
    var b = document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-zoom]');
    if (b && document.activeElement === b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(b, true); }
  });

  function line(el, cls) { var m = document.createElement('div'); m.className = 'zx-m'; var i = document.createElement('div'); i.className = 'zx-i'; if (cls) el.classList.add(cls); i.appendChild(el); m.appendChild(i); return m; }
  function insetFor(r, box) {
    return 'inset(' + Math.max(0, r.top - box.top) + 'px ' + Math.max(0, box.right - r.right) + 'px ' + Math.max(0, box.bottom - r.bottom) + 'px ' + Math.max(0, r.left - box.left) + 'px round 24px)';
  }

  function open(b, viaKey) {
    if (cur || closing) return;
    cur = b; opened = Date.now(); rect = b.getBoundingClientRect();
    layer = document.createElement('div'); layer.className = 'zx-layer zx-live';
    layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true');
    var veil = document.createElement('div'); veil.className = 'zx-veil';
    var card = document.createElement('div'); card.className = 'zx-card' + (b.getAttribute('data-zoom') === 'blue' ? ' zx-blue' : '');
    var scroll = document.createElement('div'); scroll.className = 'zx-scroll';
    var inner = document.createElement('div'); inner.className = 'zx-inner';
    var k = b.querySelector('[data-zk]'), t = b.querySelector('[data-zt]'), bd = b.querySelector('[data-zb]'), x = b.querySelector('[data-zx]');
    if (k) { var g = document.createElement('div'); g.className = 'zx-ghost-k'; g.setAttribute('aria-hidden', 'true'); g.textContent = k.textContent.trim(); card.appendChild(g); }
    var parts = [];
    if (k) { var kk = document.createElement('div'); kk.className = 'zx-k'; kk.textContent = b.getAttribute('data-zoom-k') || k.textContent.trim(); parts.push(line(kk)); }
    if (t) { var tt = document.createElement('h2'); tt.className = 'zx-t'; tt.textContent = t.textContent.trim(); tt.id = 'zx-title'; layer.setAttribute('aria-labelledby', 'zx-title'); parts.push(line(tt)); }
    if (bd) { var bb = document.createElement('div'); bb.className = 'zx-b'; bb.innerHTML = bd.innerHTML; parts.push(line(bb)); }
    if (x) { var xx = document.createElement('div'); xx.className = 'zx-x'; xx.appendChild(x.cloneNode(true)); parts.push(line(xx)); }
    parts.forEach(function (p) { inner.appendChild(p); });
    scroll.appendChild(inner); card.appendChild(scroll);
    var cl = document.createElement('button'); cl.type = 'button'; cl.className = 'zx-close'; cl.innerHTML = '<span aria-hidden="true">✕</span> Close';
    cl.addEventListener('click', function (e) { e.stopPropagation(); close(); });
    card.appendChild(cl);
    var fr = document.createElement('div'); fr.className = 'zx-frame' + (rect.bottom > innerHeight - 60 ? ' zx-up' : '');
    fr.style.cssText = 'left:' + rect.left + 'px;top:' + rect.top + 'px;width:' + rect.width + 'px;height:' + rect.height + 'px';
    var touch = !viaKey && lastType !== 'mouse';
    fr.innerHTML = '<span>' + (viaKey ? 'Press Esc to close' : 'Move out of this frame to close') + '</span>';
    if (touch) { cl.innerHTML = '<span aria-hidden="true">✕</span> Tap anywhere to close'; fr.style.display = 'none'; }
    layer.appendChild(veil); layer.appendChild(card); layer.appendChild(fr);
    layer.addEventListener('click', function (e) { if (!e.target.closest('a') && Date.now() - opened > 350) close(); });
    layer.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
    document.body.appendChild(layer);
    b.classList.add('zx-src');
    var box = card.getBoundingClientRect();
    var from = insetFor(rect, box), to = 'inset(0px 0px 0px 0px round 32px)';
    var items = layer.querySelectorAll('.zx-i');
    if (reduce) {
      veil.style.opacity = 1; cl.style.opacity = 1; fr.style.opacity = 1;
      Array.prototype.forEach.call(items, function (i) { i.style.transform = 'none'; i.style.opacity = 1; });
    } else {
      veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease', fill: 'forwards' });
      card.animate([{ clipPath: from }, { clipPath: to }], { duration: 680, easing: E, fill: 'forwards' });
      Array.prototype.forEach.call(items, function (i, n) {
        i.animate([{ transform: 'translate3d(0,110%,0)', opacity: 0 }, { transform: 'none', opacity: 1 }],
          { duration: 760, delay: 340 + n * 110, easing: OUT, fill: 'forwards' });
      });
      var gk = card.querySelector('.zx-ghost-k');
      if (gk) gk.animate([{ transform: 'translate3d(0,30%,0) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1100, delay: 200, easing: OUT, fill: 'forwards' });
      cl.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: 500, easing: OUT, fill: 'forwards' });
      fr.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 600, easing: 'ease', fill: 'forwards' });
      // the frame's label steps aside after a moment so it never sits on the text for long
      fr.querySelector('span').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 3000, easing: 'ease', fill: 'forwards' });
    }
    if (viaKey) cl.focus({ preventScroll: true });
    addEventListener('scroll', onScroll, { passive: true });
    document.documentElement.addEventListener('mouseleave', close);
  }

  // revert once the mouse leaves the box's original area (a little slack around it)
  function followClose(e) {
    if (e.pointerType !== 'mouse' || !rect || closing || Date.now() - opened < 250) return;
    var pad = 10;
    if (e.clientX < rect.left - pad || e.clientX > rect.right + pad || e.clientY < rect.top - pad || e.clientY > rect.bottom + pad) close();
  }
  function onScroll() { close(); }

  function close() {
    if (!cur || closing) return;
    closing = true;
    removeEventListener('scroll', onScroll);
    document.documentElement.removeEventListener('mouseleave', close);
    var b = cur, l = layer, card = l.querySelector('.zx-card'), veil = l.querySelector('.zx-veil');
    l.classList.remove('zx-live');
    var r = b.getBoundingClientRect(), box = card.getBoundingClientRect();
    function done() { l.remove(); b.classList.remove('zx-src'); cur = layer = rect = null; closing = false; if (document.activeElement === document.body || !document.activeElement) b.focus({ preventScroll: true }); }
    if (reduce) { done(); return; }
    l.querySelectorAll('.zx-frame,.zx-close,.zx-inner,.zx-ghost-k').forEach(function (el) { el.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], { duration: 200, easing: 'ease', fill: 'forwards' }); });
    veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, easing: 'ease', fill: 'forwards' });
    var a = card.animate([{ clipPath: 'inset(0px 0px 0px 0px round 32px)' }, { clipPath: insetFor(r, box) }], { duration: 480, easing: E, fill: 'forwards' });
    a.onfinish = done;
    setTimeout(function () { if (closing && layer === l) done(); }, 900);
  }
})();
