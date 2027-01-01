// Genesis Ignite theme (window.__gesIgniteTheme), from the owner's reference: a charcoal page, a cream sheet per
// slide with a dark photo header, sage accents; and its own slide change, the next sheet rising over the last.
// The build also turns the deck's teal / blue into charcoal / sage (`ignite_recolor`), so colours here are the new ones.
(function () {
  if (window.__gesIgniteTheme) return;
  window.__gesIgniteTheme = 1;
  var EASE = 'cubic-bezier(0.76, 0, 0.18, 1)';
  window.__gesDeckTransition = function (prev, next, dir) {
    var a = next.animate([
      { transform: 'translate3d(0,' + (dir * 100) + '%,0)', clipPath: 'inset(0 4% round 48px)' },
      { transform: 'translate3d(0,0,0)', clipPath: 'inset(0 0% round 0px)' }], { duration: 850, easing: EASE });
    var b = prev.animate([
      { transform: 'none', opacity: 1 },
      { transform: 'translate3d(0,' + (-dir * 16) + '%,0) scale(.9)', opacity: 0.25 }], { duration: 850, easing: EASE, fill: 'forwards' });
    setTimeout(function () { b.cancel(); }, 900);
    return [a, b];
  };
  var INK = '#1B1A17', PAPER = '#FBFBF7', CARD = '#F1F0E9', LINE = '#E1DFD4', SAGE = '#B5C98E', MOSS = '#5F7340';
  var D = 'html.ig-deck main[data-ig-deck] ', IN = D + '> section:not(#top) > [data-parallax-inner]', HEAD = IN + ' > div:first-child';
  var css = [
    'html.ig-deck body{background:' + INK + '}',
    D + '> section{background:' + INK + ' !important;padding:clamp(8px,1.6vh,18px) clamp(8px,1.4vw,22px) 82px !important;justify-content:stretch}',
    D + '.ig-glow,' + D + '[data-ig-orb],' + D + '[data-ig-ring],' + D + '[data-ig-arc]{display:none !important}',
    // the footer strip the controls sit on
    'html.ig-deck body::after{content:"";position:fixed;left:50%;bottom:22px;width:150px;height:40px;margin-left:-75px;z-index:1500;background:url(/assets/images/genesis-grade-4/logo-white.webp) center/contain no-repeat;opacity:.75;pointer-events:none}',
    '@media (max-width:760px){html.ig-deck body::after{display:none}}',
    D + '> section > [data-parallax-inner]{flex:1 0 auto !important;max-width:none !important;box-sizing:border-box;margin:0 !important;border-radius:28px;background:' + PAPER + ';color:' + INK + '}',
    IN + '{padding:clamp(14px,2.2vh,24px) !important;gap:clamp(12px,2vh,22px) !important;align-content:stretch;align-items:stretch !important}',
    IN + ' > div:nth-child(n+2){justify-content:center}',
    // the dark photo header
    HEAD + '{position:relative;isolation:isolate;border-radius:20px;overflow:hidden;color:#FFFFFF;padding:clamp(18px,3vh,34px) clamp(20px,2.6vw,40px) !important;justify-content:flex-end;background:linear-gradient(90deg,rgba(20,19,15,.94) 0%,rgba(20,19,15,.82) 45%,rgba(20,19,15,.5) 100%),url(/assets/images/genesis-ignite/band.webp) center 40%/cover}',
    HEAD + ' h2{margin:0 !important}',
    HEAD + ' h2 span{color:#FFFFFF !important;font-size:clamp(34px,4.6vw,66px) !important;line-height:1.04 !important;letter-spacing:-0.03em !important}',
    HEAD + ' h2 [data-ig-thin]{font-weight:300}',
    HEAD + ' h2 [data-ig-bold]{font-weight:900}',
    HEAD + ' p,' + HEAD + ' p strong{color:#FFFFFF !important}',
    D + '[data-ig-pill]{align-self:flex-start;width:fit-content;background:' + SAGE + ';color:' + INK + ';border:0;box-shadow:none}',
    D + '[data-ig-pill]::before{display:none}',
    // cards: cream ones, and charcoal feature ones
    D + '[data-zoom]{border-radius:18px}',
    'html [data-ig-deck] [data-glass="blue"]{background:' + CARD + ';border:1px solid ' + LINE + ';box-shadow:none;color:' + INK + '}',
    'html [data-ig-deck] [data-glass="blue"]:hover{background:#E8EBD9;border-color:' + SAGE + '}',
    'html [data-ig-deck] [data-glass="teal"],html [data-ig-deck] [data-glass="solid"]{background:' + INK + ';border:1px solid ' + INK + ';box-shadow:none;color:#FFFFFF}',
    'html [data-ig-deck] [data-glass="teal"]:hover,html [data-ig-deck] [data-glass="solid"]:hover{background:#35342D;border-color:' + SAGE + '}',
    D + '[data-glass="blue"] [data-zk],' + D + '[data-glass="blue"] h3 span[style*="color"]{color:' + MOSS + ' !important}',
    HEAD + ' [data-zoom]{background:' + PAPER + ' !important;border-color:' + PAPER + ' !important;color:' + INK + ' !important}',
    HEAD + ' [data-zoom] h3{color:' + INK + ' !important}',
    HEAD + ' [data-zoom] [data-zk]{color:' + MOSS + ' !important}',
    // sage buttons carry charcoal text, as in the reference
    D + '[data-ig-btn],' + D + '[data-ig-exp],' + D + '[data-wt-open]{background:' + SAGE + ' !important;color:' + INK + ' !important;border-color:' + SAGE + ' !important;box-shadow:none !important}',
    D + '[data-ig-deck] strong{color:' + MOSS + '}',
    '.ig-ctl{background:' + PAPER + ' !important;color:' + INK + ' !important;box-shadow:none !important}',
    '.ig-ctl button{background:' + INK + ' !important;color:#FFFFFF}',
    '.ig-ctl button:hover{background:' + SAGE + ' !important;color:' + INK + '}',
    '.ig-voice button{background:' + PAPER + ';color:' + INK + ';border:0;box-shadow:none}',
    D + '#s10 > [data-parallax-inner] > div:nth-child(2) h2{color:' + INK + ' !important}',
    D + '#break > [data-parallax-inner] > div:nth-child(2) > span{color:' + MOSS + ' !important}',
    // charcoal, not white, text on the sage panel of an opened box
    'html [style*="background:#B5C98E"],html [style*="background:#B5C98E"] *,html [style*="background: rgb(181, 201, 142)"],html [style*="background: rgb(181, 201, 142)"] *{color:' + INK + ' !important}',
    // first slide: the photo, then a cream sheet drawn up over it
    '[data-igx]{display:flex !important;flex-direction:column;height:calc(100vh - 82px - clamp(8px,1.6vh,18px));min-height:520px;overflow:hidden;background:' + PAPER + '}',
    '[data-igx-photo]{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;justify-content:space-between;gap:16px;padding:clamp(16px,2.4vh,28px) clamp(20px,3vw,48px) clamp(40px,6vh,64px);color:#FFFFFF;isolation:isolate}',
    '[data-igx-photo]::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,rgba(20,19,15,.9) 0%,rgba(20,19,15,.62) 45%,rgba(20,19,15,.12) 100%),url(/assets/images/genesis-ignite/hero.webp) center 35%/cover;animation:igx-zoom 18s ease-in-out infinite alternate}',
    '@keyframes igx-zoom{to{transform:scale(1.07)}}',
    '[data-igx-top]{display:flex;align-items:center;justify-content:space-between;gap:16px;font-size:13px;font-weight:700}',
    '[data-igx-top] img{width:clamp(130px,12vw,180px);height:auto}',
    '[data-igx-top] span:last-child{background:#FFFFFF;color:' + INK + ';border-radius:999px;padding:9px 18px;font-weight:900}',
    '[data-igx] h1{margin:0;font-size:clamp(46px,min(8vw,12vh),124px);font-weight:900;line-height:.98;letter-spacing:-0.035em;color:#FFFFFF}',
    '[data-igx-school]{margin:10px 0 0;font-size:clamp(20px,min(2.6vw,4vh),36px);font-weight:300}',
    '[data-igx-go]{display:inline-flex;align-items:center;gap:12px;margin-top:clamp(12px,2.2vh,22px);padding:0 26px;height:48px;border-radius:999px;background:' + SAGE + ';color:' + INK + ';font-size:15px;font-weight:900;text-decoration:none;transition:transform 250ms ease,background-color 250ms ease}',
    '[data-igx-go]:hover{transform:translateY(-3px);background:#FFFFFF}',
    '[data-igx-sheet]{position:relative;margin-top:-28px;border-radius:28px 28px 0 0;background:' + PAPER + ';display:grid;grid-template-columns:1fr 1fr 1.5fr;gap:clamp(16px,3vw,48px);padding:clamp(16px,2.8vh,30px) clamp(20px,3vw,48px) clamp(14px,2.2vh,24px);color:' + INK + '}',
    '[data-igx-label]{display:block;margin-bottom:10px;font-size:13px;font-weight:700;color:#85837A}',
    '[data-igx-sheet] ul{margin:0;padding:0;list-style:none;font-size:clamp(13px,1.9vh,16px);font-weight:700;line-height:1.65}',
    '[data-igx-sheet] li::before{content:"·";margin-right:9px;color:' + MOSS + ';font-weight:900}',
    '[data-igx-sheet] h2{margin:0;font-size:clamp(22px,min(2.2vw,3.6vh),32px);font-weight:900;line-height:1.08;letter-spacing:-0.02em}',
    '[data-igx-date]{display:inline-flex;margin-top:14px;padding:11px 20px;border-radius:999px;background:' + INK + ';color:#FFFFFF;font-size:14px;font-weight:900}',
    '[data-igx-card]{border-radius:20px;background:' + INK + ';color:#FFFFFF;padding:clamp(16px,2.6vh,28px) clamp(18px,2vw,30px);display:flex;flex-direction:column;justify-content:space-between;gap:12px}',
    '[data-igx-card] h2{color:#FFFFFF}',
    '@media (max-width:760px){[data-igx-top] span:nth-of-type(1):not(:last-child){display:none}[data-igx-top] span:last-child{white-space:nowrap}}',
    '[data-igx-card] p{margin:0;font-size:14px;line-height:1.5;color:rgba(255,255,255,.75)}',
    '@media (max-width:760px){html.ig-deck main[data-ig-deck]>section#top{overflow-y:auto !important}[data-igx]{height:auto}[data-igx-photo]{min-height:430px}[data-igx-sheet]{grid-template-columns:1fr}}',
    '@media (prefers-reduced-motion:reduce){[data-igx-photo]::before{animation:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();
