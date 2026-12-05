// Home page "The Gap" section, added by tools/build-from-design.py: when the section scrolls into view, the
// question slides into view line by line: each word rises out of its own mask, the lines one after another,
// then the caption under it fades up. The design's own text stays in place (transparent, so screen readers and
// the layout keep it); the motion is drawn by an overlay with the same words, so the lines wrap identically.
(function () {
  if (window.__gesGapSlide) return; window.__gesGapSlide = true;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  var Q = '[data-screen-label="The Gap"] blockquote';
  var EASE = 'cubic-bezier(0.16,1,0.3,1)';
  var css = document.createElement('style');
  css.textContent =
    Q + '{position:relative}' +
    // hide the design's text and caption until the reveal has run (only while this script runs)
    'html:not([data-gap-done]) ' + Q + '{color:transparent!important}' +
    'html:not([data-gap-done]) [data-screen-label="The Gap"] figcaption{opacity:0;transform:translateY(12px)}' +
    '[data-screen-label="The Gap"] figcaption{transition:opacity 700ms ease,transform 900ms ' + EASE + '}' +
    'html[data-gap-shown] [data-screen-label="The Gap"] figcaption{opacity:1!important;transform:none!important}' +
    '[data-gap-overlay]{position:absolute;inset:0;color:#FFFFFF;pointer-events:none;text-wrap:inherit}' +
    // each word's mask: padding gives the italic overhang and descenders room, and the matching negative margin
    // keeps the word's footprint exactly that of plain text
    '[data-gap-w]{display:inline-block;overflow:hidden;vertical-align:top;padding:0.08em 0.14em 0.16em 0;margin:-0.08em -0.14em -0.16em 0}' +
    '[data-gap-w]>span{display:inline-block;transform:translateY(115%) rotate(4deg);transform-origin:0 100%;' +
      'transition:transform 900ms ' + EASE + '}' +
    '[data-gap-overlay][data-in] [data-gap-w]>span{transform:none}';
  (document.head || document.documentElement).appendChild(css);

  var started = false;
  function run(bq) {
    var root = document.documentElement;
    var ov = document.createElement('span');
    ov.setAttribute('data-gap-overlay', '');
    ov.setAttribute('aria-hidden', 'true');
    var words = bq.textContent.split(/(\s+)/);
    var boxes = [];
    words.forEach(function (w) {
      if (!w) return;
      if (/^\s+$/.test(w)) { ov.appendChild(document.createTextNode(w)); return; }
      var box = document.createElement('span');
      box.setAttribute('data-gap-w', '');
      var inner = document.createElement('span');
      inner.textContent = w;
      box.appendChild(inner);
      ov.appendChild(box);
      boxes.push(box);
    });
    bq.appendChild(ov);
    // stagger: each line follows the one above it, and the words within a line follow each other closely
    var line = -1, lastTop = null, k = 0, end = 0;
    boxes.forEach(function (b) {
      var top = b.offsetTop;
      if (lastTop === null || top > lastTop + 2) { line++; k = 0; lastTop = top; }
      var d = line * 160 + k++ * 45;
      b.firstChild.style.transitionDelay = d + 'ms';
      end = Math.max(end, d);
    });
    void ov.offsetWidth;
    ov.setAttribute('data-in', '');
    setTimeout(function () { root.setAttribute('data-gap-shown', ''); }, end + 350);
    // once everything has landed, hand back to the design's own text
    setTimeout(function () {
      root.setAttribute('data-gap-shown', '');
      root.setAttribute('data-gap-done', '');
      if (ov.parentNode) ov.parentNode.removeChild(ov);
    }, end + 1100);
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
