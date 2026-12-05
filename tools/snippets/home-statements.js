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
    ['', 'Tarbiyah with Education', '']
  ];
  var AFTER = 'section[data-screen-label="Partner Schools"]';

  var css = document.createElement('style');
  css.textContent =
    '[data-ges-statements]{position:relative;z-index:0;width:100%;box-sizing:border-box;overflow:hidden;' +
      // fit() sets the height to the tallest statement plus equal space above and below; this is the first guess
      'height:clamp(180px,25svh,260px);background-color:#0F6B66;' +
      'background-image:linear-gradient(rgba(255,255,255,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.06) 1px,transparent 1px);' +
      'background-size:72px 72px;background-position:center;' +
      'font-family:var(--font-sans,Lato,sans-serif);color:#FFFFFF}' +
    '[data-ges-statements] [data-sr]{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}' +
    '[data-stmt]{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.12em;' +
      'box-sizing:border-box;padding:0 clamp(20px,4vw,40px);text-align:center;font-weight:900;letter-spacing:-0.03em;line-height:1.04}' +
    '[data-stmt]>span{display:block;padding:0.06em 0.1em 0.14em;animation:ges-stmt-in 1000ms cubic-bezier(0.16,1,0.3,1) backwards}' +
    '[data-stmt]>[data-k]{font-size:clamp(17px,2.3vw,28px);font-weight:700;color:#3BC0D5;letter-spacing:0.01em}' +
    '[data-stmt]>[data-m]{font-size:clamp(28px,4.6vw,60px);text-wrap:balance}' +
    '[data-stmt]>[data-s]{font-size:clamp(17px,2.3vw,28px);font-weight:700;text-wrap:balance}' +
    '[data-stmt]>span:nth-child(2){animation-delay:160ms}' +
    '[data-stmt]>span:nth-child(3){animation-delay:320ms}' +
    '[data-stmt][data-out]>span{animation:ges-stmt-out 700ms cubic-bezier(0.7,0,0.84,0) forwards}' +
    '[data-stmt][data-out]>span:nth-child(2){animation-delay:90ms}' +
    '[data-stmt][data-out]>span:nth-child(3){animation-delay:180ms}' +
    '@keyframes ges-stmt-in{from{transform:translateX(-14%);clip-path:inset(-20% 100% -20% 0)}' +
      'to{transform:none;clip-path:inset(-20% 0 -20% 0)}}' +
    '@keyframes ges-stmt-out{from{transform:none;clip-path:inset(-20% 0 -20% 0)}' +
      'to{transform:translateX(10%);clip-path:inset(-20% 0 -20% 100%)}}' +
    // reduced motion: the three statements stacked, still
    '[data-ges-statements][data-still]{height:auto!important;display:flex;flex-direction:column;justify-content:center;gap:32px;padding:44px 0}' +
    '[data-ges-statements][data-still] [data-stmt]{position:static}' +
    '[data-ges-statements][data-still] [data-stmt]>span{animation:none}';
  (document.head || document.documentElement).appendChild(css);

  function cardEl(i) {
    var c = document.createElement('div');
    c.setAttribute('data-stmt', '');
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
