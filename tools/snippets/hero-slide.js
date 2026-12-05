// Home page hero, added by tools/build-from-design.py. Once the intro video and the page curtain are gone, a
// title card plays first: "Structured Project-Based Learning for Grades 4–8" slides in from the left, line by
// line, in the middle of the hero, holds for a few seconds, then wipes away (scrolling or a key press skips it).
// Then the hero's own content slides into view, piece by piece from the top: the eyebrow, the headline lines, the paragraph,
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
    ['>:nth-child(3)', 250],                     // through structured
    ['>:nth-child(4)', 330],                     // Project-Based Learning
    ['>:nth-child(5)', 470],                     // paragraph
    ['>:nth-child(6)>:nth-child(1)', 600],       // Book a walkthrough
    ['>:nth-child(6)>:nth-child(2)', 680],       // See a sample project
    ['>:nth-child(7)>li:nth-child(1)', 780],     // ticks
    ['>:nth-child(7)>li:nth-child(2)', 850],
    ['>:nth-child(7)>li:nth-child(3)', 920]
  ];
  var COLLAGE = '[data-screen-label="Hero"]>[data-collage]';
  var HOLD = 1200; // how long the title card stays fully on screen, in ms
  var all = PIECES.map(function (p) { return H + p[0]; }).concat(COLLAGE).join(',');
  var css = 'html[data-hero-wait]:not([data-hero-go]) :is(' + all + '){visibility:hidden}' +
    // the title card
    '[data-hero-title]{position:absolute;left:0;right:0;top:0;height:min(100%,calc(100svh - 150px));z-index:2;' +
      'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.12em;box-sizing:border-box;' +
      'padding:0 clamp(20px,4vw,40px);pointer-events:none;text-align:center;' +
      'font-family:var(--font-sans,Lato,sans-serif);font-weight:900;letter-spacing:-0.03em;line-height:1.04;color:#FFFFFF}' +
    '[data-hero-title]>span{display:block;padding:0.06em 0.1em 0.14em;' +
      'animation:ges-title-in 1000ms cubic-bezier(0.16,1,0.3,1) backwards}' +
    '[data-hero-title]>span:nth-child(1){font-size:clamp(22px,3.2vw,36px);font-weight:700;color:#3BC0D5;letter-spacing:0.01em}' +
    '[data-hero-title]>span:nth-child(2){font-size:clamp(36px,7vw,84px)}' +
    '[data-hero-title]>span:nth-child(3){font-size:clamp(22px,3.2vw,36px);font-weight:700}' +
    '[data-hero-title]>span:nth-child(2){animation-delay:160ms}' +
    '[data-hero-title]>span:nth-child(3){animation-delay:320ms}' +
    '[data-hero-title][data-out]>span{animation:ges-title-out 700ms cubic-bezier(0.7,0,0.84,0) forwards}' +
    '[data-hero-title][data-out]>span:nth-child(2){animation-delay:90ms}' +
    '[data-hero-title][data-out]>span:nth-child(3){animation-delay:180ms}' +
    '@keyframes ges-title-in{from{transform:translateX(-14%);clip-path:inset(-20% 100% -20% 0)}' +
      'to{transform:none;clip-path:inset(-20% 0 -20% 0)}}' +
    '@keyframes ges-title-out{from{transform:none;clip-path:inset(-20% 0 -20% 0)}' +
      'to{transform:translateX(10%);clip-path:inset(-20% 0 -20% 100%)}}' +
    '@keyframes ges-hero-fade{from{opacity:0;transform:translateY(36px)}to{opacity:1;transform:none}}' +
    'html[data-hero-go]:not([data-hero-done]) ' + COLLAGE + '{animation:ges-hero-fade 1100ms cubic-bezier(0.16,1,0.3,1) 250ms backwards!important}' +
    '@keyframes ges-hero-rise{' +
      // starts a full height below its slot and fully clipped, so nothing shows before it rises
      'from{transform:translateY(100%);clip-path:inset(-40% -12% 100% -12%)}' +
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
    if (clear >= 3) { clearInterval(poll); title(); }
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

  function title() {
    var hero = document.querySelector('[data-screen-label="Hero"]');
    if (!hero) { go(); return; }
    var card = document.createElement('div');
    card.setAttribute('data-hero-title', '');
    card.setAttribute('aria-hidden', 'true');
    ['Structured', 'Project-Based Learning', 'for Grades 4–8'].forEach(function (t) {
      var l = document.createElement('span'); l.textContent = t; card.appendChild(l);
    });
    hero.appendChild(card);
    var leaving = false;
    function leave() {
      if (leaving) return; leaving = true;
      removeEventListener('scroll', onScroll); removeEventListener('keydown', leave);
      card.setAttribute('data-out', '');
      // the hero's content starts rising as the title's last line wipes away
      setTimeout(go, 650);
      setTimeout(function () { if (card.parentNode) card.parentNode.removeChild(card); }, 1000);
    }
    function onScroll() { if (window.scrollY > 40) leave(); }
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('keydown', leave);
    setTimeout(leave, 1300 + HOLD);
  }
})();
