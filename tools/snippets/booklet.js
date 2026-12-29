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
    // the project manual: its pages as they are, one under another, as wide as the screen
    'html.ig-deck main[data-ig-deck]>section[data-ig-scroll]{padding:14px clamp(8px,1.6vw,28px) 90px !important}',
    'html.ig-deck main[data-ig-deck]>section[data-ig-scroll]>[data-bk-scroll]{gap:14px !important}',
    '[data-bk-scroll]{display:flex;flex-direction:column;align-items:center;width:100%;max-width:1800px;margin:0 auto}',
    '[data-bk-scroll] img{display:block;width:100%;height:auto;flex:none;background:#FFFFFF;border-radius:14px;border:1px solid rgba(15,107,102,.2);box-shadow:0 24px 50px -36px rgba(15,107,102,.8)}'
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
