// Genesis Ignite, Section 09 (window.__gesIgniteWalkthrough): the program document, redesigned as native content
// ([data-ig-wt]) under the role-play steps. The section scrolls (data-ig-scroll, see ignite-deck.js); a sticky
// chapter bar jumps to each part and marks the one on screen. Styles for the whole block live here.
(function () {
  if (window.__gesIgniteWalkthrough) return;
  window.__gesIgniteWalkthrough = 1;
  var T = '#0F6B66', B = '#3BC0D5', C = '#F16356';
  var css = [
    '.wt{display:flex;flex-direction:column;gap:clamp(20px,3vw,32px);color:#1C2B2A;font-size:17px;line-height:1.65;text-align:left}',
    '.wt p{margin:0 0 12px}.wt p:last-child{margin-bottom:0}.wt ul,.wt ol{margin:0;padding:0;list-style:none}',
    '.wt-nav{position:sticky;top:calc(-1 * clamp(48px,7vh,72px));z-index:20;display:flex;gap:8px;overflow-x:auto;padding:12px 2px;background:#FFFFFF;border-bottom:1px solid rgba(15,107,102,.14);scrollbar-width:none}',
    '.wt-nav button{all:unset;flex:none;cursor:pointer;padding:9px 15px;border-radius:999px;font:900 13px/1.1 var(--font-sans,Lato,sans-serif);color:' + T + ';background:rgba(59,192,213,.14);transition:background-color 200ms ease,color 200ms ease}',
    '.wt-nav button:hover{background:rgba(59,192,213,.3)}.wt-nav button[aria-current="true"]{background:' + T + ';color:#FFFFFF}',
    '.wt-nav button:focus-visible{outline:2px solid ' + B + ';outline-offset:2px}',
    '.wt-block{box-sizing:border-box;padding:clamp(22px,3.4vw,44px);border-radius:28px;background:#FFFFFF;border:1px solid rgba(15,107,102,.16);box-shadow:0 24px 50px -40px rgba(15,107,102,.6);min-width:0}',
    '.wt-tint{background:#EAF7FA;border-color:rgba(59,192,213,.35)}',
    '.wt-teal{background:linear-gradient(150deg,#13807A,' + T + ' 45%,#0A4E4B);border-color:transparent;color:#FFFFFF}',
    '.wt-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:24px 44px;align-items:start;margin-bottom:12px}',
    'article.wt-2{margin-bottom:0}',
    '.wt-3{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:14px;margin:8px 0 24px}',
    '.wt-h h3{margin:0 0 16px;font-size:clamp(28px,3.4vw,40px);line-height:1.12;font-weight:900;letter-spacing:-.025em;color:#101A19}',
    '.wt-h h3 em{font-style:normal;color:' + B + '}.wt-on h3{color:#FFFFFF}.wt-on h3 em{color:#8FE0EE}',
    '.wt h5{margin:18px 0 10px;font-size:19px;font-weight:900;line-height:1.3;color:' + T + '}.wt h5:first-child{margin-top:0}',
    '.wt h5.wt-coral{color:#D9473C}.wt-teal h5{color:#FFFFFF}',
    '.wt-must{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:14px;margin:18px 0 !important}',
    '.wt-must li{--a:' + T + ';display:flex;flex-direction:column;gap:8px;padding:20px 18px;border-radius:20px;border:1px solid var(--a);border-top:6px solid var(--a);font-size:15px;line-height:1.5}',
    '.wt-must li.wt-c1{--a:' + C + '}.wt-must li.wt-c3{--a:' + B + '}',
    '.wt-must b{display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;background:var(--a);color:#FFFFFF;font-size:17px}',
    '.wt-must strong{font-size:17px;line-height:1.25;color:' + T + '}',
    '.wt-tile,.wt-card{display:flex;flex-direction:column;gap:6px;padding:20px 22px;border-radius:20px;font-size:15px;line-height:1.55}',
    '.wt-tile{background:' + T + ';color:#FFFFFF}.wt-tile strong{font-size:20px;line-height:1.25}',
    '.wt-card{--a:' + T + ';background:#FFFFFF;border:1px solid rgba(15,107,102,.18);border-left:6px solid var(--a)}.wt-card strong{font-size:18px;line-height:1.3;color:' + T + '}',
    '.wt-card.wt-c1{--a:' + C + '}.wt-card.wt-c3{--a:' + B + '}',
    '.wt-rules>div{padding:14px 0 0;border-top:3px solid ' + B + ';font-size:15px}.wt-rules strong{color:' + T + '}',
    '.wt-banner{margin:20px 0 0 !important;padding:24px clamp(18px,3vw,40px);border-radius:20px;background:' + T + ';color:#FFFFFF;font-size:clamp(19px,2.1vw,25px);font-weight:900;line-height:1.45;text-align:center}',
    '.wt-team{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px}',
    '.wt-person{grid-column:span 2;display:grid;grid-template-columns:76px minmax(0,1fr);gap:14px;align-content:start;padding:18px;border-radius:22px;border:1px solid rgba(15,107,102,.22);min-width:0}',
    '.wt-person.wt-lead{grid-column:span 3;background:' + T + ';border-color:transparent;color:#FFFFFF}',
    '.wt-face{width:76px;height:76px;border-radius:18px;overflow:hidden;background:radial-gradient(circle at 80% 70%,' + B + ',#0A4E4B 75%)}',
    '.wt-face img{width:100%;height:auto;display:block;transform:scale(1.5);transform-origin:57% 22%}',
    '.wt-person small{display:block;font-size:12px;font-weight:900;line-height:1.3}.wt-person strong{display:block;font-size:18px;line-height:1.25;margin:2px 0 6px}',
    '.wt-pill{display:inline-block;padding:2px 10px;border-radius:999px;background:#D5EEF2;color:' + T + ';font-size:12px;font-weight:900;line-height:1.6}',
    '.wt-person ul{grid-column:1/-1;list-style:disc !important;padding-left:18px !important;font-size:14px;line-height:1.55}.wt-person li::marker{color:' + B + '}',
    '.wt-formula h3{margin:0;font-size:clamp(52px,8vw,108px);font-weight:900;line-height:1;letter-spacing:-.04em}',
    '.wt-sub{font-size:clamp(19px,2.2vw,26px);font-weight:900;margin:10px 0 22px !important}',
    '.wt-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px}',
    '.wt-facts>div{padding:14px 18px;border-radius:16px;background:#FFFFFF;color:#1C2B2A;font-size:16px}.wt-facts strong{display:block;color:' + T + '}.wt-facts .wt-wide{grid-column:1/-1}',
    '.wt-checks li{display:flex;gap:10px;align-items:flex-start;margin-bottom:10px}',
    '.wt-box{display:inline-block;flex:none;width:17px;height:17px;border:2px solid ' + T + ';border-radius:4px;vertical-align:-3px;background:#FFFFFF}.wt-checks .wt-box{margin-top:5px}',
    '.wt-stagehead{display:flex;flex-direction:column;gap:2px;margin:0 0 20px;padding-left:18px;border-left:8px solid ' + B + '}',
    '.wt-stagehead span{font-size:clamp(22px,2.4vw,30px);font-weight:900;color:#101A19;line-height:1.1}',
    '.wt-stagehead h4{margin:0;font-size:clamp(28px,3.6vw,46px);font-weight:900;line-height:1.1;letter-spacing:-.025em;color:' + B + '}',
    '.wt-scroll{overflow-x:auto;margin:4px 0 14px;border-radius:14px}',
    '.wt-table{width:100%;border-collapse:collapse;background:#FFFFFF;font-size:14px;line-height:1.4}',
    '.wt-table th{padding:10px 12px;background:#D5EEF2;color:' + T + ';font-weight:900;border:1px solid rgba(15,107,102,.45)}',
    '.wt-table td{height:36px;padding:8px 12px;border:1px solid rgba(15,107,102,.28)}.wt-tall td{height:120px}',
    '.wt-first td:first-child{font-weight:700}.wt-center td:not(:first-child){text-align:center}',
    '.wt-lines i{display:block;height:34px;border-bottom:1.5px solid rgba(15,107,102,.35)}.wt-lines{margin-bottom:14px}',
    '.wt-blank{display:inline-block;max-width:100%;height:1em;border-bottom:1.5px solid rgba(15,107,102,.55);vertical-align:-2px}',
    '.wt-circle b{display:inline-block;margin:0 6px;padding:2px 14px;border:1.5px solid ' + T + ';border-radius:999px;color:' + T + '}.wt-circle small,.wt-small{font-size:13px;color:#51605F}',
    '.wt-video{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:18px;margin:14px 0;padding:20px 22px;border-radius:18px;background:#FDECEA;border-left:7px solid ' + C + '}',
    '.wt-video>div{display:flex;flex-direction:column;gap:4px;min-width:0}.wt-video a{color:#C53B30;font-weight:700;word-break:break-all}',
    '.wt-video figure{margin:0;text-align:center;font-size:12px;font-weight:900}.wt-video img{display:block;width:130px;height:130px;border-radius:10px}',
    '.wt-note{font-size:12.5px;font-style:italic;color:#51605F;border-top:1px solid rgba(241,99,86,.5);padding-top:10px}',
    '.wt-rulelist li{display:flex;gap:14px;align-items:center;padding:11px 0;border-bottom:1px solid rgba(15,107,102,.2)}.wt-rulelist b{font-size:24px;color:' + T + '}.wt-rulelist li:nth-child(3n+1) b{color:' + B + '}.wt-rulelist li:nth-child(3n) b{color:' + C + '}',
    '.wt-flag{display:inline-block;margin-top:12px !important;padding:8px 14px;border-radius:10px;background:#FDECEA;font-size:13px;font-weight:900;font-style:italic}',
    '.wt-safety{margin:6px 0 16px;padding:18px 22px;border-radius:18px;background:#FDECEA;text-align:center;font-style:italic}',
    '.wt-safety span{display:inline-block;margin-bottom:8px;padding:4px 16px;border-radius:8px;background:' + C + ';color:#FFFFFF;font-style:normal;font-weight:900;letter-spacing:.12em;text-transform:uppercase;font-size:13px}',
    '.wt-callout{padding:16px 20px;border-radius:14px;background:#D5EEF2;font-size:15px}',
    '.wt-pad{min-height:170px;margin:8px 0 20px;padding:14px 18px;border:1.5px solid rgba(15,107,102,.5);border-radius:14px;background:#FFFFFF;font-weight:900;color:#51605F}.wt-label{min-height:280px;text-align:center}',
    '.wt-part{padding:18px 20px;border-radius:18px;border:1px solid rgba(59,192,213,.5);background:#FFFFFF;font-size:15px}.wt-part h6{margin:0 0 12px;padding:10px 14px;border-radius:10px;background:#D5EEF2;color:' + T + ';font-size:17px;font-weight:900}',
    '.wt-frac{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.25;margin:0 4px}.wt-frac b{font-weight:700}.wt-frac b:first-child{border-bottom:1.5px solid currentColor;padding:0 4px}',
    '.wt-dots li{position:relative;padding-left:24px;margin-bottom:8px}.wt-dots li::before{content:"";position:absolute;left:2px;top:9px;width:6px;height:6px;border-radius:50%;border:3px solid ' + B + '}',
    '.wt h5.wt-step::before{content:"→ ";color:' + C + '}',
    '.wt-moral{margin:22px 0;padding:22px 0;border-top:3px solid ' + B + ';border-bottom:3px solid ' + B + '}',
    '.wt-hadith{margin:0 0 14px;padding:22px;border-radius:18px;background:#D5EEF2;border-left:8px solid ' + C + ';text-align:center}',
    '.wt-hadith p{margin:0 0 8px !important;font-size:clamp(28px,3.4vw,40px);line-height:1.9;color:' + T + ';font-family:"Noto Naskh Arabic","Amiri","Traditional Arabic",serif;font-weight:700}',
    '.wt-hadith em{display:block;font-weight:700;color:' + T + '}.wt-hadith cite{display:block;margin-top:8px;font-style:normal;font-size:13px;font-weight:900}',
    '.wt-qs{list-style:decimal !important;padding-left:22px !important;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:10px 56px}.wt-qs li::marker{font-weight:900;color:' + T + '}',
    '.wt-road{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:14px;margin-top:8px !important}',
    '.wt-road li{--a:' + B + ';display:grid;grid-template-columns:52px minmax(0,1fr);gap:2px 14px;align-items:center;padding:16px 18px;border-radius:18px;background:#FFFFFF;border:1px solid var(--a)}',
    '.wt-road li:nth-child(3n+2){--a:' + T + '}.wt-road li:nth-child(3n){--a:' + C + '}.wt-road li:last-child{grid-column:1/-1}',
    '.wt-road b{grid-row:span 2;display:flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:14px;background:var(--a);color:#FFFFFF;font-size:18px}.wt-road strong{color:' + T + ';font-size:18px}.wt-road span{font-size:15px}',
    '.wt-mcq{max-width:320px;text-align:center}.wt-mcq td{height:22px}.wt-shade{background:#000000}',
    '@media (max-width:900px){.wt-person,.wt-person.wt-lead{grid-column:span 6}}',
    '@media (min-width:901px){.wt-qs.wt-three{grid-template-columns:repeat(3,minmax(0,1fr))}}',
    '@media (max-width:760px){.wt{font-size:16px}.wt-block{padding:20px 16px;border-radius:22px}.wt-table{min-width:460px}.wt-mcq,.wt-narrow{min-width:0 !important}.wt-narrow th,.wt-narrow td{padding:8px 4px}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  function head(nav) { return nav.getBoundingClientRect().height; }
  // the part whose top is at or above the chapter bar is the current one
  function mark(sec) {
    var nav = sec.querySelector('.wt-nav'); if (!nav) return;
    var line = sec.getBoundingClientRect().top + head(nav) + 40, on = null;
    Array.prototype.forEach.call(nav.querySelectorAll('button'), function (b) {
      var t = document.getElementById(b.getAttribute('data-wt-jump'));
      if (t && t.getBoundingClientRect().top <= line) on = b;
    });
    Array.prototype.forEach.call(nav.querySelectorAll('button'), function (b) {
      var is = b === on; if (b.getAttribute('aria-current') === String(is)) return;
      b.setAttribute('aria-current', String(is));
      if (is) nav.scrollTo({ left: b.offsetLeft - nav.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-wt-jump]'); if (!b) return;
    var sec = b.closest('section'), t = document.getElementById(b.getAttribute('data-wt-jump')), nav = b.closest('.wt-nav');
    if (!sec || !t) return;
    // offsets ignore the tab's zoom-free layout shifts, so measure on screen
    var top = sec.scrollTop + t.getBoundingClientRect().top - sec.getBoundingClientRect().top - head(nav) - 12;
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    sec.scrollTo({ top: top, behavior: still ? 'auto' : 'smooth' });
  });
  var tick = 0;
  document.addEventListener('scroll', function (e) {
    var sec = e.target; if (tick || !sec || !sec.querySelector || !sec.querySelector('[data-ig-wt]')) return;
    tick = requestAnimationFrame(function () { tick = 0; mark(sec); });
  }, true);
})();
