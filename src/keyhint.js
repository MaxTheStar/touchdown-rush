// ============================================================
// TOUCHDOWN FUN — keyhint.js: ⌨️ WHY THAT KEY DID NOTHING (Round 31, pick ⑤)  window.TDKeyHint
// ------------------------------------------------------------
// Every key and controller button works, but most only work at ONE moment (a dive needs a stretch short with a tackler closing, a slide needs the quarterback
// past the line). The on-screen BUTTON hides itself when it cannot act, so a finger never notices; a KEY just did nothing, and looked broken. Now a press that
// cannot act says why, in one short line above the controls, for 1.6 seconds, at most once per 2.5s for the same action. ⚠️ ONLY WORDS: it changes no rule, never
// blocks a key and never covers a button (it ignores the pointer). main.js asks `show()` only after the game's own "can this happen now?" test said no.
// ============================================================
(function () {
  'use strict';
  const WHY = {
    dive: '🤸 DIVE works when you are a step short of the line and a tackler is closing',
    slide: '🛝 SLIDE works after the quarterback runs past the line',
    pump: '🧢 PUMP FAKE works while the quarterback can still throw and the rush is not on him',
    pitch: '🔄 PITCH works past the line with a teammate beside or behind you',
    throwaway: '🧤 THROW AWAY works while a rusher is on your quarterback',
    move: '💨 BREAK TACKLE works when a tackler is close to your runner (once a play)'
  };
  let bar = null, timer = 0; const last = {};
  function show(name) {
    const msg = WHY[name]; if (!msg || !document.body) return false;
    const now = performance.now(); if (last[name] && now - last[name] < 2500) return false;
    last[name] = now;
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'key-hint';
      bar.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 236px);z-index:30;max-width:min(88vw,420px);padding:7px 12px;border-radius:14px;background:rgba(8,14,30,.9);border:2px solid #ffd60a;color:#fff;font:800 12px/16px Arial;text-align:center;pointer-events:none';
      document.body.appendChild(bar);
    }
    bar.textContent = msg; bar.style.display = 'block';
    clearTimeout(timer); timer = setTimeout(() => { if (bar) bar.style.display = 'none'; }, 1600);
    return true;
  }
  window.TDKeyHint = { show, WHY, _hide: () => { if (bar) bar.style.display = 'none'; } };

  // 🖐️ WHAT ARE YOU PLAYING WITH? (Round 31, pick ⑧) 'touch' | 'keys' | 'pad': whatever was used last, so a hint never says "Press SPACE" to a phone. A controller
  // is known from body.padmode (gamepad.js sets it and takes it off); a real key or mouse means 'keys', a finger means 'touch'. Test events are ignored.
  const finger = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || 'ontouchstart' in window;
  let last2 = finger ? 'touch' : 'keys';
  const changed = () => document.dispatchEvent(new Event('tdinput'));
  const use = m => { if (m !== last2) { last2 = m; changed(); } };
  window.addEventListener('keydown', e => { if (e.isTrusted && !/^(Shift|Control|Alt|Meta)$/.test(e.key)) use('keys'); }, true);
  window.addEventListener('pointerdown', e => { if (e.isTrusted) use(e.pointerType === 'mouse' ? 'keys' : 'touch'); }, true);
  const mode = () => (document.body && document.body.classList.contains('padmode')) ? 'pad' : last2;
  window.TDInput = { mode, pick: (touch, keys, pad) => ({ touch, keys, pad })[mode()] };
})();
