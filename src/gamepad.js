// ============================================================
// TOUCHDOWN FUN — gamepad.js: 🎮 CONTROLLER SUPPORT (Round 28, pick ⑧)  window.TDPad
// ------------------------------------------------------------
// Only fingers and a keyboard could play it. A Bluetooth or USB controller (the browser's standard Gamepad layout: Xbox, PlayStation, Switch Pro, most others)
// now drives the same things the on-screen buttons and keys do. It does NOT add new game rules: it only sets the SAME `touch` flags the buttons set, so
// every rule, guard and timing is exactly the one a finger would hit.
//     Left stick / D-pad   move the runner (and ← → pick a team on the front screen)
//     A  (bottom)          HIKE / snap  ·  on the front screen START  ·  on the final screen back to the menu  ·  4th down: ① PLAY 4TH DOWN
//     B  (right)           the runner's move, same as E (hurdle / juke, drives the legs on a second effort)  ·  4th down: ② kick / punt
//     X  (left)            dive for the marker  ·  4th down: ③ fake
//     Y  (top)             hand it off  ·  4th down: ④ QB sneak
//     LB / RB / RT         throw to receiver 1 / 2 / 3          LT  pitch          Back/Select  throw it away  ·  4th down: take a safety
//     L3 (stick click)     QB slide                              R3  pump fake      Start  pause / resume
// 🎮 POP-UPS (Round 29): while any pop-up is open (Season, Settings, the pause card, the scouting card, the speech and mercy cards...) the stick/D-pad moves a
//    gold highlight between its buttons (it starts on the primary one, such as LET'S PLAY), A presses the highlighted button, B closes the pop-up, Start still
//    resumes a paused game; the field gets no input meanwhile.
// ⚠️ WHAT I COULD NOT TEST: there is no controller on this computer, so this was checked against the browser's real Gamepad API with a STAND-IN pad object
//    (a fake `navigator.getGamepads()`), not a physical one. Button numbers follow the W3C "standard" mapping; an odd controller that does not report it may
//    have its buttons on different numbers. Say so plainly.
// ⚠️ NEVER BLOCKS THE FINGERS: the touch controls and keys work exactly as before; a controller only ADDS. Off with no controller plugged in (it only
//    polls once a controller has announced itself). A ⚙️ Settings switch turns it off. Nothing is saved except that switch.
// ============================================================
(function () {
  'use strict';
  const DZ = 0.4;
  const ACTION_STATES = { presnap: 1, live: 1, pass: 1, kickoff: 1, loose: 1, qbreak: 1, replay: 1, dpresnap: 1, dlive: 1, dpass: 1 };
  const td = () => window.__td || null;
  let enabled = true, running = false, prev = [], navAt = 0, hadDir = false;

  // 👥 SECOND CONTROLLER (Round 30, pick ⑤): the connected controllers in the order the browser numbers them. The FIRST is always player 1 (everything above this
  // line of the file, unchanged); the SECOND drives player 2 in TWO-PLAYER mode only. In one-player mode a second controller is simply ignored: it can never
  // drive player 1, so two pads can never fight over the same runner.
  function pads() {
    const out = [];
    try { const ps = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of ps) if (p && p.connected) out.push(p); } catch (e) {}
    return out;
  }
  function pad() { return pads()[0] || null; }
  let p2Held = false;
  function pollP2(t, p2) {
    const G = t.G, touch2 = t.touch2; if (!touch2) return;
    const on = !!(p2 && enabled && G && G.twoPlayer);
    if (!on) { if (p2Held) { touch2.left = touch2.right = touch2.up = touch2.down = false; p2Held = false; } return; }
    const ax = p2.axes[0] || 0, ay = p2.axes[1] || 0;
    const L = ax < -DZ || down(p2, 14), R = ax > DZ || down(p2, 15), U = ay < -DZ || down(p2, 12), D = ay > DZ || down(p2, 13);
    touch2.left = L; touch2.right = R && !L; touch2.up = U; touch2.down = D && !U; p2Held = L || R || U || D;
  }
  const down = (p, i) => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5));
  function edge(p, i) { const d = down(p, i); const e = d && !prev[i]; return e; }
  const visible = id => { const el = document.getElementById(id); return !!el && getComputedStyle(el).display !== 'none'; };
  const press = id => { const el = document.getElementById(id); if (el) el.dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true })); };
  const overlayOpen = () => [...document.querySelectorAll('.ov')].some(o => o.style.display === 'flex' || getComputedStyle(o).display === 'flex');

  // ---- 🎮 POP-UPS (Round 29, pick ⑧): a controller could play a drive but never open the Season screen, answer a card or close anything. While any
  // pop-up is open the stick/D-pad moves a gold highlight between its buttons, A presses the highlighted one, B closes the pop-up. The game itself gets
  // no input meanwhile (a pop-up is a pause for the fingers too). The highlight starts on the pop-up's PRIMARY button (`.yes`, e.g. LET'S PLAY) when it has one.
  const OVERLAYS = '.ov, #sp-panel, #mr-panel, #ha-panel, #sc-modal, #toss-panel, #pen-panel, #flag-panel';   // #toss-panel = the coin toss card (found by the final check: it is not an .ov, and G.state stays 'menu' under it)
  const FOCUSABLE = '.ov-btn, .st-sw, .st-op, [data-act], [data-a], [data-pred], [data-ct], .dr-mini, .dr-tab, button, .choice, .ts-btn, .ts-opt, .pn-choice, .fl-choice, input[type=range]';   // .ts-* = the coin toss card
  const isPrimary = e => e.classList.contains('yes') || e.classList.contains('go') || e.classList.contains('tour-next');
  const shown = el => { if (!el) return false; const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  function topOverlay() {
    const tour = document.querySelector('.tour-card'); if (shown(tour)) return tour;      // 🎓 the first-time tutorial card sits above everything and holds the snap: it must be answerable by pad and keys
    let best = null, bz = -1;
    document.querySelectorAll(OVERLAYS).forEach((el, i) => { if (!shown(el) || el.closest('#hud')) return; const z = (parseInt(getComputedStyle(el).zIndex, 10) || 0) * 1000 + i; if (z >= bz) { bz = z; best = el; } });
    return best;
  }
  const focusables = ov => [...ov.querySelectorAll(FOCUSABLE)].filter(e => shown(e) && !e.closest('[disabled]'));
  let focusEl = null, focusIdx = -1, navDirAt = 0, styled = false;
  function styleOnce() {
    if (styled) return; styled = true;
    const st = document.createElement('style'); st.textContent = '.pad-focus{outline:3px solid #ffd60a !important;outline-offset:2px;box-shadow:0 0 14px rgba(255,214,10,.8) !important}';
    document.head.appendChild(st);
  }
  function setFocus(el) { if (focusEl && focusEl !== el) focusEl.classList.remove('pad-focus'); focusEl = el; if (el) { styleOnce(); el.classList.add('pad-focus'); try { el.scrollIntoView({ block: 'nearest' }); } catch (e) {} } }
  function clearFocus() { if (focusEl) focusEl.classList.remove('pad-focus'); focusEl = null; focusIdx = -1; }
  function overlayStep(ov, dir) {
    const f = focusables(ov); if (!f.length) return;
    let i = f.indexOf(focusEl);
    if (i < 0) { const prim = f.findIndex(isPrimary); i = prim >= 0 ? prim : 0; if (!dir) { setFocus(f[i]); return; } }
    else i = (i + dir + f.length) % f.length;
    focusIdx = i; setFocus(f[i]);
  }
  function overlayPress(ov) {
    const f = focusables(ov); const el = (focusEl && f.indexOf(focusEl) >= 0) ? focusEl : (f.find(isPrimary) || f[0]);
    if (!el) return;
    focusIdx = f.indexOf(el);
    el.dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true }));
    if (typeof el.onclick === 'function') el.click();
    // many pop-ups REBUILD their buttons when one is pressed (the settings rows, the season screen): the highlighted element is then a detached copy.
    // Put the highlight back on the same POSITION in the new list so a second A press hits the same switch, not the first one.
    if (focusEl && !focusEl.isConnected && focusIdx >= 0) { const f2 = focusables(ov); if (f2.length) setFocus(f2[Math.min(focusIdx, f2.length - 1)]); }
  }
  function overlayClose(ov) {
    const c = ov.querySelector('[id$="-close"]') || focusables(ov).find(e => /^\W*(close|done|back|ok|cancel|keep playing|skip|no|resume)\b/i.test(e.textContent.trim()));
    if (c) { c.dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true })); if (typeof c.onclick === 'function') c.click(); }
  }
  // a highlighted slider (the sound mixer): left / right move it, the same `input` event a finger drag sends
  function adjustRange(el, by) { const lo = +el.min || 0, hi = el.max === '' ? 100 : +el.max; el.value = Math.max(lo, Math.min(hi, (+el.value) + by)); el.dispatchEvent(new Event('input', { bubbles: true })); }
  // returns true if a pop-up took this frame's input
  function overlayFrame(p, A, B, L, R, U, D) {
    const ov = topOverlay();
    if (!ov) { clearFocus(); return false; }
    clearField();
    // Start still resumes a paused game (the pause card is itself a pop-up, so it would otherwise swallow the button that opened it)
    if (edge(p, 9) && window.TDPause && TDPause.isPaused && TDPause.isPaused()) { try { TDPause.resume(); } catch (e) {} return true; }
    if (focusEl && !focusEl.isConnected && focusIdx >= 0) { const f3 = focusables(ov); if (f3.length) setFocus(f3[Math.min(focusIdx, f3.length - 1)]); }   // a rebuild between frames
    if (focusEl && !ov.contains(focusEl)) clearFocus();
    if (!focusEl) overlayStep(ov, 0);
    const now = performance.now(), dir = (L || U) ? -1 : (R || D) ? 1 : 0;
    if (dir && now - navDirAt > 230) { navDirAt = now; if (focusEl && focusEl.type === 'range' && (L || R)) adjustRange(focusEl, L ? -10 : 10); else overlayStep(ov, dir); }
    if (!dir) navDirAt = 0;
    if (A) overlayPress(ov); else if (B) overlayClose(ov);
    return true;
  }

  // ---- 🔀 FIELD BUTTONS (Round 31, pick ④): the other on-screen buttons (formation, trick, motion, timeout, fair catch, a defense call, ice the kicker...) were out of a
  // controller's reach. The RIGHT STICK moves a gold highlight over whatever of them is showing (and so does the D-pad BETWEEN plays, when it is not steering anybody);
  // Y presses the highlighted one. ⚠️ The LEFT stick always moves your player, the buttons that already have their own controller button are skipped, and the highlight
  // lets go as soon as you steer, after 6 idle seconds, or when its button disappears, so Y goes back to meaning "hand it off".
  const MOVING = { live: 1, pass: 1, loose: 1, kickoff: 1, dlive: 1, dpass: 1 };
  const OWN_KEY = { 'btn-snap': 1, 'btn-1': 1, 'btn-2': 1, 'btn-3': 1, 'btn-hand': 1, 'btn-dive': 1, 'btn-pitch': 1, 'btn-throwaway': 1, 'btn-slide': 1, 'btn-pump': 1, 'btn-pause': 1, 'btn-hurdle': 1, 'btn-juke': 1, 'btn-fs': 1 };
  const TOP_ROW = { 'btn-mute': 1, 'btn-view': 1, 'btn-mode': 1 };
  const FIELD_SEL = '.btn[id], .dc-btn, .ice-btn, #ret-calls [data-c]';
  const MENU_SEL = '.tm-btn, .meta-btn, .diff-btn, #tm-resume-go, #tm-resume-x, #xp-bar, #chal-bar, #trophy-bar, #road-bar, #btn-mute';   // every button on the front screen
  const onFrontScreen = () => !!document.body && document.body.classList.contains('menu');
  let fieldEl = null, fieldAt = 0, rsHeld = false, rsAt = 0, fieldState = '';
  // ⚠️ ONLY WHAT A FINGER COULD ACTUALLY TAP: a button hidden UNDER a full-screen card (the defense card covers the top row, the 1P / 2P switch included) must never be
  // offered, or a pad / key press could do something no finger can (found by testing: it switched to two-player in the middle of the other team's drive).
  const reachable = e => { const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false; const h = document.elementFromPoint(x, y); return !!h && (h === e || e.contains(h)); };
  function fieldItems() {
    if (onFrontScreen()) return [...document.querySelectorAll(MENU_SEL)].filter(e => shown(e) && reachable(e) && e.id !== 'tm-prev' && e.id !== 'tm-next')   // (left / right already flip teams)
      .sort((a, b) => { const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(); return (Math.abs(A.top - B.top) > 12 ? A.top - B.top : A.left - B.left); });
    return [...document.querySelectorAll(FIELD_SEL)].filter(e => {
      if (e.id && (OWN_KEY[e.id] || /^btn2?-(up|down|left|right)$/.test(e.id))) return false;
      if (e.closest('#fourth-down, #pat-choice, #onside-panel')) return false;
      if (!shown(e) || +getComputedStyle(e).opacity < 0.2 || !reachable(e)) return false;
      return true;
    }).sort((a, b) => {
      const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), side = r => (r.left + r.width / 2 < innerWidth / 2 ? 0 : 1);
      return ((TOP_ROW[a.id] || 0) - (TOP_ROW[b.id] || 0)) || (side(A) - side(B)) || (A.top - B.top) || (A.left - B.left);
    });
  }
  function clearField() { if (fieldEl) fieldEl.classList.remove('pad-focus', 'pad-field', 'pad-rel'); fieldEl = null; }
  function pressField() {
    const e = fieldEl; if (!e || !shown(e)) { clearField(); return false; }
    clearField();
    for (const type of ['pointerdown', 'pointerup']) e.dispatchEvent(new Event(type, { bubbles: true, cancelable: true }));
    if (typeof e.onclick === 'function') e.click();
    return true;
  }
  function setField(e) { if (fieldEl && fieldEl !== e) fieldEl.classList.remove('pad-focus', 'pad-field', 'pad-rel'); fieldEl = e; if (e) { styleOnce(); e.classList.add('pad-focus', 'pad-field'); if (getComputedStyle(e).position === 'static') e.classList.add('pad-rel'); fieldAt = performance.now(); } }   // .pad-field shows the letter that presses it
  // right / down = the next button, left / up = the previous one, going round the list in screen order (left side of the screen first, top to bottom). ⚠️ A plain
  // ordered ring on purpose: "nearest button in that direction" was tried first and left some buttons that no direction could ever reach (found by testing).
  function stepField(dx, dy) {
    const f = fieldItems(); if (!f.length) { clearField(); return false; }
    const i = fieldEl ? f.indexOf(fieldEl) : -1, back = (dx + dy) < 0;
    setField(i < 0 ? f[back ? f.length - 1 : 0] : f[(i + (back ? f.length - 1 : 1)) % f.length]);
    return true;
  }
  // returns true when the field buttons used this frame's input
  function fieldFrame(p, G, Y) {
    const now = performance.now();
    if (G.state !== fieldState) { clearField(); fieldState = G.state; }     // the play moved on (a snap, a whistle): never carry a highlight into it
    if (fieldEl && (!fieldEl.isConnected || !shown(fieldEl) || now - fieldAt > 6000)) clearField();
    const moving = !!MOVING[G.state];
    if (moving && (Math.abs(p.axes[0] || 0) > DZ || Math.abs(p.axes[1] || 0) > DZ)) clearField();      // you are steering: Y means "hand off" again
    // direction from the right stick (one step per push, repeats if held), or, between plays, from the D-pad
    let dx = 0, dy = 0;
    const rx = p.axes[2] || 0, ry = p.axes[3] || 0;
    if (Math.abs(rx) > 0.55 || Math.abs(ry) > 0.55) {
      if (!rsHeld || now - rsAt > 300) { if (Math.abs(rx) > Math.abs(ry)) dx = Math.sign(rx); else dy = Math.sign(ry); rsAt = now; }
      rsHeld = true;
    } else rsHeld = false;
    let used = false;
    if (!moving) { if (edge(p, 14)) dx = -1; else if (edge(p, 15)) dx = 1; else if (edge(p, 12)) dy = -1; else if (edge(p, 13)) dy = 1; }
    if (dx || dy) used = stepField(dx, dy);
    if (Y && fieldEl) { pressField(); return true; }
    return used && !moving;
  }

  // ---- 🎮 BUTTON PROMPTS (Round 30, pick ⑧): `body.padmode` while the controller was the LAST thing used; a finger, the mouse or a key takes it straight off ----
  let padmode = false;
  const setPadMode = on => { if (on !== padmode) { padmode = on; if (document.body) { document.body.classList.toggle('padmode', on); document.dispatchEvent(new Event('tdinput')); } } };
  ['pointerdown', 'touchstart', 'mousedown', 'keydown'].forEach(ev => window.addEventListener(ev, e => { if (e.isTrusted !== false) setPadMode(false); }, true));
  const usedNow = p => p.buttons.some(b => b && (b.pressed || b.value > 0.5)) || [0, 1, 2, 3].some(i => Math.abs(p.axes[i] || 0) > DZ);   // both sticks: the right one highlights buttons, and its letters must show

  // one frame of input (also callable by hand for tests)
  function poll() {
    const t = td(), ps = pads(), p = ps[0] || null;
    if (t && t.G) pollP2(t, ps[1] || null);          // 👥 player 2's pad (two-player mode only), handled first so no early return below can skip it
    if (!t || !t.G || !p) return false;
    if (enabled && ps.some(usedNow)) setPadMode(true);      // 🎮 the controller was just used: show its letters
    if (!enabled) { release(t); prev = p.buttons.map(b => !!b.pressed); return false; }
    const G = t.G, touch = t.touch;
    const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
    const L = ax < -DZ || down(p, 14), R = ax > DZ || down(p, 15), U = ay < -DZ || down(p, 12), D = ay > DZ || down(p, 13);
    const A = edge(p, 0), B = edge(p, 1), X = edge(p, 2), Y = edge(p, 3);
    // ---- a pop-up is open: the pad drives IT, and nothing else gets input ----
    if (overlayFrame(p, A, B, L, R, U, D)) { release(t); keep(p); return true; }
    // ---- menus first: a pad must be able to start and leave a game ----
    if (G.state === 'menu') {
      release(t);
      const now = performance.now();
      // 🎮 (Round 31, pick ⑥) the front screen's other buttons (team, season, shop, difficulty...): D-pad up/down or the right stick highlights one, A presses it, B lets go
      if (onFrontScreen()) {
        const rx = p.axes[2] || 0, ry = p.axes[3] || 0, rs = Math.abs(rx) > 0.55 || Math.abs(ry) > 0.55;
        if (rs && (!rsHeld || now - rsAt > 300)) { rsAt = now; stepField((Math.abs(rx) > Math.abs(ry) ? rx : ry) > 0 ? 1 : -1, 0); }
        rsHeld = rs;
        if (edge(p, 13)) stepField(1, 0); else if (edge(p, 12)) stepField(-1, 0);
        if (B) clearField();
        if (A && fieldEl && !overlayOpen()) { pressField(); keep(p); return true; }
      }
      if ((L || R) && now - navAt > 280) { navAt = now; clearField(); if (t.menuNav) t.menuNav(L ? -1 : 1); }
      // ⚠️ START ONLY FROM THE REAL FRONT SCREEN (body.menu). G.state is ALSO 'menu' while the scouting card and the coin toss hold the kickoff, and without this guard
      // an A press on one of those restarted the whole game (the final verification caught it: scouting card, toss, new game, scouting card, forever).
      if (A && !overlayOpen() && document.body.classList.contains('menu') && t.startGameWithTeam) t.startGameWithTeam();
      keep(p); return true;
    }
    if (G.state === 'gameover') { release(t); if (A && t.returnToMenuFromGameOver) t.returnToMenuFromGameOver(); keep(p); return true; }
    // ---- pause (Start) ----
    if (edge(p, 9) && window.TDPause) { try { if (TDPause.isPaused()) TDPause.resume(); else if (TDPause.canPause && TDPause.canPause()) TDPause.pause(); } catch (e) {} }
    if (window.TDPause && TDPause.isPaused && TDPause.isPaused()) { release(t); keep(p); return true; }
    // ---- 🎮 NEVER STUCK (Round 31, pick ①): the screens that waited for a finger or a key and ignored a controller, which left a controller player stranded ----
    // After a touchdown: the extra-point panel. The face buttons press its rows (so every guard on a real tap applies, and no tap flag is left lying around).
    if (G.state === 'patdecision' && visible('pat-choice')) {
      release(t);
      if (A) press('btn-xp'); else if (B) press('btn-two'); else if (X && visible('btn-celeb')) press('btn-celeb');
      keep(p); return true;
    }
    // The ⚡ onside-kick question after you score: A tries it (its highlighted row), B kicks off normally.
    if (visible('onside-panel') && visible('btn-onside')) {
      release(t);
      if (A) press('btn-onside'); else if (B) press('btn-kickoff');
      keep(p); return true;
    }
    // 🙌 TIMING MOMENTS (Round 31, pick ③): jump ball, toe-tap, fall-on-it, goal line, knock-down... all use the one jumpball.js panel (#jb-over), which took a touch
    // or SPACE. A presses it, once per press, at the exact moment a finger would: the timing bar and every table are the panel's own, so it is no easier.
    if (visible('jb-over')) { release(t); if (A) press('jb-over'); keep(p); return true; }
    // 🦶 KICKING (Round 31, pick ②): field goals, punts and kickoffs took a tap or SPACE only. A makes the SAME three presses (aim, power, continue) by calling
    // the kick screen's own tap(), once per press (edge-triggered), so a held button never counts twice.
    if (G.state === 'kick' && window.KickGame && KickGame.isActive && KickGame.isActive()) { release(t); if (A) KickGame.tap(); keep(p); return true; }
    // 🔀 the other on-screen buttons (right stick / D-pad between plays to highlight, Y to press)
    if (fieldFrame(p, G, Y)) { keep(p); return true; }
    // The other team's drive (one player): A moves it along, exactly what a tap or SPACE does.
    if (G.state === 'dsim') { release(t); if (A && t.DefenseSim) t.DefenseSim.tap(); keep(p); return true; }
    // ---- the 4th-down panel: the face buttons pick a row ----
    if (G.state === 'decision' && visible('fourth-down')) {
      release(t);
      if (A) press('btn-go'); else if (B) press('btn-kick');
      else if (X && visible('btn-fake')) press('btn-fake'); else if (Y && visible('btn-sneak4')) press('btn-sneak4');
      else if (edge(p, 8) && visible('btn-safety')) press('btn-safety');
      keep(p); return true;
    }
    // ---- live play: the same flags the buttons set ----
    touch.left = L; touch.right = R && !L; touch.up = U; touch.down = D && !U;
    hadDir = L || R || U || D;
    // ⚠️ AN ACTION PRESS IS ONLY REMEMBERED WHILE SOMETHING CAN USE IT NOW. A tap flag stays set until a screen reads it, so a button pressed during the dead
    // time between plays used to sit there and snap the NEXT play by itself the instant it lined up.
    if (!ACTION_STATES[G.state]) { keep(p); return true; }
    if (A) touch.snap = true;
    if (B) touch.move = true;
    if (X) touch.dive = true;
    if (Y) touch.hand = true;
    if (edge(p, 4)) touch.one = true;
    if (edge(p, 5)) touch.two = true;
    if (edge(p, 7)) touch.three = true;
    if (edge(p, 6)) touch.pitch = true;
    if (edge(p, 8)) touch.throwaway = true;
    if (edge(p, 10)) touch.slide = true;
    if (edge(p, 11)) touch.pump = true;
    keep(p); return true;
  }
  function keep(p) { prev = p.buttons.map(b => !!(b.pressed || b.value > 0.5)); }
  // let go of the direction flags (so a stick released, or a pad unplugged, never leaves the runner walking)
  function release(t) { if (hadDir) { const touch = t.touch; touch.left = touch.right = touch.up = touch.down = false; hadDir = false; } }

  // ---- 📳 RUMBLE (Round 30, pick ③): the same events haptics.js buzzes a phone for (a hit, a touchdown, a turnover, a flag) make the controller rumble ----
  // Chrome/Edge: `pad.vibrationActuator.playEffect('dual-rumble', ...)`; Firefox: `pad.hapticActuators[0].pulse(strength, ms)`. A pad with neither does NOTHING and
  // throws nothing. ⚠️ Own Settings switch (default ON; inert without a pad), at most one rumble per 120 ms so a pile of events never makes it buzz continuously.
  const RUMBLE = { hit: { ms: 70, strong: 0.35, weak: 0.5 }, td: { ms: 450, strong: 0.9, weak: 0.9 }, turnover: { ms: 260, strong: 0.8, weak: 0.4 }, flag: { ms: 160, strong: 0.2, weak: 0.7 } };
  let rumbleOn = true, lastRumble = 0, rumbleCalls = 0;
  function rumble(kind) {
    if (!rumbleOn) return false;
    const p = pad(); if (!p) return false;
    const now = performance.now(); if (now - lastRumble < 120) return false;
    const r = RUMBLE[kind] || RUMBLE.hit;
    try {
      if (p.vibrationActuator && typeof p.vibrationActuator.playEffect === 'function') {
        p.vibrationActuator.playEffect('dual-rumble', { startDelay: 0, duration: r.ms, weakMagnitude: r.weak, strongMagnitude: r.strong });
      } else if (p.hapticActuators && p.hapticActuators[0] && typeof p.hapticActuators[0].pulse === 'function') {
        p.hapticActuators[0].pulse(Math.max(r.strong, r.weak), r.ms);
      } else return false;
      lastRumble = now; rumbleCalls++; return true;
    } catch (e) { return false; }
  }

  function loop() { if (!running) return; poll(); requestAnimationFrame(loop); }
  function start() {
    if (running) return; running = true; requestAnimationFrame(loop);
    try { td() && td().sayComment && td().sayComment('🎮 Controller connected'); } catch (e) {}
  }
  function stop() { if (!pad()) { running = false; const t = td(); if (t) release(t); } }
  window.addEventListener('gamepadconnected', start);
  window.addEventListener('gamepaddisconnected', stop);
  if (pad()) start();          // a pad that was already awake when the page loaded

  function init() {
    if (window.TDSettings) TDSettings.register({ id: 'pad', label: '🎮 Controller', type: 'toggle', def: true,
      hint: 'Use a Bluetooth or USB game controller (A snaps, B breaks tackles, stick moves).', onChange: v => { enabled = !!v; } });
    if (window.TDSettings) TDSettings.register({ id: 'rumble', label: '📳 Controller rumble', type: 'toggle', def: true,
      hint: 'The controller buzzes on big hits, touchdowns, turnovers and flags.', onChange: v => { rumbleOn = !!v; } });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.TDPad = { ui: { topOverlay, overlayStep, overlayPress, overlayClose, clearFocus, adjustRange, focused: () => focusEl, stepField, pressField, clearField, fieldFocused: () => fieldEl, press, visible }, poll, pad, pads, padMode: () => padmode, start, stop, isRunning: () => running, rumble, _rumbleCalls: () => rumbleCalls };
})();
