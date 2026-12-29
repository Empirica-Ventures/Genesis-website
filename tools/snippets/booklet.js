// The Genesis Program booklet page (window.__gesBooklet), on top of the Ignite deck (ignite-deck.js), zoom boxes and
// the team cards (team-cards.js): the team's Home-page entrance replays every time the team tab is shown, and the
// project manual's pages ([data-bk-page]) open as they are in a window (← → step through them, Esc or a click outside
// closes; touch screens get a back arrow).
(function () {
  if (window.__gesBooklet) return;
  window.__gesBooklet = 1;
  var B = '#3BC0D5';
  var css = [
    'html.ig-deck section#team [data-ig-head]{flex-direction:row;flex-wrap:wrap;align-items:baseline;column-gap:16px}',
    'html.ig-deck section#team [data-ig-bold]{font-size:clamp(36px,7vh,72px) !important}html.ig-deck section#team [data-ig-thin]{font-size:clamp(22px,3.8vh,40px)}',
    'html.ig-deck section#team [data-parallax-inner]{gap:clamp(12px,2vh,22px) !important}',
    '[data-bk-team]{display:flex;flex-wrap:wrap;justify-content:center;gap:16px;width:min(100%,calc((100vh - 252px) * 1.5 + 48px));min-width:min(100%,640px);margin:0 auto}',
    'html.ig-deck [data-bk-team] [data-ges-tc]{width:calc((100% - 48px) / 4)}',
    '@media (max-width:760px){[data-bk-team]{gap:10px;width:100%;min-width:0}html.ig-deck [data-bk-team] [data-ges-tc]{width:calc((100% - 10px) / 2)}[data-bk-team] [data-tc-cred]{display:none}}',
    // the cover: a collage of photo prints down the right side, running off the top, bottom and right edges
    'section#top{--colw:max(49vw, 80vh)}',
    '[data-bk-collage]{position:absolute;top:0;bottom:0;right:0;width:var(--colw);pointer-events:none;z-index:0}',
    '.bk-board{position:absolute;right:-1.5%;top:50%;width:101.5%;aspect-ratio:4 / 5;transform:translateY(-50%)}',
    '.bk-print{position:absolute;margin:0;box-sizing:border-box;padding:1% 1% 2.6%;background:#F6F5F1;box-shadow:0 14px 30px -10px rgba(10,40,38,.45),0 2px 5px rgba(10,40,38,.18);transform:rotate(var(--r))}',
    '.bk-print img{display:block;width:100%;height:auto}',
    'html.ig-deck main[data-ig-deck]>section#top.ig-on .bk-print{animation:bk-drop 900ms cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--n) * 55ms + 640ms)}',
    '@keyframes bk-drop{from{opacity:0;transform:translate3d(0,-40px,0) rotate(calc(var(--r) * 3)) scale(1.14)}to{opacity:1;transform:rotate(var(--r))}}',
    'html.ig-deck main[data-ig-deck]>section#top{padding-right:calc(var(--colw) + 12px) !important}',
    '@media (max-width:760px){html.ig-deck main[data-ig-deck]>section#top{padding-right:clamp(20px,4vw,48px) !important;overflow-y:auto !important;justify-content:flex-start !important}section#top{--colw:100vw}',
    '  [data-bk-collage]{position:relative;top:auto;bottom:auto;right:auto;flex:none;height:118vw;width:100vw;margin:26px 0 0 calc(-1 * clamp(20px,4vw,48px));overflow:hidden}}',
    '@media (prefers-reduced-motion:reduce){html.ig-deck main[data-ig-deck]>section#top.ig-on .bk-print{animation:none}}',
    // the Solution tab: text beside the floating stack of manuals
    '[data-bk-split]{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:clamp(24px,4vw,64px);align-items:center}',
    '[data-bk-col]{display:flex;flex-direction:column;gap:clamp(20px,3vh,32px);min-width:0}',
    '[data-bk-stack]{justify-self:center;min-width:0;animation:bk-float 7s cubic-bezier(.45,0,.55,1) infinite}',
    '[data-bk-stack] img{display:block;width:auto;max-width:100%;height:min(72vh,640px);object-fit:contain;filter:drop-shadow(0 30px 28px rgba(0,0,0,.22))}',
    '@keyframes bk-float{0%,100%{transform:translate3d(0,8px,0) rotate(-1deg)}50%{transform:translate3d(0,-12px,0) rotate(.6deg)}}',
    'html.ig-deck main[data-ig-deck]>section.ig-on [data-bk-stack] img{animation:bk-stack-in 1000ms cubic-bezier(.22,1,.36,1) both .65s}',
    '@keyframes bk-stack-in{from{opacity:0;transform:translate3d(60px,0,0) scale(.92)}to{opacity:1;transform:none}}',
    '@media (max-width:760px){[data-bk-split]{grid-template-columns:1fr}[data-bk-stack] img{height:auto;width:min(78vw,320px)}}',
    '@media (prefers-reduced-motion:reduce){[data-bk-stack],html.ig-deck main[data-ig-deck]>section.ig-on [data-bk-stack] img{animation:none}}',
    // slide changes, in the style of a Vox explainer: torn paper sheets sweep across in stop-motion steps with the next
    // tab's name on the last one, then a marker stripe draws behind the headline
    '.bk-vox{position:fixed;inset:0;z-index:1900;overflow:hidden;pointer-events:none;font-family:var(--font-sans,Lato,sans-serif)}',
    '.bk-sheet-p{position:absolute;top:-2%;left:0;width:140vw;height:104%;display:flex;align-items:center;justify-content:center;will-change:transform}',
    '.bk-sheet-p::after{content:"";position:absolute;inset:0;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'180\' height=\'180\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E");opacity:.16;mix-blend-mode:overlay}',
    '.bk-label{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:18px;max-width:80vw;text-align:center}',
    '.bk-label b{display:inline-block;padding:.08em .32em .14em;background:#FFFFFF;color:#062C2A;font-size:clamp(34px,6.4vw,104px);font-weight:900;line-height:1.02;letter-spacing:-.03em;text-transform:uppercase;transform:rotate(-2deg);box-shadow:10px 12px 0 rgba(0,0,0,.22)}',
    '.bk-label i{display:block;width:clamp(90px,12vw,180px);height:12px;background:#F16356;transform:rotate(1.5deg)}',
    'html.ig-deck main[data-ig-deck]>section.ig-on [data-ig-head] [data-ig-bold]{display:block;width:fit-content;max-width:100%;white-space:normal !important;color:#FFFFFF !important;padding:0 .16em .06em;background:linear-gradient(' + B + ',' + B + ') left center / 100% 100% no-repeat;transform:rotate(-1deg);animation:bk-mark .5s steps(7,end) both;animation-delay:var(--mark,.1s)}',
    '@keyframes bk-mark{from{background-size:0% 100%;color:transparent}30%{color:#FFFFFF}to{background-size:100% 100%}}',
    '@media (prefers-reduced-motion:reduce){html.ig-deck main[data-ig-deck]>section.ig-on [data-ig-head] [data-ig-bold]{animation:none}}',
    // the roadmap: a ring of cards seen from the front, turning step by step, with floor reflections
    '[data-bk-ring]{position:relative;width:100vw;max-width:100vw;height:var(--sh);perspective:1500px;perspective-origin:50% 24%;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;--ch:clamp(230px,38vh,390px);--cw:calc(var(--ch) * .73);--sh:calc(var(--ch) * 1.56)}',
    '[data-bk-ring].bk-drag{cursor:grabbing}',
    '.bk-spin{position:absolute;left:50%;top:calc(var(--ch) * .12);width:var(--cw);height:var(--ch);margin-left:calc(var(--cw) / -2);transform-style:preserve-3d;transition:transform 1100ms cubic-bezier(.65,0,.25,1)}',
    '.bk-drag .bk-spin{transition:none}',
    '.bk-item{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateY(calc(var(--i) * 360deg / 7)) translateZ(calc(var(--cw) * 1.75))}',
    '.bk-face,.bk-rear,.bk-mirror{position:absolute;inset:0;box-sizing:border-box;border-radius:20px;backface-visibility:hidden;-webkit-backface-visibility:hidden}',
    '.bk-face,.bk-mirror{display:flex;flex-direction:column;align-items:flex-start;justify-content:flex-end;gap:10px;padding:calc(var(--ch) * .07);text-align:left;color:#FFFFFF;background:linear-gradient(165deg,color-mix(in srgb,var(--c) 92%,#FFFFFF) 0%,color-mix(in srgb,var(--c) 70%,#062C2A) 46%,#062C2A 100%);border:2px solid rgba(255,255,255,.6)}',
    '.bk-face{cursor:pointer;box-shadow:0 0 28px 2px rgba(190,245,255,.34),inset 0 1px 0 rgba(255,255,255,.5);transition:box-shadow 600ms ease,filter 600ms ease}',
    '.bk-face:focus-visible{outline:3px solid #FFFFFF;outline-offset:4px}',
    '.bk-item.bk-front .bk-face{box-shadow:0 0 48px 8px rgba(190,245,255,.55),inset 0 1px 0 rgba(255,255,255,.6)}',
    '.bk-item:not(.bk-front) .bk-face{filter:brightness(.62)}',
    '.bk-n{font-size:calc(var(--ch) * .2);font-weight:900;line-height:.9;letter-spacing:-.04em;margin-bottom:auto}',
    '.bk-face strong,.bk-mirror strong{font-size:calc(var(--ch) * .074);font-weight:900;line-height:1.12;letter-spacing:-.01em}',
    '.bk-d{font-size:max(13px,calc(var(--ch) * .044));line-height:1.45;color:rgba(255,255,255,.92)}',
    '.bk-rear{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;text-align:center;transform:rotateY(180deg);background:linear-gradient(165deg,#0E4F4C,#062C2A);border:2px solid rgba(255,255,255,.22);color:rgba(255,255,255,.5);font-size:calc(var(--ch) * .16);font-weight:900;box-shadow:0 0 22px rgba(190,245,255,.2)}',
    '.bk-rear b{font-size:calc(var(--ch) * .062);line-height:1.2}',
    '.bk-mirror{transform:translateY(calc(100% + 10px)) scaleY(-1);opacity:.3;pointer-events:none;-webkit-mask-image:linear-gradient(to bottom,transparent 72%,#000 100%);mask-image:linear-gradient(to bottom,transparent 72%,#000 100%)}',
    '[data-bk-dots]{display:flex;gap:10px}',
    '[data-bk-dots] button{all:unset;cursor:pointer;width:10px;height:10px;border-radius:999px;background:rgba(255,255,255,.35);transition:width 350ms ease,background-color 350ms ease}',
    '[data-bk-dots] button[aria-current="true"]{width:30px;background:' + B + '}[data-bk-dots] button:focus-visible{outline:2px solid #FFFFFF;outline-offset:3px}',
    '@media (max-width:760px){[data-bk-ring]{--ch:330px}}',
    '@media (prefers-reduced-motion:reduce){.bk-spin{transition:none}}',
    // the project manual: its pages as they are, one under another, as wide as the screen
    'html.ig-deck main[data-ig-deck]>section[data-ig-scroll]{padding:14px clamp(8px,1.6vw,28px) 90px !important}',
    'html.ig-deck main[data-ig-deck]>section[data-ig-scroll]>[data-bk-scroll]{gap:14px !important}',
    '[data-bk-scroll]{display:flex;flex-direction:column;align-items:center;width:100%;max-width:1800px;margin:0 auto}',
    '[data-bk-scroll] img{display:block;width:100%;height:auto;flex:none;background:#FFFFFF;border-radius:14px;border:1px solid rgba(15,107,102,.2);box-shadow:0 24px 50px -36px rgba(15,107,102,.8)}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- slide changes ----
  var sheets = null;
  // a torn left and right edge, new every time
  function torn() {
    var pts = [], n = 22, i;
    for (i = 0; i <= n; i++) pts.push((1.6 + Math.random() * 2.2 * (i % 2 ? 1 : .3)).toFixed(2) + '% ' + (i / n * 100).toFixed(2) + '%');
    for (i = n; i >= 0; i--) pts.push((98.4 - Math.random() * 2.2 * (i % 2 ? 1 : .3)).toFixed(2) + '% ' + (i / n * 100).toFixed(2) + '%');
    return 'polygon(' + pts.join(',') + ')';
  }
  window.__gesDeckTransition = function (prev, next, dir, name) {
    if (sheets) sheets.remove();
    var box = document.createElement('div'); box.className = 'bk-vox'; box.setAttribute('aria-hidden', 'true'); sheets = box;
    var D = 1000, list = [], from = dir > 0 ? '100vw' : '-140vw', to = dir > 0 ? '-140vw' : '100vw';
    [['#F16356', 0], ['#3BC0D5', 70], ['#0F6B66', 140]].forEach(function (c, i) {
      var s = document.createElement('div'); s.className = 'bk-sheet-p'; s.style.background = c[0]; s.style.clipPath = torn();
      if (i === 2) { s.innerHTML = '<div class="bk-label"><b></b><i></i></div>'; s.querySelector('b').textContent = name; }
      box.appendChild(s);
      list.push({ el: s, delay: c[1] });
    });
    document.body.appendChild(box);
    var anims = list.map(function (l) {
      return l.el.animate([
        { transform: 'translate3d(' + from + ',0,0) rotate(' + (dir * 1.4) + 'deg)', easing: 'steps(8, end)' },
        { transform: 'translate3d(-20vw,0,0) rotate(0deg)', offset: .4 },
        { transform: 'translate3d(-20vw,0,0) rotate(-.3deg)', offset: .62, easing: 'steps(8, end)' },
        { transform: 'translate3d(' + to + ',0,0) rotate(' + (-dir * 1.4) + 'deg)' }
      ], { duration: D, delay: l.delay, fill: 'both' });
    });
    // the swap happens behind the last sheet, then the new tab settles like a sheet being put down
    var swap = 140 + D * .5;
    var a = next.animate([{ opacity: 0 }, { opacity: 0, offset: .999 }, { opacity: 1 }], { duration: swap, fill: 'backwards' });
    var b = next.animate([{ transform: 'scale(1.06) rotate(' + (dir * .8) + 'deg)' }, { transform: 'none' }], { duration: 420, delay: swap, easing: 'steps(6, end)', fill: 'backwards' });
    var last = anims[anims.length - 1];
    var label = box.querySelector('.bk-label');
    label.animate([{ transform: 'scale(1.25)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 260, delay: 380, easing: 'steps(4, end)', fill: 'backwards' });
    var done = function () { box.remove(); if (sheets === box) sheets = null; };
    last.finished.then(done, done);
    next.style.setProperty('--mark', (swap + 220) + 'ms');
    return { hold: swap, animations: [a, b].concat(anims) };
  };

  // ---- team: replay the entrance on every visit ----
  var sec = null, shown = false, timers = [];
  function cards() { return Array.prototype.slice.call(sec.querySelectorAll('[data-bk-card]')); }
  function sync() {
    if (!sec || still) return;
    var on = sec.classList.contains('ig-on');
    if (!sec.querySelector('[data-bk-card][data-tc-anim]')) return;
    if (on === shown) return;
    shown = on;
    timers.forEach(clearTimeout); timers = [];
    cards().forEach(function (c, i) {
      c.removeAttribute('data-tc-done'); c.setAttribute('data-tc-in', '0');
      c.style.setProperty('--tcd', ((i % 4) * 140 + Math.floor(i / 4) * 260) + 'ms');
      if (on) {
        timers.push(setTimeout(function () { c.setAttribute('data-tc-in', '1'); }, 700));
        timers.push(setTimeout(function () { c.setAttribute('data-tc-done', ''); }, 3200));
      }
    });
  }
  // team-cards.js may reveal a card early (it only looks at positions); keep hidden tabs' cards waiting
  function hold() {
    if (!sec || still || shown) return;
    cards().forEach(function (c) { if (c.getAttribute('data-tc-in') === '1') c.setAttribute('data-tc-in', '0'); });
  }
  function find() {
    var c = document.querySelector('[data-bk-card]');
    var s = c && c.closest('section');
    if (!s || s === sec) return;
    sec = s; shown = false;
    new MutationObserver(function () { sync(); hold(); }).observe(s, { attributes: true, subtree: true, attributeFilter: ['class', 'data-tc-in', 'data-tc-anim'] });
    sync(); hold();
  }
  new MutationObserver(function () { find(); }).observe(document.documentElement, { childList: true, subtree: true });
  find();

  // ---- the roadmap ring: turns one step every few seconds while its tab is shown; a drag or swipe spins it, a click
  // on a card or a dot brings that step to the front, and it waits while the mouse is over the ring ----
  var N = 7, STEP = 360 / N, turn = 0, ringOn = false, hover = false, drag = null, tickT = null, moved = false;
  function ring() { return document.querySelector('[data-bk-ring]'); }
  function front() { return ((turn % N) + N) % N; }
  function paint(angle) {
    var r = ring(); if (!r) return;
    var spin = r.querySelector('.bk-spin'), cw = spin.offsetWidth;
    spin.style.transform = 'translateZ(' + (-cw * 1.75) + 'px) rotateX(-9deg) rotateY(' + (angle == null ? -turn * STEP : angle) + 'deg)';
    var f = angle == null ? front() : ((Math.round(-angle / STEP) % N) + N) % N;
    Array.prototype.forEach.call(r.querySelectorAll('.bk-item'), function (it, i) { it.classList.toggle('bk-front', i === f); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-bk-dot]'), function (d, i) { d.setAttribute('aria-current', String(i === f)); });
  }
  function schedule() {
    clearTimeout(tickT);
    if (still || !ringOn || hover || drag) return;
    tickT = setTimeout(function () { turn++; paint(); schedule(); }, 3000);
  }
  // show step i, turning the short way round
  function goTo(i) { var d = ((i - front()) % N + N) % N; if (d > N / 2) d -= N; turn += d; paint(); schedule(); }
  function watchRing() {
    var r = ring(); if (!r || r.__bk) return;
    r.__bk = true;
    var sec = r.closest('section');
    function check() {
      var on = sec.classList.contains('ig-on');
      if (on === ringOn) return;
      ringOn = on;
      // every visit starts from step 1, with a short spin in
      if (on) { turn = 0; if (!still) { r.classList.add('bk-drag'); paint(110); void r.offsetWidth; r.classList.remove('bk-drag'); } paint(); }
      schedule();
    }
    new MutationObserver(check).observe(sec, { attributes: true, attributeFilter: ['class'] });
    r.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { hover = true; schedule(); } });
    r.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { hover = false; schedule(); } });
    r.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, a: -turn * STEP, now: -turn * STEP }; moved = false; schedule(); });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x;
      if (!moved && Math.abs(dx) < 6) return;
      moved = true; r.classList.add('bk-drag'); drag.now = drag.a + dx * 0.28; paint(drag.now);
    });
    function drop() {
      if (!drag) return;
      var a = drag.now; drag = null; r.classList.remove('bk-drag');
      if (moved) turn = Math.round(-a / STEP);
      paint(); schedule();
    }
    window.addEventListener('pointerup', drop); window.addEventListener('pointercancel', drop);
    r.addEventListener('click', function (e) { var it = e.target.closest('.bk-item'); if (it && !moved) goTo(+it.getAttribute('data-bk-item')); });
    r.addEventListener('keydown', function (e) { var it = e.target.closest('.bk-item'); if (it && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); goTo(+it.getAttribute('data-bk-item')); } });
    window.addEventListener('resize', function () { paint(); });
    paint(); check();
  }
  document.addEventListener('click', function (e) { var d = e.target.closest && e.target.closest('[data-bk-dot]'); if (d) goTo(+d.getAttribute('data-bk-dot')); });
  new MutationObserver(function () { watchRing(); }).observe(document.documentElement, { childList: true, subtree: true });
  watchRing();

  // ---- the manual tab scrolls: up / down (and a presenter's Page keys) move through it; a Page key at either end
  // moves on to the next tab, as on the other tabs. Left / right stay the deck's.
  document.addEventListener('keydown', function (e) {
    var sc = document.querySelector('main[data-ig-deck]>section.ig-on[data-ig-scroll]');
    if (!sc || e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key, t = e.target;
    if (!/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(k) || (k === ' ' && t && t.tagName === 'BUTTON')) return;
    var down = k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !e.shiftKey);
    if (/^Page/.test(k) && (down ? sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2 : sc.scrollTop <= 1)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var how = still ? 'auto' : 'smooth';
    if (k === 'Home' || k === 'End') sc.scrollTo({ top: k === 'Home' ? 0 : sc.scrollHeight, behavior: how });
    else sc.scrollBy({ top: (down ? 1 : -1) * (/^Arrow/.test(k) ? 140 : sc.clientHeight * 0.85), behavior: how });
  }, true);
})();
