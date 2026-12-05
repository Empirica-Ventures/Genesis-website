// Home page statements band, added by tools/build-from-design.py: a teal section right under the "Schools who
// trusted us" logo strip that cycles through the statements in CARDS. Each slides in from the left, line by
// line, holds for HOLD ms, then wipes away to the right before the next; it loops while the band is on screen and
// pauses when it is scrolled away. The band is our own element placed after the design's logo section (and put
// back if the design's runtime ever re-renders it away); screen readers get all three statements as plain text.
(function () {
  if (window.__gesStatements) return; window.__gesStatements = true;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var HOLD = 1200; // how long each statement stays fully on screen, in ms
  // [small line above, main line, small line below] ('' leaves a line out)
  var CARDS = [
    ['Structured', 'Project-Based Learning', 'for Grades 4–8'],
    ['', 'Nurturing 21st-Century Leaders', ''],
    ['', 'Sits inside your curriculum', ''],
    ['', 'No extra classroom needed', ''],
    ['Designed around', 'National Curriculum of Pakistan SLOs', ''],
    ['', 'Real-world application', 'of what students learn in their class'],
    ['', 'Tarbiyah with Learning', '']
  ];
  // the rendered logo section (it carries data-dc-tpl). The page HTML also holds the design's raw template; placing
  // the band in there made the runtime render a second, frozen copy of it, so the band waits for the rendered one.
  // background per statement: stormy teal, Pacific blue, vibrant coral, in turn
  var BG = { t: '#0F6B66', b: '#3BC0D5', c: '#F16356' }, BG_ORDER = 'tbc';
  var AFTER = 'section[data-screen-label="Partner Schools"][data-dc-tpl]';

  var css = document.createElement('style');
  css.textContent =
    '[data-ges-statements]{position:relative;z-index:0;width:100%;box-sizing:border-box;overflow:hidden;' +
      // fit() sets the height to the tallest statement plus equal space above and below; this is the first guess
      // the design's site-motion.js gives every #0F6B66 block its moving teal grid, so the band gets the same one
      'height:clamp(180px,25svh,260px);background-color:#0F6B66;' +
      'font-family:var(--font-sans,Lato,sans-serif);color:#FFFFFF}' +
    '[data-ges-statements] [data-sr]{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}' +
    '[data-stmt]{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.12em;' +
      'box-sizing:border-box;padding:0 clamp(20px,4vw,40px);text-align:center;font-weight:900;letter-spacing:-0.03em;line-height:1.04}' +
    '[data-stmt]>span{display:block;padding:0.1em 0.1em;animation:1000ms cubic-bezier(0.16,1,0.3,1) backwards}' +
    '[data-stmt]>[data-k]{font-size:clamp(17px,2.3vw,28px);font-weight:700;color:#3BC0D5;letter-spacing:0.01em}' +
    // the small line above keeps its contrast on the blue and coral backgrounds
    '[data-stmt][data-bg=b]>[data-k]{color:#0B4F4B}[data-stmt][data-bg=c]>[data-k]{color:#FFE7E3}' +
    // each statement's background colour wipes in from the side the statement enters from. The layers sit below the
    // design's moving grid (z-index -1 inside the band), so the grid stays on top of every colour.
    '[data-stmt-bg]{position:absolute;inset:0;z-index:-2;pointer-events:none;animation:1000ms cubic-bezier(0.65,0,0.35,1) both}' +
    '[data-stmt-bg][data-dir=l]{animation-name:ges-stbg-l}[data-stmt-bg][data-dir=b]{animation-name:ges-stbg-b}' +
    '[data-stmt-bg][data-dir=r]{animation-name:ges-stbg-r}[data-stmt-bg][data-dir=t]{animation-name:ges-stbg-t}' +
    '@keyframes ges-stbg-l{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}' +
    '@keyframes ges-stbg-r{from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0)}}' +
    '@keyframes ges-stbg-b{from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(0)}}' +
    '@keyframes ges-stbg-t{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0)}}' +
    '[data-stmt]>[data-m]{font-size:clamp(28px,4.6vw,60px);text-wrap:balance}' +
    '[data-stmt]>[data-s]{font-size:clamp(17px,2.3vw,28px);font-weight:700;text-wrap:balance}' +
    '[data-stmt]>span:nth-child(2){animation-delay:160ms}' +
    '[data-stmt]>span:nth-child(3){animation-delay:320ms}' +
    '[data-stmt][data-out]>span{animation:700ms cubic-bezier(0.7,0,0.84,0) forwards}' +
    '[data-stmt][data-out]>span:nth-child(2){animation-delay:90ms}' +
    '[data-stmt][data-out]>span:nth-child(3){animation-delay:180ms}' +
    // each statement enters from its own side (data-dir: l, b, r, t) and leaves out the opposite side
    '[data-stmt][data-dir=l]>span{animation-name:ges-stmt-in-l}[data-stmt][data-dir=l][data-out]>span{animation-name:ges-stmt-out-r}' +
    '[data-stmt][data-dir=b]>span{animation-name:ges-stmt-in-b}[data-stmt][data-dir=b][data-out]>span{animation-name:ges-stmt-out-t}' +
    '[data-stmt][data-dir=r]>span{animation-name:ges-stmt-in-r}[data-stmt][data-dir=r][data-out]>span{animation-name:ges-stmt-out-l}' +
    '[data-stmt][data-dir=t]>span{animation-name:ges-stmt-in-t}[data-stmt][data-dir=t][data-out]>span{animation-name:ges-stmt-out-b}' +
    '@keyframes ges-stmt-in-l{from{transform:translateX(-14%);clip-path:inset(-20% 100% -20% 0)}to{transform:none;clip-path:inset(-20% 0)}}' +
    '@keyframes ges-stmt-in-r{from{transform:translateX(14%);clip-path:inset(-20% 0 -20% 100%)}to{transform:none;clip-path:inset(-20% 0)}}' +
    '@keyframes ges-stmt-in-b{from{transform:translateY(100%);clip-path:inset(0 -10% 100% -10%)}to{transform:none;clip-path:inset(-20% -10%)}}' +
    '@keyframes ges-stmt-in-t{from{transform:translateY(-100%);clip-path:inset(100% -10% 0 -10%)}to{transform:none;clip-path:inset(-20% -10%)}}' +
    '@keyframes ges-stmt-out-r{from{transform:none;clip-path:inset(-20% 0)}to{transform:translateX(10%);clip-path:inset(-20% 0 -20% 100%)}}' +
    '@keyframes ges-stmt-out-l{from{transform:none;clip-path:inset(-20% 0)}to{transform:translateX(-10%);clip-path:inset(-20% 100% -20% 0)}}' +
    '@keyframes ges-stmt-out-t{from{transform:none;clip-path:inset(-20% -10%)}to{transform:translateY(-100%);clip-path:inset(100% -10% 0 -10%)}}' +
    '@keyframes ges-stmt-out-b{from{transform:none;clip-path:inset(-20% -10%)}to{transform:translateY(100%);clip-path:inset(0 -10% 100% -10%)}}' +
    // reduced motion: the statements stacked, still
    '[data-ges-statements][data-still]{height:auto!important;display:flex;flex-direction:column;justify-content:center;gap:32px;padding:44px 0}' +
    '[data-ges-statements][data-still] [data-stmt]{position:static}' +
    '[data-ges-statements][data-still] [data-stmt]>span{animation:none}';
  (document.head || document.documentElement).appendChild(css);

  function cardEl(i) {
    var c = document.createElement('div');
    c.setAttribute('data-stmt', '');
    c.setAttribute('data-dir', 'lbrt'.charAt(i % 4)); // left, bottom, right, top, then round again
    c.setAttribute('data-bg', BG_ORDER.charAt(i % 3));
    c.setAttribute('aria-hidden', 'true');
    CARDS[i].forEach(function (t, k) {
      if (!t) return;
      var l = document.createElement('span');
      l.setAttribute(['data-k', 'data-m', 'data-s'][k], '');
      // keep hyphenated words (21st-Century, Project-Based) whole instead of breaking at the hyphen
      t.split(/(\S*-\S*)/).forEach(function (part) {
        if (!part) return;
        if (/-/.test(part)) { var w = document.createElement('span'); w.style.whiteSpace = 'nowrap'; w.textContent = part; l.appendChild(w); }
        else l.appendChild(document.createTextNode(part));
      });
      c.appendChild(l);
    });
    return c;
  }

  var band = document.createElement('section');
  band.setAttribute('data-ges-statements', '');
  band.setAttribute('aria-label', 'Why Genesis');
  var sr = document.createElement('p');
  sr.setAttribute('data-sr', '');
  sr.textContent = CARDS.map(function (c) { return c.filter(Boolean).join(' '); }).join('. ') + '.';
  band.appendChild(sr);
  if (reduce) {
    band.setAttribute('data-still', '');
    CARDS.forEach(function (_, i) { band.appendChild(cardEl(i)); });
  }

  // place the band after the logo section, and put it back if a re-render drops it
  function place() {
    // drop any copy that is not ours (e.g. one rendered from a template by an older page version)
    Array.prototype.forEach.call(document.querySelectorAll('[data-ges-statements]'), function (x) {
      if (x !== band && x.parentNode) x.parentNode.removeChild(x);
    });
    var s = document.querySelector(AFTER);
    if (s && band.previousElementSibling !== s) s.parentNode.insertBefore(band, s.nextSibling);
  }
  new MutationObserver(place).observe(document.documentElement, { childList: true, subtree: true });
  place();
  if (reduce) return;

  // height: the tallest statement at the current width, plus the same space above and below it
  function fit() {
    if (!band.isConnected) return;
    var m = document.createElement('div');
    m.style.cssText = 'position:absolute;left:0;right:0;top:0;visibility:hidden;pointer-events:none';
    band.appendChild(m);
    var max = 0;
    CARDS.forEach(function (_, k) {
      var c = cardEl(k);
      c.style.position = 'relative';
      c.style.inset = 'auto';
      Array.prototype.forEach.call(c.children, function (x) { x.style.animation = 'none'; });
      m.appendChild(c);
      max = Math.max(max, c.offsetHeight);
    });
    band.removeChild(m);
    var pad = Math.max(24, Math.min(30, window.innerWidth * 0.025));
    if (max) band.style.height = Math.ceil(max + 2 * pad) + 'px';
  }
  var fitT;
  addEventListener('resize', function () { clearTimeout(fitT); fitT = setTimeout(fit, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  var fitPoll = setInterval(function () { if (band.isConnected) { clearInterval(fitPoll); fit(); } }, 200);

  // the loop: runs while the band is on screen; when it leaves, the current statement finishes and it stops
  var i = 0, running = false, visible = false, card = null;
  function show() {
    running = true;
    card = cardEl(i);
    // the statement's colour wipes in under it; older colour layers go once it has covered them
    var bg = document.createElement('span');
    bg.setAttribute('data-stmt-bg', '');
    bg.setAttribute('aria-hidden', 'true');
    bg.setAttribute('data-dir', card.getAttribute('data-dir'));
    bg.style.background = BG[card.getAttribute('data-bg')];
    band.appendChild(bg);
    setTimeout(function () {
      Array.prototype.forEach.call(band.querySelectorAll('[data-stmt-bg]'), function (x) { if (x !== bg && x.parentNode) x.parentNode.removeChild(x); });
    }, 1100);
    band.appendChild(card);
    setTimeout(leave, 1300 + HOLD);
  }
  function leave() {
    var c = card;
    c.setAttribute('data-out', '');
    setTimeout(function () { if (c.parentNode) c.parentNode.removeChild(c); }, 1000);
    i = (i + 1) % CARDS.length;
    setTimeout(function () { if (visible && band.isConnected) show(); else running = false; }, 900);
  }
  function check() {
    var r = band.getBoundingClientRect(), vh = window.innerHeight;
    visible = band.isConnected && r.height > 0 && r.top < vh * 0.75 && r.bottom > vh * 0.25;
    if (visible && !running) show();
  }
  addEventListener('scroll', check, { passive: true });
  addEventListener('resize', check);
  setInterval(check, 500);
})();
