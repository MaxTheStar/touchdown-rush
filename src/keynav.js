// ============================================================
// TOUCHDOWN FUN — keynav.js: ⌨️ KEYBOARD REACHES EVERYTHING (Round 31, pick ⑥)  window.TDKeyNav
// ------------------------------------------------------------
// A keyboard player could play a down but got STUCK on the scouting card (it switches the game's keys off, and nothing else listened), could not open the Season
// or the Shop, and could reach only two of the five 4th-down choices. Now:
//   In any pop-up     ARROWS (or TAB / SHIFT+TAB) move the gold highlight · ENTER or SPACE presses it (it starts on the main button) · ESC closes it
//                     (on a slider, LEFT / RIGHT move it)
//   On the front screen and during a game   TAB / SHIFT+TAB highlight the on-screen buttons · ENTER presses the highlighted one · ESC lets go
//   4th down          1 play · 2 kick/punt (as before) · 3 fake · 4 QB sneak · 5 take a safety        After a touchdown   1 kick · 2 go for two (as before) · 3 celebrate
//   Onside question   1 try it · 2 kick off normally
// ⚠️ THE EXISTING KEYS KEEP THEIR JOBS: SPACE still snaps, starts and continues unless you have highlighted a button with TAB; the arrows still move your player
// whenever no pop-up is open. ⚠️ Typing in a text box (a player's name, a save code) is never touched. ⚠️ It reuses the controller's own highlight and press code
// (`TDPad.ui`), so a key does exactly what a finger or the pad does. Nothing is saved.
// ============================================================
(function () {
  'use strict';
  const td = () => window.__td || null;
  const ui = () => (window.TDPad && TDPad.ui) || null;
  let seenState = '';
  const typing = t => !!t && (t.isContentEditable || (/^(TEXTAREA|SELECT)$/.test(t.tagName)) || (t.tagName === 'INPUT' && t.type !== 'range'));

  function onKey(e) {
    const u = ui(), t = td(); if (!u || !t || !t.G || e.ctrlKey || e.metaKey || e.altKey || typing(e.target)) return;
    const G = t.G, k = e.key;
    const take = () => { e.preventDefault(); e.stopPropagation(); };
    if (G.state !== seenState) { u.clearField(); seenState = G.state; }       // the play moved on: no leftover highlight
    if (u.visible('jb-over')) return;                                         // the timing moment has its own SPACE
    const ov = u.topOverlay();
    if (ov) {
      const f = u.focused(), slider = f && f.type === 'range' && ov.contains(f);
      if (slider && (k === 'ArrowLeft' || k === 'ArrowRight')) { take(); u.adjustRange(f, k === 'ArrowLeft' ? -10 : 10); return; }
      if (k === 'ArrowRight' || k === 'ArrowDown' || (k === 'Tab' && !e.shiftKey)) { take(); u.overlayStep(ov, f && ov.contains(f) ? 1 : 0); return; }
      if (k === 'ArrowLeft' || k === 'ArrowUp' || (k === 'Tab' && e.shiftKey)) { take(); u.overlayStep(ov, f && ov.contains(f) ? -1 : 0); return; }
      if (k === 'Enter' || k === ' ') { take(); if (!e.repeat) u.overlayPress(ov); return; }
      if (k === 'Escape') { take(); u.overlayClose(ov); return; }
      return;
    }
    u.clearFocus();                       // no pop-up is open: drop the pop-up highlight (a closed card can keep its gold ring)
    const num = (map) => { const id = map[k]; if (id && u.visible(id)) { take(); if (!e.repeat) u.press(id); return true; } return false; };
    if (u.visible('onside-panel') && num({ '1': 'btn-onside', '2': 'btn-kickoff' })) return;
    if (G.state === 'decision' && num({ '3': 'btn-fake', '4': 'btn-sneak4', '5': 'btn-safety' })) return;
    if (G.state === 'patdecision' && num({ '3': 'btn-celeb' })) return;
    if (k === 'Tab') { take(); u.stepField(e.shiftKey ? -1 : 1, 0); return; }
    if (u.fieldFocused()) {
      if (k === 'Enter' || (k === ' ' && G.state === 'menu')) { take(); if (!e.repeat) u.pressField(); return; }
      if (k === 'Escape') { take(); u.clearField(); return; }
    }
  }
  window.addEventListener('keydown', onKey, true);
  // a real finger or mouse takes the highlight away
  window.addEventListener('pointerdown', e => { if (e.isTrusted) { const u = ui(); if (u) u.clearField(); } }, true);
  window.TDKeyNav = { onKey };
})();
