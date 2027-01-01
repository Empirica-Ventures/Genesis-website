// Genesis Ignite theme (window.__gesIgniteTheme), laid out like the owner's reference (a clean agency site) in Genesis
// colours: off-white slides with white cards, a floating pill bar and a centred headline on the first, and full
// stormy-teal slides with a big headline on the left and icon features on the right. Its own slide change: the next
// slide rises over the last.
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
  var TEAL = '#0F6B66', BLUE = '#3BC0D5', CORAL = '#F16356', INK = '#0B2B29', BG = '#F4F5F5', GREY = '#4F6361';
  // the reference's four-part marks, in Pacific blue
  function mark(d) { return 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 40 40\' fill=\'%233BC0D5\'%3E' + d + '%3C/svg%3E")'; }
  var Q = function (x, y, r) { return '%3Crect x=\'' + x + '\' y=\'' + y + '\' width=\'18\' height=\'18\' rx=\'' + r + '\'/%3E'; };
  var MARKS = [
    mark('%3Cpath d=\'M0 0h6a12 12 0 0 1 12 12v6H0zM40 0v18H22v-6A12 12 0 0 1 34 0zM0 22h18v18H0zM22 22h6a12 12 0 0 1 12 12v6H22z\'/%3E'),
    mark(Q(0, 0, 9) + Q(22, 0, 2) + Q(0, 22, 2) + Q(22, 22, 9)),
    mark('%3Cpath d=\'M0 0h18v6A12 12 0 0 1 6 18H0zM22 0h18v18H22zM0 22h18v18H0zM40 22v6a12 12 0 0 1-12 12h-6V34a12 12 0 0 1 12-12z\'/%3E'),
    mark(Q(0, 0, 9) + Q(22, 0, 9) + Q(0, 22, 9) + Q(22, 22, 9))
  ];
  var D = 'html.ig-deck main[data-ig-deck] ';
  var IN = D + '> section:not(#top) > [data-parallax-inner]', HEAD = IN + ' > div:first-child';
  var DARK = ['#objectives', '#s03', '#s06', '#s08'];
  function dark(rest) { return DARK.map(function (id) { return D + '> section' + id + rest; }).join(','); }
  var css = [
    D + '> section{background:' + BG + ' !important;padding:clamp(20px,4vh,48px) clamp(20px,4vw,56px) 88px !important}',
    D + '.ig-glow,' + D + '[data-ig-orb],' + D + '[data-ig-ring],' + D + '[data-ig-arc]{display:none !important}',
    D + '> section > [data-parallax-inner]{color:' + INK + '}',
    IN + '{gap:clamp(14px,2.6vh,30px) !important}',
    // flat, as in the reference: no moving grid, no wandering glow in the boxes
    D + '[data-teal-grid],' + D + '[data-zoom]::before{display:none !important}',
    // headlines: one calm weight, tight and large, dark
    D + '[data-ig-head] span{color:' + INK + ' !important;font-weight:400 !important;font-size:clamp(34px,4.8vw,68px) !important;line-height:1.06 !important;letter-spacing:-0.035em !important}',
    D + '> section:not(#top) h3{letter-spacing:-0.015em}',
    D + '[data-ig-pill]{align-self:flex-start;width:fit-content;background:' + BLUE + ';color:' + INK + ';border:0;box-shadow:none;font-weight:700}',
    D + '[data-ig-pill]::before{display:none}',
    // white cards, and solid teal feature cards
    D + '[data-zoom]{border-radius:16px}',
    'html [data-ig-deck] [data-glass="blue"]{background:#FFFFFF;border:1px solid transparent;box-shadow:none;color:' + INK + '}',
    'html [data-ig-deck] [data-glass="blue"]:hover{background:#FFFFFF;border-color:' + BLUE + '}',
    'html [data-ig-deck] [data-glass="teal"],html [data-ig-deck] [data-glass="solid"]{background:' + TEAL + ';border:1px solid ' + TEAL + ';box-shadow:none}',
    D + '[data-ig-btn],' + D + '[data-ig-exp],' + D + '[data-wt-open]{background:' + BLUE + ' !important;color:' + INK + ' !important;border-color:' + BLUE + ' !important;box-shadow:none !important}',
    D + '#break > [data-parallax-inner] > div:nth-child(2){background:#FFFFFF !important;border:0 !important;box-shadow:none !important}',
    // teal slides: headline on the left, marked features on the right
    dark('') + '{background:' + TEAL + ' !important}',
    '@media (min-width:761px){' + dark(' > [data-parallax-inner]') + '{display:grid !important;grid-template-columns:minmax(0,.85fr) minmax(0,2fr) !important;column-gap:clamp(28px,4vw,64px) !important;align-items:center !important;align-content:center}',
    dark(' > [data-parallax-inner] > div:first-child') + '{grid-column:1;grid-row:1 / span 4;display:flex !important;flex-direction:column;align-items:flex-start !important;justify-content:center !important;gap:20px !important}',
    dark(' > [data-parallax-inner] > :not(:first-child)') + '{grid-column:2}',
    D + '#objectives > [data-parallax-inner] > div:nth-child(2),' + D + '#s08 > [data-parallax-inner] > div:nth-child(2){display:grid !important;grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:8px 28px !important}',
    D + '#s03 div:has(> [data-zoom] + [data-zoom] + [data-zoom]),' + D + '#s06 div:has(> [data-zoom] + [data-zoom] + [data-zoom]){grid-template-columns:repeat(3,minmax(0,1fr)) !important;gap:8px 28px !important}}',
    dark(' [data-ig-head] span') + ',' + dark(' h3') + ',' + dark(' p') + '{color:#FFFFFF !important}',
    // the features: no card, the mark above the words
    dark(' [data-parallax-inner] > div:not(:first-child) [data-zoom]') + '{display:block !important;background:' + MARKS[0] + ' 0 14px/34px 34px no-repeat !important;border:0 !important;border-radius:0;padding:62px 0 16px !important;color:#FFFFFF !important;min-height:0 !important}',
    MARKS.map(function (m, i) { return i ? dark(' [data-parallax-inner] > div:not(:first-child) [data-zoom]:nth-child(4n+' + (i + 1) + ')') + '{background-image:' + m + ' !important}' : ''; }).join(''),
    dark(' [data-parallax-inner] > div:not(:first-child) [data-zoom] *') + '{color:#FFFFFF !important;text-align:left !important}',
    D + '#objectives [data-zoom] > span:first-child,' + D + '#s08 [data-zoom] > span:first-child{display:none !important}',
    // the instruction card under a teal slide's headline
    dark(' [data-parallax-inner] > div:first-child [data-zoom]') + '{background:#FFFFFF !important;border:0 !important;color:' + INK + ' !important;width:100%;box-sizing:border-box;flex:none !important}',
    dark(' [data-parallax-inner] > div:first-child [data-zoom] h3') + '{color:' + INK + ' !important}',
    // subject mapping: a wide photo under the headline
    '[data-igl-photo]{grid-column:1 / -1;height:clamp(200px,42vh,460px);border-radius:16px;background:url(/assets/images/genesis-ignite/hero.webp) center 40%/cover}',
    // the bar, like the reference\'s floating nav
    '.ig-ctl{background:' + TEAL + ' !important;box-shadow:0 0 0 1px rgba(255,255,255,.22) !important}',
    '.ig-ctl button:hover{background:' + BLUE + ' !important;color:' + INK + '}',
    '.ig-voice button{box-shadow:none}',
    // first slide
    '[data-igc]{display:flex !important;flex-direction:column;align-items:center;gap:clamp(10px,2vh,24px);max-width:1120px;margin:0 auto !important;text-align:center}',
    '[data-igc-nav]{display:flex;align-items:center;gap:clamp(12px,2vw,30px);background:' + TEAL + ';color:#FFFFFF;border-radius:999px;padding:7px 7px 7px 24px;font-size:13px;font-weight:700}',
    '[data-igc-nav] img{width:104px;height:auto;padding-right:clamp(12px,2vw,30px);border-right:1px solid rgba(255,255,255,.35)}',
    '[data-igc-nav] a{color:#FFFFFF;text-decoration:none}',
    '[data-igc-nav] a:hover{color:' + BLUE + '}',
    '[data-igc-nav] a:last-child{background:' + BLUE + ';color:' + INK + ';border-radius:999px;padding:9px 18px}',
    '[data-igc] h1{margin:clamp(4px,2.4vh,30px) 0 0;font-size:clamp(38px,min(7vw,10.5vh),100px);font-weight:400;line-height:1.04;letter-spacing:-0.045em;color:' + INK + '}',
    '[data-igc] h1 svg{width:.62em;height:.62em;margin-left:.22em;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}',
    '[data-igc-sub]{margin:0;max-width:640px;font-size:clamp(14px,2.1vh,18px);line-height:1.5;color:' + GREY + '}',
    '[data-igc-go]{display:inline-flex;align-items:center;gap:16px;padding:6px 6px 6px 24px;border-radius:999px;background:' + BLUE + ';color:' + INK + ';font-size:15px;font-weight:700;text-decoration:none}',
    '[data-igc-go] span{width:36px;height:36px;border-radius:50%;background:' + TEAL + ';color:#FFFFFF;display:flex;align-items:center;justify-content:center;transition:transform 300ms ease}',
    '[data-igc-go]:hover span{transform:rotate(45deg)}',
    '[data-igc-cards]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;width:100%;margin-top:clamp(4px,2.4vh,30px);text-align:left}',
    '[data-igc-card]{background:#FFFFFF;border-radius:16px;padding:clamp(14px,2.4vh,24px);color:' + INK + '}',
    '[data-igc-card] h2{margin:0;font-size:22px;font-weight:400;letter-spacing:-0.02em}',
    '[data-igc-tags]{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 4px;margin-top:clamp(12px,3vh,34px)}',
    '[data-igc-tags] span{padding:6px 14px;border-radius:999px;border:1px solid ' + TEAL + ';font-size:14px;background:#FFFFFF;white-space:nowrap}',
    '[data-igc-tags] span:nth-child(odd){background:' + TEAL + ';color:#FFFFFF}',
    '[data-igc-tags] span:nth-child(3n+2){transform:rotate(-4deg)}',
    '[data-igc-tags] span:nth-child(3n){transform:rotate(7deg)}',
    '[data-igc-tags] span:nth-child(4){background:' + CORAL + ';border-color:' + CORAL + ';color:#FFFFFF;transform:rotate(-2deg)}',
    '[data-igc-stats]{display:grid;grid-template-rows:1fr 1fr;gap:18px}',
    '[data-igc-stats] b{display:block;font-size:clamp(30px,5vh,46px);font-weight:400;line-height:1;letter-spacing:-0.04em}',
    '[data-igc-stats] p{margin:6px 0 0;font-size:13px;line-height:1.5}',
    '[data-igc-stats] > div:first-child{background:' + TEAL + ';color:#FFFFFF}',
    '[data-igc-quote]{display:flex;flex-direction:column;justify-content:space-between;gap:10px}',
    '[data-igc-quote] i{font-style:normal;font-size:52px;font-weight:900;line-height:.6;height:24px;color:' + TEAL + '}',
    '[data-igc-quote] p{margin:0;font-size:clamp(17px,2.6vh,22px);line-height:1.3;letter-spacing:-0.015em}',
    '[data-igc-who]{display:flex;align-items:center;font-size:12px;color:' + GREY + '}',
    '[data-igc-who] b{width:34px;height:34px;border-radius:50%;background:' + TEAL + ';color:#FFFFFF;border:2px solid #FFFFFF;display:flex;align-items:center;justify-content:center;font-size:11px}',
    '[data-igc-who] b + b{margin-left:-10px;background:' + BLUE + ';color:' + INK + '}',
    '[data-igc-who] [data-igc-names]{margin-left:10px}',
    '@media (max-width:760px){html.ig-deck main[data-ig-deck]>section#top{overflow-y:auto !important;justify-content:flex-start}[data-igc-cards]{grid-template-columns:1fr}[data-igc-nav] a:not(:last-child){display:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();
