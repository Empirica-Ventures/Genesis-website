// Home page hero, added by tools/build-from-design.py. Once the intro video and the page curtain are gone, the
// hero's own content and photo collage slide into view, piece by piece from the top: the eyebrow, the headline lines, the paragraph,
// the two buttons and the three ticks. Each piece rises out of a mask at the bottom edge of its own slot.
// Everything is driven by style rules this script owns (the design's runtime rewrites element attributes), and
// each animation leaves no style behind when it ends, so hovers and the layout are exactly the design's.
(function () {
  if (window.__gesHeroSlide) return; window.__gesHeroSlide = true;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  var root = document.documentElement;
  var H = '[data-screen-label="Hero"]>div:first-child';
  // [selector, delay in ms]
  var PIECES = [
    ['>:nth-child(1)', 0],                       // PROJECT-BASED LEARNING · GRADES 4–8
    ['>:nth-child(2)', 110],                     // Nurturing / 21st-Century Leaders
    ['>:nth-child(3)>h1', 250],                  // through structured (its h1: the wrapping span has almost no
                                                 // height, since the h1 inside pulls itself up with a negative margin)
    ['>:nth-child(4)', 330],                     // Project-Based Learning
    ['>:nth-child(5)', 470],                     // paragraph
    ['>:nth-child(6)>:nth-child(1)', 600],       // Book a walkthrough
    ['>:nth-child(6)>:nth-child(2)', 680],       // See a sample project
    ['>:nth-child(7)>li:nth-child(1)', 780],     // ticks
    ['>:nth-child(7)>li:nth-child(2)', 850],
    ['>:nth-child(7)>li:nth-child(3)', 920]
  ];
  var COLLAGE = '[data-screen-label="Hero"]>[data-collage]';
  var all = PIECES.map(function (p) { return H + p[0]; }).concat(COLLAGE).join(',');
  var css = 'html[data-hero-wait]:not([data-hero-go]) :is(' + all + '){visibility:hidden}' +
    '@keyframes ges-hero-fade{from{opacity:0;transform:translateY(36px)}to{opacity:1;transform:none}}' +
    'html[data-hero-go]:not([data-hero-done]) ' + COLLAGE + '{animation:ges-hero-fade 1100ms cubic-bezier(0.16,1,0.3,1) 250ms backwards!important}' +
    '@keyframes ges-hero-rise{' +
      // starts a full height below its slot and fully clipped, so nothing shows before it rises
      'from{transform:translateY(100%);clip-path:inset(0 -12% 100% -12%)}' +
      'to{transform:translateY(0);clip-path:inset(-40% -12% -40% -12%)}}';
  PIECES.forEach(function (p) {
    css += 'html[data-hero-go]:not([data-hero-done]) ' + H + p[0] + '{animation:ges-hero-rise 950ms cubic-bezier(0.16,1,0.3,1) ' + p[1] + 'ms backwards!important}';
  });
  var style = document.createElement('style');
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);
  root.setAttribute('data-hero-wait', '');

  // Go once the hero is on screen and nothing covers it. The intro and the curtain start a moment after the page
  // renders, so the coast must stay clear for a few checks in a row before the hero goes.
  var clear = 0, t0 = Date.now();
  var poll = setInterval(function () {
    var hero = document.querySelector(H);
    // (start as the intro fades out or the curtain starts lifting, so the two motions overlap)
    var covered = root.hasAttribute('data-intro') || root.hasAttribute('data-curtain') ||
      document.querySelector('[data-site-intro]:not([data-out])');
    clear = hero && !covered ? clear + 1 : 0;
    // never leave the hero hidden: give up waiting after 15 s
    if (clear >= 3) { clearInterval(poll); go(); }
    // never leave the hero hidden: give up waiting after 15 s
    else if (Date.now() - t0 > 15000) { clearInterval(poll); go(); }
  }, 120);

  var went = false;
  function go() {
    if (went) return; went = true;
    root.setAttribute('data-hero-go', '');
    // then drop the animations, so a later re-render of the hero never replays them
    setTimeout(function () { root.setAttribute('data-hero-done', ''); }, 2600);
  }

})();
