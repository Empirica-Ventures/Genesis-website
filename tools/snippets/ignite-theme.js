// Genesis Ignite design system (window.__gesIgniteTheme): one calm, typographic look for every slide, in Genesis
// colours. Same header position, one grid, one card; sizes follow --u (a share of the screen's width or height,
// whichever is tighter), so the slides look the same on any laptop or projector. Also the slide change (a short fade
// and rise) and the window a box opens into.
(function () {
  if (window.__gesIgniteTheme) return;
  window.__gesIgniteTheme = 1;
  var EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  window.__gesDeckTransition = function (prev, next, dir) {
    // no fill: a held animation would be brought back by the deck's finish() and leave a slide faded
    var a = next.animate([{ opacity: 0, transform: 'translate3d(0,' + (dir * 28) + 'px,0)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: EASE });
    var b = prev.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease' });
    return [a, b];
  };
  var TEAL = '#0F6B66', BLUE = '#3BC0D5', CORAL = '#F16356', INK = '#0C2221', BG = '#FAFAF7', GREY = '#5A6D6B', LINE = '#E3E8E5', MIST = '#EEF4F3';
  var W = 'html.ig-deck .zx-layer ';
  var D = 'html.ig-deck main[data-ig-deck] ';
  function u(n) { return 'calc(var(--u) * ' + n + ')'; }
  var css = [
    ':root{--u:min(1vw,1.72vh)}',
    'html.ig-deck{scrollbar-gutter:auto !important}',
    'html.ig-deck body{background:' + BG + '}',
    D + '> section.gx{background:' + BG + ' !important;padding:' + u(4.2) + ' ' + u(5.4) + ' !important;color:' + INK + '}',
    D + '.ig-glow,' + D + '[data-teal-grid],' + D + '[data-zoom]::before,' + D + '[data-zoom]::after,.ig-ctl,.zx-nav{display:none !important}',
    D + '.gx-page{display:flex;flex-direction:column;gap:' + u(2.6) + ';width:100%;max-width:' + u(92) + ';margin:0 auto;min-height:calc(100vh - ' + u(8.4) + ')}',
    // header: eyebrow, headline, and the slide's instruction on the right
    '.gx-head{display:flex;align-items:flex-end;justify-content:space-between;gap:' + u(4) + '}',
    '.gx-eye{display:flex;align-items:center;gap:' + u(0.9) + ';margin:0 0 ' + u(1.1) + ';font-size:' + u(1.05) + ';font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:' + GREY + '}',
    '.gx-eye b{display:inline-flex;padding:' + u(0.35) + ' ' + u(0.8) + ';border-radius:999px;background:' + TEAL + ';color:#FFFFFF;letter-spacing:.06em}',
    D + '.gx h2{margin:0;font-size:' + u(4.6) + ';font-weight:900;line-height:1.02;letter-spacing:-0.035em;color:' + INK + '}',
    D + '.gx em{font-style:normal;color:' + TEAL + '}',
    D + '.gx .gx-sub{margin:' + u(1.4) + ' 0 0;font-size:' + u(1.5) + ';line-height:1.5;color:' + GREY + '}',
    // cards
    D + '.gx [data-zoom]{border-radius:' + u(1.4) + '}',
    D + '.gx .gx-card{position:relative;display:flex;flex-direction:column;justify-content:space-between;gap:' + u(1) + ';box-sizing:border-box;padding:' + u(1.8) + ';background:#FFFFFF;border:1px solid ' + LINE + ';transition:border-color 250ms ease,background-color 250ms ease}',
    D + '.gx .gx-card:hover{border-color:' + TEAL + '}',
    D + '.gx h3{margin:0;font-size:' + u(1.65) + ';font-weight:700;line-height:1.25;letter-spacing:-0.01em}',
    D + '.gx [data-zk]{font-size:' + u(1) + ';font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:' + TEAL + '}',
    D + '.gx .gx-go{position:absolute;right:' + u(1.4) + ';top:' + u(1.5) + ';width:' + u(1.5) + ';height:' + u(1.5) + ';color:' + TEAL + ';opacity:.45;transition:opacity 250ms ease,transform 300ms ease}',
    D + '.gx [data-zoom]:hover .gx-go{opacity:1;transform:translate(3px,-3px)}',
    D + '.gx .gx-ink{background:' + TEAL + ';border-color:' + TEAL + ';color:#FFFFFF}',
    D + '.gx .gx-ink:hover{background:#0C5B57}',
    D + '.gx .gx-ink [data-zk],' + D + '.gx .gx-ink .gx-go{color:#A9E4EE}',
    '.gx-brief{flex:none;width:' + u(31) + '}',
    D + '.gx .gx-brief .gx-card{gap:' + u(0.7) + ';padding:' + u(1.6) + ' ' + u(4) + ' ' + u(1.6) + ' ' + u(1.8) + ';background:' + MIST + ';border-color:' + MIST + '}',
    D + '.gx .gx-brief .gx-card:hover{border-color:' + TEAL + '}',
    D + '.gx .gx-brief h3{font-size:' + u(1.35) + '}',
    // grids fill what is left of the screen
    '.gx-grid{flex:1;display:grid;grid-auto-rows:1fr;gap:' + u(1.4) + '}',
    '.gx-c3{grid-template-columns:repeat(3,minmax(0,1fr))}.gx-c4{grid-template-columns:repeat(4,minmax(0,1fr))}.gx-c5{grid-template-columns:repeat(5,minmax(0,1fr))}',
    D + '.gx .gx-n{font-size:' + u(3.2) + ';font-weight:300;letter-spacing:-0.03em;line-height:1;color:' + TEAL + ';text-transform:none}',
    D + '.gx .gx-big{font-size:' + u(8) + ';font-weight:300;letter-spacing:-0.05em;line-height:.9;color:' + TEAL + '}',
    D + '.gx .gx-steps h3{font-size:' + u(2.2) + '}',
    '.gx-top{display:flex;align-items:center;justify-content:space-between}',
    D + '.gx .gx-letter{font-size:' + u(3.4) + ';font-weight:300;letter-spacing:0;line-height:1}',
    '.gx-tag{font-size:' + u(0.95) + ';font-weight:700;letter-spacing:.08em;color:' + GREY + ';border:1px solid ' + LINE + ';border-radius:999px;padding:' + u(0.35) + ' ' + u(0.8) + '}',
    D + '.gx-seven > [data-zoom]:first-child,' + D + '.gx-seven > :nth-child(1){grid-column:span 2;background:' + TEAL + ';border-color:' + TEAL + ';color:#FFFFFF}',
    D + '.gx-seven > :nth-child(1) .gx-n,' + D + '.gx-seven > :nth-child(1) .gx-go{color:#A9E4EE}',
    D + '.gx .gx-c3 p[data-keep]{margin:0;font-size:' + u(1.15) + ';line-height:1.5;color:' + GREY + '}',
    D + '.gx .gx-ink p[data-keep]{color:rgba(255,255,255,.8)}',
    // two columns: words on the left, the content on the right
    '@media (min-width:761px){' + D + '> section.gx-split > .gx-page{display:grid !important;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);column-gap:' + u(6) + ';align-items:stretch}',
    D + '.gx-split .gx-head{flex-direction:column;align-items:flex-start;justify-content:center;gap:' + u(3) + '}' + D + '.gx-split .gx-brief{width:100%}}',
    D + '.gx-split h2{font-size:' + u(5.4) + '}',
    '@media (min-width:761px){' + D + '> section#s01.gx-split > .gx-page{grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr)}}',
    '.gx-rows{display:flex;flex-direction:column;justify-content:center}',
    D + '.gx .gx-row{display:grid;grid-template-columns:' + u(6) + ' minmax(0,1fr) ' + u(3) + ';align-items:center;padding:' + u(2.3) + ' ' + u(1) + ';border-radius:0;border-bottom:1px solid ' + LINE + ';transition:background-color 250ms ease}',
    D + '.gx .gx-row:first-child{border-top:1px solid ' + LINE + '}',
    D + '.gx .gx-row:hover{background:#FFFFFF}',
    D + '.gx .gx-row .gx-n{font-size:' + u(2.4) + '}',
    D + '.gx .gx-row h3{font-weight:400;font-size:' + u(1.75) + '}',
    D + '.gx .gx-row .gx-go{position:static;justify-self:end}',
    // section 01
    '.gx-feature{display:flex;flex-direction:column;justify-content:center}',
    D + '.gx .gx-ask{flex-direction:row;align-items:center;justify-content:space-between;gap:' + u(3) + ';padding:' + u(4) + ';min-height:' + u(36) + ' !important}',
    D + '.gx .gx-ask h3{margin-top:' + u(1.6) + ';font-size:' + u(3.3) + ';font-weight:900;line-height:1.12;letter-spacing:-0.025em}',
    D + '.gx .gx-ask h3 span{color:#A9E4EE}',
    D + '.gx [data-ig-qr]{gap:' + u(1.4) + '}',
    D + '.gx [data-ig-qr] img{width:' + u(13) + ';box-shadow:none;border:1px solid ' + LINE + ';border-radius:' + u(1.4) + '}',
    D + '.gx [data-ig-qr] > span{display:none}',
    // buttons
    D + '.gx .gx-btn{display:inline-flex;align-items:center;justify-content:center;gap:' + u(0.9) + ';min-height:' + u(3.6) + ';padding:0 ' + u(2.2) + ';border:0;border-radius:999px;background:' + BLUE + ';color:' + INK + ';font-family:inherit;font-size:' + u(1.15) + ';font-weight:900;text-decoration:none;cursor:pointer;box-shadow:none;transition:transform 250ms ease}',
    D + '.gx .gx-btn:hover{transform:translateY(-2px)}',
    D + '.gx button.gx-btn[data-zoom]{opacity:1;border-radius:999px;overflow:visible}',
    D + '.gx button.gx-btn span{font-size:inherit}',
    '.gx-actions{display:flex;justify-content:flex-end}',
    // tea break
    D + '> section#break > .gx-page{justify-content:center;align-items:center;gap:' + u(4) + '}',
    '.gx-centre{text-align:center}.gx-centre .gx-eye{justify-content:center}',
    D + '.gx .gx-centre h2{font-size:' + u(8) + '}',
    '.gx-timer{display:flex;flex-direction:column;align-items:center;gap:' + u(2.6) + '}',
    '.gx-timer [data-ig-ringmini]{width:' + u(18) + ';aspect-ratio:1;border-radius:50%;padding:' + u(0.6) + ';box-sizing:border-box;background:conic-gradient(' + BLUE + ' 0 100%)}',
    '.gx-timer [data-ig-ringmini] > div{width:100%;height:100%;border-radius:50%;background:' + BG + ';display:flex;align-items:center;justify-content:center;font-size:' + u(4.6) + ';font-weight:300;letter-spacing:-0.03em;font-variant-numeric:tabular-nums}',
    // subject mapping
    '.gx-photo{flex:1;min-height:' + u(24) + ';border-radius:' + u(1.4) + ';background:url(/assets/images/genesis-ignite/hero.webp) center 38%/cover}',
    // cover
    D + '> section#top > .gx-page{flex-direction:row;align-items:stretch;gap:' + u(5) + '}',
    '.gx-cover{flex:1.05;display:flex;flex-direction:column;justify-content:space-between;gap:' + u(3) + ';min-width:0}',
    '.gx-shot{flex:1;border-radius:' + u(2) + ';background:url(/assets/images/genesis-ignite/hero.webp) 14% center/cover}',
    '.gx-partners{display:flex;align-items:center;gap:' + u(2) + '}',
    '.gx-partners i{width:1px;height:' + u(5) + ';background:' + LINE + '}',
    '.gx-logo{display:block;background-position:left center;background-size:contain;background-repeat:no-repeat}',
    '.gx-logo-g{width:' + u(14) + ';height:' + u(5) + ';background-image:url(/assets/images/genesis-booklet/logo.png)}',
    '.gx-logo-s{width:' + u(8) + ';height:' + u(7) + ';mix-blend-mode:multiply}',
    D + '.gx .gx-ask > div:first-child{flex:1;min-width:0}',
    D + '.gx h1{margin:0;font-size:' + u(11) + ';font-weight:900;line-height:.94;letter-spacing:-0.05em;color:' + INK + '}',
    '.gx-lead{margin:' + u(2.4) + ' 0 0;max-width:' + u(34) + ';font-size:' + u(1.75) + ';font-weight:300;line-height:1.45;color:' + GREY + '}',
    '.gx-meta{display:flex;gap:' + u(5) + ';margin:0;padding-top:' + u(2) + ';border-top:1px solid ' + LINE + '}',
    '.gx-meta dt{font-size:' + u(0.95) + ';font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:' + GREY + '}',
    '.gx-meta dd{margin:' + u(0.6) + ' 0 0;font-size:' + u(1.6) + ';font-weight:700}',
    // closing: the one full-colour slide
    D + '> section.gx-end{background:' + TEAL + ' !important;color:#FFFFFF}',
    D + '> section.gx-end > .gx-page{flex-direction:row;align-items:center;justify-content:space-between;gap:' + u(6) + '}',
    D + '.gx-end .gx-eye,' + D + '.gx-end .gx-sub,' + D + '.gx-end h2,' + D + '.gx-end h2 em{color:#FFFFFF}',
    D + '.gx-end .gx-eye b{background:' + BLUE + ';color:' + INK + '}',
    D + '.gx .gx-thanks h2{font-size:' + u(12) + ';line-height:.94}',
    D + '.gx .gx-thanks h2 em{color:' + BLUE + '}',
    '.gx-small{margin:' + u(0.8) + ' 0 0;font-size:' + u(1.1) + ';opacity:.7}',
    '.gx-feedback{width:' + u(36) + '}',
    D + '.gx .gx-feedback .gx-card{align-items:center;text-align:center;gap:' + u(2.4) + ';padding:' + u(3.4) + ';border:0;color:' + INK + '}',
    D + '.gx .gx-feedback .gx-card > div:first-child{display:flex;flex-direction:column;align-items:center;gap:' + u(1.4) + '}',
    D + '.gx .gx-feedback h3{font-size:' + u(2.4) + '}',
    D + '.gx .gx-feedback [data-ig-qr] img{width:' + u(16) + '}',
    // contents written for the opened window
    '.gx-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:14px}',
    '.gx-tile{display:flex;flex-direction:column;gap:8px;padding:20px;border-radius:16px;background:#FFFFFF;border:1px solid ' + LINE + ';color:' + INK + '}',
    '.gx-tile > span:first-child{font-size:13px;font-weight:900;letter-spacing:.1em;color:' + TEAL + '}',
    '.gx-tile > span:last-child{font-size:clamp(17px,1.7vw,21px);line-height:1.4}',
    '.gx-tile.gx-on{background:' + BLUE + ';border-color:' + BLUE + '}.gx-tile.gx-on > span:first-child{color:' + INK + '}.gx-tile.gx-on > span:last-child{font-weight:700}',
    '.gx-note{display:flex;flex-direction:column;gap:8px;padding:clamp(18px,2.4vw,26px);border-radius:16px;background:#FFFFFF;border:1px solid ' + LINE + '}',
    '.gx-note > span:first-child{font-size:13px;font-weight:900;letter-spacing:.12em;color:' + TEAL + '}',
    '.gx-note > span:last-child{font-size:clamp(17px,1.8vw,22px);line-height:1.5}',
    '.gx-rubric{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:10px 24px}',
    '.gx-rubric .gx-line{flex-direction:row;align-items:center;justify-content:space-between;gap:16px;padding:10px 16px;border-radius:12px}',
    '.gx-rubric .gx-line > span:first-child{letter-spacing:0;font-size:15px;color:' + INK + '}',
    '.gx-rubric [data-ig-dots]{color:' + TEAL + '}',
    '.gx-bigqr{display:inline-flex;flex-direction:column;align-items:center;gap:14px}',
    '.gx-bigqr img{display:block;width:min(52vh,420px,68vw);height:auto;padding:16px;box-sizing:border-box;background:#FFFFFF;border-radius:24px;border:1px solid ' + LINE + '}',
    '.gx-bigqr span{display:inline-flex;align-items:center;height:40px;padding:0 22px;border-radius:999px;background:' + BLUE + ';color:' + INK + ';font-weight:900;font-size:14px}',
    // phones: one column, each slide scrolls
    '@media (max-width:760px){:root{--u:10px}' + D + '> section.gx{padding:28px 18px 40px !important;justify-content:flex-start}' + D + '.gx-page,' + D + '> section.gx > .gx-page{min-height:0;max-width:100%;flex-direction:column !important;align-items:stretch !important}',
    '.gx-head{flex-direction:column;align-items:stretch}.gx-brief,.gx-feedback{width:100%}.gx-c3,.gx-c4,.gx-c5{grid-template-columns:repeat(2,minmax(0,1fr))}.gx-shot{min-height:260px;flex:none}.gx-meta{flex-wrap:wrap}.gx-photo{flex:none}',
    D + '.gx .gx-ask{flex-direction:column;align-items:flex-start;min-height:0 !important}' + D + '.gx h1{font-size:64px}}',
    // the window a box opens into, in the same clean style: flat off-white, the
    // heading on the left and the content in white cards on the right
    W + '.zx-card{border:0;border-radius:28px;box-shadow:0 40px 100px -40px rgba(0,0,0,.55);color:' + INK + ';-webkit-backdrop-filter:none;backdrop-filter:none}',
    W + '.zx-tint{background:' + BG + ' !important;opacity:1 !important}',
    W + '.zx-card::before,' + W + '.zx-glow,' + W + '.zx-ghost-k{display:none !important}',
    W + '.zx-k{background:' + BLUE + ';color:' + INK + ';border:0;font-weight:700;letter-spacing:.06em}',
    W + '.zx-k::before{display:none}',
    W + '.zx-t{color:' + INK + ';font-weight:900;font-size:clamp(34px,min(4.6vw,7.6vh),68px);line-height:1.08;letter-spacing:-0.035em}',
    W + '.zx-b{font-size:clamp(18px,min(1.8vw,2.9vh),25px);background:#FFFFFF;border-radius:18px;padding:clamp(22px,3.4vh,38px)}',
    W + '.zx-b li::before{background:' + TEAL + '}',
    W + '.zx-inner{width:min(1240px,100%)}',
    '@media (min-width:900px){' + W + '.zx-inner{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);column-gap:clamp(32px,5vw,80px);row-gap:18px;align-content:center}',
    W + '.zx-inner>.zx-m{grid-column:1}',
    W + '.zx-inner>.zx-m:has(.zx-b){grid-column:2;grid-row:1 / span 2;align-self:center}',
    W + '.zx-inner>.zx-m:has(.zx-x){grid-column:1 / -1}',
    // a QR code sits on the right, with the words on the left
    W + '.zx-split .zx-inner>.zx-m:has(.zx-b){grid-column:1;grid-row:auto}',
    W + '.zx-split .zx-inner>.zx-m.zx-side{grid-column:2;grid-row:1 / span 4;align-self:center;justify-self:center}}',
    // a box with a picture: everything else on the left, the picture on the right
    '@media (min-width:900px){' + W + '.zx-inner:has(>.zx-picm){grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);width:min(1360px,100%);padding-left:clamp(24px,4vw,56px);padding-right:clamp(24px,4vw,56px)}',
    W + '.zx-inner:has(>.zx-picm)>.zx-m{grid-column:1;grid-row:auto}',
    W + '.zx-inner>.zx-m.zx-picm{grid-column:2;grid-row:1 / span 4;align-self:center}',
    W + '.zx-inner:has(>.zx-picm) .zx-t{font-size:clamp(30px,min(3.6vw,6vh),56px)}',
    W + '.zx-inner:has(>.zx-picm) .zx-b{font-size:clamp(16px,min(1.4vw,2.4vh),21px);padding:clamp(18px,2.6vh,28px)}',
    W + '.zx-inner:has(>.zx-picm) .zx-b::before{display:none}}',
    // extras written for dark glass (comparison tiles, classroom note, rubric rows, the verdict card): white cards
    W + '.zx-x [style*="rgba(255,255,255,0.1"],' + W + '.zx-x [style*="rgba(255, 255, 255, 0.1"]{background:#FFFFFF !important;border-color:#E1E6E6 !important;box-shadow:none !important;color:' + INK + ' !important}',
    W + '.zx-x [style*="rgba(255,255,255,0.1"] [style*="color"],' + W + '.zx-x [style*="rgba(255, 255, 255, 0.1"] [style*="color"]{color:' + TEAL + ' !important}',
    W + '.zx-x [style*="background:#3BC0D5"],' + W + '.zx-x [style*="background: rgb(59, 192, 213)"]{color:' + INK + ' !important;border-color:' + BLUE + ' !important;box-shadow:none !important}',
    W + '.zx-x [data-flip-front]{background:#FFFFFF !important;border-color:#E1E6E6 !important;color:' + TEAL + ' !important;box-shadow:none !important;-webkit-backdrop-filter:none;backdrop-filter:none}',
    // the QR's dark-glass shadow would be cut off by the line mask
    W + '.zx-x img{box-shadow:none !important}',
    W + '.zx-x [data-flip-back]{box-shadow:none !important}',
    W + '.zx-frame-win{background:#FFFFFF;border:0;box-shadow:none}',
    W + '.zx-frame-win .zx-loading{color:' + INK + '}',
    W + '.zx-newtab{color:' + INK + '}',
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();
