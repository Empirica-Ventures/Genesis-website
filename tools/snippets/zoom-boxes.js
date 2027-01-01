// Click-to-zoom glass boxes (window.__gesZoomBoxes), used by the internal training pages (Genesis Ignite).
// Any [data-zoom] box: clicking it grows it out to cover the whole screen as a dark teal glass card (a transform
// from the box's own rectangle; the frosted blur switches on once it has opened), its kicker, title and text rising in line by line, plus any hidden
// [data-zx] extra (a verdict, a comparison, a QR code). Its contents are fitted to the card, so nothing scrolls.
// While a card is open, Arrow Right / Left switch it to the next / previous box of the same section; past the
// last (or before the first) box the card folds back. Esc or a click outside the card close it too (no Close button).
// A box with data-zoom-frame="<url>" opens that page in a window inside the same card (with a new-tab link).
// Touch / pen: tap to open, tap outside the text to close. Keyboard: Enter or Space opens a focused box.
// The box's parts: [data-zk] kicker, [data-zt] title, [data-zb] body, [data-zx] extra (hidden in the box).
// The boxes rise into view one after another (re-run per tab by the deck: window.__gesZoomReveal(root)), and
// the glow on the boxes and the card drifts by itself in a loop (it doesn't follow the cursor).
(function () {
  if (window.__gesZoomBoxes) return;
  window.__gesZoomBoxes = 1;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var E = 'cubic-bezier(0.65, 0, 0.35, 1)', OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  var GRID = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='72'%3E%3Cpath d='M72 0H0v72' fill='none' stroke='white' stroke-opacity='0.09'/%3E%3C/svg%3E\")";
  var css = [
    'html.zx-ready [data-zoom]{opacity:0;transform:translate3d(0,34px,0) scale(.965)}',
    'html.zx-ready [data-zoom].zx-in{opacity:1;transform:translate3d(0,var(--ty,0px),0);',
    '  transition:opacity 700ms ' + OUT + ' var(--zd,0ms),transform 900ms ' + OUT + ' var(--zd,0ms),box-shadow 400ms ease,background-color 400ms ease,border-color 400ms ease}',
    'html.zx-ready [data-zoom].zx-in.zx-settled{transition:opacity 300ms ease,transform 450ms ' + OUT + ',box-shadow 400ms ease,background-color 400ms ease,border-color 400ms ease}',
    '[data-zoom]{position:relative;isolation:isolate;overflow:hidden;cursor:pointer;border-radius:24px;box-sizing:border-box;min-width:0;outline-offset:4px}',
    // no backdrop blur on the boxes: they sit on white, so it showed nothing and made every frame expensive
    // on the page's white sections: teal boxes are solid stormy teal, blue ones a frosted Pacific blue tint
    '[data-glass="teal"]{background-color:#0F6B66;background-image:linear-gradient(150deg,rgba(255,255,255,0.16) 0%,rgba(255,255,255,0) 55%,rgba(59,192,213,0.16) 100%);',
    '  border:1px solid rgba(15,107,102,0.4);box-shadow:inset 0 1px 0 rgba(255,255,255,0.25),0 24px 48px -26px rgba(15,107,102,0.7);color:#FFFFFF}',
    '[data-glass="blue"]{background-color:rgba(59,192,213,0.12);background-image:linear-gradient(150deg,rgba(255,255,255,0.7) 0%,rgba(255,255,255,0.2) 60%,rgba(59,192,213,0.12) 100%);',
    '  border:1px solid rgba(59,192,213,0.5);box-shadow:inset 0 1px 0 rgba(255,255,255,0.9),0 24px 48px -28px rgba(59,192,213,0.7);color:#0F6B66}',
    '[data-glass="solid"]{background-color:#0F6B66;background-image:linear-gradient(150deg,rgba(255,255,255,0.14) 0%,rgba(255,255,255,0) 55%);border:1px solid rgba(255,255,255,0.3);',
    '  box-shadow:inset 0 1px 0 rgba(255,255,255,0.3),0 24px 48px -26px rgba(15,107,102,0.75);color:#FFFFFF}',
    '[data-zoom]:hover{--ty:-6px}',
    '[data-glass="teal"]:hover{background-color:#117570;border-color:#3BC0D5}',
    '[data-glass="blue"]:hover{background-color:rgba(59,192,213,0.2);border-color:#3BC0D5}',
    // a soft glow wandering across the glass on its own (each box on its own pace and phase), and a light bar on hover
    '@keyframes zx-wander{0%{transform:translate(-30%,-25%)}20%{transform:translate(35%,-10%)}40%{transform:translate(10%,30%)}60%{transform:translate(-35%,15%)}80%{transform:translate(25%,25%)}100%{transform:translate(-30%,-25%)}}',
    '[data-zoom]::before{content:"";position:absolute;left:-40%;top:-60%;width:180%;height:220%;z-index:-1;pointer-events:none;',
    '  background:radial-gradient(closest-side,rgba(255,255,255,0.20),transparent 70%);animation:zx-wander var(--zw,14s) ease-in-out infinite;animation-delay:var(--zwd,0s)}',
    '[data-zoom]::after{content:"";position:absolute;left:0;right:0;bottom:0;height:4px;pointer-events:none;transform:scaleX(0);transform-origin:left;',
    '  background:linear-gradient(90deg,#3BC0D5,#FFFFFF,#3BC0D5);transition:transform 420ms ' + OUT + '}',
    '[data-glass="blue"]::after{background:linear-gradient(90deg,#0F6B66,#3BC0D5,#0F6B66)}',
    '[data-zoom]:hover::after,[data-zoom]:focus-visible::after{transform:scaleX(1)}',
    '[data-zoom].zx-src{opacity:0 !important;transition:opacity 160ms ease !important}',
    '[data-zx]{display:none !important}',
    // the site's arrow icon (left-pointing; data-dir="r" turns it right, "ur" up-right), in the text colour
    '.ges-arr{display:inline-block;flex:none;width:1.3em;height:1.3em;vertical-align:-0.28em;background-color:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 1024 1024%27%3E%3Cpath d=%27M490.7008 255.2832c-29.4912-0.4096-64.512 27.648-134.144 83.7632l-64.3072 51.6096c-65.7408 52.8384-98.6112 79.2576-101.6832 113.9712a82.2272 82.2272 0 0 0 0 14.6432c3.072 34.7136 35.9424 61.1328 101.6832 113.9712l64.2048 51.712c69.8368 56.1152 104.7552 84.1728 134.144 83.7632a81.92 81.92 0 0 0 62.1568-29.696 67.1744 67.1744 0 0 0 12.6976-28.9792c8.4992-38.4 12.8-57.6512 22.528-66.3552a35.4304 35.4304 0 0 1 3.7888-3.072c10.6496-7.5776 26.0096-7.5776 56.7296-7.5776h103.424a81.92 81.92 0 0 0 81.92-81.92v-81.92a81.92 81.92 0 0 0-81.92-81.92H648.192c-30.0032 0-45.056 0-55.5008-7.168a34.7136 34.7136 0 0 1-3.7888-3.072c-9.6256-8.3968-14.5408-27.7504-24.3712-66.56a63.8976 63.8976 0 0 0-11.8784-25.6 81.92 81.92 0 0 0-62.0544-29.696z%27/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 1024 1024%27%3E%3Cpath d=%27M490.7008 255.2832c-29.4912-0.4096-64.512 27.648-134.144 83.7632l-64.3072 51.6096c-65.7408 52.8384-98.6112 79.2576-101.6832 113.9712a82.2272 82.2272 0 0 0 0 14.6432c3.072 34.7136 35.9424 61.1328 101.6832 113.9712l64.2048 51.712c69.8368 56.1152 104.7552 84.1728 134.144 83.7632a81.92 81.92 0 0 0 62.1568-29.696 67.1744 67.1744 0 0 0 12.6976-28.9792c8.4992-38.4 12.8-57.6512 22.528-66.3552a35.4304 35.4304 0 0 1 3.7888-3.072c10.6496-7.5776 26.0096-7.5776 56.7296-7.5776h103.424a81.92 81.92 0 0 0 81.92-81.92v-81.92a81.92 81.92 0 0 0-81.92-81.92H648.192c-30.0032 0-45.056 0-55.5008-7.168a34.7136 34.7136 0 0 1-3.7888-3.072c-9.6256-8.3968-14.5408-27.7504-24.3712-66.56a63.8976 63.8976 0 0 0-11.8784-25.6 81.92 81.92 0 0 0-62.0544-29.696z%27/%3E%3C/svg%3E") center/contain no-repeat}',
    '.ges-arr[data-dir="r"]{transform:rotate(180deg)}.ges-arr[data-dir="ur"]{transform:rotate(135deg)}',
    // the full-screen layer
    '.zx-layer{position:fixed;inset:0;z-index:3000;pointer-events:none}',
    '.zx-layer.zx-live{pointer-events:auto}',
    '.zx-veil{position:absolute;inset:0;background:rgba(3,26,25,0.66);opacity:0}',
    // the card: dark teal glass. It grows out of the box with a transform (GPU only); its tint is opaque while it moves,
    // then the frosted blur (.zx-glass) switches on and the tint thins out, so the blur never slows the animation
    '.zx-card{position:absolute;inset:clamp(8px,1.6vw,20px);overflow:hidden;isolation:isolate;border-radius:32px;color:#FFFFFF;font-family:var(--font-sans,Lato,sans-serif);',
    '  border:1px solid rgba(255,255,255,0.22);box-shadow:inset 0 1px 0 rgba(255,255,255,0.28),0 40px 120px -30px rgba(0,0,0,0.7);transform-origin:0 0;will-change:transform}',
    '.zx-card.zx-glass{-webkit-backdrop-filter:blur(18px) saturate(140%);backdrop-filter:blur(18px) saturate(140%);will-change:auto}',
    '.zx-tint{position:absolute;inset:0;z-index:-2;pointer-events:none;background-image:linear-gradient(140deg,#0E4F4C 0%,#0A3F3D 50%,#062C2A 100%)}',
    '.zx-card.zx-glass .zx-tint{opacity:.88}',
    // blue tone: deep Pacific blue washing in from the right over the dark teal, so white text keeps its contrast
    '.zx-card.zx-blue .zx-tint{background-image:linear-gradient(115deg,#093A38 0%,#0B4A4F 55%,#0F5F69 100%)}',
    // the drifting grid is its own layer moved with a transform, so the card isn't repainted every frame
    '.zx-card::before{content:"";position:absolute;left:-72px;top:-72px;right:0;bottom:0;z-index:-1;pointer-events:none;background-image:' + GRID + ';background-size:72px 72px;animation:zx-drift 9s linear infinite;will-change:transform}',
    '@keyframes zx-drift{to{transform:translate3d(72px,72px,0)}}',
    // two glows that wander round the card at random (moved by script)
    '.zx-glow{position:absolute;width:70vmax;height:70vmax;left:50%;top:50%;margin:-35vmax 0 0 -35vmax;border-radius:50%;pointer-events:none;',
    '  background:radial-gradient(closest-side,rgba(59,192,213,0.26),rgba(59,192,213,0) 72%);transition:transform 5s ease-in-out;will-change:transform}',
    '.zx-glow.zx-g2{width:50vmax;height:50vmax;margin:-25vmax 0 0 -25vmax;background:radial-gradient(closest-side,rgba(255,255,255,0.08),rgba(255,255,255,0) 72%)}',
    '.zx-card.zx-blue .zx-glow{background:radial-gradient(closest-side,rgba(59,192,213,0.3),rgba(59,192,213,0) 72%)}',
    '.zx-card.zx-blue .zx-glow.zx-g2{background:radial-gradient(closest-side,rgba(255,255,255,0.1),rgba(255,255,255,0) 72%)}',
    '.zx-stage{position:absolute;inset:0;display:flex;overflow:hidden}',
    '.zx-inner{position:relative;margin:auto;width:min(1180px,100%);box-sizing:border-box;padding:clamp(64px,9vh,96px) clamp(24px,6vw,88px) clamp(72px,10vh,104px);display:flex;flex-direction:column;gap:clamp(14px,2.4vh,26px)}',
    '.zx-ghost-k{position:absolute;right:clamp(-20px,2vw,40px);bottom:-0.18em;font-size:clamp(160px,38vh,420px);font-weight:900;line-height:1;letter-spacing:-0.04em;',
    '  color:transparent;-webkit-text-stroke:2px rgba(255,255,255,0.16);pointer-events:none;user-select:none;white-space:nowrap}',
    '.zx-m{overflow:hidden;padding-bottom:.08em}',
    '.zx-i{display:block;transform:translate3d(0,110%,0);opacity:0}',
    '.zx-k{display:inline-flex;align-self:flex-start;align-items:center;gap:10px;padding:8px 16px;border-radius:999px;background:rgba(255,255,255,0.14);',
    '  border:1px solid rgba(255,255,255,0.35);font-size:14px;font-weight:900;letter-spacing:0.12em;text-transform:uppercase}',
    '.zx-k::before{content:"";width:9px;height:9px;border-radius:50%;background:#3BC0D5;box-shadow:0 0 0 4px rgba(59,192,213,0.25)}',
    '.zx-card.zx-blue .zx-k::before{background:#FFFFFF;box-shadow:0 0 0 4px rgba(255,255,255,0.3)}',
    '.zx-t{margin:0;font-size:clamp(36px,min(6.4vw,9vh),84px);font-weight:900;line-height:1.02;letter-spacing:-0.03em;text-wrap:balance}',
    '.zx-b{margin:0;font-size:clamp(19px,min(2.2vw,3.2vh),28px);font-weight:400;line-height:1.5;max-width:920px;text-wrap:pretty}',
    '.zx-b ul,.zx-b ol{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:.5em}',
    '.zx-b li{position:relative;padding-left:1.2em}.zx-b li::before{content:"";position:absolute;left:0;top:.62em;width:.42em;height:.42em;border-radius:50%;background:#3BC0D5}',
    '.zx-card.zx-blue .zx-b li::before{background:#FFFFFF}',
    '.zx-x{margin-top:clamp(4px,1vh,12px)}',
    '.zx-x [data-zx]{display:block !important}',
    '.zx-pic{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:18px}',
    // data-zoom-split: the extra (e.g. a QR code) sits beside the text instead of under it
    '@media (min-width:760px){.zx-split .zx-inner{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:clamp(32px,5vw,72px);align-items:center}',
    '  .zx-split .zx-inner>.zx-m{grid-column:1}.zx-split .zx-inner>.zx-m.zx-side{grid-column:2;grid-row:1/span 6;align-self:center}}',
    // a page in a window (data-zoom-frame)
    '.zx-frame-inner{position:absolute;inset:0;display:flex;flex-direction:column;gap:16px;padding:clamp(20px,3vh,32px) clamp(16px,3vw,40px) clamp(20px,3vh,32px)}',
    '.zx-frame-head{display:flex;align-items:center;gap:16px;flex-wrap:wrap}',
    '.zx-frame-head .zx-t{font-size:clamp(24px,min(3.4vw,5vh),44px)}',
    '.zx-frame-win{flex:1;min-height:0;border-radius:22px;overflow:hidden;background:rgba(255,255,255,0.10);border:1px solid rgba(255,255,255,0.35);',
    '  box-shadow:inset 0 1px 0 rgba(255,255,255,0.35),0 30px 60px -30px rgba(0,0,0,0.6);position:relative}',
    '.zx-frame-win iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent}',
    '.zx-frame-win .zx-loading{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:700;opacity:.8}',
    '.zx-newtab{display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 18px;border-radius:999px;background:#3BC0D5;color:#FFFFFF;font-weight:700;font-size:14px;text-decoration:none}',
    // controls
    '.zx-nav{position:absolute;right:clamp(16px,2.4vw,28px);bottom:clamp(14px,2.2vw,26px);z-index:3;display:flex;align-items:center;gap:10px;opacity:0}',
    '.zx-nav button{all:unset;cursor:pointer;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:900;',
    '  color:#FFFFFF;background:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.35);transition:background-color 200ms ease,transform 200ms ease}',
    '.zx-nav button:hover{background:rgba(255,255,255,0.26);transform:translateY(-2px)}',
    '.zx-nav button:focus-visible{outline:2px solid #FFFFFF;outline-offset:3px}',
    '.zx-nav span{min-width:64px;text-align:center;font:900 14px/1 var(--font-sans,Lato,sans-serif);letter-spacing:.08em;font-variant-numeric:tabular-nums}',
    '@media (prefers-reduced-motion: reduce){.zx-card,.zx-card::before{animation:none}[data-zoom]::before{animation:none}.zx-glow{transition:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  if (!reduce) document.documentElement.classList.add('zx-ready');

  // rise into view one after another
  function reveal(list) {
    list.forEach(function (b, n) {
      b.classList.remove('zx-in', 'zx-settled');
      b.style.setProperty('--zd', (n * 70) + 'ms');
    });
    if (list.length) void list[0].offsetWidth;
    list.forEach(function (b, n) {
      b.classList.add('zx-in');
      clearTimeout(b.__zxT);
      b.__zxT = setTimeout(function () { b.classList.add('zx-settled'); b.style.removeProperty('--zd'); }, 1200 + n * 70);
    });
  }
  window.__gesZoomReveal = function (root) { if (!reduce) reveal(Array.prototype.slice.call((root || document).querySelectorAll('[data-zoom]'))); };
  var io = 'IntersectionObserver' in window && !reduce ? new IntersectionObserver(function (es) {
    var vis = [];
    es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); vis.push(e.target); } });
    reveal(vis);
  }, { threshold: 0.15 }) : null;
  // a WeakSet, not an attribute: the design runtime copies rendered nodes, attributes included
  var seen = typeof WeakSet === 'function' ? new WeakSet() : { has: function (b) { return b.__zx; }, add: function (b) { b.__zx = 1; } };
  var count = 0;
  function scan() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-zoom]'), function (b) {
      if (seen.has(b)) return;
      seen.add(b);
      if (!b.hasAttribute('tabindex')) b.tabIndex = 0;
      b.setAttribute('role', 'button');
      var t = b.querySelector('[data-zt]'); b.setAttribute('aria-label', 'Open ' + (t ? t.textContent.trim() : 'box') + ' full screen');
      // each box's glow wanders at its own pace and phase
      var k = count++; b.style.setProperty('--zw', (11 + (k * 37 % 9)) + 's'); b.style.setProperty('--zwd', (-(k * 53 % 13)) + 's');
      if (io) io.observe(b); else b.classList.add('zx-in', 'zx-settled');
    });
  }
  new MutationObserver(function () { clearTimeout(scan.t); scan.t = setTimeout(scan, 60); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', scan); scan();

  var cur = null, layer = null, closing = false, opened = 0, lastType = 'mouse', switching = false;
  document.addEventListener('pointerdown', function (e) { lastType = e.pointerType || 'mouse'; }, true);

  // open with a click or tap (not on hover), and from the keyboard
  document.addEventListener('click', function (e) {
    if (cur) return;
    var b = e.target.closest && e.target.closest('[data-zoom]');
    if (!b) return;
    var ctl = e.target.closest('a,button,input');
    if (ctl && b.contains(ctl) && ctl !== b) return;
    e.preventDefault(); open(b);
  });
  // a [data-flip] card inside an open card (the PBL or Not? verdicts) turns over on a click, and back on another
  document.addEventListener('click', function (e) {
    var f = e.target.closest && e.target.closest('.zx-layer [data-flip]');
    if (!f) return;
    var on = f.classList.toggle('zx-flipped');
    f.setAttribute('aria-label', on ? 'Hide the verdict' : 'Reveal the verdict');
  });
  // capture phase, so the deck's own arrow keys don't also move the tab while a card is open
  document.addEventListener('keydown', function (e) {
    if (cur) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); }
      else return;
      e.stopImmediatePropagation(); return;
    }
    var b = document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-zoom]');
    if (b && document.activeElement === b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopImmediatePropagation(); open(b, true); }
  }, true);

  // the boxes of the same section (frame buttons aren't part of the sequence)
  function siblings(b) {
    var sec = b.closest('section') || document;
    return Array.prototype.filter.call(sec.querySelectorAll('[data-zoom]'), function (x) { return !x.hasAttribute('data-zoom-frame') && x.getClientRects().length; });
  }

  function line(el, cls) { var m = document.createElement('div'); m.className = 'zx-m'; var i = document.createElement('div'); i.className = 'zx-i'; if (cls) el.classList.add(cls); i.appendChild(el); m.appendChild(i); return m; }
  // a transform that puts the card exactly over the box (it then animates to none)
  function flipFrom(r, box) {
    return 'translate3d(' + (r.left - box.left) + 'px,' + (r.top - box.top) + 'px,0) scale(' + (r.width / box.width) + ',' + (r.height / box.height) + ')';
  }
  // A live blur is cheap on a graphics chip but very slow when the browser draws in software (no GPU, or a blocked
  // driver), so there the card keeps its solid dark teal tint instead of the frosted glass.
  var softGPU = null;
  function noGlass() {
    if (softGPU !== null) return softGPU;
    softGPU = false;
    try {
      var c = document.createElement('canvas'), g = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!g) softGPU = true;
      else {
        var e = g.getExtension('WEBGL_debug_renderer_info');
        var r = e ? String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)) : '';
        softGPU = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(r);
        var lc = g.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext();
      }
    } catch (err) { softGPU = true; }
    return softGPU;
  }
  // frosted glass on, tint thinned out (its opacity fades on the compositor)
  function glass(card) {
    if (noGlass()) return;
    card.classList.add('zx-glass');
    var t = card.querySelector('.zx-tint');
    if (t && !reduce) t.animate([{ opacity: 1 }, { opacity: 0.88 }], { duration: 380, easing: 'ease' });
  }
  function kickerOf(b) { var k = b.querySelector('[data-zk]'); return b.getAttribute('data-zoom-k') || (k ? k.textContent.trim() : ''); }

  // the card's contents for one box
  function build(b) {
    var stage = document.createElement('div'); stage.className = 'zx-stage';
    var k = b.querySelector('[data-zk]'), t = b.querySelector('[data-zt]'), bd = b.querySelector('[data-zb]'), x = b.querySelector('[data-zx]');
    var ghost = null;
    if (k) { ghost = document.createElement('div'); ghost.className = 'zx-ghost-k'; ghost.setAttribute('aria-hidden', 'true'); ghost.textContent = k.textContent.trim(); }
    var url = b.getAttribute('data-zoom-frame');
    if (url) {
      var fi = document.createElement('div'); fi.className = 'zx-frame-inner';
      var head = document.createElement('div'); head.className = 'zx-frame-head';
      var tt = document.createElement('h2'); tt.className = 'zx-t'; tt.id = 'zx-title'; tt.textContent = t ? t.textContent.trim() : '';
      var nt = document.createElement('a'); nt.className = 'zx-newtab'; nt.href = url; nt.target = '_blank'; nt.rel = 'noopener'; nt.innerHTML = 'Open in a new tab <i class="ges-arr" data-dir="ur" aria-hidden="true"></i>';
      head.appendChild(line(tt)); head.appendChild(line(nt));
      var win = document.createElement('div'); win.className = 'zx-frame-win';
      win.innerHTML = '<div class="zx-loading">Loading…</div>';
      var fr = document.createElement('iframe'); fr.src = url; fr.title = tt.textContent; fr.setAttribute('allow', 'clipboard-write; fullscreen');
      fr.addEventListener('load', function () { var l = win.querySelector('.zx-loading'); if (l) l.remove(); });
      win.appendChild(fr);
      fi.appendChild(head); fi.appendChild(win); stage.appendChild(fi);
      return { stage: stage, ghost: null, inner: null };
    }
    var inner = document.createElement('div'); inner.className = 'zx-inner';
    var parts = [];
    var kk = document.createElement('div'); kk.className = 'zx-k'; kk.textContent = kickerOf(b); if (kk.textContent) parts.push(line(kk));
    if (t) { var t2 = document.createElement('h2'); t2.className = 'zx-t'; t2.textContent = t.textContent.trim(); t2.id = 'zx-title'; parts.push(line(t2)); }
    if (bd) { var bb = document.createElement('div'); bb.className = 'zx-b'; bb.innerHTML = bd.innerHTML; parts.push(line(bb)); }
    var split = b.hasAttribute('data-zoom-split');
    if (x) { var xx = document.createElement('div'); xx.className = 'zx-x'; xx.appendChild(x.cloneNode(true)); var xm = line(xx); if (split) xm.classList.add('zx-side'); parts.push(xm); }
    // data-zoom-img: a picture on the right of the card
    var src = b.getAttribute('data-zoom-img');
    if (src) {
      var pic = document.createElement('img'); pic.className = 'zx-pic'; pic.src = src; pic.alt = t ? t.textContent.trim() : '';
      // sized by its shape before it has loaded, so the card is fitted to the screen with it in place
      pic.width = 4; pic.height = 3;
      var pm = line(pic); pm.classList.add('zx-picm'); parts.push(pm);
    }
    parts.forEach(function (p) { inner.appendChild(p); });
    stage.appendChild(inner);
    return { stage: stage, ghost: ghost, inner: inner, split: split };
  }

  // shrink the card's contents until they fit on one screen (no scrolling)
  function fit(inner, stage) {
    if (!inner) return;
    inner.style.zoom = 1;
    var avail = stage.clientHeight, f = 1;
    for (var n = 0; n < 8; n++) {
      var h = inner.getBoundingClientRect().height;
      if (h <= avail + 1 || f <= 0.42) break;
      f = Math.max(0.42, f * avail / h * 0.98); inner.style.zoom = f;
    }
  }

  function animateIn(card, dir) {
    var items = card.querySelectorAll('.zx-stage .zx-i');
    if (reduce) { Array.prototype.forEach.call(items, function (i) { i.style.transform = 'none'; i.style.opacity = 1; }); return; }
    Array.prototype.forEach.call(items, function (i, n) {
      var from = dir ? 'translate3d(' + (dir * 60) + 'px,0,0)' : 'translate3d(0,110%,0)';
      i.animate([{ transform: from, opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: dir ? 560 : 760, delay: (dir ? 60 : 340) + n * (dir ? 70 : 110), easing: OUT, fill: 'forwards' });
    });
    var gk = card.querySelector('.zx-ghost-k');
    if (gk) gk.animate([{ transform: dir ? 'translate3d(' + (dir * 120) + 'px,0,0)' : 'translate3d(0,30%,0) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: dir ? 700 : 1100, delay: dir ? 0 : 200, easing: OUT, fill: 'forwards' });
  }

  // the two glows wander to random spots, one move after another, for as long as the card is open
  function wander(card) {
    if (reduce) return;
    var gs = card.querySelectorAll('.zx-glow');
    function go() {
      if (!card.isConnected) return;
      Array.prototype.forEach.call(gs, function (g, n) {
        var x = (Math.random() * 90 - 45).toFixed(1), y = (Math.random() * 80 - 40).toFixed(1), s = (0.8 + Math.random() * 0.5).toFixed(2);
        g.style.transitionDuration = (4 + Math.random() * 3 + n).toFixed(1) + 's';
        g.style.transform = 'translate(' + x + 'vw,' + y + 'vh) scale(' + s + ')';
      });
      card.__zxW = setTimeout(go, 3800 + Math.random() * 2400);
    }
    requestAnimationFrame(go);
  }

  function setNav(l, b) {
    var list = siblings(b), i = list.indexOf(b), nav = l.querySelector('.zx-nav');
    var hide = b.hasAttribute('data-zoom-frame') || list.length < 2;
    nav.style.display = hide ? 'none' : '';
    nav.querySelector('span').textContent = (i + 1) + ' / ' + list.length;
  }

  function open(b, viaKey) {
    if (cur || closing) return;
    cur = b; opened = Date.now();
    var rect = b.getBoundingClientRect();
    layer = document.createElement('div'); layer.className = 'zx-layer zx-live';
    layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-modal', 'true'); layer.setAttribute('aria-labelledby', 'zx-title');
    // which section the box is on, for pages that style the card by it
    var from = b.closest('section');
    if (from && from.id) layer.setAttribute('data-from', from.id);
    var veil = document.createElement('div'); veil.className = 'zx-veil';
    var card = document.createElement('div'); card.className = 'zx-card';
    card.innerHTML = '<div class="zx-tint"></div><div class="zx-glow"></div><div class="zx-glow zx-g2"></div>';
    var built = build(b);
    if (built.ghost) card.appendChild(built.ghost);
    card.appendChild(built.stage);
    if (built.split) card.classList.add('zx-split');
    if (b.getAttribute('data-zoom') === 'blue') card.classList.add('zx-blue');
    var nav = document.createElement('div'); nav.className = 'zx-nav';
    nav.innerHTML = '<button type="button" aria-label="Previous box"><i class="ges-arr" aria-hidden="true"></i></button><span></span><button type="button" aria-label="Next box"><i class="ges-arr" data-dir="r" aria-hidden="true"></i></button>';
    nav.querySelectorAll('button')[0].addEventListener('click', function (e) { e.stopPropagation(); step(-1); });
    nav.querySelectorAll('button')[1].addEventListener('click', function (e) { e.stopPropagation(); step(1); });
    card.appendChild(nav);
    layer.appendChild(veil); layer.appendChild(card);
    // no Close button (the owner asked for none): it closes with Esc, the arrow keys past either end, a click outside
    // the card, or a tap outside the text
    layer.addEventListener('click', function (e) {
      if (e.target.closest('a,button,iframe') || Date.now() - opened < 350) return;
      if (!e.target.closest('.zx-card') || (lastType !== 'mouse' && !e.target.closest('.zx-inner,.zx-frame-inner'))) close();
    });
    document.body.appendChild(layer);
    setNav(layer, b);
    b.classList.add('zx-src');
    fit(built.inner, built.stage);
    var box = card.getBoundingClientRect();
    if (reduce) {
      veil.style.opacity = 1; nav.style.opacity = 1; glass(card); animateIn(card, 0);
    } else {
      veil.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease', fill: 'forwards' });
      var g = card.animate([{ transform: flipFrom(rect, box) }, { transform: 'translate3d(0,0,0)' }], { duration: 620, easing: E });
      g.onfinish = function () { if (layer && layer.contains(card)) glass(card); };
      animateIn(card, 0);
      nav.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: 500, easing: OUT, fill: 'forwards' });
    }
    wander(card);
    if (viaKey) { var nb = nav.querySelectorAll('button')[1]; if (nav.style.display !== 'none' && nb) nb.focus({ preventScroll: true }); else { card.tabIndex = -1; card.focus({ preventScroll: true }); } }
    document.documentElement.style.overflow = 'hidden';
  }

  // next / previous box of the same section; past either end the card folds back
  function step(dir) {
    if (!cur || closing || switching) return;
    var list = siblings(cur), i = list.indexOf(cur), nb = list[i + dir];
    if (!nb) { close(); return; }
    switching = true;
    var card = layer.querySelector('.zx-card'), old = card.querySelector('.zx-stage'), oldG = card.querySelector('.zx-ghost-k');
    function swap() {
      if (old) old.remove(); if (oldG) oldG.remove();
      cur.classList.remove('zx-src'); cur = nb; cur.classList.add('zx-src');
      var built = build(nb);
      card.classList.toggle('zx-blue', nb.getAttribute('data-zoom') === 'blue');
      card.classList.toggle('zx-split', !!built.split);
      var nv = card.querySelector('.zx-nav');
      if (built.ghost) card.insertBefore(built.ghost, nv);
      card.insertBefore(built.stage, nv);
      fit(built.inner, built.stage);
      setNav(layer, nb);
      animateIn(card, dir);
      switching = false;
    }
    if (reduce) { swap(); return; }
    var outs = [old, oldG].filter(Boolean).map(function (el) {
      return el.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate3d(' + (-dir * 80) + 'px,0,0)', opacity: 0 }], { duration: 240, easing: 'cubic-bezier(0.4,0,1,1)', fill: 'forwards' });
    });
    if (outs.length) outs[0].onfinish = swap; else swap();
  }

  function close() {
    if (!cur || closing) return;
    closing = true;
    document.documentElement.style.overflow = '';
    var b = cur, l = layer, card = l.querySelector('.zx-card'), veil = l.querySelector('.zx-veil');
    clearTimeout(card.__zxW);
    l.classList.remove('zx-live');
    var r = b.getBoundingClientRect(), box = card.getBoundingClientRect();
    function done() { l.remove(); b.classList.remove('zx-src'); cur = layer = null; closing = false; switching = false; if (document.activeElement === document.body || !document.activeElement) b.focus({ preventScroll: true }); }
    if (reduce) { done(); return; }
    l.querySelectorAll('.zx-nav,.zx-stage,.zx-ghost-k').forEach(function (el) { el.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }], { duration: 180, easing: 'ease', fill: 'forwards' }); });
    // the tint turns solid first, then the blur goes off (unseen behind it) and the card folds back into its box
    var t = card.querySelector('.zx-tint');
    var solid = t ? t.animate([{ opacity: 0.88 }, { opacity: 1 }], { duration: 160, easing: 'ease', fill: 'forwards' }) : null;
    function shrink() {
      card.classList.remove('zx-glass'); card.style.willChange = 'transform';
      veil.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease', fill: 'forwards' });
      var a = card.animate([{ transform: 'translate3d(0,0,0)' }, { transform: flipFrom(r, box), offset: 0.85 }, { transform: flipFrom(r, box), opacity: 0 }], { duration: 460, easing: E, fill: 'forwards' });
      a.onfinish = done;
    }
    if (solid && card.classList.contains('zx-glass')) solid.onfinish = shrink; else shrink();
    setTimeout(function () { if (closing && layer === l) done(); }, 1100);
  }
  window.__gesZoomOpen = function () { return !!cur; };
})();
