// Team cards (window.__gesTeamCards), on the About and Home pages: each team member is a poster-style portrait card,
// in the style the owner chose (a studio portrait on dark navy with a Pacific blue glow behind the shoulder, the
// Genesis logo top left, and at the bottom left a white pill with the role, the name large and bold, and a short line
// of credentials). The photos are cut-outs framed the same way (assets/images/team-cards/team-card-<id>.webp); the
// build (patch_team_cards) swaps the design's card markup for [data-ges-tc] cards. The text sizes follow the card's
// width (container query units), and the name's size also follows its longest word (--lw, set here), so a long name
// shrinks to fit instead of breaking mid-word.
(function () {
  if (window.__gesTeamCards) return;
  window.__gesTeamCards = 1;
  var css = [
    '[data-ges-tc]{position:relative !important;display:block !important;aspect-ratio:3 / 4 !important;margin:0 !important;padding:0 !important;border-radius:22px !important;overflow:hidden !important;isolation:isolate;container-type:inline-size;box-sizing:border-box;min-width:0;',
    '  color:#FFFFFF;cursor:default;outline-offset:3px;border:1px solid rgba(59,192,213,0.28) !important;',
    '  background:radial-gradient(ellipse 62% 46% at 92% 74%,rgba(59,192,213,0.95) 0%,rgba(59,192,213,0.45) 42%,rgba(59,192,213,0) 72%),linear-gradient(180deg,#06173A 0%,#0A2550 62%,#0C2C5C 100%) !important;',
    '  box-shadow:0 26px 50px -28px rgba(6,23,58,0.75) !important;transition:transform 450ms cubic-bezier(0.22,1,0.36,1),box-shadow 450ms ease !important}',
    '[data-ges-tc]:hover,[data-ges-tc]:focus-visible{transform:translateY(-6px) !important;box-shadow:0 34px 60px -28px rgba(6,23,58,0.85) !important}',
    '[data-tc-photo]{position:absolute;inset:0;z-index:1;width:100%;height:100%;object-fit:cover;object-position:center top;display:block;transform-origin:57% 30%;transition:transform 900ms cubic-bezier(0.22,1,0.36,1)}',
    '[data-ges-tc]:hover [data-tc-photo],[data-ges-tc]:focus-visible [data-tc-photo]{transform:scale(1.045)}',
    '[data-tc-shade]{position:absolute;inset:0;z-index:2;pointer-events:none;',
    '  background:linear-gradient(0deg,rgba(4,16,38,0.94) 0%,rgba(4,16,38,0.72) 24%,rgba(4,16,38,0.18) 48%,rgba(4,16,38,0) 60%),linear-gradient(90deg,rgba(4,16,38,0.45) 0%,rgba(4,16,38,0) 55%);transition:opacity 450ms ease}',
    '[data-tc-logo]{position:absolute;z-index:3;top:7cqi;left:7cqi;width:30cqi;aspect-ratio:363 / 93;background:var(--ges-logo-white) left center / contain no-repeat;pointer-events:none}',
    '[data-tc-text]{position:absolute;z-index:3;left:7cqi;right:7cqi;bottom:7cqi;display:flex;flex-direction:column;align-items:flex-start;gap:2.6cqi;min-width:0}',
    '[data-tc-pill]{display:inline-flex;align-items:center;gap:2.2cqi;max-width:100%;box-sizing:border-box;padding:1.5cqi 4cqi 1.5cqi 1.5cqi;border-radius:999px;background:#FFFFFF;color:#06173A;',
    '  font-family:var(--font-sans,Lato,sans-serif);font-size:clamp(11px,4.3cqi,16px);font-weight:700;line-height:1.1;white-space:nowrap}',
    '[data-tc-pill]>span{overflow:hidden;text-overflow:ellipsis}',
    '[data-tc-pill]>i{flex:none;width:7.4cqi;height:7.4cqi;min-width:22px;min-height:22px;border-radius:50%;background:#06173A var(--ges-logo-white) 18% center / auto 62% no-repeat}',
    '[data-tc-name]{margin:0;font-family:var(--font-sans,Lato,sans-serif);font-weight:900;line-height:0.98;letter-spacing:-0.025em;color:#FFFFFF;text-wrap:balance;overflow-wrap:normal;',
    '  font-size:min(13.5cqi,calc(150cqi / var(--lw,8)))}',
    '[data-tc-cred]{margin:0;max-width:92%;font-family:var(--font-sans,Lato,sans-serif);font-size:clamp(12px,4.1cqi,15px);font-weight:400;line-height:1.35;color:rgba(255,255,255,0.86);',
    '  display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}',
    '[data-ges-tc]:hover [data-tc-cred],[data-ges-tc]:focus-visible [data-tc-cred],[data-ges-tc]:focus-within [data-tc-cred]{-webkit-line-clamp:6}',
    '@media (prefers-reduced-motion: reduce){[data-ges-tc],[data-tc-photo]{transition:none !important}[data-ges-tc]:hover{transform:none !important}[data-ges-tc]:hover [data-tc-photo]{transform:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  function logo() {
    var u = window.__gesImg && window.__gesImg('logo-white');
    if (u) document.documentElement.style.setProperty('--ges-logo-white', 'url("' + u + '")');
    return !!u;
  }
  // the name's longest word sets its size, so it never breaks mid-word
  function size() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-tc-name]'), function (h) {
      var t = (h.textContent || '').trim(), n = 0;
      if (h.__lwText === t) return;
      t.split(/\s+/).forEach(function (w) { n = Math.max(n, w.length); });
      h.__lwText = t; h.style.setProperty('--lw', String(Math.max(6, n)));
    });
  }
  var tries = 0;
  (function wait() {
    var ok = logo();
    size();
    if ((!ok || !document.querySelector('[data-tc-name]')) && tries++ < 80) setTimeout(wait, 150);
  })();
  if ('MutationObserver' in window) {
    var mo = new MutationObserver(function () { size(); });
    var start = function () { mo.observe(document.body, { childList: true, subtree: true, characterData: true }); };
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  }
})();
