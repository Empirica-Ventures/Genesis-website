// Genesis Ignite deck (window.__gesIgniteDeck): turns the page's `main[data-ig-deck] > section`s into full-screen
// tabs, one on screen at a time, with no page scrolling. A frosted tab bar at the top (sliding highlight) and
// ← / → buttons with a counter at the bottom; Arrow Left / Right (and Page Up / Down, Home / End) move between
// tabs with a slide, a finger swipe too. Each tab's contents are zoomed down to fit the screen (phones narrower
// than 760px scroll inside the tab instead when that would make the text too small). The tab's heading and its
// boxes rise in one after another on every visit. Two soft glows wander round each tab at random, in a loop.
// While a zoom-box card is open (zoom-boxes.js), the arrow keys belong to it. The URL hash follows the tab.
// Break timer: a [data-ig-break-start] button opens a full-screen 15-minute countdown with an animated ring
// (pause, reset, minimise to a floating pill); at zero it turns into a "Teachers, you're being late" warning.
(function () {
  if (window.__gesIgniteDeck) return;
  window.__gesIgniteDeck = 1;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  var TOP = 'clamp(72px, 10vh, 92px)', BOTTOM = 'clamp(64px, 9vh, 84px)';
  var GRID = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='72' height='72'%3E%3Cpath d='M72 0H0v72' fill='none' stroke='white' stroke-opacity='0.09'/%3E%3C/svg%3E\")";
  var GLASS = 'background:rgba(8,48,46,0.42);border:1px solid rgba(255,255,255,0.28);box-shadow:inset 0 1px 0 rgba(255,255,255,0.25),0 18px 40px -20px rgba(0,0,0,0.55);' +
    '-webkit-backdrop-filter:blur(18px) saturate(160%);backdrop-filter:blur(18px) saturate(160%);';
  var css = [
    'html.ig-deck,html.ig-deck body{height:100%;overflow:hidden !important;overscroll-behavior:none}',
    'html.ig-deck #ges-progress{display:none !important}',
    'html.ig-deck main[data-ig-deck]{position:fixed !important;inset:0;overflow:hidden}',
    'html.ig-deck main[data-ig-deck]>section{position:absolute !important;inset:0 !important;width:100% !important;height:100% !important;margin:0 !important;border-top:0 !important;',
    '  box-sizing:border-box !important;overflow:hidden !important;display:flex !important;flex-direction:column;justify-content:center;',
    '  padding:' + TOP + ' clamp(20px,4vw,48px) ' + BOTTOM + ' !important;visibility:hidden;z-index:1 !important}',
    'html.ig-deck main[data-ig-deck]>section.ig-on{visibility:visible;z-index:3 !important}',
    'html.ig-deck main[data-ig-deck]>section.ig-off{visibility:visible;z-index:2 !important;pointer-events:none}',
    'html.ig-deck main[data-ig-deck]>section.ig-scroll{overflow-y:auto !important;justify-content:flex-start}',
    'html.ig-deck main[data-ig-deck]>section>[data-parallax-inner]{width:100%;flex:none}',
    // wandering glows
    '.ig-glow{position:absolute;left:50%;top:50%;width:62vmax;height:62vmax;margin:-31vmax 0 0 -31vmax;border-radius:50%;pointer-events:none;z-index:-1;',
    '  background:radial-gradient(closest-side,var(--igc,rgba(59,192,213,0.42)),transparent 72%);transition:transform 7s ease-in-out;will-change:transform}',
    '.ig-glow+.ig-glow{width:44vmax;height:44vmax;margin:-22vmax 0 0 -22vmax;--igc:rgba(255,255,255,0.14)}',
    // tab bar
    '.ig-tabs{position:fixed;top:clamp(12px,2vh,20px);left:50%;transform:translateX(-50%);z-index:2000;display:flex;align-items:center;gap:2px;padding:5px;border-radius:999px;',
    '  max-width:calc(100vw - 24px);overflow-x:auto;scrollbar-width:none;' + GLASS + 'font-family:var(--font-sans,Lato,sans-serif)}',
    '.ig-tabs::-webkit-scrollbar{display:none}',
    '.ig-tabs button{all:unset;position:relative;z-index:1;flex:none;cursor:pointer;padding:9px 13px;border-radius:999px;font-size:13px;font-weight:900;letter-spacing:.04em;color:#FFFFFF;white-space:nowrap;transition:color 300ms ease}',
    '.ig-tabs button:hover{color:#BFF0F7}',
    '.ig-tabs button.ig-cur{color:#0F6B66}',
    '.ig-tabs button:focus-visible{outline:2px solid #FFFFFF;outline-offset:2px}',
    '.ig-ind{position:absolute;z-index:0;top:5px;bottom:5px;left:0;width:0;border-radius:999px;background:#FFFFFF;box-shadow:0 6px 18px -6px rgba(59,192,213,0.9);',
    '  transition:transform 520ms ' + OUT + ',width 520ms ' + OUT + '}',
    // bottom controls
    '.ig-ctl{position:fixed;right:clamp(12px,2vw,24px);bottom:clamp(12px,2vh,20px);z-index:2000;display:flex;align-items:center;gap:8px;padding:6px;border-radius:999px;' + GLASS + 'font-family:var(--font-sans,Lato,sans-serif);color:#FFFFFF}',
    '.ig-ctl button{all:unset;cursor:pointer;width:42px;height:42px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:900;background:rgba(255,255,255,0.14);transition:background-color 200ms ease,transform 200ms ease}',
    '.ig-ctl button:hover{background:#3BC0D5;transform:translateY(-2px)}',
    '.ig-ctl button:disabled{opacity:.35;cursor:default;transform:none;background:rgba(255,255,255,0.14)}',
    '.ig-ctl button:focus-visible{outline:2px solid #FFFFFF;outline-offset:2px}',
    '.ig-ctl .ig-count{display:flex;flex-direction:column;align-items:center;min-width:120px;padding:0 6px;line-height:1.15}',
    '.ig-ctl .ig-count b{font-size:14px;font-weight:900;letter-spacing:.08em;font-variant-numeric:tabular-nums}',
    '.ig-ctl .ig-count span{font-size:11px;font-weight:700;opacity:.8;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.ig-hint{position:fixed;left:clamp(12px,2vw,24px);bottom:clamp(12px,2vh,20px);z-index:2000;display:flex;align-items:center;gap:8px;padding:10px 16px;border-radius:999px;' + GLASS,
    '  font:700 12px/1 var(--font-sans,Lato,sans-serif);letter-spacing:.04em;color:#FFFFFF}',
    '.ig-hint kbd{display:inline-block;min-width:22px;padding:4px 6px;border-radius:6px;background:rgba(255,255,255,0.16);border:1px solid rgba(255,255,255,0.35);font:inherit;text-align:center}',
    '@media (max-width:760px){.ig-hint{display:none}.ig-ctl .ig-count{min-width:70px}.ig-ctl .ig-count span{display:none}}',
    // break timer
    '.ig-timer{position:fixed;inset:0;z-index:4000;display:flex;align-items:center;justify-content:center;overflow:hidden;color:#FFFFFF;font-family:var(--font-sans,Lato,sans-serif);',
    '  background-color:#0F6B66;background-image:' + GRID + ',radial-gradient(circle at 50% 45%,#16867F 0%,#0F6B66 45%,#0A4A47 100%);background-size:72px 72px,auto;animation:ig-grid 9s linear infinite}',
    '@keyframes ig-grid{to{background-position:72px 72px,0 0}}',
    '.ig-timer .ig-glow{--igc:rgba(59,192,213,0.5);z-index:0}',
    '.ig-tbody{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:clamp(14px,2.6vh,26px);text-align:center;padding:24px}',
    '.ig-tpill{display:inline-flex;align-items:center;gap:10px;padding:9px 18px;border-radius:999px;font-size:14px;font-weight:900;letter-spacing:.12em;background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.32);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}',
    '.ig-tpill::before{content:"";width:8px;height:8px;border-radius:50%;background:#3BC0D5;box-shadow:0 0 0 4px rgba(59,192,213,0.25);animation:ig-tpulse 1.2s ease-in-out infinite}',
    '@keyframes ig-tpulse{50%{transform:scale(1.5)}}',
    '.ig-ring{position:relative;width:min(58vh,82vw);aspect-ratio:1}',
    '.ig-ring svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg);overflow:visible}',
    '.ig-ring .ig-track{fill:none;stroke:rgba(255,255,255,0.14);stroke-width:10}',
    '.ig-ring .ig-ticks{fill:none;stroke:rgba(255,255,255,0.35);stroke-width:14;stroke-dasharray:1.2 13.6}',
    '.ig-ring .ig-prog{fill:none;stroke:url(#igRingGrad);stroke-width:10;stroke-linecap:round;filter:drop-shadow(0 0 12px rgba(59,192,213,0.9))}',
    '.ig-ring .ig-dot{fill:#FFFFFF;filter:drop-shadow(0 0 10px #3BC0D5)}',
    '.ig-ring .ig-face{position:absolute;inset:12%;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;',
    '  background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.22);box-shadow:inset 0 1px 0 rgba(255,255,255,0.3),0 30px 80px -30px rgba(0,0,0,0.6);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}',
    '.ig-digits{font-size:min(13vh,18vw);font-weight:900;line-height:1;letter-spacing:-0.04em;font-variant-numeric:tabular-nums}',
    '.ig-sub{font-size:clamp(14px,2vh,18px);font-weight:700;opacity:.85;letter-spacing:.04em}',
    '.ig-tbtns{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}',
    '.ig-tbtns button{all:unset;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;height:48px;padding:0 24px;border-radius:999px;font-size:16px;font-weight:700;',
    '  background:rgba(255,255,255,0.12);border:1px solid rgba(255,255,255,0.35);transition:transform 160ms ease,background-color 160ms ease}',
    '.ig-tbtns button:hover{transform:translateY(-3px);background:rgba(255,255,255,0.22)}',
    '.ig-tbtns button.ig-main{background:#3BC0D5;border-color:#3BC0D5}',
    '.ig-tbtns button:focus-visible{outline:2px solid #FFFFFF;outline-offset:3px}',
    '.ig-mini{all:unset;position:fixed;left:clamp(12px,2vw,24px);bottom:clamp(68px,10vh,84px);z-index:2100;cursor:pointer;display:flex;align-items:center;gap:10px;padding:10px 16px;border-radius:999px;' + GLASS,
    '  font:900 15px/1 var(--font-sans,Lato,sans-serif);color:#FFFFFF;font-variant-numeric:tabular-nums}',
    '.ig-mini::before{content:"";width:8px;height:8px;border-radius:50%;background:#3BC0D5;animation:ig-tpulse 1.2s ease-in-out infinite}',
    // the late warning
    '.ig-timer.ig-late{background-color:#B8372D;background-image:' + GRID + ',radial-gradient(circle at 50% 45%,#F16356 0%,#D9473C 45%,#8F2D25 100%);animation:ig-grid 9s linear infinite,ig-flash 1.4s ease-in-out infinite}',
    '@keyframes ig-flash{50%{box-shadow:inset 0 0 0 14px rgba(255,255,255,0.55),inset 0 0 160px rgba(255,255,255,0.25)}}',
    '.ig-timer.ig-late .ig-glow{--igc:rgba(255,220,210,0.4)}',
    '.ig-hazard{position:absolute;left:0;right:0;height:22px;z-index:1;background:repeating-linear-gradient(-45deg,#FFFFFF 0 22px,#0F6B66 22px 44px);background-size:62px 62px;animation:ig-haz 1.2s linear infinite;opacity:.92}',
    '.ig-hazard.ig-t{top:0}.ig-hazard.ig-b{bottom:0;animation-direction:reverse}',
    '@keyframes ig-haz{to{background-position:62px 0}}',
    '.ig-warn{width:min(20vh,30vw);height:auto;animation:ig-bob 1.1s ease-in-out infinite;filter:drop-shadow(0 18px 30px rgba(0,0,0,0.35))}',
    '@keyframes ig-bob{0%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-6px) rotate(-6deg)}75%{transform:translateY(-6px) rotate(6deg)}}',
    '.ig-late-t{margin:0;font-size:clamp(40px,min(8vw,11vh),112px);font-weight:900;line-height:.98;letter-spacing:-0.035em;text-wrap:balance;animation:ig-shake 2.4s ease-in-out infinite}',
    '@keyframes ig-shake{0%,86%,100%{transform:none}88%{transform:translateX(-10px)}90%{transform:translateX(10px)}92%{transform:translateX(-8px)}94%{transform:translateX(8px)}96%{transform:translateX(-4px)}}',
    '.ig-late-s{margin:0;font-size:clamp(22px,min(3.4vw,4.6vh),40px);font-weight:300}',
    '.ig-late-c{display:inline-flex;align-items:center;gap:10px;padding:10px 20px;border-radius:999px;background:rgba(0,0,0,0.18);border:1px solid rgba(255,255,255,0.4);font-size:clamp(18px,2.4vh,24px);font-weight:900;font-variant-numeric:tabular-nums}',
    '.ig-timer.ig-late .ig-tbtns button.ig-main{background:#FFFFFF;color:#B8372D;border-color:#FFFFFF}',
    '@media (prefers-reduced-motion: reduce){.ig-timer,.ig-timer.ig-late,.ig-hazard,.ig-warn,.ig-late-t,.ig-tpill::before,.ig-mini::before{animation:none !important}.ig-glow{transition:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  var main = null, panels = [], cur = -1, tabs = null, ctl = null, glowT = null, busy = [];

  function label(sec, i) {
    var id = sec.id || '';
    if (/^s\d\d$/.test(id)) return id.slice(1);
    return sec.getAttribute('data-ig-tab') || sec.getAttribute('data-screen-label') || String(i + 1);
  }
  function title(sec) { return sec.getAttribute('data-ig-title') || sec.getAttribute('data-screen-label') || ''; }

  function init() {
    var m = document.querySelector('main[data-ig-deck]');
    if (!m || m === main) return;
    var secs = Array.prototype.filter.call(m.children, function (c) { return c.tagName === 'SECTION'; });
    if (secs.length < 2) return;
    main = m; panels = secs; cur = -1;
    document.documentElement.classList.add('ig-deck');
    panels.forEach(function (sec) {
      if (sec.querySelector(':scope > .ig-glow')) return;
      var dark = sec.style.backgroundColor === 'rgb(15, 107, 102)' || /#0F6B66/i.test(sec.getAttribute('style') || '');
      for (var g = 0; g < 2; g++) {
        var d = document.createElement('div'); d.className = 'ig-glow'; d.setAttribute('aria-hidden', 'true');
        if (!dark) d.style.setProperty('--igc', g ? 'rgba(15,107,102,0.28)' : 'rgba(255,255,255,0.38)');
        sec.insertBefore(d, sec.firstChild);
      }
    });
    buildChrome();
    var h = (location.hash || '').slice(1), start = 0;
    panels.forEach(function (p, i) { if (p.id && p.id === h) start = i; });
    fitAll();
    go(start, 0, true);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitAll(); });
    addEventListener('load', fitAll);
  }

  function buildChrome() {
    if (tabs) { tabs.remove(); ctl.remove(); var oh = document.querySelector('.ig-hint'); if (oh) oh.remove(); }
    tabs = document.createElement('nav'); tabs.className = 'ig-tabs'; tabs.setAttribute('aria-label', 'Sections');
    tabs.innerHTML = '<span class="ig-ind" aria-hidden="true"></span>';
    panels.forEach(function (p, i) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = label(p, i); b.title = title(p);
      b.setAttribute('aria-label', title(p) || label(p, i));
      b.addEventListener('click', function () { go(i, i > cur ? 1 : -1); });
      tabs.appendChild(b);
    });
    ctl = document.createElement('div'); ctl.className = 'ig-ctl';
    ctl.innerHTML = '<button type="button" aria-label="Previous section">←</button><div class="ig-count"><b></b><span></span></div><button type="button" aria-label="Next section">→</button>';
    ctl.querySelectorAll('button')[0].addEventListener('click', function () { go(cur - 1, -1); });
    ctl.querySelectorAll('button')[1].addEventListener('click', function () { go(cur + 1, 1); });
    var hint = document.createElement('div'); hint.className = 'ig-hint';
    hint.innerHTML = '<kbd>←</kbd><kbd>→</kbd> sections · click a box to open it';
    document.body.appendChild(tabs); document.body.appendChild(ctl); document.body.appendChild(hint);
  }

  // zoom a tab's contents down to fit the screen
  function fit(sec) {
    var inner = sec.querySelector(':scope > [data-parallax-inner]');
    if (!inner) return;
    inner.style.zoom = 1; sec.classList.remove('ig-scroll');
    var cs = getComputedStyle(sec), avail = sec.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), f = 1;
    for (var n = 0; n < 6; n++) {
      var h = inner.getBoundingClientRect().height;
      if (h <= avail + 1) break;
      f = f * avail / h * 0.985;
      if (innerWidth < 760 && f < 0.72) { f = 1; inner.style.zoom = 1; sec.classList.add('ig-scroll'); break; }
      f = Math.max(0.45, f); inner.style.zoom = f;
      if (f === 0.45) break;
    }
  }
  function fitAll() { panels.forEach(fit); placeInd(); }
  var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(fitAll, 120); });

  function placeInd() {
    if (!tabs || cur < 0) return;
    var b = tabs.querySelectorAll('button')[cur], ind = tabs.querySelector('.ig-ind');
    if (!b) return;
    ind.style.width = b.offsetWidth + 'px'; ind.style.transform = 'translateX(' + b.offsetLeft + 'px)';
    var l = b.offsetLeft - tabs.clientWidth / 2 + b.offsetWidth / 2;
    tabs.scrollTo({ left: l, behavior: reduce ? 'auto' : 'smooth' });
  }

  function entrance(sec) {
    if (window.__gesZoomReveal) window.__gesZoomReveal(sec);
    if (reduce) return;
    var items = sec.querySelectorAll('[data-ig-pill], [data-ig-head] > span, [data-ig-rise], [data-parallax-inner] > div > h1, [data-parallax-inner] h3:not([data-zoom] h3), [data-parallax-inner] p:not([data-zoom] p)');
    Array.prototype.forEach.call(items, function (el, n) {
      if (el.closest('[data-zoom]')) return;
      el.animate([{ opacity: 0, transform: 'translate3d(0,28px,0)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 120 + Math.min(n, 10) * 70, easing: OUT, fill: 'backwards' });
    });
  }

  function go(i, dir, instant) {
    if (i < 0 || i >= panels.length || i === cur) return;
    var prev = panels[cur], next = panels[i];
    busy.forEach(function (a) { try { a.finish(); } catch (e) {} }); busy = [];
    panels.forEach(function (p) { if (p !== prev && p !== next) p.classList.remove('ig-on', 'ig-off'); });
    cur = i;
    next.classList.add('ig-on'); next.classList.remove('ig-off');
    next.scrollTop = 0;
    if (prev) { prev.classList.remove('ig-on'); prev.classList.add('ig-off'); }
    if (!instant && !reduce && prev) {
      var d = dir || 1;
      busy.push(next.animate([{ transform: 'translate3d(' + (d * 38) + '%,0,0) scale(.94)', opacity: 0, filter: 'blur(6px)' }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], { duration: 760, easing: OUT }));
      var a = prev.animate([{ transform: 'none', opacity: 1, filter: 'blur(0)' }, { transform: 'translate3d(' + (-d * 28) + '%,0,0) scale(.92)', opacity: 0, filter: 'blur(6px)' }], { duration: 620, easing: 'cubic-bezier(0.4,0,0.2,1)' });
      busy.push(a);
      a.onfinish = function () { prev.classList.remove('ig-off'); };
    } else if (prev) prev.classList.remove('ig-off');
    entrance(next);
    // chrome
    var bs = tabs.querySelectorAll('button');
    Array.prototype.forEach.call(bs, function (b, n) { b.classList.toggle('ig-cur', n === i); if (n === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    placeInd();
    ctl.querySelector('b').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(panels.length).padStart(2, '0');
    ctl.querySelector('.ig-count span').textContent = title(next);
    ctl.querySelectorAll('button')[0].disabled = i === 0;
    ctl.querySelectorAll('button')[1].disabled = i === panels.length - 1;
    if (next.id) try { history.replaceState(null, '', '#' + next.id); } catch (e) {}
    wander();
  }

  // the current tab's glows drift to random spots, one move after another
  function wander() {
    clearTimeout(glowT);
    if (reduce || cur < 0) return;
    var gs = panels[cur].querySelectorAll(':scope > .ig-glow');
    Array.prototype.forEach.call(gs, function (g, n) {
      var x = (Math.random() * 80 - 40).toFixed(1), y = (Math.random() * 70 - 35).toFixed(1), s = (0.75 + Math.random() * 0.6).toFixed(2);
      g.style.transitionDuration = (5 + Math.random() * 4 + n).toFixed(1) + 's';
      g.style.transform = 'translate(' + x + 'vw,' + y + 'vh) scale(' + s + ')';
    });
    glowT = setTimeout(wander, 4200 + Math.random() * 2600);
  }

  // keyboard, links, swipes
  function zoomOpen() { return window.__gesZoomOpen && window.__gesZoomOpen(); }
  document.addEventListener('keydown', function (e) {
    if (!main || zoomOpen() || timer.open) return;
    var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); go(cur + 1, 1); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); go(cur - 1, -1); }
    else if (k === 'Home') { e.preventDefault(); go(0, -1); }
    else if (k === 'End') { e.preventDefault(); go(panels.length - 1, 1); }
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !main) return;
    var id = a.getAttribute('href').slice(1);
    var i = -1; panels.forEach(function (p, n) { if (p.id === id) i = n; });
    if (i < 0) return;
    e.preventDefault(); e.stopPropagation(); go(i, i > cur ? 1 : -1);
  }, true);
  addEventListener('hashchange', function () {
    var id = (location.hash || '').slice(1), i = -1;
    panels.forEach(function (p, n) { if (p.id === id) i = n; });
    if (i >= 0 && i !== cur) go(i, i > cur ? 1 : -1);
  });
  var tx = 0, ty = 0, tt = 0;
  document.addEventListener('touchstart', function (e) { if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; tt = Date.now(); } }, { passive: true });
  document.addEventListener('touchend', function (e) {
    if (!main || zoomOpen() || timer.open || !tt) return;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tt = 0;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  }, { passive: true });

  // ---- break timer ----
  var TOTAL = 15 * 60;
  var timer = { open: false, el: null, running: false, endAt: 0, left: TOTAL, raf: 0, late: false, lateAt: 0, mini: null };
  var R = 46, C = 2 * Math.PI * R;
  function mmss(s) { s = Math.max(0, Math.ceil(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ig-break-start]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation(); openTimer(b);
  }, true);

  function openTimer(src) {
    if (timer.el) { showTimer(); return; }
    var el = document.createElement('div'); el.className = 'ig-timer'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Tea break timer');
    el.innerHTML = '<div class="ig-glow"></div><div class="ig-glow"></div>' +
      '<div class="ig-tbody">' +
      '<span class="ig-tpill">TEA BREAK · PLEASE BE BACK IN 15 MINUTES</span>' +
      '<div class="ig-ring"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="igRingGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#3BC0D5"/></linearGradient></defs>' +
      '<circle class="ig-ticks" cx="50" cy="50" r="' + (R + 6) + '"/><circle class="ig-track" cx="50" cy="50" r="' + R + '"/>' +
      '<circle class="ig-prog" cx="50" cy="50" r="' + R + '" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="0"/><circle class="ig-dot" cx="' + (50 + R) + '" cy="50" r="2.6"/></svg>' +
      '<div class="ig-face"><span class="ig-digits" role="timer" aria-live="off">15:00</span><span class="ig-sub">minutes left</span></div></div>' +
      '<div class="ig-tbtns"><button type="button" class="ig-main" data-a="toggle">Pause</button><button type="button" data-a="reset">Restart</button><button type="button" data-a="min">Minimise</button></div>' +
      '</div>';
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-a]'); if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'toggle') toggle(); else if (a === 'reset') restart(); else if (a === 'min') hideTimer(); else if (a === 'back') finish();
    });
    document.body.appendChild(el);
    timer.el = el;
    restart();
    showTimer(src);
    var gs = el.querySelectorAll('.ig-glow');
    (function drift() {
      if (!timer.el) return;
      Array.prototype.forEach.call(gs, function (g, n) {
        g.style.transitionDuration = (5 + Math.random() * 3 + n) + 's';
        g.style.transform = 'translate(' + (Math.random() * 70 - 35).toFixed(1) + 'vw,' + (Math.random() * 60 - 30).toFixed(1) + 'vh) scale(' + (0.8 + Math.random() * 0.5).toFixed(2) + ')';
      });
      timer.drift = setTimeout(drift, 4000 + Math.random() * 2500);
    })();
  }
  function showTimer(src) {
    timer.open = true;
    if (timer.mini) { timer.mini.remove(); timer.mini = null; }
    var el = timer.el; el.style.display = 'flex';
    if (!reduce) {
      var r = src && src.getBoundingClientRect ? src.getBoundingClientRect() : null;
      var from = r ? 'inset(' + r.top + 'px ' + (innerWidth - r.right) + 'px ' + (innerHeight - r.bottom) + 'px ' + r.left + 'px round 999px)' : 'circle(0% at 50% 50%)';
      el.animate([{ clipPath: from }, { clipPath: r ? 'inset(0px 0px 0px 0px round 0px)' : 'circle(150% at 50% 50%)' }], { duration: 700, easing: 'cubic-bezier(0.65,0,0.35,1)' });
      Array.prototype.forEach.call(el.querySelectorAll('.ig-tbody > *'), function (c, n) {
        c.animate([{ opacity: 0, transform: 'translate3d(0,30px,0) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 250 + n * 110, easing: OUT, fill: 'backwards' });
      });
    }
    var f = el.querySelector('button.ig-main'); if (f) f.focus({ preventScroll: true });
  }
  function hideTimer() {
    if (!timer.el) return;
    timer.open = false;
    var el = timer.el;
    // only hide if it hasn't been reopened meanwhile (e.g. by the late warning)
    var done = function () { if (!timer.open) el.style.display = 'none'; };
    if (reduce) done(); else el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], { duration: 320, easing: 'ease' }).onfinish = done;
    var mini = document.createElement('button'); mini.type = 'button'; mini.className = 'ig-mini'; mini.setAttribute('aria-label', 'Open the break timer');
    document.body.appendChild(mini); timer.mini = mini;
    mini.addEventListener('click', function () { showTimer(mini); });
    paint();
  }
  function restart() {
    timer.late = false; timer.el.classList.remove('ig-late');
    if (timer.lateBox) { timer.lateBox.remove(); timer.lateBox = null; timer.el.querySelector('.ig-tbody').style.display = ''; }
    timer.left = TOTAL; timer.running = true; timer.endAt = performance.now() + TOTAL * 1000;
    loop();
  }
  function toggle() {
    if (timer.late) return;
    if (timer.running) { timer.left = Math.max(0, (timer.endAt - performance.now()) / 1000); timer.running = false; }
    else { timer.running = true; timer.endAt = performance.now() + timer.left * 1000; }
    loop();
  }
  function loop() {
    cancelAnimationFrame(timer.raf);
    (function frame() {
      if (!timer.el) return;
      if (timer.running) timer.left = Math.max(0, (timer.endAt - performance.now()) / 1000);
      paint();
      if (timer.running && timer.left <= 0) { timer.running = false; late(); return; }
      if (timer.running || timer.late) timer.raf = requestAnimationFrame(frame);
    })();
  }
  function paint() {
    var el = timer.el; if (!el) return;
    var p = timer.left / TOTAL;
    el.querySelector('.ig-prog').setAttribute('stroke-dashoffset', (C * (1 - p)).toFixed(2));
    var ang = 2 * Math.PI * p;
    var dot = el.querySelector('.ig-dot'); dot.setAttribute('cx', (50 + R * Math.cos(ang)).toFixed(2)); dot.setAttribute('cy', (50 + R * Math.sin(ang)).toFixed(2));
    el.querySelector('.ig-digits').textContent = mmss(timer.left);
    el.querySelector('.ig-sub').textContent = timer.running ? 'minutes left' : 'paused';
    el.querySelector('button.ig-main').textContent = timer.running ? 'Pause' : 'Resume';
    if (timer.mini) timer.mini.textContent = timer.late ? 'Break is over' : 'Break ' + mmss(timer.left);
    if (timer.late && timer.lateBox) {
      var over = (performance.now() - timer.lateAt) / 1000;
      timer.lateBox.querySelector('.ig-late-c b').textContent = '+' + mmss(over);
    }
  }
  function late() {
    timer.late = true; timer.lateAt = performance.now();
    var el = timer.el;
    if (!timer.open) showTimer();
    el.classList.add('ig-late');
    el.querySelector('.ig-tbody').style.display = 'none';
    var box = document.createElement('div'); box.className = 'ig-tbody'; box.setAttribute('role', 'alert');
    box.innerHTML = '<div class="ig-hazard ig-t"></div>' +
      '<svg class="ig-warn" viewBox="0 0 120 108" aria-hidden="true"><path d="M60 6 L114 100 H6 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="10" stroke-linejoin="round"/><path d="M60 38 V68" stroke="#D9473C" stroke-width="11" stroke-linecap="round"/><circle cx="60" cy="85" r="6.5" fill="#D9473C"/></svg>' +
      '<span class="ig-tpill">TEA BREAK IS OVER</span>' +
      '<h2 class="ig-late-t">Teachers, you’re being late!</h2>' +
      '<p class="ig-late-s">Please join us back.</p>' +
      '<span class="ig-late-c">Late by <b>+00:00</b></span>' +
      '<div class="ig-tbtns"><button type="button" class="ig-main" data-a="back">We’re back</button><button type="button" data-a="reset">Another 15 minutes</button></div>';
    // the hazard bands belong to the whole screen, not the centred column
    el.appendChild(box); timer.lateBox = box;
    var hz = box.querySelector('.ig-hazard'); el.appendChild(hz);
    var hb = document.createElement('div'); hb.className = 'ig-hazard ig-b'; el.appendChild(hb);
    box.__hz = [hz, hb];
    if (!reduce) {
      Array.prototype.forEach.call(box.children, function (c, n) {
        c.animate([{ opacity: 0, transform: 'translate3d(0,40px,0) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: n * 110, easing: 'cubic-bezier(0.34,1.56,0.64,1)', fill: 'backwards' });
      });
    }
    var b = box.querySelector('button.ig-main'); if (b) b.focus({ preventScroll: true });
    loop();
  }
  var _restart = restart;
  restart = function () {
    if (timer.lateBox && timer.lateBox.__hz) timer.lateBox.__hz.forEach(function (h) { h.remove(); });
    _restart();
  };
  // "We're back": close the timer and move on to the next section
  function finish() {
    var el = timer.el; if (!el) return;
    cancelAnimationFrame(timer.raf); clearTimeout(timer.drift);
    timer.open = false; timer.el = null; timer.late = false; timer.lateBox = null;
    if (timer.mini) { timer.mini.remove(); timer.mini = null; }
    var done = function () { el.remove(); };
    if (reduce) done(); else el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease' }).onfinish = done;
    var bi = -1; panels.forEach(function (p, n) { if (p.querySelector('[data-ig-break-start]')) bi = n; });
    if (bi >= 0 && cur === bi) go(cur + 1, 1);
  }
  document.addEventListener('keydown', function (e) {
    if (!timer.open) return;
    if (e.key === 'Escape') { e.preventDefault(); if (timer.late) finish(); else hideTimer(); }
    else if (e.key === ' ' && !(e.target && e.target.tagName === 'BUTTON')) { e.preventDefault(); toggle(); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') e.preventDefault();
    else return;
    e.stopImmediatePropagation();
  }, true);

  new MutationObserver(function () { clearTimeout(init.t); init.t = setTimeout(init, 50); }).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', init);
  init();
})();
