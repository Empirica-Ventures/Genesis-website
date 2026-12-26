// Team cards (window.__gesTeamCards), on the About and Home pages: each team member is a poster-style portrait card on
// the Genesis theme (stormy teal #0F6B66 deepening to dark teal, a Pacific blue #3BC0D5 glow behind the shoulder and a
// faint moving grid), with no logo: at the bottom left a white pill with the role, the name large and bold, and a
// short line of credentials. The photos are cut-outs framed the same way (assets/images/team-cards/team-card-<id>.webp);
// the build (patch_team_cards) swaps the design's card markup for [data-ges-tc] cards. The text sizes follow the card's
// width (container query units), and the name's size also follows its longest word (--lw, set here), so a long name
// shrinks to fit instead of breaking mid-word.
//
// Home only ([data-team-mini] cards), the cards animate: as each row scrolls into view its cards are unveiled from
// the bottom one after another, a Pacific blue glow blooms from the shoulder, the person rises into the frame, a light
// sweep crosses the card, and the pill, name and credentials rise in turn. On a mouse the card tilts in 3D towards the
// pointer, with a soft glare following it and the person shifting slightly for depth. Only transform, opacity and
// clip-path animate; with reduced motion all of it is skipped.
(function () {
  if (window.__gesTeamCards) return;
  window.__gesTeamCards = 1;
  var EASE = 'cubic-bezier(0.22,1,0.36,1)';
  var css = [
    '[data-ges-tc][data-ges-tc]{position:relative !important;display:block !important;aspect-ratio:3 / 4 !important;margin:0 !important;padding:0 !important;border-radius:22px !important;overflow:hidden !important;isolation:isolate;container-type:inline-size;box-sizing:border-box;min-width:0;',
    '  color:#FFFFFF;cursor:default;outline-offset:3px;border:1px solid rgba(59,192,213,0.32) !important;',
    '  background:radial-gradient(ellipse 64% 48% at 90% 72%,rgba(59,192,213,0.92) 0%,rgba(59,192,213,0.42) 44%,rgba(59,192,213,0) 74%),linear-gradient(165deg,#13807A 0%,#0F6B66 38%,#0A4E4B 72%,#073836 100%) !important;',
    '  box-shadow:0 26px 50px -28px rgba(7,56,54,0.8) !important;transition:transform 450ms ' + EASE + ',box-shadow 450ms ease !important}',
    '[data-ges-tc]::before{content:"";position:absolute;inset:-48px;z-index:0;pointer-events:none;opacity:0.55;',
    '  background-image:linear-gradient(rgba(255,255,255,0.08) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.08) 1px,transparent 1px);background-size:24px 24px;',
    '  -webkit-mask-image:radial-gradient(ellipse 80% 70% at 30% 30%,#000 0%,transparent 75%);mask-image:radial-gradient(ellipse 80% 70% at 30% 30%,#000 0%,transparent 75%);animation:ges-tc-grid 14s linear infinite}',
    '@keyframes ges-tc-grid{to{transform:translate3d(24px,24px,0)}}',
    '[data-ges-tc][data-ges-tc]:hover,[data-ges-tc][data-ges-tc]:focus-visible{transform:translateY(-6px) !important;box-shadow:0 34px 60px -28px rgba(7,56,54,0.9) !important}',
    '[data-tc-photo]{position:absolute;inset:0;z-index:1;width:100%;height:100%;object-fit:cover;object-position:center top;display:block;transform-origin:57% 30%;transition:transform 900ms ' + EASE + '}',
    '[data-ges-tc]:hover [data-tc-photo],[data-ges-tc]:focus-visible [data-tc-photo]{transform:scale(1.045)}',
    '[data-tc-shade]{position:absolute;inset:0;z-index:2;pointer-events:none;',
    '  background:linear-gradient(0deg,rgba(5,42,40,0.95) 0%,rgba(5,42,40,0.74) 24%,rgba(5,42,40,0.18) 48%,rgba(5,42,40,0) 60%),linear-gradient(90deg,rgba(5,42,40,0.42) 0%,rgba(5,42,40,0) 55%)}',
    '[data-tc-text]{position:absolute;z-index:3;left:7cqi;right:7cqi;bottom:7cqi;display:flex;flex-direction:column;align-items:flex-start;gap:2.6cqi;min-width:0;margin:0}',
    '[data-tc-pill]{display:inline-flex;align-items:center;max-width:100%;box-sizing:border-box;padding:1.9cqi 4.4cqi;border-radius:999px;background:#FFFFFF;color:#0A4E4B;',
    '  font-family:var(--font-sans,Lato,sans-serif);font-size:clamp(11px,4.3cqi,16px);font-weight:700;line-height:1.1;white-space:nowrap}',
    '[data-tc-pill]>span{overflow:hidden;text-overflow:ellipsis}',
    '[data-tc-name]{margin:0;font-family:var(--font-sans,Lato,sans-serif);font-weight:900;line-height:0.98;letter-spacing:-0.025em;color:#FFFFFF;text-wrap:balance;overflow-wrap:normal;',
    '  font-size:min(13.5cqi,calc(150cqi / var(--lw,8)))}',
    '[data-tc-cred]{margin:0;max-width:92%;font-family:var(--font-sans,Lato,sans-serif);font-size:clamp(12px,4.1cqi,15px);font-weight:400;line-height:1.35;color:rgba(255,255,255,0.86);',
    '  display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}',
    '[data-ges-tc]:hover [data-tc-cred],[data-ges-tc]:focus-visible [data-tc-cred],[data-ges-tc]:focus-within [data-tc-cred]{-webkit-line-clamp:6}',
    // ---- Home: entrance and 3D tilt ----
    '@media (prefers-reduced-motion: no-preference){',
    '  [data-ges-tc][data-team-mini]{opacity:1;transform:none}',
    '  [data-ges-tc][data-ges-tc][data-team-mini][data-tc-in]{clip-path:inset(100% 0 0 0 round 22px);transition:clip-path 1000ms cubic-bezier(0.76,0,0.24,1) var(--tcd,0ms),transform 500ms ' + EASE + ',box-shadow 450ms ease !important}',
    '  [data-ges-tc][data-ges-tc][data-team-mini][data-tc-in="1"]{clip-path:inset(0 0 0 0 round 22px)}',
    '  [data-team-mini][data-tc-in] [data-tc-photo]{transform:translate3d(0,16%,0) scale(1.18);opacity:0;transition:transform 1300ms ' + EASE + ' calc(var(--tcd,0ms) + 250ms),opacity 700ms ease calc(var(--tcd,0ms) + 250ms)}',
    '  [data-team-mini][data-tc-in="1"] [data-tc-photo]{transform:translate3d(calc(var(--px,0) * -10px),calc(var(--py,0) * -8px),0) scale(var(--ps,1));opacity:1}',
    '  [data-team-mini][data-tc-done] [data-tc-photo]{transition:transform 600ms ' + EASE + '}',
    '  [data-team-mini]:hover{--ps:1.05}',
    '  [data-team-mini] [data-tc-bloom]{position:absolute;inset:0;z-index:0;pointer-events:none;background:radial-gradient(ellipse 60% 46% at 88% 74%,rgba(59,192,213,0.9) 0%,rgba(59,192,213,0) 70%);transform-origin:88% 74%;transform:scale(0.2);opacity:0;transition:transform 1400ms ' + EASE + ' calc(var(--tcd,0ms) + 150ms),opacity 900ms ease calc(var(--tcd,0ms) + 150ms)}',
    '  [data-team-mini][data-tc-in="1"] [data-tc-bloom]{transform:scale(1);opacity:0.55}',
    '  [data-team-mini] [data-tc-sweep]{position:absolute;inset:-10% -60%;z-index:4;pointer-events:none;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,0.26) 50%,transparent 60%);transform:translate3d(-70%,0,0);opacity:0}',
    '  [data-team-mini][data-tc-in="1"] [data-tc-sweep]{animation:ges-tc-sweep 1200ms ease calc(var(--tcd,0ms) + 900ms) 1 both}',
    '  @keyframes ges-tc-sweep{0%{transform:translate3d(-70%,0,0);opacity:1}100%{transform:translate3d(70%,0,0);opacity:1}}',
    '  [data-team-mini][data-tc-in] [data-tc-text]>*{opacity:0;transform:translate3d(0,22px,0);transition:opacity 600ms ease,transform 800ms ' + EASE + '}',
    '  [data-team-mini][data-tc-in] [data-tc-pill]{transform:translate3d(0,14px,0) scale(0.7);transform-origin:left center}',
    '  [data-team-mini][data-tc-in="1"] [data-tc-text]>*{opacity:1;transform:none}',
    '  [data-team-mini][data-tc-in="1"] [data-tc-text]>:nth-child(1){transition-delay:calc(var(--tcd,0ms) + 650ms)}',
    '  [data-team-mini][data-tc-in="1"] [data-tc-text]>:nth-child(2){transition-delay:calc(var(--tcd,0ms) + 760ms)}',
    '  [data-team-mini][data-tc-in="1"] [data-tc-text]>:nth-child(3){transition-delay:calc(var(--tcd,0ms) + 870ms)}',
    '  [data-team-mini][data-tc-done] [data-tc-text]>*{transition-delay:0ms !important}',
    '  [data-ges-tc][data-ges-tc][data-team-mini][data-tc-tilt]{transform:perspective(900px) rotateX(calc(var(--py,0) * -7deg)) rotateY(calc(var(--px,0) * 9deg)) translate3d(0,-6px,0) !important;transition:transform 120ms linear,box-shadow 450ms ease !important}',
    '  [data-team-mini] [data-tc-glare]{position:absolute;inset:0;z-index:5;pointer-events:none;opacity:0;transition:opacity 400ms ease;background:radial-gradient(circle at calc(50% + var(--px,0) * 50%) calc(50% + var(--py,0) * 50%),rgba(255,255,255,0.22) 0%,rgba(255,255,255,0) 55%)}',
    '  [data-team-mini][data-tc-tilt] [data-tc-glare]{opacity:1}',
    '}',
    '@media (prefers-reduced-motion: reduce){[data-ges-tc],[data-tc-photo]{transition:none !important}[data-ges-tc]:hover{transform:none !important}[data-ges-tc]:hover [data-tc-photo]{transform:none}[data-ges-tc]::before{animation:none}[data-tc-bloom],[data-tc-sweep],[data-tc-glare]{display:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var seen = new WeakSet();

  // the name's longest word sets its size, so it never breaks mid-word
  function size() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-tc-name]'), function (h) {
      var t = (h.textContent || '').trim(), n = 0;
      if (h.__lwText === t) return;
      t.split(/\s+/).forEach(function (w) { n = Math.max(n, w.length); });
      h.__lwText = t; h.style.setProperty('--lw', String(Math.max(6, n)));
    });
  }

  // reveal check on scroll (the page's wrappers clip in ways that keep IntersectionObserver from firing here)
  var io = reduce ? null : { list: [], observe: function (c) { this.list.push(c); check(); } };
  var tick = 0;
  function check() {
    if (tick) return;
    tick = requestAnimationFrame(function () {
      tick = 0;
      var h = window.innerHeight;
      io.list = io.list.filter(function (c) {
        if (!c.isConnected) return false;
        var r = c.getBoundingClientRect();
        if (r.top < h * 0.88 && r.bottom > 0 && r.height > 0) {
          c.setAttribute('data-tc-in', '1');
          // once everything has played, drop the entrance delays so hovers respond at once
          setTimeout(function () { c.setAttribute('data-tc-done', ''); }, 2400 + (parseFloat(c.style.getPropertyValue('--tcd')) || 0));
          return false;
        }
        return true;
      });
    });
  }
  if (io) { window.addEventListener('scroll', check, { passive: true }); window.addEventListener('resize', check); }

  function layer(c, name) {
    if (c.querySelector('[' + name + ']')) return;
    var s = document.createElement('span'); s.setAttribute(name, ''); s.setAttribute('aria-hidden', 'true'); c.appendChild(s);
  }

  function tilt(c) {
    var raf = 0, r = null, x = 0, y = 0;
    function apply() { raf = 0; c.style.setProperty('--px', x.toFixed(3)); c.style.setProperty('--py', y.toFixed(3)); }
    c.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'mouse') return; r = c.getBoundingClientRect(); c.setAttribute('data-tc-tilt', ''); });
    c.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      if (!r) r = c.getBoundingClientRect();
      x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      if (!raf) raf = requestAnimationFrame(apply);
    });
    c.addEventListener('pointerleave', function () {
      r = null; x = 0; y = 0; if (!raf) raf = requestAnimationFrame(apply);
      c.removeAttribute('data-tc-tilt');
    });
  }

  // Home cards: entrance staggered along each row, then the tilt
  function home() {
    var fresh = [];
    Array.prototype.forEach.call(document.querySelectorAll('[data-team-mini][data-ges-tc]'), function (c) {
      if (!seen.has(c)) { seen.add(c); fresh.push(c); }
    });
    var top0 = null, col = 0;
    fresh.forEach(function (c) {
      var t = c.offsetTop;
      if (top0 === null || t !== top0) { top0 = t; col = 0; }
      c.style.setProperty('--tcd', (col * 140) + 'ms'); col++;
      layer(c, 'data-tc-bloom'); layer(c, 'data-tc-sweep'); layer(c, 'data-tc-glare');
      c.setAttribute('data-tc-in', '0');
      requestAnimationFrame(function () { requestAnimationFrame(function () { io.observe(c); }); });
      if (fine) tilt(c);
    });
  }

  var tries = 0;
  (function wait() {
    size();
    if (io) home();
    if (!document.querySelector('[data-tc-name]') && tries++ < 80) setTimeout(wait, 150);
  })();
  if ('MutationObserver' in window) {
    var pend = 0;
    var mo = new MutationObserver(function () {
      if (pend) return;
      pend = requestAnimationFrame(function () { pend = 0; size(); if (io) home(); });
    });
    var start = function () { mo.observe(document.body, { childList: true, subtree: true }); };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  }
})();
