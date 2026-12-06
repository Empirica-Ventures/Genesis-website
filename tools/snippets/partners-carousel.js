// Partners page "Genesis Ignite" glass photo carousel, added by tools/build-from-design.py (styles in
// partners-carousel.css). The strip glides from right to left without end (the photo list is rendered twice, so
// it loops seamlessly). It stops while the mouse is over it; press and drag (mouse or finger) and it follows the
// pointer, then coasts and carries on. The arrow keys move it when it has focus. Offscreen, it rests.
(function () {
  if (window.__gesCarousel) return; window.__gesCarousel = true;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var x = 0, v = 0, last = 0, hover = false, drag = null, coast = 0, nudge = 0;
  var box = null, track = null;

  function speed() { return reduce ? 0 : (innerWidth < 700 ? 30 : 42); }   // px per second
  function find() {
    if (track && track.isConnected && box.isConnected) return true;
    box = document.querySelector('[data-gc]'); track = box && box.querySelector('[data-gc-track]');
    if (!track || !track.children.length) return false;
    bind(box); return true;
  }
  function half() { return track.scrollWidth / 2; }
  function wrap() { var w = half(); if (w > 0) { while (x <= -w) x += w; while (x > 0) x -= w; } }

  function bind(el) {
    if (el.__gc) return; el.__gc = true;
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hover = false; });
    el.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x0: x, lx: e.clientX, lt: performance.now(), moved: false, v: 0 };
      coast = 0;
    });
    el.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
      if (!drag.moved) {
        // a finger moving mostly up/down is a page scroll, not a drag
        if (e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 6) { drag = null; return; }
        if (Math.abs(dx) < 5) return;
        drag.moved = true; el.setAttribute('data-drag', '');
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      }
      var now = performance.now(), dt = Math.max(1, now - drag.lt);
      drag.v = 0.8 * ((e.clientX - drag.lx) / dt * 1000) + 0.2 * drag.v;
      drag.lx = e.clientX; drag.lt = now;
      x = drag.x0 + dx; wrap(); paint();
      e.preventDefault();
    });
    function end(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.moved) { coast = Math.max(-2500, Math.min(2500, drag.v)); }
      drag = null; el.removeAttribute('data-drag');
    }
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { nudge += 320; e.preventDefault(); }
      if (e.key === 'ArrowRight') { nudge -= 320; e.preventDefault(); }
    });
  }
  function paint() { track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)'; }
  function visible() { var r = box.getBoundingClientRect(); return r.bottom > -50 && r.top < innerHeight + 50; }

  function frame(t) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
    if (!find() || document.hidden || !visible()) return;
    if (drag) return;
    if (Math.abs(coast) > 5) { x += coast * dt; coast *= Math.pow(0.04, dt); }   // glide out of a fling
    else coast = 0;
    if (nudge) { var step = nudge * Math.min(1, dt * 8); x += step; nudge -= step; if (Math.abs(nudge) < 0.5) nudge = 0; }
    if (!hover && !coast && !nudge) x -= speed() * dt;
    wrap(); paint();
  }
  requestAnimationFrame(frame);
})();
