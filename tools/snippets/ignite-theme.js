// Genesis Ignite theme (window.__gesIgniteTheme), laid out like the owner's reference (a clean agency site) in Genesis
// colours: off-white slides with white cards, a cover on the first (words left, shaped photo right), and full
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
      { transform: 'translate3d(0,' + (-dir * 16) + '%,0) scale(.9)', opacity: 0.25 }], { duration: 850, easing: EASE });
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
  var W = 'html.ig-deck .zx-layer ';
  function T(rest) { return DARK.map(function (id) { return 'html.ig-deck .zx-layer[data-from="' + id.slice(1) + '"] ' + rest; }).join(','); }
  var css = [
    D + '> section{background:' + BG + ' !important;padding:clamp(20px,4vh,48px) clamp(20px,4vw,56px) 88px !important}',
    D + '.ig-glow,' + D + '[data-ig-orb],' + D + '[data-ig-ring],' + D + '[data-ig-arc]{display:none !important}',
    D + '> section > [data-parallax-inner]{color:' + INK + '}',
    IN + '{gap:clamp(14px,2.6vh,30px) !important}',
    // nothing scrolls here, so no empty scrollbar strip down the right
    'html.ig-deck{scrollbar-gutter:auto !important}',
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
    // slides are moved with the keyboard: no on-screen arrows or slide numbers, on the deck or in an opened box
    '.ig-ctl,.zx-nav{display:none !important}',
    // the window a box opens into, in the same clean style: flat off-white (teal for a teal slide\'s box), the
    // heading on the left and the content in white cards on the right
    W + '.zx-card{border:0;border-radius:28px;box-shadow:0 40px 100px -40px rgba(0,0,0,.55);color:' + INK + ';-webkit-backdrop-filter:none;backdrop-filter:none}',
    W + '.zx-tint{background:' + BG + ' !important;opacity:1 !important}',
    W + '.zx-card::before,' + W + '.zx-glow,' + W + '.zx-ghost-k{display:none !important}',
    W + '.zx-k{background:' + BLUE + ';color:' + INK + ';border:0;font-weight:700;letter-spacing:.06em}',
    W + '.zx-k::before{display:none}',
    W + '.zx-t{color:' + INK + ';font-weight:400;font-size:clamp(34px,min(5vw,8vh),72px);line-height:1.08;letter-spacing:-0.035em}',
    W + '.zx-b{font-size:clamp(18px,min(1.8vw,2.9vh),25px);background:#FFFFFF;border-radius:18px;padding:clamp(22px,3.4vh,38px)}',
    W + '.zx-b::before{content:"";display:block;width:36px;height:36px;margin-bottom:16px;background:' + MARKS[0] + ' center/contain no-repeat}',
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
    // from a teal slide
    T('.zx-tint') + '{background:' + TEAL + ' !important}',
    T('.zx-card') + ',' + T('.zx-t') + '{color:#FFFFFF}',
    T('.zx-b') + '{color:' + INK + '}',
    // first slide, laid out as the owner's cover reference: words on the left, a shaped photo on the right, a teal
    // note card in its notch
    D + '> section#top{padding:0 !important;background:#FFFFFF !important}',
    D + '> section#top > [data-parallax-inner]{position:relative;width:100%;height:100vh;min-height:520px;margin:0 !important;overflow:hidden;color:' + INK + '}',
    '[data-igc-photo]{position:absolute;top:0;right:0;bottom:0;width:43.5%;background:url(/assets/images/genesis-ignite/hero.webp) 14% center/cover;-webkit-clip-path:url(#igc-shape);clip-path:url(#igc-shape)}',
    '[data-igc-frame]{position:absolute;border:2px solid #E4E9E9;border-radius:32px}',
    '[data-igc-frame="top"]{left:37%;width:15%;top:-6%;height:23.5%}',
    '[data-igc-frame="bottom"]{left:43%;width:14%;bottom:-6%;height:25%}',
    '[data-igc-brand]{position:absolute;left:7%;top:6%;display:flex;align-items:center;gap:clamp(10px,1.4vw,22px)}',
    '[data-igc-brand] i{font-style:normal;font-size:24px;color:' + GREY + '}',
    '[data-igc-logo]{display:block;background-position:left center;background-size:contain;background-repeat:no-repeat}',
    '[data-igc-logo="genesis"]{width:clamp(110px,13vw,200px);height:clamp(36px,8vh,62px);background-image:url(/assets/images/genesis-booklet/logo.png)}',
    '[data-igc-logo="school"]{width:clamp(54px,11vh,104px);height:clamp(48px,11vh,96px);background-position:center}',
    D + '#top h1{position:absolute;left:7%;top:23%;margin:0;font-family:Poppins,var(--font-sans,Lato,sans-serif);font-size:min(13.4vh,8vw);font-weight:700;line-height:1.02;letter-spacing:-0.025em;color:' + TEAL + '}',
    '[data-igc-go]{position:absolute;left:7%;top:66%;display:inline-flex;align-items:center;gap:clamp(18px,2.6vw,40px);height:clamp(44px,9vh,76px);padding:0 clamp(8px,1.2vh,12px) 0 clamp(22px,2.6vw,40px);border-radius:999px;background:' + BLUE + ';color:' + INK + ';font-size:clamp(15px,2.5vh,22px);font-weight:900;text-decoration:none}',
    '[data-igc-go] span{width:clamp(30px,6.4vh,54px);height:clamp(30px,6.4vh,54px);border-radius:50%;background:' + TEAL + ';color:#FFFFFF;display:flex;align-items:center;justify-content:center;transition:transform 300ms ease}',
    '[data-igc-go]:hover span{transform:translateX(4px)}',
    '[data-igc-by]{position:absolute;left:7%;bottom:5%;max-width:43%;flex-wrap:wrap;row-gap:10px;display:flex;gap:clamp(20px,3vw,48px);font-size:clamp(13px,2.2vh,19px)}',
    '[data-igc-by] b{display:block;margin-bottom:4px;color:' + TEAL + ';font-weight:900}',
    '[data-igc-by] span{display:block;line-height:1.45}',
    '[data-igc-note]{position:absolute;left:51.5%;top:58.5%;width:22%;height:35%;box-sizing:border-box;border-radius:28px;background:' + TEAL + ';color:#FFFFFF;padding:clamp(16px,3.4vh,32px) clamp(16px,1.8vw,30px)}',
    '[data-igc-note] p{margin:0;font-size:min(3.5vh,1.9vw);line-height:1.38}',
    '[data-igc-note] em{font-style:normal;color:' + BLUE + '}',
    '[data-igc-note] > span{position:absolute;right:6%;bottom:7%;width:clamp(36px,8vh,64px);height:clamp(36px,8vh,64px);border-radius:18px 18px 24px 18px;background:' + CORAL + ';display:flex;align-items:center;justify-content:center}',
    '[data-igc-note] svg{width:48%;height:48%;fill:none;stroke:#FFFFFF;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}',
    // squarer screens: the button a little higher, clear of the wrapped details
    '@media (min-width:761px) and (max-aspect-ratio:3/2){[data-igc-go]{top:60%}}',
    // phones: the same pieces, one under another
    '@media (max-width:760px){html.ig-deck main[data-ig-deck]>section#top{overflow-y:auto !important;justify-content:flex-start}',
    D + '> section#top > [data-parallax-inner]{height:auto;box-sizing:border-box;width:100% !important;max-width:100% !important;display:flex !important;flex-direction:column;align-items:flex-start;gap:20px;padding:24px 22px 40px}',
    D + '#top h1,[data-igc-brand],[data-igc-go],[data-igc-by],[data-igc-note],[data-igc-photo]{position:static}',
    D + '#top h1{font-size:52px}',
    '[data-igc-frame]{display:none}[data-igc-photo]{order:5;width:100%;height:280px;border-radius:28px;-webkit-clip-path:none;clip-path:none}',
    '[data-igc-by]{max-width:100%}[data-igc-note]{width:100%;height:auto;order:6;position:relative;padding-bottom:84px}[data-igc-note] p{font-size:18px}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();
