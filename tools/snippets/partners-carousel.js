// Partners page glass photo carousels ("Genesis Ignite" and "Genesis Certification Days"), added by
// tools/build-from-design.py (styles in partners-carousel.css). Each strip glides from right to left without end
// (its photo list is rendered twice, so it loops seamlessly). It stops while the mouse is over it; press and drag
// (mouse or finger) and it follows the pointer, then coasts and carries on. The arrow keys move it when it has
// focus. Offscreen, it rests.
(function () {
  if (window.__gesCarousel) return; window.__gesCarousel = true;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var last = 0;
  // one state per carousel, keyed by its aria-label (the design's runtime can re-create the elements)
  var states = {};

  function speed() { return reduce ? 0 : (innerWidth < 700 ? 30 : 42); }   // px per second

  function stateFor(box) {
    var key = box.getAttribute('aria-label') || 'gc';
    var s = states[key] || (states[key] = { x: 0, hover: false, drag: null, coast: 0, nudge: 0 });
    s.box = box; s.track = box.querySelector('[data-gc-track]');
    if (!box.__gc) { box.__gc = true; bind(s); }
    return s;
  }
  function wrap(s) { var w = s.track.scrollWidth / 2; if (w > 0) { while (s.x <= -w) s.x += w; while (s.x > 0) s.x -= w; } }
  function paint(s) { s.track.style.transform = 'translate3d(' + s.x.toFixed(2) + 'px,0,0)'; }

  function bind(s) {
    var el = s.box;
    el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') s.hover = true; });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') s.hover = false; });
    el.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      s.drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x0: s.x, lx: e.clientX, lt: performance.now(), moved: false, v: 0 };
      s.coast = 0;
    });
    el.addEventListener('pointermove', function (e) {
      var d = s.drag;
      if (!d || e.pointerId !== d.id) return;
      var dx = e.clientX - d.sx, dy = e.clientY - d.sy;
      if (!d.moved) {
        // a finger moving mostly up/down is a page scroll, not a drag
        if (e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 6) { s.drag = null; return; }
        if (Math.abs(dx) < 5) return;
        d.moved = true; el.setAttribute('data-drag', '');
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      }
      var now = performance.now(), dt = Math.max(1, now - d.lt);
      d.v = 0.8 * ((e.clientX - d.lx) / dt * 1000) + 0.2 * d.v;
      d.lx = e.clientX; d.lt = now;
      s.x = d.x0 + dx; wrap(s); paint(s);
      e.preventDefault();
    });
    function end(e) {
      if (!s.drag || e.pointerId !== s.drag.id) return;
      if (s.drag.moved) s.coast = Math.max(-2500, Math.min(2500, s.drag.v));
      s.drag = null; el.removeAttribute('data-drag');
    }
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('dragstart', function (e) { e.preventDefault(); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { s.nudge += 320; e.preventDefault(); }
      if (e.key === 'ArrowRight') { s.nudge -= 320; e.preventDefault(); }
    });
  }

  function step(s, dt) {
    var r = s.box.getBoundingClientRect();
    if (!s.track || !s.track.children.length || r.bottom < -50 || r.top > innerHeight + 50 || s.drag) return;
    if (Math.abs(s.coast) > 5) { s.x += s.coast * dt; s.coast *= Math.pow(0.04, dt); }   // glide out of a fling
    else s.coast = 0;
    if (s.nudge) { var n = s.nudge * Math.min(1, dt * 8); s.x += n; s.nudge -= n; if (Math.abs(s.nudge) < 0.5) s.nudge = 0; }
    if (!s.hover && !s.coast && !s.nudge) s.x -= speed() * dt;
    wrap(s); paint(s);
  }

  function frame(t) {
    requestAnimationFrame(frame);
    var dt = last ? Math.min(0.05, (t - last) / 1000) : 0; last = t;
    if (document.hidden) return;
    var boxes = document.querySelectorAll('[data-gc]');
    for (var i = 0; i < boxes.length; i++) step(stateFor(boxes[i]), dt);
  }
  requestAnimationFrame(frame);
})();
