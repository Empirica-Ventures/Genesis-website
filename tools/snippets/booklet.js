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
    '[data-bk-pages]{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:14px;width:min(100%,calc((100vh - 330px) * 3.4));min-width:min(100%,720px);margin:0 auto}',
    '[data-bk-pages] button{all:unset;cursor:pointer;display:block;border-radius:10px;overflow:hidden;border:1px solid rgba(15,107,102,.22);box-shadow:0 14px 28px -18px rgba(15,107,102,.8);background:#FFFFFF;transition:transform 350ms cubic-bezier(.22,1,.36,1),box-shadow 350ms ease}',
    '[data-bk-pages] button:hover,[data-bk-pages] button:focus-visible{transform:translateY(-8px) scale(1.06);box-shadow:0 24px 40px -20px rgba(15,107,102,.9);outline:3px solid ' + B + '}',
    '[data-bk-pages] img{display:block;width:100%;height:auto}',
    '@media (max-width:760px){[data-bk-pages]{grid-template-columns:repeat(3,minmax(0,1fr));width:100%;min-width:0;gap:10px}}',
    '.bk-win{position:fixed;inset:0;z-index:3000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:clamp(8px,2vh,20px);background:rgba(3,26,25,.88);font-family:var(--font-sans,Lato,sans-serif);color:#FFFFFF}',
    '.bk-sheet{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;width:100%}',
    '.bk-sheet img{display:block;max-width:100%;max-height:100%;height:auto;width:auto;border-radius:12px;background:#FFFFFF;box-shadow:0 30px 70px -30px rgba(0,0,0,.8)}',
    '.bk-ctl{display:flex;align-items:center;gap:14px;padding:6px;border-radius:999px;background:#0F6B66}',
    '.bk-ctl button{all:unset;cursor:pointer;width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.14);font-size:18px}',
    '.bk-ctl button:hover{background:' + B + '}.bk-ctl button:focus-visible{outline:2px solid #FFFFFF}.bk-ctl b{min-width:170px;text-align:center;font-size:14px}',
    '.bk-ctl .bk-back{display:none}@media (hover:none){.bk-ctl .bk-back{display:flex}.bk-ctl b{min-width:120px}}',
    // on a phone the page fills the width and scrolls
    '@media (max-width:760px){.bk-sheet{align-items:flex-start;overflow-y:auto}.bk-sheet img{max-height:none;width:100%}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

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
        timers.push(setTimeout(function () { c.setAttribute('data-tc-in', '1'); }, 250));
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

  // ---- the manual, page by page ----
  var win = null, page = 1, total = 19, opener = null;
  function src(n) { return '/assets/images/genesis-booklet/manual/' + String(n).padStart(2, '0') + '.webp'; }
  function show(n) {
    page = n;
    var img = win.querySelector('.bk-sheet img');
    img.src = src(n); img.alt = 'The Formula project manual, page ' + n;
    win.querySelector('.bk-sheet').scrollTop = 0;
    win.querySelector('b').textContent = 'The Formula · page ' + n + ' of ' + total;
    if (!still) img.animate([{ opacity: 0, transform: 'translate3d(0,18px,0) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' });
    [n - 1, n + 1].forEach(function (m) { if (m >= 1 && m <= total) new Image().src = src(m); });
  }
  function step(d) { if (page + d < 1 || page + d > total) close(); else show(page + d); }
  function open(b) {
    if (win) return;
    opener = b; total = +b.closest('[data-bk-pages]').getAttribute('data-bk-count') || 19;
    win = document.createElement('div'); win.className = 'bk-win'; win.setAttribute('role', 'dialog'); win.setAttribute('aria-modal', 'true'); win.setAttribute('aria-label', 'The Formula project manual');
    win.innerHTML = '<div class="bk-sheet"><img></div><div class="bk-ctl"><button type="button" class="bk-back" aria-label="Back to the manual"><i class="ges-arr" data-dir="ur" aria-hidden="true"></i></button>' +
      '<button type="button" data-d="-1" aria-label="Previous page"><i class="ges-arr" aria-hidden="true"></i></button><b></b><button type="button" data-d="1" aria-label="Next page"><i class="ges-arr" data-dir="r" aria-hidden="true"></i></button></div>';
    document.body.appendChild(win);
    window.__gesWtOpen = true;
    win.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (btn) { if (btn.classList.contains('bk-back')) close(); else step(+btn.getAttribute('data-d')); }
      else if (e.target === win || e.target.classList.contains('bk-sheet')) close();
    });
    if (!still) win.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240 });
    show(+b.getAttribute('data-bk-page'));
    win.querySelector('[data-d="1"]').focus({ preventScroll: true });
  }
  function close() {
    if (!win) return;
    var w = win; win = null; window.__gesWtOpen = false;
    w.remove();
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-bk-page]');
    if (b) { e.preventDefault(); open(b); }
  });
  document.addEventListener('keydown', function (e) {
    if (!win || e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key;
    if (k === 'Escape') close();
    else if (k === 'ArrowRight' || k === 'PageDown') step(1);
    else if (k === 'ArrowLeft' || k === 'PageUp') step(-1);
    else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
})();
