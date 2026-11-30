// ============================================================
// TOUCHDOWN FUN — tour.js: the friendly STEP-BY-STEP tutorial
// ------------------------------------------------------------
// Nobody wants to read a giant wall of rules! So instead we teach the game a
// LITTLE at a time: a small card pops up, points at ONE thing, you tap "Next",
// and it moves on to the next thing… and the next. Each "area" of the game (the
// team menu, your first offense play, your first time on defense) has its own
// short tour, and each one only ever shows the FIRST time you get there.
//
// main.js just calls:   TDTour.maybeStart('menu' | 'offense' | 'defense')
// ============================================================
(function () {
  'use strict';

  function seen(name)     { try { return localStorage.getItem('tdr-tour-' + name) === '1'; } catch (e) { return false; } }
  function markSeen(name) { try { localStorage.setItem('tdr-tour-' + name, '1'); } catch (e) {} }

  // Each tour is a list of steps. A step teaches ONE thing:
  //   text   — the friendly one-liner
  //   target — the id of an on-screen button to frame with the neon-yellow box
  //   place  — (optional) 'center' just floats the card (only if there's nothing
  //            on-screen to box). We try to give EVERY step a box to point at.
  // 🖐️ the same step in the words of whatever is being used (keyhint.js): finger, keyboard / mouse, or controller
  const say = (touch, keys, pad) => window.TDInput ? TDInput.pick(touch, keys, pad) : touch;
  const TOURS = {
    menu: [
      { text: "👋 Welcome to Touchdown Fun! Use the ◀ ▶ arrows to pick your team.", target: 'tm-next' },
      { text: "⭐ Each team has Offense &amp; Defense star ratings — tap ◀ ▶ to flip through and compare!", target: 'tm-prev' },
      { text: "🎚️ Choose how tough the game is: EASY, MEDIUM, or HARD.", target: 'tm-diff' },
      { text: "🛍️ SHOP for gear · 🎁 DAILY for a free gift · 🏆 SEASON for a whole league.", target: 'menu-meta' },
      { text: "▶️ When you're ready, tap PLAY. Have fun out there, coach!", target: 'tm-play' },
    ],
    offense: [
      { text: () => say("🏈 You're on OFFENSE (the cyan team). Tap HIKE to start the play.", "🏈 You're on OFFENSE (the cyan team). Press SPACE (or click HIKE) to start the play.", "🏈 You're on OFFENSE (the cyan team). Press A to start the play."), target: 'btn-snap' },
      { text: () => say("🎯 To pass, just TAP the receiver you want to throw to — or tap 1, 2, or 3.", "🎯 To pass, press 1, 2, or 3 — or click the receiver you want.", "🎯 To pass, press LB, RB or RT for receiver 1, 2 or 3."), target: 'pass-grid' },
      { text: "🏃 Move around with these arrows. Cross the far goal line for a TOUCHDOWN!", target: 'dpad' },
      { text: () => say("🤝 Or tap HAND to give the ball to your running back and run it up the middle.", "🤝 Or press H to give the ball to your running back and run it up the middle.", "🤝 Or press Y to give the ball to your running back and run it up the middle."), target: 'btn-hand' },
    ],
    defense: [
      { text: "🛡️ Now you're on DEFENSE! You're the player with the YOU tag — move with these arrows.", target: 'dpad' },
      { text: "💥 Chase whoever has the ball with the arrows and bump into them to make the TACKLE.", target: 'dpad' },
      { text: "🙌 Snag their pass for a PICK, then run it all the way back with the arrows to score!", target: 'dpad' },
    ],
  };

  let steps = null, idx = 0, name = null, ui = null;

  // main.js checks this so the CPU won't snap the ball while a tour is up.
  function active() { return steps !== null; }

  // Is a pop-up (shop / daily / season / review) currently covering the screen?
  // If so, the menu tour waits politely until it's closed.
  function anyModalOpen() {
    const mods = document.querySelectorAll('.ov, #review-modal');
    for (const m of mods) { if (getComputedStyle(m).display !== 'none') return true; }
    return false;
  }

  // Build the card + the neon-yellow spotlight box once, then reuse them.
  function build() {
    if (ui) return ui;
    const back = document.createElement('div'); back.className = 'tour-back';
    const ring = document.createElement('div'); ring.className = 'tour-ring';
    const card = document.createElement('div'); card.className = 'tour-card';
    const txt  = document.createElement('div'); txt.className  = 'tour-text';
    const bar  = document.createElement('div'); bar.className  = 'tour-bar';
    const dots = document.createElement('div'); dots.className = 'tour-dots';
    const skip = document.createElement('button'); skip.className = 'tour-skip'; skip.textContent = 'Skip';
    const next = document.createElement('button'); next.className = 'tour-next';
    bar.appendChild(dots); bar.appendChild(skip); bar.appendChild(next);
    card.appendChild(txt); card.appendChild(bar);
    back.appendChild(ring); back.appendChild(card);
    document.body.appendChild(back);
    // Swallow taps so they don't reach the game/menu hiding behind the tour.
    back.addEventListener('pointerdown', e => { e.stopPropagation(); });
    next.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); advance(); });
    skip.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); finish(); });
    ui = { back, ring, card, txt, dots, skip, next };
    return ui;
  }

  function show() {
    if (!steps) return;
    if (anyModalOpen()) { setTimeout(show, 400); return; }   // let a popup finish first
    const u = build();
    const step = steps[idx];
    u.txt.innerHTML = typeof step.text === 'function' ? step.text() : step.text;
    u.next.textContent = (idx === steps.length - 1) ? "Got it! 🏈" : 'Next ▶';

    u.dots.innerHTML = '';
    for (let i = 0; i < steps.length; i++) {
      const d = document.createElement('span');
      d.className = 'tour-dot' + (i === idx ? ' on' : '');
      u.dots.appendChild(d);
    }

    // Frame the target button with the neon-yellow box, and keep the card off of it.
    const el = step.target ? document.getElementById(step.target) : null;
    const r  = el ? el.getBoundingClientRect() : null;
    if (r && r.width && r.height) {
      const pad = 8;
      u.ring.style.display = 'block';
      u.ring.style.left   = (r.left - pad) + 'px';
      u.ring.style.top    = (r.top  - pad) + 'px';
      u.ring.style.width  = (r.width  + pad * 2) + 'px';
      u.ring.style.height = (r.height + pad * 2) + 'px';
      // If the target sits low on the screen, move the card UP so it never covers it.
      u.card.classList.toggle('tour-card-top', (window.innerHeight - r.bottom) < 230);
    } else {
      u.ring.style.display = 'none';
      u.card.classList.remove('tour-card-top');
    }
    u.back.style.display = 'block';
  }

  function advance() {
    idx++;
    if (idx >= steps.length) { finish(); return; }
    show();
  }

  function finish() {
    if (name) markSeen(name);
    if (ui) ui.back.style.display = 'none';
    steps = null; name = null; idx = 0;
  }

  function start(n, force) {
    if (active()) return;
    const s = TOURS[n];
    if (!s) return;
    if (!force && seen(n)) return;
    name = n; steps = s; idx = 0;
    // On the menu, wait past the daily-gift popup (it opens on a ~600ms timer) so
    // the gift shows first and the tour follows once it's closed. Elsewhere a
    // short beat is enough for the buttons to lay out.
    setTimeout(show, n === 'menu' ? 800 : 150);
  }
  // Auto-start a tour on its own — EXCEPT the menu one.
  //
  // The menu tour used to pop open the moment a new player arrived, on top of
  // the team screen (and right behind the daily-gift pop-up). Two pop-ups
  // before you've touched a football is a great way to lose someone in the
  // first five seconds, and it hides the one thing they came for: PLAY.
  //
  // The best coaching happens WHILE you play, not before — so the 'offense'
  // and 'defense' tours still fire on your first snap and your first defensive
  // series, exactly where the buttons they talk about actually are. The menu
  // walkthrough is still one tap away on the 📖 HOW TO button, which calls
  // start('menu', true) and skips this gate.
  function maybeStart(n) {
    if (n === 'menu') return;          // never ambush a new player on the menu
    start(n, false);
  }

  // If the screen changes size or flips (rotate the iPad, resize the window), the
  // buttons move — so re-place the neon box + card to keep hugging the right one.
  window.addEventListener('resize', () => { if (active()) show(); });

  // Re-arm every tour so they'll all pop up again — the 📖 HOW TO button uses
  // this, so tapping it shows the menu tour now AND makes the offense/defense
  // tours reappear the next time you're on offense / defense.
  function reset() {
    for (const n of ['menu', 'offense', 'defense']) { try { localStorage.removeItem('tdr-tour-' + n); } catch (e) {} }
  }

  window.TDTour = { start, maybeStart, active, seen, reset };
})();
