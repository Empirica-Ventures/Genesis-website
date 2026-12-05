// Home page "Schools who trusted us" strip, added by tools/build-from-design.py: hovering a logo pops it
// up and grows a card around it with the school's name and city. The strip itself is the design's own
// (it already pauses while the mouse is over it). The card floats in a fixed layer above the page, so the
// strip's overflow:hidden never clips it, and it is never part of the design's React tree.
(function () {
  if (window.__gesSchoolCards) return; window.__gesSchoolCards = true;

  // City per school, keyed by the logo's alt text without " logo". Anything not listed shows DEFAULT_CITY.
  var DEFAULT_CITY = 'Karachi';
  var CITY = {};

  var css = document.createElement('style');
  css.textContent =
    '[data-school-card]{position:fixed;z-index:1001;left:0;top:0;pointer-events:none;box-sizing:border-box;' +
      'display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px 16px 16px;border-radius:22px;' +
      'background:linear-gradient(180deg,#FFFFFF 0%,#F5FAFA 100%);border:1px solid rgba(15,107,102,0.14);' +
      'box-shadow:0 1px 0 rgba(255,255,255,0.9) inset,0 2px 6px rgba(20,40,40,0.06),0 26px 50px -20px rgba(15,107,102,0.45);' +
      'opacity:0;transform:scale(0.86);transform-origin:50% 30%;' +
      'transition:opacity 180ms ease,transform 420ms cubic-bezier(0.34,1.56,0.64,1)}' +
    '[data-school-card][data-on]{opacity:1;transform:scale(1)}' +
    '[data-school-card] img{display:block;object-fit:contain;mix-blend-mode:multiply;transform:scale(0.94);transition:transform 520ms cubic-bezier(0.34,1.56,0.64,1) 60ms}' +
    '[data-school-card][data-on] img{transform:scale(1.06)}' +
    '[data-school-card] [data-sc-name]{font:700 16px/1.3 var(--font-sans,Lato,sans-serif);color:#141616;text-align:center;max-width:100%;text-wrap:balance}' +
    '[data-school-card] [data-sc-city]{display:flex;align-items:center;gap:5px;font:700 13px/1 var(--font-sans,Lato,sans-serif);color:#0F6B66;letter-spacing:0.02em}' +
    '[data-school-card] [data-sc-text]{display:flex;flex-direction:column;align-items:center;gap:6px;opacity:0;transform:translateY(-6px);transition:opacity 220ms ease 90ms,transform 320ms cubic-bezier(0.22,1,0.36,1) 90ms}' +
    '[data-school-card][data-on] [data-sc-text]{opacity:1;transform:none}' +
    '@media (prefers-reduced-motion: reduce){[data-school-card],[data-school-card] *{transition:opacity 150ms ease!important;transform:none!important}}';
  (document.head || document.documentElement).appendChild(css);

  var card, img, nameEl, cityEl, current = null, hideT;
  function build() {
    card = document.createElement('div');
    card.setAttribute('data-school-card', '');
    card.setAttribute('aria-hidden', 'true');
    img = document.createElement('img');
    img.alt = '';
    var text = document.createElement('div');
    text.setAttribute('data-sc-text', '');
    nameEl = document.createElement('div');
    nameEl.setAttribute('data-sc-name', '');
    cityEl = document.createElement('div');
    cityEl.setAttribute('data-sc-city', '');
    text.appendChild(nameEl);
    text.appendChild(cityEl);
    card.appendChild(img);
    card.appendChild(text);
    document.body.appendChild(card);
  }
  function pin() {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '13'); svg.setAttribute('height', '13'); svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'currentColor'); svg.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(ns, 'path');
    p.setAttribute('d', 'M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z');
    svg.appendChild(p);
    return svg;
  }
  // the strip shows each logo twice for a seamless loop; the copies have empty alt, so look the name up by src
  function schoolName(logo) {
    var alt = logo.getAttribute('alt') || '';
    if (!alt) {
      var src = logo.getAttribute('src');
      var twin = Array.prototype.find.call(logo.closest('[data-marquee-track]').querySelectorAll('img'), function (im) {
        return im.getAttribute('src') === src && im.getAttribute('alt');
      });
      alt = twin ? twin.getAttribute('alt') : '';
    }
    return alt.replace(/\s+logo$/i, '');
  }
  function show(logo) {
    var name = schoolName(logo);
    if (!name) return;
    if (!card) build();
    clearTimeout(hideT);
    current = logo;
    var r = logo.getBoundingClientRect();
    var W = Math.min(window.innerWidth - 24, Math.max(r.width + 32, 280));
    img.src = logo.currentSrc || logo.src;
    img.style.width = r.width + 'px';
    img.style.height = r.height + 'px';
    nameEl.textContent = name;
    cityEl.textContent = '';
    cityEl.appendChild(pin());
    cityEl.appendChild(document.createTextNode(CITY[name] || DEFAULT_CITY));
    card.style.width = W + 'px';
    var left = Math.max(12, Math.min(window.innerWidth - W - 12, r.left + r.width / 2 - W / 2));
    card.style.left = left + 'px';
    card.style.top = (r.top - 14) + 'px';
    if (!card.hasAttribute('data-on')) {
      void card.offsetWidth; // start the grow animation from the closed state
      card.setAttribute('data-on', '');
    }
  }
  function hide() {
    current = null;
    if (card) card.removeAttribute('data-on');
  }

  document.addEventListener('pointerover', function (e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    var logo = e.target.closest && e.target.closest('[data-marquee-track] img');
    if (logo && logo !== current) show(logo);
  });
  document.addEventListener('pointerout', function (e) {
    var logo = e.target.closest && e.target.closest('[data-marquee-track] img');
    if (!logo || logo !== current) return;
    if (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('[data-marquee-track] img')) return;
    hideT = setTimeout(hide, 60);
  });
  // a fixed card would drift away from its logo on scroll or resize: close it
  addEventListener('scroll', hide, { passive: true });
  addEventListener('resize', hide);
  document.addEventListener('pointerdown', hide, true); // dragging the strip
})();
