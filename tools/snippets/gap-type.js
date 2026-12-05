// Home page "The Gap" section, added by tools/build-from-design.py: the question types itself in, like a query
// being typed into a search box, with a blinking caret, when the section scrolls into view; the caption under it
// fades up once the question is finished. The design's own text stays in place (transparent, so screen readers
// and the layout keep it); the typing is drawn by an overlay with the same text, so the lines wrap identically.
(function () {
  if (window.__gesGapType) return; window.__gesGapType = true;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  var Q = '[data-screen-label="The Gap"] blockquote';
  var css = document.createElement('style');
  css.textContent =
    Q + '{position:relative}' +
    // hide the design's text and caption until typing starts (only while this script runs)
    'html:not([data-gap-done]) ' + Q + '{color:transparent!important}' +
    'html:not([data-gap-done]) [data-screen-label="The Gap"] figcaption{opacity:0;transform:translateY(10px)}' +
    '[data-screen-label="The Gap"] figcaption{transition:opacity 600ms ease,transform 700ms cubic-bezier(0.22,1,0.36,1)}' +
    'html[data-gap-typed] [data-screen-label="The Gap"] figcaption{opacity:1!important;transform:none!important}' +
    '[data-gap-overlay]{position:absolute;inset:0;color:#FFFFFF;pointer-events:none;text-wrap:inherit}' +
    '[data-gap-overlay] [data-rest]{visibility:hidden}' +
    // an empty inline span (not inline-block), so it never adds a line-break opportunity mid-word
    '[data-gap-caret]{position:relative}' +
    '[data-gap-caret]::after{content:"";position:absolute;left:0.04em;top:0;width:0.07em;height:1em;border-radius:1px;' +
      'background:#FFFFFF;animation:ges-gap-blink 1s steps(1) infinite}' +
    'html[data-gap-typing] [data-gap-caret]::after{animation:none}' +
    '@keyframes ges-gap-blink{50%{opacity:0}}';
  (document.head || document.documentElement).appendChild(css);

  var started = false;
  function run(bq) {
    var text = bq.textContent;
    var ov = document.createElement('span');
    ov.setAttribute('data-gap-overlay', '');
    ov.setAttribute('aria-hidden', 'true');
    var typed = document.createElement('span');
    var caret = document.createElement('span');
    caret.setAttribute('data-gap-caret', '');
    var rest = document.createElement('span');
    rest.setAttribute('data-rest', '');
    ov.appendChild(typed); ov.appendChild(caret); ov.appendChild(rest);
    rest.textContent = text;
    bq.appendChild(ov);
    var root = document.documentElement, i = 0;
    function step() {
      if (!ov.isConnected) { finish(); return; }
      i++;
      typed.textContent = text.slice(0, i);
      rest.textContent = text.slice(i);
      if (i < text.length) {
        // a little human rhythm: quicker inside words, a beat after spaces and punctuation
        var ch = text.charAt(i - 1);
        setTimeout(step, /[,?]/.test(ch) ? 260 : ch === ' ' ? 75 : 34 + Math.random() * 30);
      } else {
        root.removeAttribute('data-gap-typing');
        root.setAttribute('data-gap-typed', '');
        // leave the caret blinking a moment, then hand back to the design's own text
        setTimeout(finish, 2200);
      }
    }
    function finish() {
      root.setAttribute('data-gap-typed', '');
      root.setAttribute('data-gap-done', '');
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    }
    root.setAttribute('data-gap-typing', '');
    setTimeout(step, 350);
  }

  // The design's runtime renders (and may re-create) the section after this script runs, so look the question
  // up afresh on each check instead of holding on to one element.
  function check() {
    if (started) return;
    var bq = document.querySelector(Q);
    if (!bq) return;
    var r = bq.getBoundingClientRect(), vh = window.innerHeight;
    if (r.height && r.top < vh * 0.8 && r.bottom > vh * 0.15) {
      started = true;
      removeEventListener('scroll', check); removeEventListener('resize', check); clearInterval(poll);
      run(bq);
    }
  }
  addEventListener('scroll', check, { passive: true });
  addEventListener('resize', check);
  var poll = setInterval(check, 400);
})();
