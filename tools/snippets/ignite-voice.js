// Genesis Ignite voice control (window.__gesIgniteVoice): a microphone button that listens with the browser's own
// speech recognition (Chrome / Edge; the audio goes to the browser maker's servers) and moves the deck.
// 1. Commands, from anywhere: "next slide", "previous slide", "go to four corners", "section five", "start the break",
//    "we're back", "close this", "stop listening".
// 2. Topic following, only ever to the NEXT tab: a lead-in ("now", "let's", "moving on"...) and that tab's topic in
//    the same sentence, so a passing mention of a topic doesn't move the slides.
// Off until the button is pressed; the arrow keys keep working. The button isn't shown if the browser can't listen.
(function () {
  if (window.__gesIgniteVoice) return;
  window.__gesIgniteVoice = 1;
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return;

  // what each tab is called when spoken (first entry is the one shown on screen)
  var TOPICS = {
    top: ['welcome', 'first slide', 'the start', 'agenda'],
    objectives: ['learning objectives', 'objectives', 'by the end of today', 'goals'],
    s01: ['best class'],
    s02: ['pbl or not', 'is it pbl', 'scenario', 'scenarios'],
    s03: ['components', 'seven components', '7 components'],
    s04: ['four corners', '4 corners'],
    'break': ['tea break', 'break time', 'take a break', 'short break'],
    s05: ['subject mapping'],
    s06: ['grow with genesis', 'prophetic', 'pedagogy'],
    s07: ['21st century skills', 'twenty first century skills', 'century skills'],
    s08: ['skills in action', 'assessment'],
    s09: ['role play', 'roleplay', 'walkthrough', 'walk through'],
    s10: ['debrief', 'closing', 'wrap up']
  };
  var LEAD = /\b(now|lets|let us|moving on|move on|moving to|move to|next|we will|well now|turn to|time for|welcome to|shall we|coming to|come to)\b/;
  var NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };

  function norm(s) {
    return ' ' + String(s).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9 ]+/g, ' ')
      .replace(/\bp b l\b/g, 'pbl').replace(/\s+/g, ' ').trim() + ' ';
  }
  function has(t, phrase) { return t.indexOf(' ' + phrase + ' ') > -1; }
  function names(t, id) { return (TOPICS[id] || []).some(function (p) { return has(t, p); }); }

  // what a sentence asks for, given the tabs' ids and the one on screen: null, or {do:..., i:...}
  function understand(heard, ids, cur) {
    var t = norm(heard), m, i;
    if (/ (stop listening|stop voice|mic off|microphone off) /.test(t)) return { does: 'stop' };
    if (/ (close this|close the card|close the window|close it) /.test(t)) return { does: 'close' };
    if (/ (were back|we are back|everyone is back) /.test(t)) return { does: 'back' };
    if (/ (start|begin) (the )?(break|timer|break timer) /.test(t)) return { does: 'break' };
    if (/ next (slide|section|page) /.test(t)) return { does: 'go', i: cur + 1 };
    if (/ (previous|last) (slide|section|page) | go back( a| one)?( slide| section)? $/.test(t) && !/ (the|in the|from the) last (slide|section|page) /.test(t)) return { does: 'go', i: cur - 1 };
    if ((m = t.match(/ (?:go to|open|jump to|back to|show) (?:the )?section (\w+) /) || t.match(/^ section (\w+) $/))) {
      var n = NUM[m[1]] || parseInt(m[1], 10);
      i = ids.indexOf('s' + (n < 10 ? '0' : '') + n);
      if (i > -1) return { does: 'go', i: i };
    }
    if (/ (go to|jump to|back to|take me to|show me) /.test(t)) {
      for (i = 0; i < ids.length; i++) if (names(t, ids[i])) return { does: 'go', i: i };
    }
    // topic following: a lead-in plus the next tab's topic
    var next = ids[cur + 1];
    if (next && LEAD.test(t) && names(t, next)) return { does: 'go', i: cur + 1, followed: true };
    return null;
  }
  window.__gesVoiceUnderstand = understand;

  var css = [
    '.ig-voice{position:fixed;left:clamp(12px,2vw,24px);bottom:clamp(12px,2vh,20px);z-index:4100;display:flex;align-items:center;gap:10px;font-family:var(--font-sans,Lato,sans-serif)}',
    '.ig-voice button{all:unset;cursor:pointer;display:flex;align-items:center;gap:10px;height:54px;padding:0 20px;box-sizing:border-box;border-radius:999px;background:#FFFFFF;color:#0F6B66;border:1px solid rgba(15,107,102,.3);font-size:14px;font-weight:900;box-shadow:0 18px 40px -22px rgba(15,107,102,.8)}',
    '.ig-voice button:focus-visible{outline:2px solid #3BC0D5;outline-offset:2px}',
    '.ig-voice svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.ig-voice.on button{background:#F16356;border-color:#F16356;color:#FFFFFF}',
    '.ig-voice i{display:none;width:9px;height:9px;border-radius:50%;background:#FFFFFF}.ig-voice.on i{display:block;animation:ig-vp 1.2s ease-in-out infinite}',
    '@keyframes ig-vp{50%{transform:scale(1.7);opacity:.5}}',
    '.ig-voice span.say{max-width:min(46vw,460px);padding:9px 16px;border-radius:999px;background:#062C2A;color:#FFFFFF;font-size:13px;font-weight:700;opacity:0;transform:translateY(6px);transition:opacity 250ms ease,transform 250ms ease;pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.ig-voice span.say.show{opacity:1;transform:none}',
    '@media (max-width:760px){.ig-voice{bottom:72px}.ig-voice b{display:none}.ig-voice button{padding:0 17px}}',
    '@media (prefers-reduced-motion:reduce){.ig-voice.on i{animation:none}.ig-voice span.say{transition:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  var box, btn, bubble, rec = null, on = false, hide = null, last = 0, restart = null;

  function say(text, ms) {
    bubble.textContent = text; bubble.classList.add('show');
    clearTimeout(hide); hide = setTimeout(function () { bubble.classList.remove('show'); }, ms || 2200);
  }
  function key(k) { document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })); }
  function popup() { return (window.__gesZoomOpen && window.__gesZoomOpen()) || window.__gesWtOpen; }

  function act(a, heard) {
    var deck = window.__gesDeck, now = Date.now();
    if (!deck) return;
    if (a.does === 'stop') { turn(false); say('Voice off'); return; }
    // one move per breath: a sentence heard twice doesn't skip a slide
    if (now - last < 2500) return;
    var timer = document.querySelector('.ig-timer'), showing = timer && timer.style.display !== 'none';
    // ends the break (running, minimised or over) and moves on, like the button on the "you're late" screen
    if (a.does === 'back') { if (timer) { deck.back(); last = now; say('Break ended'); } return; }
    if (a.does === 'close') { if (popup()) { key('Escape'); last = now; say('Closed'); } return; }
    if (showing) return;
    if (a.does === 'break') {
      var s = document.querySelector('[data-ig-break-start]');
      if (s) { last = now; if (popup()) key('Escape'); s.click(); say('Break timer started'); }
      return;
    }
    if (a.does === 'go') {
      var ids = deck.ids();
      if (a.i < 0 || a.i >= ids.length || a.i === deck.index()) return;
      last = now;
      if (popup()) key('Escape');
      deck.go(a.i, a.i > deck.index() ? 1 : -1);
      say((a.followed ? 'Following you: ' : 'Heard “' + heard.trim() + '” → ') + deck.title(a.i), 2600);
    }
  }

  function listen() {
    rec = new SR();
    rec.lang = 'en-PK'; rec.continuous = true; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onresult = function (e) {
      if (!on || !window.__gesDeck) return;
      for (var r = e.resultIndex; r < e.results.length; r++) {
        if (!e.results[r].isFinal) continue;
        var heard = e.results[r][0].transcript, a = understand(heard, window.__gesDeck.ids(), window.__gesDeck.index());
        if (a) act(a, heard);
      }
    };
    rec.onerror = function (e) {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { turn(false); say('Microphone is blocked: allow it in the browser', 5000); }
      else if (e.error === 'audio-capture') { turn(false); say('No microphone found', 5000); }
      else if (e.error === 'network') say('Voice needs an internet connection', 4000);
    };
    // the browser stops listening after a while or a silence: start again until the button is pressed
    rec.onend = function () { if (on) restart = setTimeout(function () { if (on) try { rec.start(); } catch (x) { listen(); } }, 400); };
    try { rec.start(); } catch (x) { /* already starting */ }
  }

  function turn(v) {
    on = v; clearTimeout(restart);
    box.classList.toggle('on', v);
    btn.setAttribute('aria-pressed', String(v));
    btn.querySelector('b').textContent = v ? 'Listening' : 'Voice control';
    if (v) listen(); else if (rec) { try { rec.abort(); } catch (x) { /* not running */ } rec = null; }
  }

  function build() {
    if (box || !document.body) return;
    box = document.createElement('div'); box.className = 'ig-voice';
    box.innerHTML = '<button type="button" aria-pressed="false" aria-label="Voice control"><i aria-hidden="true"></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/></svg><b>Voice control</b></button><span class="say" role="status"></span>';
    document.body.appendChild(box);
    btn = box.querySelector('button'); bubble = box.querySelector('.say');
    btn.addEventListener('click', function () { turn(!on); btn.blur(); });
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
