# 🏈 Touchdown Fun — Dev Log (where we left off)

A quick "control room" note for whoever opens this repo next (probably future
Max, or Claude helping Max). The player-facing story lives in the README; this
file is the *developer* view: current state, how the pieces fit, and what's next.

---

## 📍 Where we are

- **Version:** v4.164 — cache-buster is `?v=400` in `index.html`.
  - Round 6 swept (v1.48–v1.57), **Round 7 swept** (v1.58–v1.67), v1.68 tidied the portrait menu.
  - **Round 8 — The Front Office Board: SWEPT 8/8.** 🌟 Player Nicknames v1.69 · 🍿 Concession
    Stands v1.70 · 🎙️ Broadcast Booth (already in game) · 🎯 Weekly Quests v1.77 · 🚌 Road Trip
    v1.78 · 💰 Free Agency v1.79 · 🎓 Game Plan v1.80 · 📖 Custom Playbook v1.81.
  - **🎉 Round 9 — The Locker Room Board: SWEPT 8/8.** 🗞️ The Sports Page v1.82 (`src/sportspage.js`)
    · 📻 Press Conference v1.83 (`src/press.js`) · 🎓 Coaching Staff v1.84 (`src/staff.js`)
    · 🧑‍🤝‍🧑 Team Chemistry v1.85 (`src/chemistry.js`) · 🏕️ Training Camp v1.86 (`src/training.js`)
    · ⏱️ Two-Minute Drill v1.87 (`src/drill.js`) · 🏥 Injuries & Depth Chart v1.88 (`src/injuries.js`)
    · 🚩 Coach's Challenge v1.89 (`src/flag.js`).
    **Round 9 is done.** Full regression after the sweep:
    46 modules, 41 overlays, 28 menu buttons, normal games + the drill both play start to finish,
    portrait audited at 375×812 (no overhang, no x-scroll, no new front-screen chips), 0 errors.
  - **🏁 Round 10 — The Victory Lap Board: SWEPT 8/8, AND IT WAS THE LAST BOARD (2026-09-09).** Artifact
    `b6849a3c-7936-402f-8150-36c0e2788bde`. Max's instruction this session: **finish Round 10 and
    STOP — there is no Round 11.** Eight picks, easiest→hardest, every one checked against the code
    first (that check killed a ticket-price idea — 🏟️ Stadium Builder already sells seats and pays
    gate receipts — and a fan-mail idea, already covered by 📻 Press Conference + 🗞️ The Sports Page):
    ①🧠 Football IQ Quiz **v1.90** (`src/trivia.js`) · ②🌈 Ball Skins **v1.91** (`src/ball.js`)
    · ③🐯 Team Mascot **v1.92** (`src/mascot.js`) · ④📸 Team Poster **v1.93** (`src/poster.js`)
    · ⑤🎲 House Rules **v1.94** (`src/house.js`) · ⑥🌟 All-Star Game **v1.95** (`src/allstar.js`)
    · ⑦🏅 Awards Night **v1.96** (`src/awards.js`) · ⑧🚚 Relocation & Rebrand **v1.97** (`src/rebrand.js`).
    **🛑 THE DRAFT IS OVER. Max's instruction this session was to finish Round 10 and STOP — there is
    no Round 11, and one should not be invented.** Full regression after the sweep: 60 modules,
    49 overlays, 111 buttons, all 15 pop-ups open/close cleanly and fit portrait at 375×812 (no
    overhang, no x-scroll, the tall ones scroll inside the shared 86vh cap), normal games and the
    ⏱️ drill both play start to finish, 0 console errors. **Six of the eight picks shipped with a
    real bug found and fixed during verification** — see each feature's commit message.
  - **🌈 IF YOU EVER DRAW THE BALL SOMEWHERE NEW, IT NEEDS THE SKIN.** The football is drawn in
    code, and as of v1.91 the colours come from `TDBall.look()` with the original hardcoded values as
    fallbacks on main.js's side — so a missing `ball.js` paints the identical classic ball. There are
    **TWO** ball drawings in this repo: `makeBallTexture` in main.js and `k_ball` in kick.js (the
    field-goal screen), and kick.js **caches** its texture — which is why `repaintBall()` also removes
    `k_ball`, so the kicker rebuilds it in the new colours. The first cut of v1.91 missed that and let
    you buy a golden ball and then kick a brown one. A third ball drawing would need the same two lines.
  - **🐯 THE MASCOT PROVES THERE IS NO FREE CORNER LEFT ON A PHONE.** During a game the D-pad owns
    the bottom-left, `#actions` the bottom-right, `#celeb-fx` the middle and `#streak-fire` the top. The
    mascot pop-in therefore lives at the LEFT EDGE, ABOVE the D-pad
    (`bottom: calc(safe-area + 212px)`, measured at 14px clearance on 375×812) and is `pointer-events:
    none`. Anything new that wants screen space during play has to solve this same problem.
  - **⚠️ A CSS TRANSITION MUST NEVER BE WHAT PUTS AN ELEMENT ON SCREEN.** `mascot.js` starts the pop-in
    off-edge and then writes the final `transform`/`opacity` INLINE, so it lands whether or not a frame
    of animation runs. A throttled or skipped transition would otherwise leave it parked off-screen at
    opacity 0 — invisible, with no error. Same family as the old spin-landing rule (don't set a landing
    state in rAF). **This also matters for TESTING: the preview pane only paints on demand, so a
    transition does NOT advance between tool calls and `getComputedStyle` keeps returning the START
    value. Measuring a mid-transition element there will lie to you — take a screenshot instead.**
  - **📸 THE POSTER MUST STAY AN `<img>`, AND ITS TITLE MUST SURVIVE ANY NAME.** `poster.js` draws a
    900×1200 canvas, but it renders the result as a real `<img>` on purpose: **press-and-hold → Add to
    Photos is the only save route Safari reliably gives an iPad**, and a bare `<canvas>` can't be
    press-and-held. There's a download button too, for computers. Don't "simplify" it back to a canvas.
    The title shrinks to 34px and then ellipsises (`fitTitle`) — the first cut stopped shrinking at 52px
    and a long name ran off both edges. ⚠️ **Pick ⑧ Relocation & Rebrand lets Max type his own team
    name, so every place a team name is drawn has to assume "whatever he typed".**
  - **🎲 `TDHouse.endGame()` MUST BE THE LAST LINE OF `endGame`.** Everything above it asks "was this a
    silly game?" before it counts anything — records, streak, ladder, events. The first cut cleared the
    flag early (beside `freezeEveryone()`), which is BEFORE `TDRecords.gameOver()`, so a 42-point romp
    with a giant ball quietly set a real personal best. **Anything you add to `endGame` that COUNTS goes
    ABOVE that line.** House rules are off entirely for season/playoff/rival/Maxwell/drill games; a
    🎃 event game may be silly but is never collected (blocking events outright was tried first and was
    worse — they run ~12 weeks a year, so a quarter of the year the switches would do nothing).
  - **The house-rule multipliers reuse the ⚡ Power-Up chain pattern:** `hsSpeed()`/`hsCatch()` fold into
    shop.js's `speedMult`/`gloveBoost`, `defSlow()` into `updateDefense`. Every getter is neutral unless
    a house game is LIVE, so a switch flipped on the menu changes nothing by itself.
  - **🌟 `beginGame` NOW TAKES A 7th FLAG, `isAllStar`,** and there is a new `ALLSTAR_TEAM` constant +
    `ALL: {off:9,def:9}` rating beside Maxwell's. The All-Star Game is a SHOWCASE, so `G.allStarGame`
    switches off the ranked ladder, the win streak AND house rules — a trophy you could farm or win with
    a giant ball would be worthless. The bar to make the team is `66 + 2×level` capped at 82: a fixed
    bar would be an achievement once and then automatic forever. allstar.js learns the game ended by
    **wrapping `TDGameStats.finish`** (the injuries.js trick) rather than adding another `endGame` line.
  - ⚠️ **THE GUARD LIST IN `endGame` IS NOW THREE DEEP** (`!G.drillGame && !G.houseGame && !G.allStarGame`)
    on both the streak and the ladder. Any future "this game is special" mode needs to ask whether it
    belongs on that list too.
  - **🏅 AWARDS NIGHT NEEDS *TWO* WRAPPERS, AND THE ORDER IS WHY.** `awards.js` has ZERO main.js edits:
    it wraps `TDGameStats.finish` (a game ended → add its stat sheet to the season tally) AND
    `TDSeason.reportResult` (the season table has just updated → is the season OVER?). One wrapper is
    not enough because at `finish()` time the season still thinks there's another week to play. It
    never opens the ceremony itself — dynasty.js also reacts to a season ending, so awards just sets a
    🔴 dot on the Trophy Case button. ⚠️ Don't gate the ceremony on the PLAYER tally being non-empty:
    🧑‍🏫 Coach of the Year isn't a player, and the first cut gave a 6–0 championship season nothing at all.
  - **🚚 REBRAND IS ONE LINE IN `allTeams()`, AND THAT IS THE WHOLE DESIGN.** Every screen gets its
    teams from `allTeams()`, so `TDRebrand.apply(list)` hands it a REPLACED COPY of your team and the
    rename reaches the menu, scoreboard, standings, newspaper, trophies and poster at once. ⚠️ **It
    must return a COPY** (never mutate an NFL_TEAMS entry) or "back to normal" has nothing to go back
    to. ⚠️ **The copy carries `ratingKey` = the ORIGINAL code**, because `TEAM_RATINGS` is keyed by
    code — without it a rename silently drops your team to a default 5/5, a real gameplay change from
    a cosmetic edit (`teamRating` prefers `ratingKey`). ⚠️ **The 3-letter code is LOCKED during a
    season or playoff run** — season.js saves you as `you:'SEA'`, so changing it underneath orphans
    the save. Names and colours stay editable; only the code waits.
  - **🌈 v1.98 — BALL SKINS NOW CHANGE HOW THE GAME PLAYS (Max's call, 2026-09-09).** They were
    cosmetic; he asked for balls you buy that actually do something. Each ball is now a playstyle:
    🔥 Flame ×1.05 run speed · 🌙 Night Glow +0.06 catch · 🥇 Golden +0.35 grip (fewer fumbles) ·
    ❄️ Ice +0.30 arm (fewer picks) · 🌈 Rainbow a little of all four · 🏈 Classic neutral.
    **NO new balance system** — they fold into the same four shop.js functions the 👟 gear uses
    (`speedMult`/`gloveBoost`/`gripFactor`/`armAccuracy`) via `blSpeed/blCatch/blGrip/blArm`, so they
    stack with gear, spin, game plan, staff, chemistry and house rules and hit the same `clampPerk`
    caps. ⚠️ Unlike 🎲 house rules these apply EVERYWHERE (season/playoff included) — you bought them
    with coins like gear, and gear has always counted. Classic returns the neutral value so the plain
    ball is byte-identical to pre-v1.98.
  - **🏁 Round 11 — "The Chalkboard Board" (opened 2026-09-09).** Artifact
    `857612f6-92de-42cf-8ab7-2b99b03878b2`. Max reversed the earlier stop order and asked for a new
    board, verified the whole game first, then "work on that until the end". The coaching round:
    ①🎓 Hire Staff by ⭐ Rating **v1.99 ✅** · ②📊 League Leaders **v2.0 ✅** · ③⭐ Traits That Matter **v2.1 ✅** ·
    ④📋 Scouting Report **v2.3 ✅** · ⑤🎲 Sim This Game **v2.4 ✅** · ⑥🗣️ Audibles **v2.5 ✅** · ⑦🛡️ Call Your Own Defense **v2.6 ✅** ·
    ⑧🌟 Superstar Mode **v2.7 ✅**. **🏁 SWEPT 8/8 on 2026-09-12.** (Pick ① was originally 🧢 Create-A-Coach; Max's staff-hiring request replaced
    it, because you can't both BE the head coach and HIRE one.)
  - **🎓 v1.99 — STAFF ARE NOW HIRED BY ⭐ STAR RATING, AND THERE IS A HEAD COACH.** Candidates are
    generated with a 1–5 rating (⭐5 = 7% of rolls), and the rating drives BOTH price and strength:
    a ⭐5 does 2.78× a ⭐1 but costs 8.5× as much — the cost curve is steeper than the benefit on
    purpose. 🔍 SCOUT re-rolls the market for 75 coins. ⚠️ **Stars and levels are deliberately two
    different things**: ⭐ talent you BUY, 📈 loyalty you EARN, and `bonus()` multiplies them — which
    is why replacing a coach still resets him to level 1. ⚠️ **Old `{id,lvl,wins}` saves are MIGRATED**
    (level + wins kept, treated as ⭐3) — never reset. The six getters shop.js/main.js call are
    unchanged.
  - **📊 v2.0 — LEAGUE LEADERS.** New read-only `TDSeason.table()` (deep copy) exposes the real league:
    W/L and points for/against are genuine, because season.js already sims every other team's games.
    ⚠️ **Rival PLAYERS don't exist** (their games resolve as scores), so a rival's star is DERIVED from
    what his team actually scored, seeded off the team abbr so **the same player with the same numbers
    is there every open** — a board that reshuffled on every visit would look broken. Your own players
    are real, read from the 🏅 Awards season tally. Ties go to YOUR player.
  - **⭐ v2.1 — TRAITS THAT MATTER. The ten ⭐ traits existed since Round 2 and were wired to NOTHING.**
    ⚠️ **The rule that shaped it: a trait belongs to a PLAYER, not the team.** Everything else in this
    game (gear, coaches, ball skins, house rules) folds into one shared number; traits must not, or
    "my Speedster is fast" becomes "my team is fast". So `speedFor(slot)`/`catchFor(slot)`/`stiffFor(slot)`
    are asked BY OFFENSE SLOT and pay out only for the man carrying or being thrown at. Team-wide ones
    (🎯 Cannon Arm, 🦅 Ball Hawk, 🧱 Wall, 👑 Captain) fold into the usual shop.js chains.
    🧊 **Clutch had to be special-cased**: a player holds only ONE trait, so a 4th-quarter-only trait
    would be dead weight — instead it DOUBLES the squad's other trait effects in Q4.
    ⚠️ **Slot mapping (0 QB, 1 RB, 2/3 WR) is shared with gamestats.js — change one, change both.**
  - **🐛 v2.2 — ⚠️ `hawkBoost` IS THE ONE PERK ADDED STRAIGHT ONTO A RAW PROBABILITY, AND IT NOW HAS A
    HARD CAP (0.25).** main.js starts the CPU interception chance at 0.045 and ADDS hawkBoost to it,
    so a big value here means "every other pass is picked off", not "a bit better". Every other perk
    is clamped (`clampPerk` at 0.95, `stiffChance` via `clamp01`) — this one wasn't. Maxed gear (0.20)
    + a ⭐5 lvl-5 DC and head coach (0.22) + two 🦅 Ball Hawk traits doubled by 🧊 Clutch (0.16) stacked
    to **0.58 → a 65% interception rate (14.6×)**. Partly pre-existing (gear + old flat staff already
    hit 0.27) but v1.99 and v2.1 tipped it from strong to broken. Now ~32% at the ceiling. **Found by a
    verification sweep, not by playing — measure the CEILING of any perk that feeds a probability.**
    `speedMult` also gained a 1.75 safety ceiling: eight systems multiply into it and traits multiply
    it again, but a maxed build only reaches 1.53, so nothing today changes — it just stops the NEXT
    fold-in making the player uncatchable (pursuit is 194 vs a base 205).
  - **🏁 Round 12 — "The Rulebook Board" (drawn 2026-09-13, after Max verified v2.9 and sanctioned a
    new board).** Artifact `0fe7e588-1808-4f12-90d8-ff516e96b77f`. **Theme: the parts of real football
    this game has never had.** Every pick was grepped for first and the check was unusually clean —
    **penalties existed ONLY as 🧠 trivia answers**, and there is no spike, kneel, hurry-up, momentum
    or home-field edge anywhere in the code. Order: ①📣 Home Crowd **v3.0 ✅** · ②🧮 Fourth-Down Helper **v3.1 ✅** ·
    ③⏱️ Spike It & Kneel It **v3.6 ✅** · ④📊 Self-Scouting **v3.8 ✅** · ⑤🟨 Penalties **v3.9 ✅** ·
    ⑥⏰ Hurry-Up Offense **v4.0 ✅** · ⑦🔥 Momentum **v4.1 ✅** · ⑧🛡 Pass Protection **v4.2 ✅** — **🎉 ROUND 12 SWEPT 8/8.** ⚠️ **④ and ⑧ are deliberate mirrors of Round 11** (Self-Scouting points 📋 the
    Scouting Report back at you; Pass Protection is 🛡️ Call Your Own Defense from the other side).
    ⚠️ **⑤ Penalties and ⑦ Momentum carry a warning printed on the chart** — penalties that fire too
    often stop being football, and momentum that only rewards whoever is ahead turns every game into
    a blowout. Both must be tuned by MEASUREMENT.
  - **🚚 v3.2 — "WE ARE STUCK ON THE COMETS AND THERE ARE NO SEAHAWKS ANYMORE" (Max, 2026-09-13).**
    ⚠️ **I first misread that as "stuck on the comments"** and went off and fixed the announcer bar
    (v2.8 — a real problem, and the measurement stood up, but it was not what he was reporting). The
    Comets were the answer: his save held a 🚚 Relocation & Rebrand `{"base":"SEA","city":"Fortree",
    "name":"COMETS"}`, and that feature REPLACES your team's entry by design (v1.97) — which is
    exactly why Seattle had vanished rather than gained a second row. ↩️ BACK TO NORMAL undoes it and
    does work: verified back to SEAHAWKS, navy `#002244` + action green `#69BE28`, all 32 teams
    matching the table. **LESSON: read the bug report literally before reaching for the nearest
    plausible bug.**
  - **🐛 …AND UNDERNEATH IT, A REAL ONE: TWO TEAMS COULD SHARE A THREE-LETTER CODE.** He had also
    designed a custom kit named "seahawks", so `uniform.js`'s `abbrFor()` gave it the code **SEA** —
    the code the real Seattle owns. `abbrFor()` only ever checked YOUR OTHER KITS for a clash, never
    the 32 real teams. ⚠️ **The code is this game's primary key**: `teamByAbbr` does a `.find()`,
    season.js saves you as `you:'SEA'`, the playoff bracket stores codes, rebrand matches on one. A
    `.find()` returns the FIRST hit, so one of the two teams was **permanently invisible to every
    lookup in the game while still sitting in the menu**. Nothing crashed; it was quieter than that.
    Fixed at both ends: `abbrFor()` now avoids real-team codes (so the clash is never created), and
    `allTeams()` ends in a new **`dedupeCodes()`** — the real team keeps its code, a later collider
    keeps its name and colours and gets a fresh code from its own name (his kit is now `SE2`, kept
    and reachable rather than deleted). ⚠️ `ratingKey` is carried through so a re-coded team still
    plays exactly as before (the v1.97 rule: a cosmetic change must never become a gameplay change).
  - **⛶ v3.3 → v3.4 — FULL SCREEN, AND THE HONEST ANSWER TO "MAKE IT FULL SCREEN WHEN I OPEN IT".**
    ⚠️ **No page can do that.** `requestFullscreen` only works inside a real user gesture; every
    browser blocks it on load, deliberately, so a page cannot hijack your screen. What IS allowed is
    going full screen on a tap you were making anyway — so the ▶ PLAY tap now takes the whole screen
    with you. Escape leaves it; the next PLAY puts you back.
  - **⚠️ v3.4 — THERE IS NO FULL-SCREEN BUTTON, AND THERE MUST NOT BE (Max's call).** CrazyGames will
    not accept a game carrying its own full-screen control — it clashes with theirs — and **the portal
    build is a COPY of this repo**, so the hide rule belongs in the source, unscoped, not in a recipe
    step somebody has to remember. v3.3 briefly scoped it to `body.portal` and that was the wrong way
    round. ⚠️ **`autoFullscreen()` also returns early on `body.portal`**, because inside their iframe a
    fullscreen request either fails or fights their own control — that one class switches the whole
    feature off for the portal copy. ⚠️ **iPhone Safari has no fullscreen API at all** (iPad and
    computers do), so `fsSupported()` says no rather than failing silently.

  - **🔬 HOW TO ASK "IS THIS BUTTON ON SCREEN?" WITHOUT GETTING A CONFIDENT WRONG ANSWER.** Closing out
    v3.8 I chased a suspected bug in the ⏱️ clock button and got **three false readings in a row** —
    each one looked like a real product bug and none of them was. `_verify.js` now exports
    `vis(id)` / `sane()` / `awake()` so this cannot happen again. The three traps, all still live:
    ① **`offsetParent === null` DOES NOT MEAN HIDDEN — it is always null for `position: fixed`**, which
    is *every* in-game control here (`#dpad`, `#actions`, `#ingame-ctrls`, `#btn-power`, `#btn-clock`).
    A visibility helper built on it reports the entire on-field UI as hidden. Walk the ancestors for
    `display:none` instead. ② **A HIDDEN PREVIEW PANE reports `innerWidth` 0 and every rect 0×0**, and
    at zero width even `#dpad` computes to `display:none` — so measurements taken then are not just
    imprecise, they are *inverted*. Wake the pane (screenshot / `resize_window`) and check
    `innerWidth > 0` before believing any geometry. ③ **STALE GAME STATE between tool calls**:
    `startGameWithTeam()` opens with `if (G.state !== 'menu') return;`, so calling `kickoffToDrive()`
    after a game has ended **does nothing at all** and leaves `body.kicking` hiding every control —
    which reads exactly like the bug you were hunting. ⚠️ **ALWAYS ASSERT A KNOWN-GOOD BASELINE FIRST**
    (`sane()` = the D-pad and action pad are up mid-play). A test that cannot see the things that are
    definitely there cannot be trusted about the thing you are actually asking about.
  - **✅ AND THE ANSWER WAS: NO BUG.** On a clean load the ⏱️ button is absent in Q1, shows 🏈 SPIKE at
    Q4 0:40 behind, shows 🧎 KNEEL at Q4 1:00 ahead, and every play control is gone at game over.

  - **🏁 Round 17 — "The Flip Side Board" (drawn 2026-10-12; Max: *"You can also build a new chart and work on it."*).** Artifact
    `4FpskZgsaoba7A1BYVh7BY`. **Theme: the other side of the ball** — everything you can do on offense, mirrored for defense and returns (the
    computer's side of the game is a list of rolls: a flat 45% for its two-point try, a flat 100% for your fumble recovery, no kneel, no Hail
    Mary, no return after an interception — and one plain bug: an interception puts you on a kickoff 8 yards from your goal line). Order:
    ①🧎 They Kneel It Out **v4.39 ✅** · ②📍 Takeaways at the Spot **v4.40 ✅** · ③🏈 Touchback or Return **v4.41 ✅** · ④🛑 Stop the Two-Point Try **v4.42 ✅** · ⑤🙌 Fall On It **v4.43 ✅** ·
    ⑥🙏 Knock It Down **v4.44 ✅** · ⑦🏃 The Pick-Six Return **v4.45 ✅** · ⑧🙌 The Hands Team **v4.46 ✅** — **🎉 ROUND 17 SWEPT 8/8.** Chart generator: `scratchpad/r17/chart.py` + `ship.py` (rebuilt from the
    published R16 HTML — the R16 generator had been cleaned out of the scratchpad; the ARTIFACT is the source of truth).
    Off-board so far: 🛠 v4.38 (no onside panel when no kickoff is coming — found by the first Hail Mary that won a game).
  <!-- R17-ENTRIES: newest first -->
  - **✅ v4.164 — ROUND 31 FINAL CHECK + what it found.** Three full games on v4.163, each from a cleared save, to the final whistle with one way of playing: FINGER at 375x812 (0–2, overtime), KEYBOARD at 1280x720 (0–7), CONTROLLER (stand-in pad) at 1280x720 (0–7); only the clock was sped up. No stuck screen, no console errors. 175 scripts referenced = 175 tracked, every module loaded, the Button Guide lists every button, save-code round trip exact (16 keys), settings switches flip. A sweep of the pop-ups at 320px and the extra screens turned up the fixes shipped here: the DAILY calendar's small labels were boxed and cut off since the Uniform Designer arrived (v1.51; its `.uni-name` text-box style took over, now `input.uni-name`) and still clipped on 320px; the designer's 🎲 hung outside its card on 320px; on a computer under 760px tall SCREEN covered the 2 button (the side-column squeeze now applies to any short window); the key line under the title ran beneath the money row / momentum bar; difficulty buttons were 28px on a sideways tablet (now 36); and the first-time tutorial said "Tap HIKE" to keyboard and controller players (now speaks your device). These last fixes were re-checked on their own, not with three more full games. NOT checked: a physical phone or controller.
- **📋 v4.163 — CONTROLS YOU CAN READ (Round 31, pick ⑧; no save change).** The ⌨️ / 🎮 controls card in the Button Guide now says what the controls REALLY do (timing moments, kicks, the other team's drive, after-touchdown and onside choices, 4th-down extras, TAB / ENTER / ESC, pop-ups, sliders, the front screen, the right stick, WASD for player 2), and the desktop key line under the title lists E / F / C / TAB too. 🛠 **REAL BUG FOUND (since v4.147):** the controller letters on 1, 2, 3, HAND, HIKE and the choice panels were all drawn on the SAME spot, one on top of another (those buttons are `position: static`, so the badge anchored to the surrounding box); now each sits on its own button. Letters added to the after-touchdown choices (A / B / X), onside (A / B), HURDLE / JUKE (B) and the right-stick highlight (Y, or A on the front screen; HAND hides its Y while something is highlighted); the right stick now switches the letters on. **Hints speak your device** (`TDInput`: touch / keys / pad): "Tap HIKE to snap the ball" on a phone, "Press SPACE…" with a keyboard, "Press A…" with a controller (live-play, kickoff and second-effort hints too). Checked: every letter pressed with a stand-in pad in the context it appears in (13 live buttons, 3 after-touchdown, 2 onside, 5 on 4th down, plus the highlight) did exactly that button's job; the three hint wordings appeared for finger, real key press and pad; ESC paused / resumed; WASD moved player 2. NOT checked: a physical controller (none on this computer). Cache-buster `?v=395`.
- **📱 v4.162 — PHONE TOUCH AUDIT (Round 31, pick ⑦; no save change).** Measured every screen, then kept going to the phone sizes people actually have (Safari / Chrome with their bars showing). 🛠 **REAL PROBLEMS FOUND AND FIXED:** (1) ⭐ the REVIEW popup was crushed into a thin strip with YES / NO hanging outside it (the card-pack styles used the same class name `.rv-card` and took over; now scoped to `#cards-reveal`); (2) the FRONT SCREEN drew over itself on shorter phones (RESUME over the team code, DIFFICULTY over the ratings card; new `fitTeamMenu()` shrinks / slides the canvas picture into the free room, section labels hide under 700px tall); (3) at 393–430px wide, most current iPhones, SPIN and HOW TO hung off the right edge (the top row now shares the width; 999,999,999 coins read "1000000k", now "999M"); (4) IN A GAME on a shorter phone SPECIAL sat on MAN?, SCREEN covered the 2 button and the score ran under mute (side columns now fit the room; under 620px tall they use two columns; the top-right strip is slimmer on narrow phones), and at 320px the ▶ arrow hid under the 3 button; (5) the ball spot could read "own 27.00224146206109"; the final screen kept the "PLAY DEFENSE!" hint; on an upright iPad the stats side panel covered the team card; (6) Settings chips / sliders / switches were 16–32px tall, now 36px; (7) a controller or keyboard could press a button HIDDEN under a full-screen card (1P / 2P under the defense card), so only buttons a finger could really tap are offered. Checked at emulated sizes: front screen 320x568, 375x548, 375x667, 393x659, 375x812, 430x739/932, 768x1024, 1280x600; game screens 320x568, 360x640, 375x548, 375x812, 393x659, 430x739 (no overlapping or off-screen buttons; only the flag panel covers POWER-UPS while it is up, as designed). NOT checked: a real phone in hand. Known, next pick: the hint still says "Press SPACE" on a phone. Cache-buster `?v=391`.
- **⌨️ v4.161 — KEYBOARD REACHES EVERYTHING (Round 31, pick ⑥, new `src/keynav.js` = `window.TDKeyNav`, reusing `gamepad.js`'s highlight code via `TDPad.ui`; no save).** 🛠 **REAL STUCKS FOUND:** a keyboard-only player could not get past the SCOUTING CARD (it turns the game's keys off and nothing else listened), could not open Season / Shop / difficulty, reached two of the five 4th-down choices, and (both keyboard AND controller) could not answer the FIRST-TIME TUTORIAL CARD, which holds the snap. Now: any pop-up = ARROWS or TAB move the gold highlight (starting on the main button), ENTER/SPACE press, ESC closes, LEFT/RIGHT move a slider; front screen and in-game = TAB / SHIFT+TAB highlight on-screen buttons, ENTER presses, ESC lets go; 4th down 3 fake / 4 sneak / 5 safety; after a TD 3 celebrate; onside 1 try / 2 normal. Controller gained the same: the FRONT SCREEN's buttons (D-pad up/down or right stick, A presses, else A starts), sliders (left/right), and the tutorial card. ⚠️ **The old keys keep their jobs:** SPACE still snaps / starts / continues unless you highlighted a button with TAB, arrows still move your player when no pop-up is open, ESC still pauses when nothing is highlighted, and typing in a text box is never touched. Checked with real key events: Escape dismissed pop-ups; TAB reached 19 front-screen buttons; ENTER opened Season, arrows moved in it, ESC closed it; difficulty changed to HARD and back; SPACE started a game and ENTER alone went through the scouting card and the coin toss to the kickoff; the tutorial card advanced with ENTER, moved with arrows, skipped with ESC (and the controller's A / B did the same); TAB + ENTER on TIMEOUT spent one (3 -> 2); 3 armed the fake punt; 5 took the safety (+2, play dead); 1 / 2 pressed the onside rows; a settings slider moved 100 -> 90; a typed key in the save-code box was left alone; SPACE still snapped after highlighting and letting go. NOT checked: a non-US keyboard. Cache-buster `?v=376`.
- **⌨️ v4.160 — KEYBOARD: YOUR KEYS, PROVEN (Round 31, pick ⑤, new `src/keyhint.js` = `window.TDKeyHint`; `actionPressed()` / `keyHint()` in main.js; no save).** Max asked again for the keyboard keys, so EVERY key was pressed in a real play set up for it (real `keydown`/`keyup` events, the game's own loop): SPACE snapped, H handed off (the running back became the carrier), 1/2/3 threw, X pump-faked, T threw it away, P pitched (the receiver became the carrier), **F DIVED** (moved 18px past the marker, next down 1st), **C SLID** (play ended with the QB past the line) and **E** juked. None was broken. ⚠️ **WHAT ACTUALLY MAKES A KEY SEEM DEAD:** most only work at ONE moment, and the on-screen BUTTON hides itself when it cannot act while a key just did nothing, silently. So a press (key or controller button) that cannot act now says why in one short line above the controls for 1.6s, at most once per 2.5s per action (`🛝 SLIDE works after the quarterback runs past the line`, and the same for dive, pump, pitch, throw-away and break-tackle). Words only: no rule changes, nothing blocked. `actionPressed()` also fixes a small latent double-read: the old `consume(flag) || JustDown(key)` skipped the key when a flag was set, leaving it to fire on a LATER frame; both are now always read. Checked at 375x812 and in a real page: each of the six hints appeared with the right text during a live play and the play carried on; no hint before the snap; the same action twice in a row showed once; after a quiet 2.7s it showed again; the bar sits at 94-281 x 510-576 and covers no button. NOT checked on a physical keyboard layout other than US (the codes are layout-independent only for letters in the usual places). Cache-buster `?v=373`.
- **🔀 v4.159 — CONTROLLER FIELD BUTTONS (Round 31, pick ④, in `src/gamepad.js`).** Formation, trick, motion, timeout, audible, special calls, draw, screen, play action, bootleg, hard count, power-ups, spike/kneel, hurry-up, fair catch, touchback, lob, hot route, the defense call row and the ice-the-kicker / timeout buttons were out of a controller's reach, because the pad only set movement and action flags. Now the RIGHT STICK moves a gold highlight over whatever of them is showing (and so does the D-pad BETWEEN plays, when it is not steering anyone) and Y presses the highlighted one (`pointerdown` + `pointerup`, the same event a finger sends, so every guard applies). ⚠️ **The LEFT stick always moves your player**; buttons that already have their own controller button are skipped; the highlight lets go when you steer, after 6 idle seconds, when its button disappears and **on any state change** (a snap, a whistle), so a leftover highlight can never turn your next Y (hand it off) into a button press. ⚠️ **TESTING CHANGED THE DESIGN:** "go to the nearest button in that direction" left five buttons that no direction could reach, so it is now a plain ordered RING (right/down = next, left/up = previous; left half of the screen first, top to bottom, the top row last). Also added the penalty and coach's-challenge cards (`#pen-panel`, `#flag-panel`) to the controller's pop-ups. Checked with the stand-in pad on a real offense screen: all 15 visible buttons reached; right then left returned to the same button; Y on TIMEOUT spent one (3 -> 2); Y on FORMATION changed SPREAD -> TRIPS R; Y on AUDIBLE opened its pop-up, the highlight moved inside it and B closed it; the left stick never selected; the D-pad selected between plays and steered during the play; A hiked and the highlight vanished; the defense call row was reachable during their drive. 🧪 Found while testing: Y on the highlighted top-row 1P/VIEW buttons really does toggle them (a finger can too), which confused one of my runs. Not checked on a physical pad; penalty/challenge cards were not triggered in a real game. Cache-buster `?v=372`.
- **🙌 v4.158 — CONTROLLER TIMING MOMENTS (Round 31, pick ③, in `src/gamepad.js`).** The jump ball, toe-tap, fall-on-it, goal-line stand, knock-down and the other timing moments all use `jumpball.js`'s one panel (`#jb-over`), which took a touch or SPACE only. While it is up, A now presses it (a `pointerdown` on the panel, so the panel's own `press()` runs: same timing bar, same swallow of an early habit tap, same odds, no easier) and the field gets NO input. Checked with the stand-in pad against the real `TDJump.begin`: A pressed at the center time (1010 ms, found from the panel's own `posAt`) graded `green` exactly ONCE even with three rapid presses; a press at 55% graded `early`; no press ended `late` on its own timer; the stick did nothing to the field while the panel was up. Not checked on a physical pad, and not checked for input delay on a real Bluetooth controller (which could make the timing harder than a finger). Cache-buster `?v=369`.
- **🦶 v4.157 — CONTROLLER KICKING (Round 31, pick ②, in `src/gamepad.js`).** Field goals, punts and kickoffs took a tap or SPACE only (`kick.js` listens for a canvas pointer and `keydown-SPACE`), so a controller player was stuck on every kick. While the kick screen is up (`state 'kick'` and `KickGame.isActive()`), A now calls `KickGame.tap()`, the same aim / power / continue presses a finger makes, ONCE PER PRESS (edge-triggered). Checked with the stand-in pad only: from the 4th-down panel B chose the field goal, then A alone walked `aim` -> `power` -> `kick` -> `result` and back to the play (5 presses), and a HELD button advanced exactly one step (aim -> power, not two). Not checked on a physical pad; punts and kickoffs use the same screen and the same `tap()`. Cache-buster `?v=368`.
- **🎮 v4.156 — CONTROLLER: NEVER STUCK (Round 31, pick ①, in `src/gamepad.js`).** ⚠️ **A REAL BUG IN THE CONTROLLER SUPPORT I SHIPPED (v4.138 on):** with only a controller you could not move the other team's possession along (`state 'dsim'` reads `keys.snap` / `keys.one` only), could not answer the extra-point panel (`patdecision`, keys only) or the ⚡ onside-kick question, so a controller player was STRANDED. The three earlier full-game tests missed it because the test script called `DefenseSim.tap()` itself. LESSON, now the rule: **a game must be finished with ONLY that input, no test code calling the game's functions to help.** Fix: A moves the CPU drive along (`DefenseSim.tap()`, the same thing a tap does); the extra-point panel takes A kick / B go for two / X celebrate (it presses the real rows, so every guard applies); the onside panel takes A try it / B kick off normally. ⚠️ **ALSO FIXED, a second controller bug found while there:** the pad set `touch.snap` (and other tap flags) in ANY state, and a tap flag stays set until a screen reads it, so a button pressed in the dead time between plays would sit there and SNAP THE NEXT PLAY by itself; action presses are now remembered only in states that can use them (`ACTION_STATES`). Checked with the stand-in pad: a press during dead time left no flag and the play did not auto-snap; on the extra-point panel A started the kick; the onside panel's A pressed the TRY row and B the normal kickoff; and a whole CPU possession was driven by the pad alone (14 A presses through `dsim`/`dwait` to the kickoff and back to your ball). Not checked on a physical controller. Cache-buster `?v=367`.
- **🎮 v4.155 — CONTROLLER BUTTON PROMPTS (Round 30, pick ⑧, CSS in `index.html` + a small block in `src/gamepad.js`; no save).** A player on a controller needs to know HIKE is A and HAND is Y. While the controller was the LAST thing used, `body.padmode` is on and a small gold letter shows in the corner of each button that has a controller button (A HIKE and 4th-down ①, B kick/punt, X dive and fake, Y hand and sneak, LB/RB/RT receivers 1/2/3, LT pitch, BACK throw-away and safety, L3 slide, R3 pump, START pause). ⚠️ **IT CANNOT MOVE OR RESIZE ANYTHING:** the letters are `::after` pseudo-elements, absolutely positioned inside each button's corner (`pointer-events:none`), so no DOM node is added (the many buttons whose text their module rewrites keep it) and no box changes. ⚠️ **ONLY TRUSTED INPUT TAKES THEM OFF:** `pointerdown`/`touchstart`/`mousedown`/`keydown` on the window clear `padmode`, but `gamepad.js`'s OWN pointer events that press the 4th-down rows are untrusted (`isTrusted` false) and are ignored, so a controller pressing a row never switches its own prompts off. Checked at 375x812 in a real game screen: sixteen buttons measured at identical positions and sizes with the prompts OFF and ON (`layoutIdentical: true`); the computed `::after` content of 14 buttons was exactly the letters above; a stand-in pad's stick turned `padmode` on; an untrusted `pointerdown` did NOT clear it; a REAL click (the browser's own) DID, and the screenshot showed the gold letters on the buttons. NOT CHECKED: a physical pad, glyphs for a PlayStation pad (the letters are Xbox-style A/B/X/Y: a PlayStation pad shows the same four positions, so 'A' means the bottom button, and I did not draw shapes), and the prompts on the pop-up buttons (they are driven by the highlight instead). Cache-buster `?v=366`.
- **🔲 v4.154 — SCOREBOARD BACKING (Round 30, pick ⑦ REPLACED, new `src/hudplate.js` = `window.TDHudPlate` + one CSS rule; saved by ⚙️ Settings as `hudplate`, default OFF).** ⚠️ **THE ORIGINAL PICK ("Bigger Scoreboard") WAS NOT POSSIBLE, MEASURED FROM THE CSS:** the four HUD rows (score 20px at top 10, clock +26, down +48, spot +68) fill y 10 to 96, the play-clock row sits at +88, and the in-game button row starts at y 104 from x 84, so even a 15% larger row runs straight into a button. That is exactly why Round 28 left the HUD alone, and the chart's own warning ("it must not collide at 375") could not be met by scaling. What a small scoreboard over a busy field really needs is CONTRAST, so a Settings switch puts a dark plate (`rgba(5,10,24,.78)`, rounded) behind each row. ⚠️ **THE PLATE CANNOT SHIFT LAYOUT:** it is `background` plus a `box-shadow` SPREAD (3px), neither of which changes a box's size or position, so no row moves and nothing can collide with a button. Checked in a real game screen at 375x812: the four rows measured identically with the switch OFF and ON (`[12,10,158,28] [12,36,77,23] [12,58,75,21] [12,78,122,17]`, `layoutIdentical: true`) and the computed background went from transparent to `rgba(5,10,24,0.78)`. NOT CHECKED: how it LOOKS (my screenshots of that moment were blocked by the first-run tutorial card, and the hidden pane paints late), and whether the plate is the right strength on a bright daytime field. Cache-buster `?v=365`.
- **🔊 v4.153 — READ ALOUD: COACH SAYS (Round 30, pick ⑥, a few lines in `src/fourth.js` and `src/scout.js`; uses `voice.js`'s existing switch, default OFF).** Read Aloud (v4.139) spoke only the announcer's line. Now, when it is on, it also speaks the fourth-down coach's advice (`Coach says: kick it. A 47-yarder is on. Points on the board beat a fifty-fifty.`) and the scouting card's two plain sentences (`Scouting report on the Browns. A bit more run than pass... A strong defense (8/10)...`). ⚠️ **ONCE PER 4TH DOWN:** `TDFourth.show()` is called again whenever the panel is re-drawn for the same down, so it is keyed on quarter + clock + spot and a repeat is not spoken twice. ⚠️ It still obeys everything v4.139 promised: OFF by default, one line at a time (a new line cancels the old), emoji stripped, nothing while the tab is hidden, silent where the browser has no voice. Checked in a real page with the speech engine's `speak` spied (so no sound played): switch OFF spoke nothing at a game start; ON, a game start spoke the existing weather announcer line and then the scouting report in one go; on a 4th down the advice was spoken ONCE, a re-draw of the same down did not speak it again, and a different moment (a different clock) spoke it again. NOT CHECKED: whether a real voice finishes the advice before a kid taps (it can run 5 to 8 seconds; the announcer's next line cancels it), and the halftime and toss cards (not done; the chart named only the advice and the scouting headline). Cache-buster `?v=364`.
- **👥 v4.152 — SECOND CONTROLLER (Round 30, pick ⑤, in `src/gamepad.js`; no save).** Two-player mode needs two sets of thumbs, and `gamepad.js` read only the first pad. Now `pads()` lists the connected controllers in the order the browser numbers them: the FIRST is always player 1 (everything from v4.138/v4.146 unchanged); the SECOND drives PLAYER 2 in TWO-PLAYER mode only, by setting the four `touch2` direction flags the on-screen top D-pad and WASD already set (`controlP2Defender` reads exactly those; player 2 has no other buttons in this game, so a second pad has only the stick and D-pad to give). ⚠️ **IN ONE-PLAYER MODE A SECOND PAD IS IGNORED:** it can never drive player 1, so two pads can never fight over one runner. `pollP2` runs FIRST in `poll()` so no early return below (a pop-up, the menu, the 4th-down panel) can skip it, and it lets go of the four flags when the pad is released, unplugged mid-hold, the mode is 1P, or the ⚙️ 🎮 switch is off. Checked with two stand-in pads in a real game screen: 1P with both sticks moved gave player 1 `left` from pad 1 and NOTHING on player 2; 2P gave player 1 `right` (pad 1) and player 2 `up` (pad 2) independently; releasing pad 2 cleared only player 2; unplugging pad 2 while holding left cleared it; a lone pad behaved as before; the switch OFF ignored pad 2; and pad 2's buttons did nothing while a pop-up was open. NOT CHECKED: two PHYSICAL pads (and whether a browser numbers a second pad after the first when one is Bluetooth and one USB), and 2-player play end to end with two real people. Cache-buster `?v=363`.
- **🔔 v4.151 — NEW VERSION BANNER (Round 30, pick ④, new `src/update.js` = `window.TDUpdate`; saved by ⚙️ Settings as `upd`, default ON) + 🛠 PORTAL BUILD FIX.** A phone with the game on its home screen can run the version it opened with for days. Every 10 minutes (and 20s after load, and when the tab comes back) the page asks the server for its OWN front page (a relative URL, nothing sent), reads the highest `src/*.js?v=N` in it, and if that is NEWER than the `?v=` on `update.js` itself shows a pill `🔄 New version ready. TAP to update` on the FRONT SCREEN only (`body.menu`), in the free strip just below the big PLAY button (measured from `#tm-play`, since every front-screen element is fixed-position and the top rows are full); tapping it reloads. ⚠️ **NEVER RELOADS BY ITSELF, never shows mid-game** (a reload would throw away a drive), and it fails SILENTLY offline or on a bad reply. ⚠️ **NETWORK CODE, so `build-portal.sh` deletes it** along with its script tag. Checked: `versionIn()` read 361 from a page with `?v=12`, `?v=361` and a CDN `?v=999` (the CDN one ignored) and 0 from empty/null; with a stand-in `fetch`: the same version, an older version, an offline throw and a 500 all showed NO banner; a newer version showed it on the front screen, hid it on a game screen and with the ⚙️ switch off; its first placement covered the status rows (the overlap check caught it: `menu-meta`, `xp-bar`, `chal-bar`), so it moved below PLAY (782-810 of 812, 0 overlaps); and a real tap RELOADED the page (a marker in `sessionStorage` survived it). NOT CHECKED: a phone left open for days (the 10-minute timer is simple `setInterval`; a phone that suspends the page just checks again when it wakes), and a server that answers with a cached page despite `cache: 'no-store'`. 🛠 **A REGRESSION I SHIPPED IN v4.141 AND FOUND HERE: the CrazyGames portal build was FAILING its own "nothing reaches outside" check.** The Share Poster code wrote the live game's address into `poster.js` and used `fetch(lastUrl)` to turn the picture into a file, and `build-portal.sh` refuses any `https://` link or `fetch(` in `src/` ("❌ still reaching outside: poster.js"). I had only been checking that the private files were MISSING from the portal folder and had thrown the script's own pass/fail output away. No portal was uploaded in between (it is a local script), but v4.141 to v4.150 could not have been packaged. FIXED in the source (not by a build workaround): the share link is now `location.href` without its query (the page you are on, so a portal never carries a github address) and the picture bytes come from decoding the `data:` URL by hand (`atob` into a `Uint8Array`, no `fetch`). Re-checked: the portal builds clean (`✅ portal build ready`, 175 files), and the share still produced a real `image/png` (valid PNG signature, 1000+ bytes, named `seahawks-poster.png`). **LESSON: read the build script's own verdict, not just the files I expected to be absent.** Cache-buster `?v=362`.
- **📳 v4.150 — CONTROLLER RUMBLE (Round 30, pick ③, in `src/gamepad.js` `rumble()` + one line in `src/haptics.js buzz()`; saved by ⚙️ Settings as `rumble`, default ON but inert without a pad).** On a phone a big hit buzzes (haptics.js); on a controller nothing did. `haptics.js buzz(kind)` already sits behind the game's own effects (the touchdown sting, the loss sting, the big-hit and tackle effects, the flag), so ONE line there now also calls `TDPad.rumble(kind)`, BEFORE its own phone-switch check, so the controller does not depend on the phone's haptics switch. Per kind: hit 70ms (strong .35 / weak .5), touchdown 450ms (.9 / .9), turnover 260ms (.8 / .4), flag 160ms (.2 / .7). Chrome and Edge use `pad.vibrationActuator.playEffect('dual-rumble', ...)`; Firefox uses `pad.hapticActuators[0].pulse(strength, ms)`. ⚠️ **A PAD WITH NO MOTOR DOES NOTHING AND THROWS NOTHING;** at most one rumble per 120ms so a pile of events never rumbles continuously; own ⚙️ switch. Checked with stand-in pads that record the real call shapes: a Chrome-style pad got the four patterns above; a second event inside 120ms was dropped; a Firefox-style pad got `pulse(0.9, 450)`; a pad with no actuator did nothing without an error; no pad at all returned false; the switch OFF stopped it; and the REAL game path worked: `TDSound.sting('td')` (what a touchdown calls) produced the 450ms rumble and `sting('lose')` the 260ms one. NOT CHECKED: a physical controller (no motor to feel here), how the strengths FEEL (they are a first guess), and Safari/iOS, whose Gamepad API has no rumble at all. Cache-buster `?v=359`.
- **🧮 v4.149 — STRENGTH OF SCHEDULE (Round 30, pick ②, in `src/season.js` `sosData()`/`sosHTML()`; display only, no save).** One line under your schedule chips: `🧮 4 games to go · opponents are 14-10 combined · AVERAGE`. It adds up the CURRENT records (`S.rec`) of the opponents in your remaining league games (`pairFor(wk, S.you)` for `wk` from the next game to week 6); EASY under .400, HARD over .600, otherwise AVERAGE (green / red / grey). ⚠️ **DISPLAY ONLY:** it reads the standings the season already has and nothing reads it back. Nothing is shown in the playoffs, when no league games remain, or when no opponent has played yet (a 0-0 table says nothing, and a made-up label would be worse than none). Checked on a seeded week-3 season where the remaining opponents are ARI 4-2, SF 5-1, LAR 1-5, ARI 4-2: I worked it out by hand as 14-10 (.583, AVERAGE) and the real function and the rendered line both gave exactly that. NOT CHECKED: the EASY and HARD labels on screen (the same line with a different colour, decided by one comparison), and a long season with byes (the bye week is not in the schedule). Cache-buster `?v=358`.
- **🏆 v4.148 — PLAYOFF RECAP (Round 30, pick ①, in `src/season.js`; saved as `S.playoffs` inside the existing season save).** Round 29's recap only covered the six league games because `reportResult` never stored the semifinal or the Max Bowl. Now each playoff game you play is pushed to its OWN list `S.playoffs` (`{round, opp, ys, os, win}`) and the recap card (now titled `📅 SEASON RECAP (6 league games + playoffs)`) adds one line per playoff game: `🏆 SEMIFINAL: won 24-17 over ARI`, `💔 MAX BOWL: lost 10-20 to SF`. ⚠️ **THE PLAYOFF GAMES STAY OUT OF `S.results`:** the power rankings, the tiebreakers, the injury/recap numbers and the 6-game stats all read that list, so mixing them in would have changed seeding and the record. Checked through the REAL `reportResult` path on a seeded semifinal: after a 24-17 win the phase became `maxbowl` with one playoff entry and `results` still 6; after a 10-20 Max Bowl loss the phase became `eliminated`, `playoffs` held both games in order, `results` was still 6, and the rendered card read the six-game numbers (5-1, 150-100, biggest win 31-3, toughest loss 13-27, run of 3) followed by both playoff lines; the rankings still said `after week 6`. NOT CHECKED: a champion's version (it uses the same lines with 🏆 twice), and an OLD mid-playoff save from before this version (it simply starts the list from the next playoff game, so that one game would be missing from its recap). Cache-buster `?v=357`.
  - **🎮 v4.147 — FIX: the controller could restart a game from the coin toss (found by the Round 29 final verification; follows v4.146).** `G.state` is ALSO `'menu'` while the scouting card and the 🪙 coin toss hold the kickoff, and `#toss-panel` is not an `.ov`, so `gamepad.js` thought no pop-up was open and the front-screen branch treated an A press as START: scouting card → toss → A → NEW game → scouting card → forever, never reaching a kickoff (seen in the real loop: pop-up open, closed, open, closed…). Two fixes: (1) the front-screen START now also requires `body.menu` (the real front screen; the class is gone as soon as a game begins); (2) `#toss-panel` joins the pop-up list and its buttons (`.ts-btn`, `.ts-opt`, with `.go` as the primary one) are focusable, so a pad can call heads, choose take/defer and press LET'S PLAY. Checked with the stand-in pad driving ONLY the A button from the front screen: one scouting card (no restart), the toss card with the highlight on HEADS, and the game reached `kickoff`. Cache-buster `?v=356`.
- **🎮 v4.146 — CONTROLLER FOR MENUS (Round 29, pick ⑧, in `src/gamepad.js`; also one row in the guide's Controls card).** Round 28's controller could play a drive but never open the Season screen, answer a card or close anything. While ANY pop-up is open (every `.ov`, plus the speech `#sp-panel`, mercy `#mr-panel`, halftime `#ha-panel` and save-code `#sc-modal` cards) the stick/D-pad moves a gold highlight (`.pad-focus`) between its buttons, A presses the highlighted one, B closes the pop-up, and the field gets NO input meanwhile (`overlayFrame` runs first in `poll()`). The highlight starts on the pop-up's PRIMARY button (`.yes`, e.g. LET'S PLAY), so A on the scouting card just starts the game. Start still resumes a paused game (the pause card is a pop-up and would have swallowed it), and B on the pause card resumes. ⚠️ **A BUG FOUND BY TESTING AND FIXED BEFORE SHIPPING:** many pop-ups REBUILD their buttons when one is pressed (the settings rows, the season screen), so the highlighted element became a detached copy and a second A press jumped to the FIRST button instead of the same switch; the highlight now remembers its POSITION and snaps back onto the same slot in the rebuilt list (checked: A twice on Battery saver flipped it off and on again and the highlight stayed on it). Checked with the same STAND-IN pad as v4.138 (NO physical controller exists here): B cleared the daily-rewards pop-up the front screen opens by itself; Settings: D-pad down moved the highlight, A flipped the highlighted switch, B closed the pop-up; a real game start put the highlight on 🏈 LET'S PLAY and A closed the card and started the game; the speech card (not a `.ov`): first focus `fire`, down moved to `calm`, A chose it (ratings 0.99 / 0.985, `done` called once); with NO pop-up open the stick still set the field's direction flags (no hijack); Start paused and Start resumed, and B on the pause card resumed; the earlier map (A snap, X dive, Y hand, B move) still held. NOT CHECKED: a physical pad of any brand; scrolling long pop-ups (the highlight calls `scrollIntoView` but I did not watch a long list scroll); two pop-ups stacked at the same z-index (it picks the later one in the page); and pop-ups built by modules I did not open (they match the same classes, so they should work). Cache-buster `?v=354`.
- **⌨️ v4.145 — CONTROLS CARD (Round 29, pick ⑦ REPLACED, in `src/guide.js`; documentation only).** ⚠️ **THE ORIGINAL PICK WAS A WRONG PREMISE:** "Clocks Follow Game Length" assumed the hurry-up and spike windows (17 to 96s) were tuned for a 2:30 quarter, but `hurry.js` derives its window from PLAY costs (`WINDOW = NORMAL_SECS * 3`, three ordinary plays' worth of clock, 96s) and `clockplay.js` does the same (`KNEEL_WINDOW = KNEEL_SECS * 3`, `LATE = 64`), so a gate in SECONDS stays honest at any quarter length (what changes is how much of a Short quarter it covers: all of it, which is right, since a Short quarter is about three plays). Rather than scale them (which would have made a Short game's hurry-up nearly useless), I SWEPT the real `TDHurry.allowed()` over 40,160 situations (4 quarters x 4 scores x 5 opponents x clock 0..250 x overtime on/off): 2,240 available, 0 violations (never above 96s, never in overtime, only Q2/Q4, only when behind or tied). The Round 28 note that these windows 'were not retuned' stands as a design choice, not a bug. NEW PICK, a real gap: the 📖 Button Guide documents every BUTTON but nowhere says which KEY or CONTROLLER button does the same thing, including the keys Max asked for. A static section at the bottom of the guide now lists the keyboard (arrows, SPACE, E, F, C, X, H, P, T, 1 2 3) and the controller (stick, A B X Y, LB RB RT LT, Back, L3 R3, Start) in the order a player meets them. ⚠️ **A hand-written list drifts, so it is TESTED:** `TDGuide.keysHelpMatchesGame()` reads the LIVE key map (`__td.keys`) and checks E/F/C/X/H/P/T carry the key codes the card says (returned true), and `TDGuide.missing()` still returns `[]`. Checked at 375x812: the guide card is 15-360 wide and 49-763 tall (it scrolls inside) and the text contains the new keyboard and controller sections. NOT CHECKED: that the list stays in step the next time someone changes a key (the test catches the seven keys it names, not an eighth). Cache-buster `?v=350`.
- **🎨 v4.144 — COLOR-BLIND KICK BAR (Round 29, pick ⑥, in `src/kick.js` `drawPowerBar()` + two label colours; uses the existing ⚙️ `cb` switch).** Round 22 said the kick power bar and HUD text were NOT done, and they were still green vs yellow (the reach zone and the fill) and orange vs green (the punt's touchback zone and coffin-corner band), which red-green colour blindness cannot separate. With 🎨 on, the SAME roles use the Okabe-Ito safe colours: reached / reach-zone / coffin band = sky blue `#56B4E9`, not-yet = orange `#E69F00`, the touchback zone = vermillion `#D55E00`; AND a white 3px TICK is drawn across the bar at every threshold (the reach line on a field goal; the touchback line and both coffin-band edges on a punt), drawn AFTER the fill so a rising bar never hides it, so the boundary is a SHAPE and not only a colour. The 'POOCH' and 'END ZONE / TOUCHBACK' labels take matching tints. Switch OFF is byte-identical (the old colours, no ticks). ⚠️ **CHANGES WHAT YOU SEE, NEVER HOW THE KICK PLAYS.** Checked in a real page by spying the Phaser graphics calls during a live field-goal power stage: switch OFF drew the reach zone `0x2ecc40` with NO white ticks; switch ON drew it `0x56b4e9` WITH white ticks (27 frames each). NOT CHECKED live: the punt and kickoff variants (they go through the same function with the touchback and coffin branches, but I only drove a field goal), the distance badge's colour, and how it looks to an actual colour-blind player (I used the published Okabe-Ito palette rather than a person). Cache-buster `?v=349`.
- **🧩 v4.143 — LEFT-EDGE STACK (Round 29, pick ⑤, one CSS rule in `index.html`).** ⚠️ **THE GAP WAS REAL, RE-MEASURED FIRST:** at 375x812, with a real game screen up and both shown, ⏰ `#btn-hurry` (left 12, top 438) and 👀 `#btn-motion` (left 12, top 437) overlapped by 66 x 49 px, essentially one on top of the other. Both are PRE-SNAP buttons, so they really can appear together (Hurry only while behind late in a half, Motion before every snap); the existing `body.hurry #btn-motion { display:none }` rule only hides Motion once Hurry-Up is ALREADY switched on, not while the Hurry button is merely offered. Fix: Hurry-Up now has its OWN column, one button-width to the right (`left: max(12px, safe-area) + 72px`, a 62px button and a 10px gap), same height. Every other edge button is untouched. Checked in a real in-game screen at 375x812 with the five left-edge pre-snap buttons forced visible together (Fake Spike, Spike, Hurry-Up, Motion, Draw): 0 overlapping pairs, Hurry at x84-150 / y438-488, and nothing else fixed and visible sits under it. NOT CHECKED: a landscape phone (the game shows a 'turn your phone' screen there), a phone with a notch (`safe-area-inset-left` is added through `max()`, but I cannot emulate one here), and how it feels to reach with a thumb. Cache-buster `?v=348`.
- **📅 v4.142 — SEASON RECAP (Round 29, pick ④ REPLACED, in `src/season.js` `recapData()`/`recapHTML()`; display only, no save).** ⚠️ **THE ORIGINAL PICK WAS SWAPPED:** Favorite Plays' premise ("star plays and they sit at the top of the call list") is wrong. `callPlay()` draws the offense's concept at RANDOM from the book (`Phaser.Math.Between`), the player never picks from a list of plays (audibles change the routes at the line, and the 📋 button picks formations), so there was no list to reorder, and a favourite that biased the draw would have changed every play's odds. New pick: when the year is over (champion or eliminated) the Season screen adds a `📅 REGULAR SEASON RECAP` card: record and points, the biggest win, the toughest loss, and the longest winning run (shown only when 2 or more). ⚠️ **IT SAYS "REGULAR SEASON" BECAUSE `S.results` ONLY HOLDS THE 6 LEAGUE GAMES**, not the semifinal or Max Bowl. Pure function of `S.results`, hidden mid-season, hidden when there are no results. Checked: on six seeded games (28-10 W, 17-14 W, 13-27 L, 31-3 W, 24-17 W, 37-29 W) `recapData` gave 5-1, 150 for / 100 against, biggest win 31-3 (+28) over SF, toughest loss 13-27 to ARI (-14), longest run 3 (games 4 to 6); an empty list returned null; and the rendered card read `5-1 · scored 150, allowed 100 (+50) | Biggest win: 31-3 over SF (+28) | Toughest loss: 13-27 to ARI (-14) | Longest winning run: 3 in a row` at 375x812. NOT CHECKED: a real six-game season ending the normal way (it is seeded here), and the card on a champion's screen above the title shelf (same function, a different phase). Cache-buster `?v=347`.
- **📤 v4.141 — SHARE YOUR POSTER (Round 29, pick ③, in `src/poster.js` + one button in `index.html`; no save).** A `📤 SHARE POSTER` button under SAVE POSTER opens the phone's own share sheet. ⚠️ **SCOPED DOWN FROM THE CHART:** the chart said "the final screen and the poster", but the final-score screen is drawn on the Phaser canvas and has no buttons of its own, so only the poster (a real DOM pop-up) got the button. A score can still be shared by sharing the poster. The order it tries: (1) a browser that can share a FILE sends the poster PNG plus the words `My Touchdown Fun team: <name>! Can you beat us? <the game link>`; (2) else it shares just those words; (3) a person closing the sheet (`AbortError`) is NOT a failure and changes nothing on screen; (4) no share sheet at all (most computers): the words are COPIED and the note says "Copied!"; (5) nothing works: a plain sentence says to press and hold the poster. ⚠️ **NOTHING IS UPLOADED BY THE GAME**, the share sheet belongs to the phone, and the text carries only the team name already on the poster plus the public game link. Checked in a real page with `navigator.share`/`canShare`/`clipboard` replaced by recorders: the file path produced one `image/png` named `seahawks-poster.png` plus the text; the words-only path shared no file; AbortError left the note untouched; the copy path wrote the text to the clipboard and said so; the last fallback showed its sentence. At 375x812 the poster card is 15-360 wide, 57-755 tall (it scrolls inside) and the new button sits at 675-725, fully inside. NOT CHECKED: a real iOS or Android share sheet (they differ in what they accept: some refuse a file with text), and whether an iPhone in-app browser exposes `navigator.share` at all. Cache-buster `?v=346`.
- **🎯 v4.140 — SECOND EFFORT WINDOW (Round 29, pick ②, in `src/churn.js`; saved by ⚙️ Settings as `churnwin`, default Normal).** Round 27's 0.4s window to drive the pile was tuned on a computer and never tried with a thumb, so there is now an Easy / Normal / Hard row: 0.6s / 0.4s / 0.3s. ⚠️ **It scales the TIMES only (x1.5 / x1 / x0.75, tier limits and the window together); the yards stay 3 / 2 / 1,** so no setting is a free yard, and Normal is byte-identical to v4.125. Checked in a real page: `winMs()` gave 600 / 400 / 300; a real moment (`TDChurn.start`) closed itself after 606 / 403 / 302 ms when nobody pressed; the yard table over presses at 100/130/200/300/380/500/650ms read Easy `3/3/2/2/2/1/0`, Normal `3/3/2/1/1/0/0` (the v4.125 table, unchanged), Hard `2/2/1/1/0/0/0`; and a press at ~250ms paid 2 on Easy and Normal but 1 on Hard. NOT CHECKED: which default a real thumb wants (that is exactly why it is a setting, and Max's feedback should decide whether Normal should move). Cache-buster `?v=345`.
- **🗣 v4.139 — READ ALOUD (Round 29, pick ①, new `src/voice.js` = `window.TDVoice`; one line in `sayComment`; saved by ⚙️ Settings as `voice`, default OFF).** A switch that speaks each announcer line with the device's own voice (the browser's `SpeechSynthesis`; nothing is downloaded or sent). ⚠️ **OFF BY DEFAULT** (a game that suddenly talks in a classroom is a bad surprise). ⚠️ **ONE LINE AT A TIME:** a new line `cancel()`s the one still being spoken so the voice never falls behind the play. ⚠️ **ONLY WHAT IS REALLY SHOWN:** `say()` sits in `sayComment` AFTER its own freshness gate (the `COMMENT_FRESH` early return), so a line the screen skipped is never spoken. Emoji and symbols are stripped first, the text is lower-cased so ALL CAPS is read as words, an identical line inside 1.5s is not repeated, nothing is spoken while the tab is hidden, and the ⚙️ row does not appear where `SpeechSynthesis` does not exist. Checked in a real page with the real engine's `speak`/`cancel` spied (so no sound played here): `clean('🏈 TOUCHDOWN!  +6')` gave `TOUCHDOWN! +6`, `clean('✨✨')` gave an empty string and was not spoken; switch OFF spoke nothing; ON spoke `touchdown!`; a duplicate inside 1.5s was suppressed and the same line after 1.6s spoke again; and the REAL path, `__td.sayComment('💪 SECOND EFFORT! +2 yards more!')`, reached the engine as `second effort! +2 yards more!`. NOT CHECKED: how any real voice sounds or whether it keeps up on a phone (I cannot hear audio here), iOS's rule that speech needs a first user tap (a game always has one before the first line), and kids' devices with no voice installed (then it just stays quiet). Cache-buster `?v=344`.
- **🎮 v4.138 — CONTROLLER SUPPORT (Round 28, pick ⑧, new `src/gamepad.js` = `window.TDPad`; two `consume('move')` additions in main.js; saved by ⚙️ Settings as `pad`, default ON but inert with no controller).** A Bluetooth/USB controller (the browser's standard Gamepad layout) drives the same things the buttons and keys do, by setting the SAME `touch` flags the on-screen buttons set, so every rule, guard and timing is exactly what a finger hits and nothing new can desync: left stick or D-pad = move (and ← → pick a team on the front screen); A = HIKE/snap, on the front screen START, on the final screen back to the menu; B = the runner's move (same as E: hurdle/juke, drives the legs on a second effort); X = dive; Y = hand-off; LB/RB/RT = throw to 1/2/3; LT = pitch; Back/Select = throw it away; L3 = QB slide; R3 = pump fake; Start = pause/resume. ON THE 4TH-DOWN PANEL the face buttons press the rows instead: A ① play, B ② kick/punt, X ③ fake, Y ④ QB sneak, Back = take a safety (only while those rows are visible). ⚠️ **HONEST LIMIT, SAY IT PLAINLY: THERE IS NO CONTROLLER ON THIS COMPUTER.** It was checked against the browser's real `navigator.getGamepads()` shape with a STAND-IN pad object (a fake returned from `getGamepads`), not a physical controller; button numbers follow the W3C "standard" mapping, so an odd controller that does not report it may have different numbers. It only polls once a controller has announced itself (`gamepadconnected`) or one was already awake at load. ⚠️ **NEVER BLOCKS THE FINGERS:** touch and keys work exactly as before, a controller only ADDS; a released stick lets go of the direction flags, and unplugging does too. Checked with the stand-in: stick/D-pad set and clear the four direction flags; A on a presnap set `touch.snap` and the real snap handler ran (`state: live`); every face button and bumper set exactly its flag (dive, hand, one, two, three, pitch, throwaway, slide, pump, move); B beside a defender triggered a REAL juke through the real handler (`jukeUsed`); on the 4th-down panel A moved to presnap and B to the kick screen; Start paused and resumed; A on the final screen returned to the menu; A on the front screen started a game once the daily-rewards pop-up was closed (it is deliberately ignored while any pop-up is open); a stick on the front screen called `menuNav` once with its 280ms debounce; the ⚙️ switch OFF made a controller do nothing. NOT checked: a physical pad of any brand, rumble (not built), analog sensitivity feel, and the 2-player defense (a controller only drives player 1). Cache-buster `?v=343`.
- **📴 v4.137 — PLAY OFFLINE (Round 28, pick ⑦, new `sw.js` at the repo root + `src/offline.js` = `window.TDOffline`; saved by ⚙️ Settings as `offline`, default OFF).** A ⚙️ switch registers a service worker that keeps the game's files on the device so it opens with no signal after the first visit. ⚠️ **IT IS THE ONE ADD-ON THAT CAN LEAVE AN OLD VERSION STUCK, so the rules are conservative:** (1) the PAGE (any navigation / `index.html`) is NETWORK-FIRST, so online you always get the newest page and the cached copy is used only when the network fails; (2) every other file is CACHE-FIRST, safe because every script is requested as `src/x.js?v=N` and a new game version asks for NEW urls; (3) the cache is named by the version in the worker's own URL (`sw.js?v=<this file's ?v>` -> `tdf-<v>`), so every game version is a new worker with a new cache and `activate` deletes every older `tdf-` cache; (4) on install it fetches the page, reads every `<script src>` (including the Phaser engine on the CDN) and stores them, so the FIRST visit is already playable offline; (5) only the game's own files and the Phaser CDN are ever cached, everything else (the world counter, the country lookup) goes straight to the network and fails quietly offline, as before; (6) switching it OFF unregisters the worker and deletes its caches, so it returns to the old always-fresh behaviour. ⚠️ **ONLY WHERE IT IS SAFE:** https on `*.github.io`, or a page opened with `?sw=1` for testing; never on a plain localhost dev server (it would fight the edit-and-reload loop), and the switch row does not even appear where it cannot work. ⚠️ **NEVER IN THE PORTAL BUILD:** `build-portal.sh` deletes `src/offline.js`, `sw.js` and the script tag (verified: both files absent, 0 mentions in the portal page; the portal's no-network check would otherwise trip on `fetch(`). Checked on localhost with `?sw=1`: switch ON registered `sw.js?v=342`, active and controlling; the cache `tdf-342` held 174 files including `index.html`, `main.js` and Phaser; then with the worker told the network is DOWN (`{t:'sim-offline'}`, a test hook that makes `fetch` reject, proven by an uncached url failing) a full page reload still produced the whole game (Phaser, the scene, the shop, the menu painted); switching OFF left 0 registrations and 0 caches. NOT TESTED: a real phone in airplane mode, Safari's service-worker rules (Safari on iOS can evict a worker's cache after a few weeks unused), and the update path (an OLD worker being replaced by a NEW game version on the live site; it is built from `skipWaiting` + `clients.claim` + `activate` cache cleanup but I could not exercise two versions here). Cache-buster `?v=342`.
- **📋 v4.136 — SAVE CODE (Round 28, pick ⑥, new `src/savecode.js` = `window.TDSaveCode`; a new `'action'` row type in `src/settings.js`; no save of its own).** ⚙️ Settings → 📋 Save code opens a card: 📤 YOUR CODE (everything saved on this device, as text to copy) and 📥 PASTE A CODE (from another device, then LOAD). A code is `TDF1-<checksum>-<base64 data>` where the data is every `tdr-*` localStorage key. ⚠️ **IMPORTING OVERWRITES THE GAME ON THIS DEVICE, so:** it rejects anything that is not a whole, real code (wrong start, cut off, or a checksum that does not match, so a mistyped or half-copied code is caught); the FIRST LOAD tap only checks it and shows "Code OK: 31 saves, 5 KB", the button turns into "⚠️ YES, REPLACE MY GAME" and only the SECOND tap writes (editing the box disarms it again); it writes ONLY keys named `tdr-<a-z 0-9 _ ->` up to 48 chars, ignores everything else in the code (a foreign key, an upper-case key), and NEVER touches `tdr-mc` (the private coin-link flag is a device matter, not a game save, and is not exported either); old saves are removed only AFTER the whole code validated, and a full disk puts the old game back. ⚠️ **NOT ENCRYPTED:** a code is your whole save, so anyone who has it can load it; the card says so. ⚠️ **NOTHING IS UPLOADED:** copy and paste by hand; a shared cloud save would need a backend this game does not have. Checked in a real page at 375x812: 31 saves made an 8.4 KB code; a wrong start, a truncated code and a one-character tamper were each rejected with a plain sentence; a hand-built code containing `evil`, `tdr-mc`, `TDR-up`, `tdr-coins` and `tdr-ok` kept only `tdr-coins` and `tdr-ok`; coins went 1,234 -> 6,419 -> back to 1,234 through export, a change, and import; `tdr-mc` survived; the card fits (15-360 wide, 167-645 tall). NOT tested: a real second device, the COPY button's clipboard on a phone (it falls back to `execCommand('copy')` and then to "select it by hand"), and a very large real save near the 3 MB cap. Cache-buster `?v=341`.
- **🔋 v4.135 — BATTERY SAVER (Round 28, pick ⑤, new `src/battery.js` = `window.TDSaver`; one-line edits in `juice.js`, `bighit.js`, `celebration.js`, `shop.js`; saved by ⚙️ Settings as `saver`, default OFF).** ⚠️ **NEIGHBOUR CHECK CHANGED THE PICK:** the game ALREADY trims its showy effects when the PHONE says "reduce motion" (camera shake and flash in `juice.js`, the hit shake in `bighit.js`, the touchdown confetti in `celebration.js`, the flying coins in `shop.js`), but nobody finds that OS setting. So the pick became a ⚙️ Settings switch that turns the SAME trimming on by hand: those four spots now ask `TDSaver.on()` as well as the device preference. ⚠️ **EFFECTS ONLY, NEVER GAMEPLAY:** no speed, timing, physics or rule reads it. ⚠️ **THE FRAME-RATE CAP FROM THE CHART IS NOT BUILT, ON PURPOSE:** plays are tuned on frame steps (the ~0.93s sack, the 400ms second effort, the jump-ball tiers) and I could not verify a 30fps game plays the same, so gameplay timing was not put at risk for battery. Checked in a real page with spies on the real camera: a touchdown burst calls shake+flash once with the switch OFF and zero times with it ON. NOT checked: the turf spray in `bighit.js`, the confetti in `celebration.js` and the coin burst in `shop.js` (they use the same one-line condition as the OS check beside them), and any real battery saving on a phone (I cannot measure it here, so do not promise a number). Cache-buster `?v=339`.
  - **⌨️ v4.135 — MAX'S KEYS (off-board request, in main.js): `F` = DIVE, `C` = SLIDE, `E` = BREAK THE TACKLE.** Max, mid-round: *"Slide: C, Dive: F, Break tackle: E. I don't want everything to be a button."* The key map was `dive: X, pump: F, slide: V`. Now `dive: 'F', slide: 'C', pump: 'X'` (⚠️ the 🧢 pump fake was on F, so it MOVED to X rather than being lost), plus a new `move: 'E'`. ⚠️ **"BREAK TACKLE" HAS NO SEPARATE ACTION IN THE GAME:** the stiff arm is automatic (a shop item or trait rolls it at contact) and the runner's deliberate move is the hurdle (a man dead ahead) / juke (a man closing from the side) that SPACE/HIKE has done since v4.91. So `E` is exactly that move, on its own key: hurdle if a man is dead ahead, else juke, and it never does the hook-and-lateral pitch (that stays on SPACE). `E` also drives the legs in the 💪 second-effort moment, like SPACE. Max may have meant something else by 'break tackle'; this is the closest real thing, and it is a one-line change to repoint. Checked in a real page: the Phaser key objects have codes dive 70 (F), pump 88 (X), slide 67 (C), move 69 (E); with a defender placed 40px away from a runner, a real keydown/keyup of SPACE and of E BOTH set `G.jukeUsed` and counted one move. NOT live-tested: F and C actually diving or sliding (they need a runner short of the line and a scrambling QB; their handlers are unchanged, only the keys moved) and X for the pump. 🧪 Test trap: `new KeyboardEvent('keydown',{keyCode})` leaves `keyCode` at 0 in Chrome, so Phaser sees nothing; define `keyCode`/`which` on the event with `Object.defineProperty`. On-screen buttons are unchanged (touch players lose nothing). Cache-buster `?v=339`.
- **🏁 v4.134 — MERCY RULE (Round 28, pick ④, new `src/mercy.js` = `window.TDMercy`; one gate in main.js `endBreak()`; no save).** When the break into the 3rd or 4th quarter arrives and YOU lead by 35 or more, a card offers 🏁 END IT or 🏈 KEEP PLAYING. END goes through the real `endGame()` (so coins, stats, the season result and the streak all count as a normal finished game at that score); KEEP calls `endBreak()` again and the play continues exactly as before. Asked at most once per quarter break (`asked === G.quarter`), reset by `newGame()`. ⚠️ **ONLY THE LEADER IS OFFERED IT:** if the CPU leads by 35 nothing shows, so it can never be a way out of a loss. ⚠️ **NEVER FOR A GAME THAT MUST BE PLAYED OUT:** the season semifinal and Max Bowl (read from `TDSeason.table().phase`), the 🏆 playoff tournament, the 👑 boss, drills, all-star, Superstar, sim takeover, house-rules and 2-player games, and never in overtime or before the 3rd quarter. Checked in a real page: the pure table (35 yes, 34 no, behind no, Q2 no, OT no, special no); then real breaks: a 41-7 break showed no card and the game carried on to the kickoff; 42-7 showed the card and KEEP closed it and carried on; the same quarter asked again did not re-ask; a Q4 break at 47-7 showed it and END ended the game (`state: gameover`, final 47-7). NOT checked: the game-over screen and payout after a mercy end on a real played game, and a season game ending early in the standings (it uses the same `endGame` path as any finish). Cache-buster `?v=337`.
- **⏱ v4.133 — GAME LENGTH (Round 28, pick ③, new `src/gamelen.js` = `window.TDGameLen`; `qSecs()` in main.js; small edits in `winprob.js`, `twomin.js`, `resume.js`; saved by the ⚙️ Settings hub as `glen`).** A Short / Normal / Long row sets the quarter length for EXHIBITION games: 1:30 / 2:30 / 4:00. `beginGame` sets `G.qSecs` (the chosen length for an exhibition, else the standard 150), and the three places that reset the clock (`beginGame`, the quarter rollover, the sim-takeover half) now read `qSecs()`. ⚠️ **EXHIBITION ONLY:** `beginGame` refuses the setting for season, playoff, rival, Maxwell boss, drill and all-star games, so the league and every record stay on one yardstick. ⚠️ **Normal is byte-identical** (`G.qSecs` is 150, the constant it always was). ⚠️ **THE OTHER CLOCK RULES WERE TUNED FOR 2:30**, so: `twomin.js` skips the two-minute warning in a Short game (the whole quarter is under 2:00); `winprob.js` uses `g.qSecs` for the time left; `resume.js` only offers ▶ RESUME for standard-length games (its save validator checks `clock <= 150`, so a Long game's save would have been rejected anyway); the ⏰ hurry-up and ⏱ spike windows (17 to 96s, tuned in Rounds 12-13) now cover MORE of a Short quarter and were NOT re-tuned (say so). Checked in a real page: Normal/Short/Long gave 150/90/240 on a fresh exhibition game and the clock started at the same number; a Long game's Q1 to Q2 rollover reset the clock to 240; with Short selected a SEASON game still ran at 150; the two-minute warning was suppressed at 90 and still fired at 150; a Short game was not resume-eligible. NOT checked: a whole Short or Long game played through, and the hurry-up/spike behaviour in a Short quarter. Cache-buster `?v=336`.
- **💡 v4.132 — KEEP SCREEN ON (Round 28, pick ②, new `src/wakelock.js` = `window.TDWake`; saved by the ⚙️ Settings hub as `wake`, default ON).** A phone locks after about 30s untouched, and a 4th-down think is easily that long. While a game is on the field (`G.state !== 'menu'`) it asks the browser for a SCREEN WAKE LOCK, and releases it at the menu. It checks the state every 2s (and on `visibilitychange`) instead of hooking `beginGame`/`endGame`, so it cannot miss a path out of a game and cannot touch the game loop. ⚠️ **NOT EVERY BROWSER HAS IT, AND A BROWSER MAY REFUSE:** every call is wrapped and failure just means the phone sleeps as it always did. ⚠️ **THE BROWSER DROPS THE LOCK WHEN THE TAB IS HIDDEN**, so it is re-requested when the tab returns, never assumed held. ⚠️ **DEFAULT ON** (the whole point), unlike the chart's "starts at today's behaviour" rule: it is harmless, and there is a switch. Checked in a real page with a stand-in for `navigator.wakeLock` (this computer has no phone to dim): no request at the menu, exactly ONE request once a play is set up (a second `tick()` did not ask again), releasing when the switch goes off and asking again when it goes back on, released when the state returns to the menu, and a browser that THROWS on request leaves `held()` false with no error. NOT CHECKED: a real iPhone or Android actually staying awake (the API itself is real in Chrome and Safari 16.4+; older ones do nothing). Note the scouting card and coin toss hold `G.state` at `'menu'`, so the lock starts at the kickoff, not at the card. Cache-buster `?v=335`.
  - **🪙 v4.131 — Max's private coin link (`src/devcoins.js`, off-board; Max's request: unlimited coins "just for me", automatically).** A static game cannot know who Max is, so it is a PRIVATE LINK: the game opened with `?mc=<secret code>` puts 999,999,999 coins on THAT device, remembers it (`tdr-mc`), removes `?mc=` from the address bar, and every later visit on that device tops the coins back up with no link. ⚠️ **PRIVACY BY OBSCURITY, NOT SECURITY:** the repo is public, so anyone reading `devcoins.js` could use it; acceptable only because it is a coin top-up in a kids' game, and it must never unlock anything that costs real money or touches another player. ⚠️ **NEVER IN A PORTAL BUILD:** `build-portal.sh` deletes the file and its script tag (verified: `build/portal/src/devcoins.js` is gone and the page mentions it 0 times), and the code also does nothing under `body.portal`. It uses the real `TDShop.earn()` so nothing else is bypassed. Checked locally: a wrong code did nothing (0 coins, no flag), the right code gave 999,999,999+ and the flag and cleaned the URL, and after spending 500,000,000 a reload with NO link topped it back to 999,999,999. Cache-buster `?v=334`.
- **🔠 v4.130 — TEXT SIZE (Round 28, pick ①, new `src/textsize.js` = `window.TDTextSize` + CSS in `index.html`; saved by the ⚙️ Settings hub, `tdr-settings`).** A Normal / Large / Extra row in ⚙️ Settings scales the READING text: every pop-up card (`.ov-card`) and the 4th-down panel, by x1.12 / x1.25, with a body class (`ts-1` / `ts-2`) and one `zoom` rule each, so it cannot touch a game rule. ⚠️ **Width and max-height are divided by the same factor** (`width: calc(min(92vw,420px) / 1.25)`, `max-height: calc(86vh / 1.25)`) because `zoom` multiplies viewport units too: without that a x1.25 card would be 115vw wide. ⚠️ **WHAT IT DOES NOT SCALE (say this plainly): the live scoreboard, the in-game bar and the on-field buttons.** They sit at fixed pixel positions measured against 375 wide in earlier rounds (D-pad, edge slots, status bar), so enlarging them would push buttons into each other. Normal is byte-identical to before (no class, no rule). Checked at 375x812 with the real overlays (season, stadium, settings, team, shop, trophy, awards, box score) at all three sizes: every card stays 15 to 360 px wide and inside 57 to 755 px tall, no sideways scroll (`scrollWidth` 375), the text visibly bigger at Extra and the long cards scroll inside. NOT checked: a real phone's own rendering of `zoom` (it is supported in Chrome, Safari and Firefox 126+; an older Firefox ignores it and would simply show Normal), and the pop-ups built later by modules at runtime (they use the same `.ov-card` class, so they inherit it, but I only opened the eight above). Cache-buster `?v=333`.
  - **🛑 v4.129 — polish: the Take a Safety button lost its number.** It said `⑤` but the panel's ④ (QB Sneak) is hidden almost always, so the phone panel read ① ② ③ ⑤. Unnumbered now. Found in the Round 27 end-of-board phone check (375x812): the 4th-down panel with the safety showing is 4 rows, 55-70px each, ending at y638, no overflow, 0 sideways scroll. Round 27 end-of-board: 161 modules on ONE cache version, `TDGuide.missing()` empty, the four new APIs present. NOT done: a full played game, the 56-overlay portrait audit, and a real-thumb feel check of Second Effort's 0.4s window. Cache-buster `?v=332`.
- **🧱 v4.128 — PANCAKE BLOCK (Round 27, pick ⑧, new `src/pancake.js` = `window.TDPancake`; `nearBlocker()` split into `nearBlockerRaw()` + a reporting wrapper in main.js; no save).** Your linemen are real sprites (a rusher within 30px of an OL is slowed), but a won block was invisible. When a lineman has held the SAME rusher blocked for 1.1s in a row he FLATTENS him: the rusher is squashed flat and dimmed for 0.7s (⚠️ scale and alpha, NOT rotation, because `steer()` rewrites the rotation every frame and a flip would be undone instantly), an announcer line says so, and while down he moves at 35% of his blocked speed (`pkMult(d)` multiplies the three `rushSlow * ppRush()` lines). ⚠️ **ONE PANCAKE A PLAY** and only for a rusher that was ALREADY being blocked (that is what counted the 1.1s), so it is a brief further slowdown of a man already losing and can never turn a pocket into a wall; a free rusher is never touched. ⚠️ **PASS-RUSH ONLY:** it only counts while `nearBlocker()` runs (DL pass rush); runs, kicks and 2-player red-team drives never reach it. Checked in a live page: real pass snap, the tick ran on the two DL (blocked-time counter reached 701ms before the play ended); then driven with synthetic times on a real defender sprite: the pancake fires at 1150ms of continuous block, squashes scaleY 0.25 -> 0.1 and dims to 0.7, RESTORES to 0.25 / 1.0 after 700ms, a SECOND rusher the same play is not pancaked, a 300ms gap resets the count (1.0s + gap + 0.5s = no pancake), and an unblocked rusher is untouched. 🟡 **HONEST LIMIT: it will be RARE.** The real play ended before any block held 1.1s in my live run, because an unblocked sack comes at about 0.93s; it needs a long pocket (Max Protect, a QB who holds the ball, a stunt that failed). I did NOT see a pancake happen in a real play, only in the driven test. Cache-buster `?v=331`.
- **🛡 v4.127 — GANG TACKLE (Round 27, pick ⑦, new `src/gang.js` = `window.TDGang`; one block in `checkTackle`; no save).** ⚠️ **SCOPED DOWN FROM THE CHART, HONESTLY:** the chart imagined "two tacklers = down on the spot, one alone can be broken", but the game already HAS the 'one man can be broken' half (the 💪 stiff arm, a shop item or a 🛡 Bruiser trait, one roll per play on the first tackle), and the CPU's drives are a stat sim with no individual tacklers. So the real feature is the other half of that: if a SECOND defender is within 2.4 tackle-lengths (36px) of the runner at contact, it is a GANG TACKLE and the stiff arm gets NO roll (it keeps its once-per-play use for a later contact), with one announcer line a play, said only when you actually had a stiff arm to lose. ⚠️ **IT ONLY TAKES AWAY SOMETHING YOU PAID FOR:** for a player with no stiff-arm gear or trait the roll never happened, so the game is byte-identical for them; a lone tackler behaves exactly as before; it adds no tackle and no yard. Checked in a live page with the stiff arm forced to 100%: ONE defender on the runner = stiff arm used, runner shrugged him off; TWO and THREE defenders = no stiff arm, `G.gangSaid` set, runner tackled; a lone tackler again after = stiff arm used again. `TDGang.count()` also checked on positions (30px away counts, 15px counts, a far man does not). NOT MEASURED: how often two defenders are that close at a real contact (unknown without a long played sample), so the cost to a stiff-arm owner is bounded only by the gear's own 10-25% chance and one use a play. Cache-buster `?v=330`.
- **👥 v4.126 — TACKLE ASSISTS (Round 27, pick ⑥ REPLACED, in `src/gamestats.js` + one line in `src/boxscore.js`; per-game stat only, nothing saved).** ⚠️ **THE ORIGINAL PICK WAS SWAPPED (third time this round):** Blitz Pickup's premise ("the back never stays in to block") is false, `protect.js` MAX PROTECT already keeps the running back in to block (`TDProtect.blocking`). New pick: about 35% of ORDINARY tackles (a run or a completion, never a sack, takeaway or incompletion) credit a SECOND defender with an `ast`, shown as "N assists" in the Defensive Box Score. ⚠️ **A STAT ONLY:** it adds one number to a different man's row, never a yard, `tkl` is untouched so existing totals do not move, and it is drawn after the first man's credit (and `lastCredit`) is fixed, so the takeaway-credit rule is unchanged. It only exists on the 1-player defense sim's plays (the only place tackles are credited to named defenders). Measured on the real `noteDefense` over 3,000 run plays and 3,000 completions: tackles 3,000/3,000 (unchanged), assists 1,058 and 1,069 (35.3%), and over 500 each of interceptions, forced fumbles, sacks and incompletions: 0 assists with int/ff/sack counts untouched; `newGame()` resets to 0. NOT checked: the box score card rendering the new line (one `bits.push` beside the existing ones), and Awards Night (it reads fixed keys, so `ast` is ignored there). Cache-buster `?v=329`.
- **💪 v4.125 — SECOND EFFORT (Round 27, pick ⑤, new `src/churn.js` = `window.TDChurn`; three hooks in main.js; no save).** Once a QUARTER, when you are wrapped up on a SHORT run (4 yards or less), the runner stops and you get 0.4s to drive your legs with SPACE / the big HIKE button (already the runner's move, so no new button): pressed within 0.13s = +3 yds, 0.26s = +2, 0.4s = +1, no press = the play ends exactly as before. ⚠️ **SMALL ON PURPOSE:** only stuffed runs, never the QB, never in 2-player, and ONE per quarter (at most about 4 a game), so it cannot turn every run into a first down. ⚠️ **IT RUNS AFTER THE FUMBLE ROLL** (`checkTackle` rolls the fumble first), so it can neither cause nor prevent one. Hooks: `checkTackle` returns early while `TDChurn.pending()`; the non-fumble `endPlay('tackle')` there becomes `TDChurn.start(ctx, done)` where `done(yds)` moves the carrier `yds * PX_PER_YARD` forward, checks for a touchdown, then ends the play; `controlBallCarrier` freezes the runner while pending and reads `consume('snap')` into `TDChurn.tap()`; `TDChurn.newGame()` next to `TDGas.newGame()`. Checked in a live page (carrier forced under a defender, no stubs): an early press paid +2 (pressed ~200ms after the wrap-up), no press paid 0 and the play still ended, a second wrap-up in the same quarter did NOT open the moment, and a press right at the 400ms edge paid 0; the pure tier table (0/100/130 -> 3, 131/260 -> 2, 261/400 -> 1, 401/none -> 0) and the eligibility rules were checked too. 🧪 **TEST TRAPS HIT ON THE WAY:** (1) stubbing `Math.random` to a constant while `endPlay` builds banner text makes Phaser throw `Cannot read properties of null (reading 'context')` and kills the loop, same as the Round 20 lesson: never stub it across a Phaser build; (2) the first-run tutorial overlay PAUSES the game loop, so a scripted test sees nothing happen until it is skipped; (3) the console buffer keeps old errors across a reload, so compare counts, not presence. NOT checked: how it FEELS on a real phone (is 0.4s a fair window for a thumb?), and the +2/+3 tiers on a real human tap. Cache-buster `?v=328`.
- **🚑 v4.124 — INJURY REPORT (Round 27, pick ④ REPLACED, in `src/season.js` `injuryHTML()`; no save).** ⚠️ **THE ORIGINAL PICK WAS SWAPPED (again):** Cutback's premise ("a run only goes where you point it") is wrong. `controlBallCarrier` sets the runner's velocity instantly from the D-pad every frame (no turning inertia) and a swipe already drives a dash/cut (`dashVelocity()`), plus Juke and Hurdle exist, so a cutback would have been a second copy of what steering already does. New pick: one line on the Season screen, under the header, saying who is hurt BEFORE you play the week: `🚑 Ravi Rivera (QB) · a knock · out 1 more game`, or `✅ Everyone is healthy.` Read straight from `TDInjury.injured()`; DISPLAY ONLY, it changes nothing. Hidden once the season is over, and hidden if `injuries.js` is absent. Checked in a real page with a seeded season: healthy line, then after `TDInjury._hurt()` the exact hurt line and `injured()` agreed; 0 console errors. Checked at desktop width only (the line is one short `se-ticker` row like the league ticker's). Cache-buster `?v=327`.
- **💯 v4.123 — PERFECT SEASON (Round 27, pick ③ REPLACED, in `src/achievements.js` + one call in `src/season.js`; saved in the existing `tdr-ach`).** ⚠️ **THE ORIGINAL PICK WAS SWAPPED:** Shovel Pass was on the chart, and on reading `screen.js` it is mostly a Round 18 Screen Pass already (the back to the flat behind a short throw, the file even names the swing and flat routes as its neighbours), so it would have shipped a near-duplicate. Max OK'd swapping it. New pick: a 💯 PERFECT SEASON badge (60 coins) for winning all 6 regular-season games. `season.js` `reportResult` calls `TDAchieve.perfectSeason()` the moment the regular season ends (after `startPlayoffs()`) with `l === 0 && w >= REG_WEEKS`; `unlock('perfect')` is idempotent, pops the usual toast and pays once. Checked in a real page with a seeded 5-0 season: winning game six unlocked it (+60 coins, phase moved to the semifinal), a repeat returned false, the Trophy Case list includes it; the same 5-0 season with a LOSS in game six stayed locked (5-1). NOT checked: the Trophy Case grid layout with one more badge. Cache-buster `?v=326`.
- **🆕 v4.122 — ROOKIE OF THE YEAR (Round 27, pick ②, in `src/awards.js`; saved as `seen` inside the existing `tdr-awards`).** Awards Night now has a 6th trophy: the best season (same MVP score as the big trophy) among players who were NOT in any earlier season's tally. Winner also gets 15 XP through `TDDraft.grantXp` (about two camp sessions). ⚠️ **HOW "ROOKIE" IS DEFINED:** `A.seen` is the list of every name that has appeared in a PAST ceremony's tally. Anyone new this year is a rookie; if `seen` is empty (the very first ceremony on a save, or an old save that predates this) there is NO rookie award, because in year one everyone is new. So the first ceremony after this update has none and the award starts from the second. A drafted rookie, a free-agent signing, a contract-walk replacement and an injury stand-in who played all count (they are all new names). ⚠️ **Reads only the saved tally**, so it can never crown someone who did not play, and `seen` is capped at 200 names. Checked in a real page with a seeded tally: Gio Flash (TE, 3 games, 3 TD, 5 catches) beat a one-game walk-on and won; the shelf showed MVP / Best Hands / Rookie / Coach in that order; his ovr/xp went 0 -> 15 XP; `seen` grew to include all four names. NOT run: a second year where the same names return (the filter is `seen.indexOf(name) === -1`, so they cannot win again), and the Trophy Case screen's layout with six rows. Cache-buster `?v=325`.
- **🛑 v4.121 — INTENTIONAL SAFETY (Round 27, pick ①, new `src/safety.js` = `window.TDSafety`, `takeIntentionalSafety()` in main.js; no save).** A `⑤ 🛑 TAKE A SAFETY` button on the 4th-down panel, ONLY when it is a smart call, all at once: last period, 2:00 or less, ball inside your own 10, and you lead by 3 to 8 points (`TDSafety.offered(ctx)`, a pure function). A 3-point lead survives the 2 points as a 1-point lead; 9+ needs no gift; under 3 the safety would hand them the lead. ⚠️ **IT REUSES THE REAL SAFETY ENDING** (`+2` to them, `advanceClock(TIME_SCORE_PLAY)`, `G.next = fresh 20`, `G.kickFrom = 20`, a `TDDrives` line), so there is no second rule to drift, and `takeIntentionalSafety()` RE-CHECKS the offer so a stray tap can never give away points when it was not a smart call. ⚠️ **It can never cost you the lead:** the offer needs `lead - 2 >= 1`. Checked: the offer table (base true, 3rd quarter / 3:20 left / 12 yds out / lead 2 / lead 9 / behind / null all false; lead 3 and 8 true); then a live 1-player game set to Q4, 1:30, own 6, up 20-14: the button showed, one tap made it 20-16, took the clock to 1:15, hid the panel, set `kickFrom` 20, and 3s later the game was in the free kick (`kickKind: 'kickoff'`). The scoreboard read SEA 20 - NYG 16. NOT tested on a real phone layout (the panel now has up to 5 rows; the button only appears in a rare spot), and the button has no keyboard number. Cache-buster `?v=324`.
- **🏆 v4.120 — NEUTRAL-SITE CHAMPIONSHIP (Round 26, pick ⑧, `homeaway.js` `decideNeutral()`/`neutral()`, one line each in `crowd.js` `stands()` and main.js `beginGame`; no save).** The MAX BOWL (the season's title game) is played at a neutral site: no home crowd for either side, plain kits, and a one-line announcer note. It reads the season's own phase (`TDSeason.table().phase === 'maxbowl'`) and stashes `G.neutralGame` once in `beginGame`, exactly like `G.awayGame`. What changes in the title game only: ⚖️ `crowd.js` `stands()` is false, so your 📣 home-crowd tilt (up to -6% on their offense) is gone and it does NOT flip to a hostile road crowd either (×1 exactly); `kitFor()` returns the plain team kit (no 🏷 throwback); `silent.js` and `twelfth.js` ask `TDHome.away()`, which stays false, so neither road effect applies. ⚠️ **Measured on the real functions** (maxed-out streak, starter stadium): Max Bowl oppOff ×1 vs ×0.9772 for a regular or semifinal home game; semifinal, regular season, the 🏆 Playoff Tournament (`playoffGame`) and a non-season game are all unchanged (0.9772 / 0.9772 / 0.97 / 0.994). ⚠️ **It makes the title game a little HARDER for anyone who built a big stadium** (their crowd edge is gone for that one game, by design: the whole point is that it is not your house). ⚠️ **TEST TRAP FOUND ON THE WAY:** `sortedStandings()` reads the module variable `S`, which is loaded once at page start; a save written into localStorage AFTER load makes `TDSeason.table()` throw `Cannot read properties of null (reading 'league')` (it was already true before this round, `S.league` was read there too). In real play `S` is always current (it reloads after every game), so I left it, but seed a season BEFORE the page loads when testing. Not run through a full real Max Bowl game: only the decision, the crowd multiplier and the kit were checked. Cache-buster `?v=323`.
- **⏰ v4.119 — TRADE DEADLINE (Round 26, pick ⑦, `season.js` `tradeOpen()`/`tradeNote()` + guards in `draft.js`; no save).** Trades are open in the offseason and for the first 4 season games, SHUT from the 5th game through the semifinal and Max Bowl, and re-open the moment the season is over (champion/eliminated) or none is running. Week 4 shows a warning on the Season screen ("last chance before game 4"); once shut, the Season screen and the Team > Trade and Requests tabs say so. ⚠️ **EVERY TRADE ENTRY ASKS FIRST:** `windowShut()` guards `acceptOffer`, `acceptRequest`, `tradeUp`, `tradeDown` (which also covers `acceptCall`, it calls `tradeDown`) in draft.js, each refusing with a flash instead of silently doing it. ⚠️ **No season running = always open**, so a player who never starts a season sees the old game exactly. The check reads the season SAVE (`load()`), not a cached copy, so it is never stale. Checked at 375x812 through the real screens: states none/wk1/wk4/wk5/semifinal/maxbowl/eliminated/champion answer open/open/open(warn)/shut/shut/shut/open/open; with the window shut a real ACCEPT tap left the roster byte-identical and the banner showed; with it open (and coins) the same tap changed the roster. NOT individually tapped: the rival-request accept and the draft-pick trade buttons (they share the same one-line guard, so a typo is the only way they differ). Cache-buster `?v=322`.
- **✍️ v4.118 — CONTRACT EXTENSIONS (Round 26, pick ⑥, new `src/contracts.js` = `window.TDContract`; saved as `tdr-contracts` `{yrs:{id:n}, pending}`; hooks in season.js).** Every starter now has YEARS LEFT (1-3, steady per player id). When a season ENDS (`reportResult` reaches champion/eliminated; guarded by `S.contractsTicked`) every deal ticks down one year. ONE expiring starter (the best) is put up: the Season screen shows `✍️ CONTRACT UP` with EXTEND (2 more years, ~4 coins per $M of salary, min 10) or LET HIM WALK (a bench player 6-14 overall lower takes the slot via `TDDraft.swapIn(slot, makeBenchPlayer(...))`). Ignore it and he walks when the next season starts (`onPlay` calls `TDContract.newSeason()`). ⚠️ **ONE PLAYER A SEASON:** every other expiring deal that year gets a 1-year reprieve, so a roster can never be gutted at once. ⚠️ **ALWAYS EIGHT DEEP:** a walk refills the slot in the same call (checked: 8 before, 8 after). ⚠️ **Create-A-Player's `custom` star has no contract and never walks.** ⚠️ **HOLDOUTS ARE NOT BUILT:** the chart's "a holdout can skip him a week" half is dropped on purpose (a week with a man missing needs the injury stand-in machinery plus a second reason to lose a starter); the extend-or-walk choice is the whole feature. Checked at 375x812 through the real season code: a lost Max Bowl ticked the deals and put Cruz Fox (RB, 70) up at 28 coins; with 0 coins EXTEND was refused, with coins it charged exactly 28 and reset him to 2 years; a second pending walked and the slot held a same-position bench man (66 → 52, inside the -6..-14 band); the panel's buttons are 64px tall and fit (43-332 of 375). Not tested: the auto-walk when a season restarts with the question unanswered (one `if (pending) walk()` line), and an injury stand-in being in the slot at the tick. Cache-buster `?v=321`. (The three 500s in the console were external requests, no localhost file failed.)
- **🧮 v4.117 — TIEBREAKERS (Round 26, pick ⑤, in `src/season.js`: `regularGames()`, `miniWins()`, `h2hTags()`; no save).** ⚠️ **The chart said "no tiebreak rule" and that was HALF wrong:** `sortedStandings()` already broke ties on point difference. What was missing was head-to-head, so a team that had BEATEN a rival could sit under it because the rival had run up a score on a third team. Now, among teams on the SAME win count, whoever won more of the games played between those tied teams goes first (two teams: the head-to-head; three or more: the mini-table), then point difference as before. A small yellow `H2H` tag in the table marks a team placed by it, and the heading says "tied? head-to-head, then point diff". ⚠️ **It only compares teams already tied on wins** (`mini` counts a game only when both sides have equal `w`), so it can never lift a team over one with more wins; it is a pure function of `S.results` + `S.around`, and where those are missing (an old mid-season save has no `around` for early weeks) every count is 0 and the order is the old rule exactly. **It DOES change real seeding** (the top 4 come from `sortedStandings()`), by design. Checked at 375x812 on a hand-built table: SEA (diff -26) now sits above SF (+39) because SEA beat SF 17-16, LAR 1-0 stays first on wins, DAL/PHI (tied, never met) fall through to point diff; table fits (right edge 342), 0 console errors. Cache-buster `?v=320`.
- **🔮 v4.116 — PRESEASON PREDICTIONS (Round 26, pick ④, in `src/season.js`: `PRED`, `makePrediction`, `settlePrediction`, `predictHTML`; saved as `S.predict` inside the existing `tdr-season` save).** Before your first game of a season you CALL the finish: 🏅 winning record (4+ of 6) pays 20, 🎟 make the playoffs (top 4) pays 40, 🏆 win the Max Bowl pays 100. A miss costs nothing. ⚠️ **READ-ONLY on the game:** it never touches a play, a roll or the standings; it only reads the finished season (`rec`, `seeds`, `champion`) and pays coins once through `TDShop.earn`, from `settlePrediction()` just before the final `save()` in `reportResult`. ⚠️ **LOCKED:** `canPredict()` is false after week 1, after a result, or once a call exists, so `makePrediction` refuses a second go (tested: `predict('champ')` after `wins` returns false). An old save has no `predict` and shows no call box until a NEW season starts. The three boxes are rebuilt by `render()`, so ONE delegated `pointerdown` on `#season-body` handles them (a per-button listener would die on every render). Checked at 375x812: boxes fit (right edge 342 of 375), call locks and shows `🔮 YOUR CALL`, then six 30-10 wins settled it `done/hit` and paid exactly +20. The champion and playoffs paths share the same code but I only ran the winning-record one end to end. Cache-buster `?v=319`.
- **📣 v4.115 — PRE-GAME SPEECH (Round 26, pick ③, new `src/speech.js` = `window.TDSpeech`, no save).** Before the kickoff of a one-player REAL game (season, playoff, rival, boss) you pick one of three speeches: 🔥 FIRE THEM UP (yours ×1.02, theirs ×1.012), 🧘 STAY CALM (theirs ×0.985, yours ×0.99), 🤝 KEEP IT PLAIN (nothing). Net edge for you is about +0.8% / +0.5% / 0, so the best-to-worst spread is about 1%, a coach's tweak and never a result-decider. Multiplies `G.myOff`/`G.oppOff` once at the choice, AFTER `beginGame` set them; `beginGame` rebuilds them next game, so nothing carries over. Chained in `beginGame` scout card → speech → coin toss (`afterScout` now asks `TDSpeech.pregame(afterSpeech)`; `afterSpeech` is the old toss line). Friendlies, drills, house rules, all-star, Superstar, sim and 2-player never see it. ⚠️ **The kickoff can never be held forever:** a 30s timer picks KEEP IT PLAIN, and a `fired` guard stops a double tap running `done()` twice. Checked at 375x812 by calling the real panel: 3 buttons (76-89px tall, 44 minimum), exact ratings after each choice, `done` called once per choice, 0 console errors. Not run through a full real kickoff, only the panel and its callback. Cache-buster `?v=318`.
- **🏟 v4.114 — ATTENDANCE (Round 26, pick ②, in `src/stadium.js`: `fillFor()`/`kickoff()`, one line in main.js `beginGame`).** The house is no longer always full. At KICKOFF the crowd is worked out: 70% of your seats on a quiet day, up to 100% with a 5-win streak, and a SELLOUT for a playoff, the Max Bowl/semifinal, a rival or the boss. `gameBonus()` scales the gate by it: 60% of the gate on a thin house up to the full gate on a sellout, never below 1 coin. The Stadium screen shows `🎟️ Last crowd: 80,280 of 97,900` (saved as `s.last` inside the existing stadium save, no new key). A sellout in a real stadium (>8,000 seats) gets one announcer line, nothing else speaks. ⚠️ **READ THE STREAK AT KICKOFF, NOT THE WHISTLE:** `endGame` calls `TDStreak.recordResult` (main.js ~4894) BEFORE `gameBonus` (~4915), so at the whistle a loss has already wiped the streak that filled the seats. ⚠️ **A starter stadium is byte-identical:** its gate is 1 coin and `max(1, round(1*0.88))` is still 1. Measured on the real functions: a 97,900-seat stadium pays 13/14/14/15 at streaks 0/1/3/5, so a cold streak costs at most 13% of a 15-coin gate. Cache-buster `?v=317`.
- **📰 v4.113 — POWER RANKINGS (Round 26, pick ①, in `src/season.js`: `rankThrough()` + `powerHTML()`, no save).** A weekly 1-to-8 list on the Season screen under the league ticker, with ▲/▼ moves against last week. Rating = AVERAGE MARGIN of victory, then wins, so a 6-0 team that squeaked by sits under a 5-1 team that won big. ⚠️ **DISPLAY ONLY:** built from the games `record()` already counted (`S.results` for you, `S.around` for the others), never a second roll, and nothing reads it back: playoff seeds still come from `sortedStandings()`. Last week's list is recomputed by filtering the same games to `week-1`, so the arrows need no saved state. Checked on a seeded 2-week season at 375x812: ranks and arrows hand-verified (PHI +8.5 up 3), fits the card, 0 console errors. Cache-buster `?v=315`. Found along the way: `sortedStandings()` ALREADY breaks ties on point difference, so Round 26 pick ⑤ Tiebreakers is only half new (head-to-head is the missing half).
- **✏️ v4.112 — DRAW YOUR OWN PLAY (Round 25, pick ⑧, new `src/sketch.js` = `window.TDSketch`, no save).** ⚠️ **NAME:** `window.TDDraw` is the 🎭 DRAW play (`draw.js`), which the SPECIAL cycle already references, so this is `TDSketch` (grepped before writing). An eighth-ish entry on the 📋 SPECIAL cycle, ✏️ SKETCH: landing on it opens a drawing pad (a full-screen overlay with a 300×300 canvas showing 30 yards upfield of your first receiver, a faint line every 10 yards, CLEAR and DONE); drag from the white dot, tap DONE, and he runs the route you drew. ⚠️ **THE LIMITS THAT KEEP IT HONEST:** the line is cut at 320px (about as long as the longest built-in route) and reduced to at most 6 waypoints one every ~52px (so a jittery zig-zag collapses toward a straight line); he runs it at 0.9 of a built-in route's speed and SITS DOWN at the last waypoint; a route under 40px is a plain straight route; keyboard is switched off while the pad is up. `routeVelocity`/`routePath` got one `case 'sketch'` each. 🐛 **BUG FOUND BY THE FUZZ:** a route drawn off the sideline ran him out of bounds, and 'out of bounds' measured as the MOST open spot on the field (a 48px gap, repeated 5 of 5 runs, because nobody follows him there). Waypoints are now clamped inside the field (x 12–521). ⚠️ **MEASURED in the real game (rush removed, man coverage; nearest defender to him at 0.92s / 1.33s):** the built-in routes 22 / 26px (streak 11 / 8px); **50 random drawn routes (2–5 segments, random directions): mean 21 / 20px, none out of bounds**; the 4 best of those 50 replayed 5 times each averaged 21–26px / 24–29px, i.e. **the same as the default route, and no repeatable edge** (before the clamp the best 'route' repeated at 48/48). ⚠️ **SEEN AND TAPPED at 375×812:** the pad fits with nothing clipped; a real finger drag from the white dot to the upper right drew a 175px route as 2 waypoints, DONE closed the pad and stored `G.sketchPts`. ⚠️ **NOT DONE:** the drawn route preview line on the field and the receiver actually running it in a live game were not looked at on screen (the fuzz drove him through `routeVelocity` by hand); the SPECIAL button's label 'SKETCH' at 375 wide was not looked at; and a kid can draw the same winning-ish route every down, since the defense does not learn it. The SPECIAL row in the guide names it. 0 console errors.
- **🏅 v4.111 — LEGACY SCORE (Round 25, pick ⑦, new `src/legacy.js` = `window.TDLegacy`, NO save of its own).** One number in the Trophy Case, built ONLY from things the game already saves and exposes, read live through each owner's public API: 🏆 each Max Bowl title ×40, 🥇 each Hall of Fame entry ×12 (`TDDynasty.hof()`), 📚 each dynasty season ×10 (`TDDynasty.history()`), 🎖 each trophy-shelf award ×5 (`TDAwards.shelf()`), 🏅 each badge ×3 (`TDAchieve._got()`), 📖 each record above zero ×2 (`TDRecords.bests()`), 🎮 each finished game ×1 capped at 100. Tiers: ROOKIE 0–29 · STARTER 30–99 · STAR 100–199 · LEGEND 200–349 · IMMORTAL 350+. `trophy.js render()` calls `TDLegacy.paint()`, which draws a card under the four record tiles ('⭐ 110 / STAR / 90 to LEGEND / titles 80 · games 30'). ⚠️ **IT KEEPS NO TALLY:** nothing here can disagree with the screens it is built from, and `inputs()` turns any missing module or non-number into 0. ⚠️ **THE GAME COUNT IS CAPPED AT 100:** a grind alone tops out at STAR. **MEASURED (the pure `score()`):** a fresh install 0 ROOKIE; 5,000 games and nothing else 100 STAR (cap held); one title + 20 games 60 STARTER; 3 titles + 60 games + 8 badges + 2 awards + 3 seasons 244 LEGEND; a long career (6 titles, 6 HoF, 8 seasons, 10 awards, 25 badges, 12 records, 300 games) 641 IMMORTAL. **SEEN at 375×812:** with titles = 2 and games = 30 stored, the Trophy Case showed the card between the four tiles and the buttons, nothing clipped. ⚠️ **NOT DONE:** the weights were not checked against a real long save (I had no multi-season save to read), so the tier thresholds are a first guess, and the card only updates when the Trophy Case opens. The test titles/games were removed from the preview's localStorage. 0 console errors.
- **🚑 v4.110 — IN-GAME INJURY (Round 25, pick ⑥, in `src/injuries.js` + two guarded lines in `beginGame` and `setupPlay`, rides the existing injury save).** In about one game in ten a starter goes down mid-game and his stand-in runs on for the rest of it. It reuses `hurtSomebody()` whole, so every old rule holds: never two hurt at once, never in the game right after an injury (`s.cleared`), never before 4 games played, a 1–3 game knock, and the stand-in is REALLY swapped into the roster by `TDDraft.swapIn`. New: `gameStart()` (beginGame) decides at kickoff whether this game has one and at which of YOUR snaps (a play number from 8 to 28); `midGame()` (setupPlay, only for your own plays, never a fresh-drive/kickoff start) fires it, never in drill / house rules / all-star / sim takeover / superstar / two-player, with a '🚑 X is down with … — Y runs on!' line. This game's final whistle counts as the first game of the knock, so a 1-game injury heals at the end of the same game. ⚠️ **MEASURED with the real functions (3,000 games; games-played stubbed to 10):** **9.4%** of games had one (nominal 10%), always between play 8 and play 28; all four gates held in 400 games each (right after an injury game, a special game mode, somebody already hurt, fewer than 4 games played: 0 injuries each). ⚠️ **CHECKED ON THE ROSTER:** one real run hurt TE Kenji Kim for 2 games, `TDDraft.playerAt(slot)` then returned his stand-in Bo Adeyemi, the squad's ratings changed, and after the same game's whistle he had 1 game left (so this game counted as the first). ⚠️ **HONEST LIMIT:** mid-game the stand-in only changes what reads the roster LIVE (the sim's `teamOverall`); the live players' speeds and the opponent's strength were set at kickoff, so on the field the swap is partly bookkeeping until the next game, where it is fully real. Nothing happens on a scoring snap because the trigger is the NEXT snap's setup, but I did not run a full game to see one. The test injury, games and roster were removed from the preview's localStorage. 0 console errors.
- **🌦 v4.109 — WEATHER TURNS (Round 25, pick ⑤, in `src/weather.js` + two guarded lines in `startBreak`/`endBreak`, no save).** On AUTO weather, the sky can change at halftime. `forecast()` runs when the half's break screen opens (30% of the time) and shows a toast ('⚠️ FORECAST: ☀️ CLEAR moving in for the second half'); `turn()` makes it so when you tap to start the second half (body weather classes swap and the announcer says 'THE WEATHER TURNED!'). A front moves ONE step along `FRONT` (clear → rain/wind/night, night → rain/clear, rain → clear/snow/wind, wind → clear/rain, snow → clear/blizzard/rain, hot → clear/rain, blizzard → snow/clear): never the same kind, never straight to the other extreme. ⚠️ **NOT WHEN YOU CHOSE:** a weather picked on the menu button is a promise (`pref !== 'auto'`), and a themed 🎃 event sky is locked (`forGame(force)` sets `locked`; every `forGame` also clears any pending front). Both teams feel it (everything already reads `current`). ⚠️ **MEASURED (20,000 games drawn from the real auto weights, the real `FRONT` table and `TURN_P`):** it turns in **29.5%** of games, **0** same-kind results, **0** non-neighbour results; the mean catch multiplier goes **0.9012 → 0.9050** and the mean fumble multiplier **1.192 → 1.210**: a turn is near-neutral on average (≈ +0.4% catching, +1.5% fumbling), so it is variety, not a hidden edge. ⚠️ **SEEN / RUN with the real functions:** `forecast(0.01)` from rain gave the CLEAR forecast, `turn()` swapped `wx-rain wx-active` for nothing (clear) and said the line, a second `turn()` and a no-roll `forecast(0.9)` returned '' and the toast showed at the top of the screen. ⚠️ **NOT DONE:** the path through a real halftime (the break screen opening → the tap → the second half) was not run end to end, the non-AUTO refusal was read in code and not run, and the toast was not looked at at 375 wide. The kicking screen's wind and field goals read `fgMult` live, so a turn to wind or rain really changes the second half's kicks. 0 console errors.
- **🗣 v4.108 — HALFTIME ADJUSTMENTS (Round 25, pick ④, new `src/halfadj.js` = `window.TDHalfAdj`, no save).** When you tap to start the second half of a 1-PLAYER game, a panel reads their first half back ("8 runs for 40 yds (5.0 a play) / 8 passes for 83 yds (10.4 a play)", with a ★ on the side that hurt more once there are 3+ plays of each) and you pick ONE adjustment for their second-half drives: 🧱 STOP THE RUN `{runGain .83, stuff +.03, passGain 1.12, bigPass +.02}`, 🛡 STOP THE PASS `{passGain .93, incomplete +.025, runGain 1.30, bigRun +.01}`, or 😌 EASE OFF (no scheme change, `TDGas.timeout()` refills your legs). It folds under any 🗣 defense call in `TDDefense.mods()` (gains multiply, the rest add) and only reaches the 1-player CPU drives (`DefenseSim.play`). Wired by: `noted(side,yds)` in `DefenseSim.apply`, `reset()` in `beginGame`, `G.breakKind` in `startBreak`, and a `gate(cb)` line in `endBreak` (the panel returns true while it is up, so SPACE or a tap on the break screen cannot skip it). ⚠️ **THE FIRST CUT WAS A FREE UPGRADE:** at `run .85 / pass .92` BOTH adjustments cut yards at every lean (stop-the-pass −0.27 even against a run team), so they were pushed apart three times. **MEASURED with the real `DefenseSim._play`, yards per play they get (3,500–4,000 snaps per cell, `TDScout.passLean` overridden; lower is better for you):** lean .35 (run team): none 3.80, run **3.60**, pass 4.06; lean .45: none 4.21, run **4.06**, pass 4.27; lean .56 (balanced): none 4.51, run 4.59, pass 4.67 (**ease off wins**); lean .75 (pass team): none 5.02, run 5.31, pass **4.83**. So each scheme is right against its own kind and wrong against the other, and against a balanced team you should not adjust at all. ⚠️ **SEEN AND TAPPED at 375×812:** the panel (first-half lines, ★, three 56px-tall buttons) fits with nothing clipped; a real tap on STOP THE PASS closed it, set `TDDefense.mods()` to passGain .93 / runGain 1.30 and `gate()` then returned false; reset restored 1. ⚠️ **NOT DONE:** the whole path through the real halftime (`startBreak('half')` → tap → panel → second half) was not run end to end (the harness drove `gate()` directly); the ★ is read from the first half's yards per play only, so 8 plays of each is a small sample. 0 console errors.
- **🛏 v4.107 — BYE WEEK (Round 25, pick ③, in `src/season.js` + a 1-line `rest()` in `src/injuries.js`, rides the season save).** Once a season, after week 3 and before week 4, the Season screen's play button reads `🛏 TAKE THE BYE WEEK` instead of a game. ⚠️ **IT IS NOT IN THE SCHEDULE OR THE STANDINGS:** no game is played by anybody, so no row, no result and no playoff maths can change (`S.byeDone` is the only new state; `byeDue()` is week 4 and not yet taken). What it does: `TDInjury.rest()` heals anybody hurt, and 🏕️ camp holds one extra session (`TDTrain.session(true)`). `simNext()` returns null during the bye so 🎲 SIM THIS GAME cannot skip it. A note strip (`S.byeNote`) tells you what happened. ⚠️ **MEASURED in the preview through the real Season screen** (a season started with its own button, three results reported): the button read `🛏 TAKE THE BYE WEEK` and the header `Bye week (after week 3 of 6)` at week 4; `simNext()` was null; I hurt a player with the injury module's own `_hurt()`, pressed the button: he was healed, camp sessions went 0 → 1 (1 player trained), the note read 'everybody is fit again · an extra camp session (1 players trained)', **the standings table was byte-identical before and after**, week stayed 4 and the button became `PLAY WEEK 4 ▶` with `simNext()` live again. ⚠️ **NOT DONE / NOT SEEN:** no bye chip in the schedule row (a 7th chip would overflow the 6-column row), not screenshotted, not checked at 375 wide, and a season already in progress at week 4+ before this version never gets a bye (its `byeDone` is unset but `week === 4` only triggers if it is exactly there). The test season, injury and camp saves were removed from the preview's localStorage. 0 console errors.
- **📺 v4.106 — LEAGUE TICKER (Round 25, pick ②, in `src/season.js`, rides the existing season save).** The week's OTHER games were auto-played into the standings and thrown away. `reportResult` now also pushes each one into `S.around` (`{week,a,b,as,bs}`, the SAME `simGame` result `record()` counted: never a second roll), and the Season screen gets a `📺 AROUND THE LEAGUE (week N)` strip with the latest week's three games, the winner's score in gold. A season saved before this has no `around` and simply shows no strip until the next game. ⚠️ **MEASURED / SEEN in the preview with a real season started from the Season screen's own START SEASON button:** after `reportResult(24,17)` the strip read `LAR 28 · BAL 16 / WAS 24 · BUF 13 / IND 10 · HOU 7` (three games, week 1); after a second result it switched to week 2's three games; standings and week counter advanced normally (week 1 → 3); a screenshot at 800×600 shows the strip under the schedule and above the PLAY button without overflow. ⚠️ **NOT DONE:** the board also said 'and the game-over card'; the Season screen is what opens after a season game, so the strip lives only there. Not checked at 375 wide. The test season was removed from the preview's localStorage afterwards. 0 console errors.
- **🏷 v4.105 — THROWBACK JERSEYS (Round 25, pick ①, new `src/throwback.js` = `window.TDThrowback`, no save).** Once a season, in ONE home game, your players wear a retro kit: your jersey colour faded 55% toward cream and the helmet in your jersey's own colour. The game is the first HOME game of the regular season from week 3 on (fallback: the first home game of the year; a pure function of the schedule through `TDSeason.homeAway(w)`, so nothing is saved). `homeaway.js kitFor()` asks `TDThrowback.kit(team)` for a home game on that week, and `beginGame` says one line ('🏷 THROWBACK DAY!'). ⚠️ **COSMETIC ONLY:** two colour ints handed to `makeChibiTexture`; no team code, opponent, crowd or number changes, and away games keep the road whites, playoffs, quick games and bosses are never throwback. ⚠️ **MEASURED (schedule stubs through the real functions):** with home games at weeks 2/4/6 the throwback is week 4 only; home at 1/6 gives week 6 only; a lone home game at 3 gives 3; a season with NO home game has none (rare); a playoff game and a quick game are never throwback. A navy 0x002244 jersey becomes 0x848C84 with a 0x002244 helmet (a washed grey-green, clearly different from both the home kit and the road white). ⚠️ **NOT SEEN:** the kit on the field (pane), and the dedicated uniform kits (`uniform.js`) were not run through it: `kitFor` only handles the stock team colours, as before. 0 console errors.
  - **👁 v4.104 — LOOK-OFF (Round 24, pick ⑧, new `src/lookoff.js` = `window.TDLook`, no save).** An eighth entry on the 📋 SPECIAL cycle. The board said 'face one receiver, then throw to another', which needs an aim, and an aim held while you tap is exactly the fast-tap control Max ruled out. So the stare is a PRE-SNAP choice: your first receiver is the one you stare at (a white eye is drawn over him), and for 0.7s after the snap every back and linebacker (not the linemen) has his target slid 15% of the way toward that receiver (one line in `updateDefense`, only while the QB has the ball). Throw to the OTHER receiver in that window. ⚠️ **FIRST CUT WAS FAR TOO STRONG:** at a 50% pull for 0.9s the second receiver had **92–134px** of room (10–13 yards, against 20px plain): a free touchdown. **MEASURED after the retune to 15% / 0.7s (rush removed, 14 plays each, nearest defender, at 0.5 / 0.75 / 1.0 / 1.5s):** second receiver **58 / 50 / 32 / 31px** against plain 24 / 22 / 21 / 31: about +34px at half a second and +11 at one second, gone by 1.5s; the stare receiver stays covered (23 / 29 / 27 / 33 against 26 / 32 / 28 / 31). ⚠️ **THE PRICE IS TIMING, NOT A PENALTY:** the room lasts under a second and only on the other side, so a quarterback who throws to the man he is staring at gets nothing, and one who waits sees it close. ⚠️ **NOT MEASURED:** thrown-ball results, and the eye on screen (pane); the harness calls `afterSnap` by hand (the SPECIAL cycle does it in play). The SPECIAL row in the guide names it. 0 console errors.
  - **🧲 v4.103 — PICK PLAY (Round 24, pick ⑦, new `src/pickplay.js` = `window.TDPick`, no save).** A seventh entry on the 📋 SPECIAL cycle. Your two receivers line up in a tight bunch (11 yards apart, centred) and run shallow drags toward each other; the man covering each one moves with him at arm time (the defense does not re-line-up, so a bare bunch would hand out free separation). When they cross (within 28px, about 0.27s) the man covering the SECOND receiver (the nearest non-lineman to the pair against a zone) is run into: he keeps 15% of his speed for 0.9s. ⚠️ **THE PRICE IS A FLAG:** a throw made within 1.5s of the rub draws an offensive-pick flag 15% of the time (🟨 incomplete, the ten-yard loss and the lost down of intentional grounding: harsher than the real 'replay the down', on purpose). Wired in `updateDefense` (the tick and a speed factor) and the top of `resolvePass`. ⚠️ **MEASURED in the real game (rush removed, 14 plays each, nearest defender of the second receiver, 0.25 / 0.5 / 0.75s after the cross):** bunch alone **39 / 56 / 47px**, with the pick **46 / 83 / 101px**: +27px at half a second and +54px at three quarters. Three earlier cuts taught this: (1) with the original wide split the cross came at 0.92s, the same instant a standing QB is sacked, so the pick opened nobody in time; (2) a bunch without moving the defenders measured as free separation for any route; (3) measuring 'nearest defender of EITHER receiver' hid the effect, so the number above is the second receiver only. ⚠️ **NOT MEASURED:** completion/yards of thrown balls, the flag's real frequency in play, and what the bunch looks like on screen (pane). The SPECIAL row in the guide names it. 0 console errors.
  - **☂️ v4.102 — COVER 2 (Round 24, pick ⑤, in `src/defcall.js`, no save).** The seventh conditional defense call: a full-width button in the call row, offered only against a team whose pass lean sits BETWEEN 📦 stack (≤ .50) and 🤝 double (≥ .62): the balanced teams. Mods `{ bigPass −.07, incomplete −.03, passGain .96, sack −.01, runGain 1.12, bigRun +.02 }`. 🔥 **HOTFIX SHIPPED WITH IT (8033ff4):** v4.100's `stripsack.js` exported `window.TDStrip`, which is ALSO the name of ✋ Strip the Ball (`strip.js`, v4.89), so on the live site Strip the Ball's `TDStrip.ready` stopped existing and every defensive snap would have thrown. Caught by this pick's sweep (`TypeError: TDStrip.ready is not a function`); renamed to `window.TDStripSack`. **LESSON: grep `window.TD<Name> =` before naming a module.** ⚠️ **MEASURED with the real `DefenseSim._play` (2,000–2,500 snaps per cell; `TDScout.passLean` and `TDDefense.mods` overridden), yards per play / 20+ yard plays:** at lean .55: none 4.22 / 2.3%, blitz 3.38 / 4.0%, man 3.51 / 1.8%, zone 4.42 / 1.0%, double 3.86 / 0.2%, **cover 2 3.95 / 0.5%**; at .51: none 4.02, blitz 3.59, man 3.49, double 3.87, stack 4.61, **cover 2 3.92 / 0.2%**; at .61: none 4.17, blitz 4.17 / 5.5%, man 3.45, double 4.07, stack 4.83, **cover 2 4.01 / 0.5%**. ⚠️ **HONEST READING:** cover 2 is NOT the best call on yards anywhere (man is, by ~0.5 a play); what it buys is the fewest big plays (0.2–0.5% against 1.4–2.3% for no call) and at .61 it gives up less than a blitz (4.01 vs 4.17). So it is the safe call (the lead in the last minutes) not the winning one, like 🤝 double. ⚠️ **NOT MEASURED:** points per drive, and the 2-player red-team path (the call only exists in 1-player defense). The button was not seen on screen (pane). 0 console errors.
  - **🔀 v4.101 — DOUBLE MOVE (Round 24, pick ④, new `src/doublemove.js` = `window.TDDouble`, no save).** A sixth entry on the 📋 SPECIAL cycle (… hook+lat → **double** → option, by load order). Your first receiver runs stutter-and-go: up 45px, a hard jab 30px to the outside, then straight up. When the jab starts, every DB and linebacker within 110px of him keeps 45% of his speed for 0.7s (one factor next to the other bites in `updateDefense`). ⚠️ **MEASURED in the real game (rush removed so the pocket does not decide it; man coverage; 8 plays each; nearest DB/LB to the receiver):** plain streak **10px at 0.92s, 8px at 1.33s, 7px at 1.67s** (he is glued); double move **34 / 40 / 41px** (about 3.5–4 yards of room); the same route with the bite switched off 12 / 11 / 10px, so the room comes from the bite, not the route. ⚠️ **THE PRICE:** he is open at about 0.9s, right at the standing-QB sack time (0.93s; 0.78s on a stunt), so plain it is a late, risky throw; it pays with 🛡 MAX PROTECT, a pump fake or a scramble. ⚠️ **NOT MEASURED:** the actual interception/completion/yards of a thrown double move (the separation is the measured thing), and zone coverage (only man was run). 📖 the SPECIAL row in the guide now names it. 0 console errors.
  - **💥 v4.100 — STRIP-SACK (Round 24, pick ③, new `src/stripsack.js` = `window.TDStrip`, no save).** A sack already carried the ordinary 12% tackle fumble roll, so the new part is the HOLD TIME: a quarterback tackled with the ball more than 1.5s after the snap fumbles more often, rising linearly to ×2.0 at 3.5s. One factor in `checkTackle`'s fumble line. ⚠️ **A NORMAL SACK IS UNTOUCHED** (a standing QB goes down at ~0.93s, 0.78s on a stunt, under the 1.5s free window), so a QB who throws on time sees no change; only a scrambler who holds it pays. ⚠️ **MEASURED in the real game (200 sacks each, QB standing still, held time faked by moving `G.snapTime` back 2.5s):** standing **15.5%** fumbles (nominal 12%; within noise for n=200), held 2.5s **25%** (a sack at 0.93s plus the faked 2.5s is 3.4s held, so the formula gives ×1.96: 12% × 1.96 ≈ 24%). 🐛 **BUG FOUND IN VERIFICATION:** my first harness ran `snap()` without a time, so `G.snapTime` was undefined and the multiplier came out NaN, which made EVERY sack fumble chance NaN (0 fumbles in 300 sacks). `mult()` now returns 1 for a non-finite hold time. In the real game `snap(time)` always sets it. ⚠️ **NOT MEASURED:** the fumbles-per-game change for a human scrambler (the held-time shift is a test hack, not a real scramble). 0 console errors. Guide unchanged (no control).
  - **🏁 v4.99 — KICK RETURN WEDGE (Round 24, pick ⑥ built out of order on Max's request, new `src/wedge.js` = `window.TDWedge`, no save).** On every kickoff AND punt return, five teammates (offense[1..5], hidden until now) are on the field in a V 2–5 yards ahead of the returner and BLOCK. A coverage man who gets within 30px of a free blocker is slowed to 30% for 1.1s, then sheds the block; that blocker rests 0.6s before taking another man (one man at a time each). The blockers hold the V ahead of the runner at 185px/s (a touch under his speed): stay behind the wedge and the lane is there, cut outside it and the unblocked men get you. Wired through `startKickoff` (and again in `startPuntReturn` after the returner is moved), one update line beside `updateKickoffCoverage`, and a `slow(d)` factor on coverage speed; the 🧱 retcall.js wall still stacks on top. ⚠️ **MEASURED in the real game** (virtual-clock stepping, returner holding UP with a random 20-frame lane drift, 30 kickoff returns each, MEDIUM): **18.7 yards without the wedge, 21.1 with it (+2.4)**; best return 29 → 31, worst 14 → 14, no return touchdowns either way. A blocker took a man in every return I looked at (up to 1 blocked at once in the straight-up run). ⚠️ **NOT MEASURED / NOT SEEN:** punt returns were not run (they share the same `startKickoff` setup plus one `setup` call, code-read only), a SMART returner who runs behind the wedge (the bot has no steering), and what it LOOKS like — the preview pane would not paint the field, so the V was never screenshotted. 2-player: a friend still drives one coverage man and can be blocked too. 0 console errors. Guide unchanged (no control).
  - **🎚 v4.98 — BACK-SHOULDER THROW (Round 24, pick ②, new `src/backshoulder.js` = `window.TDBackShoulder`, no save).** No new button: when a pass reaches a COVERED receiver whose defender TRAILS him (the defender's y is behind the receiver's by 6px+), it is thrown to the back shoulder. The interception chance on the covered ball is ×0.55, and the price is that a won catch happens 14px (~1.4 yd) shorter. A defender stepping in FRONT of the route gets none of it. It sits on the existing 🙌 jump-ball moment (the catch still has to be timed). ⚠️ **MEASURED with the real `resolvePass` (jump-ball moment stubbed so the old roll runs, 150 throws each, defender 14px from the man):** pick rate **41% with the defender ahead, 25% with him trailing** (the numbers by arithmetic: 40% vs 22%). ⚠️ **NOT MEASURED:** the yard cost (1.4 yd is the constant, not a measured average) and how often a covered throw has a trailing defender in a real game. Feel: nothing to tap, so a kid will not notice it; the banner is unchanged. 0 console errors. Guide unchanged (no control).
  - **👀 v4.97 — MISMATCH ARROW (Round 24, pick ①, new `src/mismatch.js` = `window.TDMismatch`, no save).** A small yellow arrow over the receiver whose nearest defender is farthest away before the snap; drawn from `drawRoutePreview()` (one guarded line). ⚠️ **A HINT, NOT A CHEAT:** it reads the pre-snap gap only, and only shows when the best gap beats the runner-up by 14px. ⚠️ **First cut was useless:** counting the back made him win every time (he sits in an empty backfield: 124px vs 42px), so the arrow is WR-only. ⚠️ **MEASURED gaps per formation** (real game): SPREAD 42/42 and SHOTGUN 42/42 and I-FORM 98/97: no arrow; TRIPS R 81/42 and TRIPS L 80/42: arrow on the split-out receiver. So it fires on the two trips looks only, about 2 of 5. ⚠️ **NOT MEASURED:** whether the arrowed man is still more open after the snap (my hand-stepped sweep stalled: the pane was hidden), and the arrow was never SEEN on screen (a quarter-break card covered the field in every screenshot); the logic and `drawRoutePreview()` ran with 0 console errors. No new button, so `TDGuide` is unchanged.
  - **🎉 ROUND 23 "THE OPEN FIELD BOARD" SWEPT 8/8 (v4.88–v4.96, 2026-10-27 to 2026-11-01).** ①🦘 Hurdle v4.88 · ②✋ Strip the Ball v4.89 · ③💪 Bull Rush v4.90 · (v4.91 Space/HIKE = the runner's move, Max's request) · ④🔫 Shotgun v4.92 · ⑤📦 Stack the Box v4.93 · ⑥🔁 Reverse v4.94 · ⑦🌀 Stunt v4.95 · ⑧🪃 Hook and Lateral v4.96. Chart: `claude.ai/artifact/GZDCwJkR4Ft2g3ZCdmpAWx`. **Regression at the end:** all 144 script tags are on ONE cache version (`?v=287`) and every file in `src/` is loaded; at 375×812 no button overlaps another with any of the five SPECIAL calls armed, no sideways scroll, the 'HOOK+LAT ✓' label fits its chip; `TDGuide.missing()` = []; a bot then played through two quarter breaks, a 4th-down decision, kicks, 4 offensive snaps with the new calls armed (jet, reverse, hook+lat, wildcat, option) and 9 simulated defensive drives choosing from the call row: 0 console errors, 0 pump errors. ⚠️ **HONEST LOOSE ENDS:** (1) the bot did not play to a final whistle: it stalled on a kick waiting for the aim tap (that is the existing kick UI), so this is a half-plus, not a full game; (2) no pick was tried on a physical phone — verification was phone-emulated (375×812, touch) plus hand-stepped harness runs, and the preview pane was HIDDEN for ⑥⑦⑧ so the Stunt's red crossing lines and the SPECIAL cycle were only seen for the hook chip; (3) the Space KEY itself never reached the game in the preview pane (not even to snap), so v4.91 is proven through the HIKE button only; (4) run yards were not measurable for ④ Shotgun or ⑥ Reverse (a bot is stuffed behind the line on plain handoffs); (5) Max's older loose end — MOTION × HURRY UP stacking on the left edge — is still his call. **Paused:** do not draw Round 24 until Max says so.
  - **🪃 v4.96 — HOOK AND LATERAL (Round 23, pick ⑧, new `src/hooklat.js` = `window.TDHookLat`, no save).** A fifth entry on the 📋 SPECIAL cycle (wildcat → jet → reverse → **hook+lat** → option). Your first receiver runs a hook (the existing `curl` route) and the back, instead of staying home, runs UP the field a few steps behind him (a new `trail` route in `routeVelocity`/`routePath`). Throw to the receiver as usual; once he has it in the open field and the back is a legal lateral target, **Space (or the big HIKE button, via the v4.91 snap-key rule) pitches it** — the ordinary 🔄 pitch, with its ordinary drop chance and live-ball scramble (pitch.js unchanged). A CLEAN lateral off the hook catch means the DBs and linebackers who were closing on the receiver keep 60% of their speed for 0.8s (`G.hlUntil`, applied in the pursuit branch of `updateDefense`), on top of the pitch's own 0.65s burst. ⚠️ **MEASURED in the real game (hand-stepped, rush parked, five defenders put 55px behind the hook man at the catch):** hook caught at **0.85–0.88s**; at the catch the back was 117–124px away (inside the 135px pitch range, but a long lateral, so pitch.js's FAR penalty applies); `HookLat.ready()` true and a real tap on the HIKE button's own handler pitched it (state went to 'pass'); of 3 laterals **2 were clean and 1 was dropped** (the ordinary pitch risk with five men near); after the clean ones the chasers moved **45–47px** in the next half second, against ~97px for a defender at full pursuit speed (194px/s) — the overrun is real. ⚠️ **NOT MEASURED:** yards, and my no-call control trials never completed the catch (the hand-built control route did not catch), so '45–47 vs 97' compares against pursuit speed, not against a measured control. The price is real: the back is not a blocker or a check-down, the hook is a short catch, and a lateral is a live ball. 📊 self-scouting counts the throw as a pass. 0 console errors, `TDGuide.missing()` = []. The pane was hidden for this pick too, so the SPECIAL chip's 'HOOK+LAT' label at 375×812 was not looked at on screen.
  - **🌀 v4.95 — THE STUNT (Round 23, pick ⑦, new `src/stunt.js` = `window.TDStunt`, no save).** On about one pass play in five (`P` 0.20 of non-blitz plays; never on a blitz, never on EASY) the two inside rushers twist: for 0.4s the left man (penetrator) crashes across at 60% speed and the right man (looper) swings out and behind him; then the looper rushes the quarterback with no lineman slowing him (only 🛡 Pass Protection's `ppRush()` still does) while the penetrator is tied up. Wired in `callPlay()` (`TDStunt.newPlay`), the snap (`TDStunt.snapped`), the DL branch of `updateDefense()` (`laneNow`) and `drawRoutePreview()` (the tell). ⚠️ **THE TELL CAN LIE** (the same rule as formation.js): a pair of crossing red lines between the two linemen before the snap on **74%** of stunts and on **7%** of plain plays (measured over 4,000 calls: stunt share 20.3% of non-blitz plays). ⚠️ **MEASURED in the real game** (a QB who stands still after the snap, hand-stepped, 6 each): sacked at **0.95s** with no stunt (0.94–0.96) and **0.78s** on a stunt (0.75–0.80): **−0.17s (−18%)** on a stunt play, about **−0.035s** on the average pass play (a fifth of them). The stunt is a shorter pocket you can see coming, not a new way to lose the ball. NOT measured: sacks per 100 passes for a human who throws (the pocket is the measured number), and the interplay with MAX PROTECT beyond `ppRush()` applying to the looper. The tell was drawn by `drawRoutePreview()` without error but I could NOT screenshot it: the preview pane was hidden for this whole pick (the game was hand-stepped), so the look of the two red crossing lines is unseen. 0 console errors, `TDGuide.missing()` = [] (no new button).
  - **🔁 v4.94 — THE REVERSE (Round 23, pick ⑥, new `src/reverse.js` = `window.TDReverse`, no save).** A fourth entry on the 📋 SPECIAL cycle (wildcat → jet → **reverse** → option). Your second receiver (offense[3]) starts 12 yards off the QB on the far side and runs across the backfield at 65% of receiver speed; the back stays home. Hand it to the back with HAND as usual; **when the receiver is within 75px of him, the SAME HAND button/key/H gives it back** (no new button — Max's rule; the HAND button un-greys for it; `TDReverse.ready()`/`exchange()` via one branch in the `canPass()` hand tap in `main.js`). If the exchange comes 0.2–1.2s after the first hand-off the defense has bitten: linemen and linebackers are caught at 50% speed for 0.9s (the same `drawBite` the 🎭 draw uses), 0.4s no-tackle grace and the 0.6s burst. Too early = they read it (no bite); too late = no bite either. ⚠️ **MEASURED in the real game (hand-stepped; a bot steering the back toward the receiver):** a back who takes the hand-off and stands still is tackled at **0.5s** (not the QB's 0.93s: the OL does not hold the rush off a runner) — so my first geometry (receiver 19 yards out, 80% speed) never got within reach before the tackle; it is now 12 yards out, reach 75px. With the back steering toward him the exchange window opens **0.19s after the snap** and stays open to ≥0.45s. An exchange 0.14s after the first hand-off: no bite, defenders then moved **87–90px** in the next half second; exchanges at 0.26 / 0.40s: bite, defenders moved **41–47px** (half) — the overrun is real. ⚠️ **NOT MEASURED: run yards.** A bot that just holds 'up' is stuffed behind the line on plain handoffs too (−3.9 yd), so yards from the bot mean nothing; the effect on a human is the half-speed pursuit above. 📊 self-scouting records the first hand-off as a run. Phone-emulated (375×812): three real taps on SPECIAL reached REVERSE (label + 🔁), a real HAND tap gave the back the ball, `TDGuide.missing()` = [], 0 console errors; the second HAND tap was dispatched through the button's own pointer handler in the hand-stepped harness (the preview pane was hidden for that part).
  - **📦 v4.93 — STACK THE BOX (Round 23, pick ⑤, inside `defcall.js`, no new file).** The sixth conditional defensive call, the run-side mirror of 🤝 DOUBLE: a full-width 📦 STACK THE BOX button appears only against a team that runs about as much as it throws or more (`TDScout.passLean ≤ STACK_LEAN 0.50` = **8 of the 32 teams**, CHI .40 up; `TDDefense.stackOn()`). Mods `stuff +0.15, runGain 0.75, bigRun −0.07, incomplete −0.04, bigPass +0.05, passGain 1.15`. ⚠️ **GATE:** I first used the report's own RUN-FIRST line (0.42) and only 2 teams qualified, so it was widened. **Measured on the real `DefenseSim._play()`** (9,000 snaps each, 1st & 10 from midfield, lean forced; yards a snap / turnovers per 100 / share of snaps gaining 15+; a tipped ball or swim moment resolved 50/50 since the harness has no thumb): vs a team that passes 30%: **none 4.81 / 3.3 / 6.9% · blitz 3.45 / 4.4 / 7.8% · STACK 3.46 / 3.2 / 5.8%**; at 42%: none 5.08, blitz 4.08, STACK 4.24; at 48%: none 4.46, blitz 3.68, STACK 3.75, man 5.18, zone 4.74. So it is as good as a blitz on yards with fewer big plays and fewer turnovers (no sack, no fumble upside), and ~1 yard a play better than no call. ⚠️ **HONEST: it is not a wrong call in the mid-range** — at 56% it is still better than no call (4.15 vs 4.51; blitz 3.91 is stronger in this engine, as it already was), and only at 75% does it turn neutral-to-worse (5.58 vs 5.30). It is not offered there, so the gate is what makes it a read. First cut (`stuff .17, runGain .68`) was ahead of blitz on yards at 30%; eased. Phone-emulated (375×812): vs CHI the button joined BLITZ/MAN/ZONE and the whole panel fit; a real tap ran the play (call consumed, line tagged '📦 STACK THE BOX'); not offered vs a pass-heavy team; `TDGuide.missing()` = []; 0 console errors.
  - **🔫 v4.92 — SHOTGUN (Round 23, pick ④).** A fifth look on the existing 🧩 formation chip (no new button — Max asked for no tiny quick buttons): tap the chip until it reads **SHOTGUN**. The QB lines up 12px deeper (72 vs 60), the back stands beside him 16px deeper than SPREAD's. ⚠️ **MEASURED on the real game** (a QB who stands still, the real snap and rush, SPREAD vs SHOTGUN alternating): sacked at **0.93s** from SPREAD, **~1.12s** from SHOTGUN (+0.19s ≈ +20% pocket); the rush crosses the line at ~57px/s so each px is ~17ms (60→68→76→84→92 gave 0.93/1.07/1.18/1.31/1.43). My first cut, 92px, was +0.5s — far more than "a touch" — so it was cut to 72. Occasional 1.6s samples show in both formations (a different rush wave), not a formation effect. ⚠️ **THE RUN SIDE IS NOT MEASURED AS YARDS.** My harness cannot run a back like a thumb (every staged hand-off was stuffed in the backfield in both formations, SPREAD −4.1 vs SHOTGUN −4.4 yd, meaningless). What is true by geometry: QB–RB gap 49px vs 24px (HAND still works, limit 60) and the back starts 16px deeper = ~0.08s later to the line, ~15px more for the rush to close. A small run tax for a ~0.2s pass gift; call it estimated, not measured. 📊 self-scouting counts SHOTGUN as SPREAD (its form clamp is 0..3). Phone-emulated (375×812): four real taps on the chip reach SHOTGUN, the label fits, nothing overlaps, 0 console errors.
  - **⌨️ v4.91 — SPACE / HIKE IS THE RUNNER'S MOVE (Max's request, R23).** Max: don't make hurdle "a button they have to tap really quickly"; after the snap, Space should be the hurdle. Now, once the ball is snapped, **Space (or the big HIKE button on a phone)** hurdles a man standing dead ahead (`hurdleState()`), else juke-moves one closing from the side (`jukeState()`). The small 🦘/🪄 buttons still work. One line at the end of the live-play update in `main.js`; guide rows updated. Verified at 375×812 phone emulation: a real tap on HIKE during a live run triggered the hurdle (move used, trip applied) and the HIKE button was the element hit. NOT verified: the Space key itself — this preview pane does not deliver key presses to the game at all (Space does not even snap pre-existing), so it is the same `keys.snap` path but unproven here; Dad/Max please press Space on a keyboard.
  - **💪 v4.90 — BULL RUSH (Round 23, pick ③, inside `src/swim.js`).** The 🏊 swim move was the only trick a pass rusher had. Now 35% of the rush moments are 💪 BULL RUSHES: the same timing panel, titled **💪 BULL RUSH!** ("you have your man on his heels"), harder to land (right on 70%, close 45%, early/late 20% — ordinary thumb 47.5% against the swim's 57.5%) but a miss is not free for the offense: the pass is still complete, for **75% of the yards** ("hurried by the bull rush"). ⚠️ **BOTH KINDS ARE ONE SACK ROLL:** the moment comes up `1 / (0.65×0.575 + 0.35×0.475) = 1/0.540` as often (`TDSwim.FREQ` is now the blend), so a blended ordinary thumb sacks exactly as often as before. Measured on the real `DefenseSim._play` with pass plays forced, 60,000 each: old game 6.87 sacks per 100 passes → new 6.95 (expected sacks = each moment's own ordinary win rate summed; inside the noise of ±0.1); bull share of moments 35.1%; average completion after a lost swim 11.16 yards, after a lost bull rush 8.56. ⚠️ **The ONLY thing that moves yards is that hurried completion** — a small defensive edge (about 0.07 yards per pass; I did not run a points-per-drive sweep, so call it measured on sacks, estimated on yards). Main.js: the swim pile now carries `bull`, `TDSwim.begin(cb, bull)` picks the panel, the no-panel fallback uses the right ordinary rate. Verified: both panels open with the right title/icon/table, sack rate and share as above, 0 errors. NOT verified: a hand-timed tap, the chained flow in a live defense drive (it is the same dispatch pick ② already exercised).
  - **✋ v4.89 — STRIP THE BALL (Round 23, pick ②, `src/strip.js` = `window.TDStrip`).** On defense a "fumble" was a roll; the only thing you decided was whether you fell on it (🙌 v4.43). Now there is a moment BEFORE it: the runner is wrapped up, the same timing panel as 💥/🏊/🙌 drops in titled **✋ STRIP IT!**, and you tap as you rip at the ball — right on 75%, close 50%, early/late 25%. A win hands you the existing loose ball (the 🙌 panel runs right after it); a miss is the NORMAL RUN (never a dead down, v4.43's lesson). ⚠️ **IT SITS IN FRONT OF THE FUMBLE, IT ADDS NO ROLL:** the chance of the whole thing is `fumP × TDFallOn.FREQ × TDStrip.FREQ` (FREQ = 1/ordinary-thumb win = 1/0.525 = 1.90), so an ordinary thumb's fumble takeaways are exactly what they were. Measured on the real `DefenseSim._play` with run plays forced, 60,000 each: old game 1,651 loose balls → 1.58 takeaways per 100 runs for an ordinary thumb; new game 3,259 strip moments → 1.64 per 100 (inside the noise; by construction they are equal, the 3.6% gap is sampling). The strip moment comes up on 5.4% of their runs (about one in 18). Main.js: the fumble branch builds `strip → inner pile` (the inner pile is the old fumble object, untouched), and the pile dispatch became a local `runPile(pl)` so a won strip chains into the next pile; the formation-bluff line prefix learned about the nested ending (without that fix a bluffed strip would have printed "undefined"). Falls back to the old behaviour when `TDJump` is missing (both moments need it). Verified in the real game by wrapping `TDJump.begin`: win+win ran ✋ STRIP IT! then 🙌 FALL ON IT! and flipped the ball; win+lose ran both and played the normal run; lose ran only ✋ and played the run; 0 console errors. NOT verified: a hand-timed tap on the real bar, 375px layout of the panel (it is the shared TDJump panel the other moments use, unchanged).
  - **🦘 v4.88 — THE HURDLE (Round 23 "The Open Field Board", pick ①, `src/hurdle.js` = `window.TDHurdle`).** Round 23 is drawn (artifact `claude.ai/artifact/GZDCwJkR4Ft2g3ZCdmpAWx`; spec `~/.td-charts/board23.json`): ①🦘 Hurdle · ②✋ Strip the Ball · ③💪 Bull Rush · ④🔫 Shotgun · ⑤📦 Stack the Box · ⑥🔁 Reverse · ⑦🌀 Stunt · ⑧🪃 Hook and Lateral (six of the eight words grep'd EMPTY in `src/`). The hurdle is the juke's partner for the man dead AHEAD: a 🦘 button (right edge, the −168 slot 📋 CALLS uses pre-snap) shows only while a tackler is within 16–44px AND no more than 26px to either side. Timing: too early (35–44) 40%, right on (22–34) 80%, too late (16–21) 25%, ×0.8 per hurdle already tried this possession. WIN: hop 40px forward, he is down 0.5s, 0.5s untackleable. LOSE: stumble 30% speed 0.4s and the next hit is ×3 as likely to fumble (the juke's miss is ×2). ⚠️ It shares the juke's `G.jukeUsed` flag, so ONE move a play and the two can never stack; it reuses `G.jukeStun` / `G.jukeTripUntil`, and `G.jukeBad` now holds the fumble multiplier (`true`→juke's 2, `3`→hurdle) read at the one fumble roll in main.js. New 🦘 row in `guide.js` (tier 1, hidden in ROOKIE, `TDGuide.missing()` = []). Verified in the real game: pure table (28px 0.80, 40px 0.40, 18px 0.25, 28px after 2 tries 0.51, 60px 0, sideways 40px not "in front"); staged a runner with a man 28–30px ahead: button appears, a win moves the runner exactly 40px and stuns the man, a loss sets trip + `jukeBad`=3, both lock out juke and hurdle for the rest of the play; at 375×812 the button sits at x297–363 / y213–263 overlapping nothing, no sideways scroll, 0 console errors. NOT measured: a points-per-drive sweep (it is a player-timed gamble gated to a man dead ahead, like the juke), and no hand-played tap on a phone.
  - **🛋️ ROUND 22 SWEPT — THE COMFORT BOARD (8/8, v4.80 → v4.87, end-of-board regression).** ①📳 haptics (v4.80) · ②🤚 left-handed (v4.81) · ③🎚️ sound mixer (v4.82) · ④🎨 colour-blind palette (v4.83) · ⑤⏸ pause (v4.84) · ⑥📖 button guide (v4.85) · ⑦🧒 rookie mode (v4.86) · ⑧💾 resume (v4.87). The board changed nothing about how football plays: every pick is a Settings row, a button on a panel, or a save, and the only gameplay-adjacent code is `applyResume` (which writes a saved situation over a fresh game). **Regression at 375×812:** overlap audit of every button, three sets (pre-snap / live / kicking), normal AND left-handed — the two modes give IDENTICAL lists (so the mirror is faithful) and **nothing involves the new ⏸ slot, the 📖/⚙️ panels or the ▶ RESUME pill**; nothing off-screen; 0 console errors across a fresh-tab load, a start-of-game, a resumed game, a played snap, pause → guide → resume, pause-quit, and every Settings mode. The remaining pairs: faircatch×touchback (punt vs kickoff, never together), throwaway×slide (pocket vs past the line), sneak×hail (main.js hides the sneak when the hail is up), timeout×ret-calls 9px (⏱ row is hidden on a return) — all by design. **⚠️ ONE REAL LOOSE END, FOUND NOT INTRODUCED BY THIS BOARD: 👀 MOTION and ⏰ HURRY UP are stacked on top of each other** (left edge, y437 vs y438, 66×50 each, text printed over text) in the situation hurry-up exists for — late in a half, behind, before the snap (confirmed in a real game at 375×812: Q2 1:00, 0–14). MOTION (Round 14) is in the left column's `top:50%` slot and HURRY (Round 12) in `top: calc(50% + 32px)`; the column also holds ⏱ SPIKE above and 🎭 DRAW below, so there is no free slot without a decision. 🧒 ROOKIE and ➕ MORE hide MOTION, so they dodge it. NOT FIXED — it needs a layout choice that is Max's to make (move hurry-up onto the 📋 SPECIAL cycler, or hide MOTION while HURRY is offered). **Other loose ends, all said in the pick entries:** resume defaults to the last snap and a mid-play quit replays it; rookie mode defaults to FULL for everyone (no first-run offer); iPhone Safari has no Vibration API (📳 only works on Android); audio mixer, colour-blind palette on a real colour-blind eye and the real RAF loop under pause were checked at the API / pixel-value level, not by ear or by a colour-blind player. ⚠️ **TEST PROFILE:** the preview browser shares `localStorage` with Max's own game; I left it with `lefty:false`, `rookie:'full'`, no `tdr-resume`, and `tdr-tour-offense` marked seen in the test tabs — if Max sees the first-time tutorial again that is why.
  - **💾 v4.87 — RESUME YOUR GAME (Round 22, pick ⑧, `src/resume.js` = `window.TDResume`).** Every time YOUR offense lines up for a snap (a dead ball) the game writes the situation to `tdr-resume`; the front screen then shows a green **▶ RESUME GAME — SEA 14–7 GB · Q3 1:12 · 2nd & 6** pill (top-left, beside 🔊) with a ✕ to throw it away. **Saved:** both teams, difficulty, score, quarter, clock, down, spot, yards to go, timeouts, the trick play, and who won the toss (`TDToss.restore`, so the second-half kick still goes the right way round). **Fresh on resume:** momentum, scouting reads, power-up, coach's challenges, stat book, drive chart. **Never saved:** season / playoff / drill / all-star / rival / boss / house-rules / superstar games and two-player (their stakes live elsewhere). Hooks in main.js: `resumeGame(snap)` on `TDGame`, `applyResume()` called from `beginGame` right before the scouting card (a resumed game skips scout card, toss and kickoff and goes straight to `setupPlay` at the saved spot), and `TDResume.onMenu()` from `enterMenu`. The ⏸ pause card's quit confirm now says "RESUME LATER FROM THE MENU" when a save exists (it used to say THIS GAME IS LOST). Cleared the moment a game ends. ⚠️ **A SAVE THAT WILL NOT LOAD** (corrupt JSON, impossible numbers, a team that no longer exists) is thrown away and a NEW game starts — tested with a fake team: save cleared, scout card up, 0–0, Q1; corrupt JSON shows no pill at all. ⚠️ **TWO BUGS FOUND IN TESTING, both fixed:** (1) **the 🕑 two-minute warning "gave time back"** — a fresh game has given no warnings, so resuming at 1:40 of Q2 fired the warning on the very next snap, and that warning clamps the clock UP to 2:00 (+20 seconds out of nowhere). `applyResume` now marks every warning already behind the saved clock as given; a resumed 1:40 clock runs 100 → 68 and never rises. (2) **my own eligibility rule refused to save any 🎃 event game** — and today is in the Halloween week, so nothing was saving. An event game is a plain game on a themed field and `beginGame` re-reads the date, so it is now saved (a resumed one is an event game exactly while the event is on). Honest limits: **the save is the LAST SNAP YOU LINED UP FOR**, not a freeze-frame — quit while they have the ball and you come back at your last snap, before their drive; and **quitting mid-play and resuming replays that snap** (it is an exhibition game with no stakes the player can bank on, so I did not fight it; say so if you want the save to be consumed on resume). Verified in a real 375×812 tab: resume restored 14–7 / Q3 / 72.4s / 2nd & 6 / 2 timeouts / hard / toss exactly, scout card and toss skipped, HUD "SEA 14 — GB 7 · Q3 1:12", a snap played from it, the save moved to the next snap (2nd down, 21.6 yards), pause-quit kept the save and the pill showed it, game over cleared it, ✕ discarded it, 0 console errors. NOT verified: closing a real browser tab and reopening it (it is `localStorage`, same as every other save in the game).
  - **🧒 v4.86 — ROOKIE MODE (Round 22, pick ⑦, `src/rookie.js` = `window.TDRookie`).** A ⚙️ SETTINGS row, **🧒 BUTTONS: ROOKIE · ➕ MORE · 🏈 FULL**. FULL (the default) is the game exactly as it was; MORE hides the 9 fancy pre-snap fakes (🎩 trick, 👀 motion, 🎭 draw, 🧱 screen, 🎣 play action, 🌀 bootleg, 🗣 hard count, 📋 special, 🎭 fake spike); ROOKIE also hides 8 everyday decisions (🧩 formation, 🗣️ audible, 🐢 sneak, ⏰ hurry-up, 🏹 lob, 🧢 pump fake, 🪁 hot route, 🪄 juke). Progressive disclosure: a new player starts at ROOKIE and steps up when they ask. **The tiers live in `guide.js` (a sixth field on each row), the same list the 📖 Button Guide reads, and rookie.js builds its CSS from that list** — so a button can not be hidden without the guide knowing, and the guide marks hidden rows "🧒 HIDDEN" (dimmed) so the answer to "where did that button go" is on the page. ⚠️ **It only hides; it never changes how the game plays,** and nothing the game needs is ever hidden: snap / throw 1-2-3 / hand-off / d-pad are not in the list, and every button that is the only answer to a situation is tier 0 (spike/kneel, fair catch, touchback, hail mary, throw away, slide, dive, pitch, ⏱ timeout, ⏸ pause, ⚡ power-ups, and 🔊/3D/1P). Reversible any time, and it is `display:none !important`, so each button's own show/hide code still runs underneath and everything is back the moment it is set to FULL. Verified: FULL hides 0 buttons; MORE hides exactly the 9 tier-2; ROOKIE exactly the 17 tier-1+2; all 14 core buttons stay in every mode; in a REAL game in ROOKIE at 375×812 the pre-snap screen showed only 🔊 3D ⏸ 1P ⏱ ⚡ + d-pad + 1/2/3/HAND/HIKE, a 🧎 TOUCHBACK still appeared on the kickoff (core), HIKE → a live play, 0 console errors. Honest limits: **it defaults to FULL for everybody** — I did not make it turn on by itself for a brand-new save (that would be a guess about who is playing; say the word if you want a first-run offer). The old first-time tutorial only points at core controls, so it is unaffected. I also reset the test profile I had been using (🫲 lefty had been left ON from the ② test; it is back to its default).
  - **📖 v4.85 — THE BUTTON GUIDE (Round 22, pick ⑥, `src/guide.js` = `window.TDGuide`).** ONE list (`GUIDE`: element id, icon, name, what it does, WHEN it is there) for the 31 in-game buttons, in four groups (always there · before the snap · during a play · kicking game). Opened from a 📖 BUTTON GUIDE button in the Pro Shop (under ⚙️ SETTINGS) and from the ⏸ pause card. The point is the "when": most buttons do not exist until they can mean something, so someone hunting for HAIL MARY in the second quarter is not missing it — it is not there yet, and the panel says so. Each row asks the REAL element whether it is on screen (`getComputedStyle` + `getClientRects`) and shows a green ✅ UP NOW tag, so it cannot drift from the game. `TDGuide.missing()` lists any `.btn[id]` in the page the list forgot (D-pad / pass / snap are exempt) — **a new button needs one line in `guide.js`; run `missing()` in the end-of-board check.** ⚠️ **I WROTE THREE ROWS WRONG FROM MEMORY and caught them by reading the show/hide code:** 🎩 TRICK is the once-a-game FLEA FLICKER (I had called it the fake punt, which is `special.js` and has no button here); 🗣️ AUDIBLE only appears once the defense is SHOWING something; 🗣 HARD COUNT is downs 1–3 only; 🎭 DRAW and 🧱 SCREEN are always at the line but grey out when they would not work. Verified at 375×812 in a real kickoff: `missing()` = [], 0 ids absent from the page, 31 rows, PAUSE and TOUCHBACK marked UP NOW and the other 29 not; opened from the pause card the guide sits above it (z 92 > 85) and DONE returns to the still-paused card. ALSO FIXED (found while checking the console): 📳 haptics called `navigator.vibrate` before the first tap, which Chrome refuses with a logged error — now it skips until `userActivation.hasBeenActive`. One `glTexture` TypeError seen in the long-lived test tab did not appear in a fresh tab through load and start-of-game; I think it is that tab's stale WebGL state after many reloads, but I did not reproduce or trace it, so it stays on the end-of-board console check.
  - **⏸ v4.84 — THE PAUSE MENU (Round 22, pick ⑤, `src/pause.js` = `window.TDPause`).** A ⏸ button in the top row (the slot the hidden ⛶ fullscreen button leaves free, right +60px) while a game is on; ESC works too. It pauses the Phaser scene (players, ball, tweens, delayed calls, kick meters), suspends the audio clock (`TDSound.suspend`) and shows a card: ▶ RESUME · ⚙️ SETTINGS · 🚪 QUIT GAME (the quit asks twice: "TAP AGAIN TO QUIT — THIS GAME IS LOST", then `enterMenu()`). ⚠️ **Not a cheat:** the timing moments (jump ball, toe-tap, fall-on-it, shoestring, swim…) run on the REAL clock (`performance.now`), so freezing the game would not freeze the ball on the bar — pause is refused (button hidden, ESC ignored) while `TDJump.active()`; and ⏳ the play clock already stops for any open `.ov`, so a pause never costs a delay-of-game. ⚠️ **TRAP FOUND IN TESTING:** `scene.scene.pause()` (the ScenePlugin) is QUEUED until the next game-loop frame, so it did nothing (`status` stayed 5) in a pane whose loop was asleep — and in a hidden browser tab; `scene.sys.pause()` is immediate (status → 6). Verified against the real `game.scene.update()`: running → `scene.time.now` advances; paused (status 6) → it does not; resumed (status 5) → it does again; `allowed()` false for the menu, during a moment, and at game over; the button shows in a game and hides while paused; two quit taps → `state: menu` with the scene running again; 0 errors.
  - **🎨 v4.83 — COLOR-BLIND COLORS (Round 22, pick ④, `src/colorblind.js` = `window.TDColorBlind`).** ⚙️ SETTINGS → 🎨 Color-blind colors changes the three places that lean on colour alone, using the Okabe-Ito palette (distinguishable for red-green AND blue-yellow colour blindness): **(1) the other team's kit** — the defense wears whatever the OPPONENT really wears (a green team vanishes into the grass), so when the switch is on the `'red'` texture is drawn in **ORANGE `#E69F00` if your own shirt is bluish, BLUE `#0072B2` if it is not** (`TDColorBlind.bluish()` = hue 180–260° with enough saturation; applied by wrapping `makeChibiTexture`, so it takes effect when the NEXT game is dealt — the row says so); **(2) the timing panels** (`.jb-green` / `.jb-yellow`, used by the jump ball, toe-tap, fall-on-it, shoestring, swim move…): the green "perfect" band becomes SKY BLUE with a white edge and a ✓, the yellow one ORANGE, never green against yellow; **(3) the route lines** (`routeColor`): back yellow, first receiver SKY BLUE, second ORANGE (it was yellow, orange and pink). Nothing in the game's numbers reads the switch. ⚠️ **Load-order bug found on the way:** `colorblind.js` loads BEFORE `main.js`, so its first `install()` found no `makeChibiTexture` to wrap; it now tries again on `window.load` (`wrapped: false` → `true`). Verified by sampling the actual drawn pixels of the 'red' texture: a green kit `(5,100,11)` → with the switch on and a BLUE shirt of yours an orange kit `(131,94,11)`, with a RED shirt of yours a blue kit `(5,69,109)`, and back to `(5,100,11)` with the switch off; `body.cb` toggles. Not done: the Phaser-drawn kick power bar's green reach zone and the HUD's red/green text are still colour-only.
  - **🔊 v4.82 — THE SOUND MIXER (Round 22, pick ③, `src/mixer.js` + `sound.js`).** Mute was one knob for everything. `sound.js` now has two buses — `musicBus` (the tune and the hi-hat) and `fxBus` (the stings and the tackle thump/crunch) — both feeding the SAME `master` knob the 🔊 button turns (`blip(…, bus)`, `TDSound.setMix(music, fx)`), and ⚙️ SETTINGS has two sliders, 🎵 MUSIC and 💥 EFFECTS (0–100%, remembered; `TDSettings` range rows). ⚠️ **Defaults are exactly today's sound:** both buses start at 1.0, so a player who never opens Settings hears no difference, and Mute still silences all of it (it is on `master`). Verified with the real audio graph after a first tap: buses at 1/1 and master 0.5; music slider 30% → `musicBus` 0.30, effects slider 40% → `fxBus` 0.40, master unchanged; Mute → master 0 with the buses kept; unmute → 0.5; `sting('td')` and `hit(0.6)` ran without errors; back to 100% → 1/1. Not heard by a person (the pane has no speakers): the knobs are measured at the audio nodes.
  - **🤚 v4.81 — LEFT-HANDED MODE (Round 22, pick ②, `src/lefty.js` = `window.TDLefty`).** ⚙️ SETTINGS → 🤚 Left-handed puts the D-pad on the right, the action pad on the left, and swaps every side-edge button column to the opposite edge. ⚠️ **It is generated from the game's own styles, not a second hand-kept list:** on first use `build()` walks `document.styleSheets` (including media blocks), finds every `position: fixed` rule that has only `left` or only `right` AND is pinned to the bottom or to the middle of an edge (`top: calc(50% …)`), and writes a mirrored `body.lefty …` rule (29 rules) with the same value on the opposite side — so next round's new buttons mirror themselves. The top rows (score, mute, view, the return calls) stay put: they are for reading. **Audited at 375×812 in BOTH modes with every pre-snap and every live-only button forced on:** right-handed — D-pad x14–212, actions x227–361, ⚡ x297–363, 👀 x12–78, 🏹 x297–363; left-handed — D-pad x163–361, actions x14–148, ⚡ x12–78, 👀 x297–363, 🏹 x12–78: the SAME overlap list in both (just the long-standing `btn-hurry`×`btn-motion`, which only appears because the audit forces everything visible), no sideways scroll, 0 errors. A mirror is only safe because the unmirrored layout was already clean (the earlier lesson that put 🧱 SCREEN and 🏹 LOB on the right).
  - **📳 v4.80 — HAPTICS (Round 22 "The Comfort Board", pick ①, `src/haptics.js` + the new `src/settings.js` = `window.TDSettings`).** Round 22 (artifact `claude.ai/artifact/9Cm9Qh6FLimT15JCNCfwry`; spec `~/.td-charts/board22.json`): ①📳 Haptics · ②🤚 Left-Handed Mode · ③🔊 Sound Mixer · ④🎨 Color-Blind Colors · ⑤⏸ Pause Menu · ⑥📖 Button Guide · ⑦🧒 Rookie Mode · ⑧💾 Resume Your Game. **The hub first:** a ⚙️ SETTINGS button at the top of the 🛍 Pro Shop (no new front-screen chip) opens `#settings-modal`; every comfort option REGISTERS a row (`TDSettings.register({id,label,hint,type:'toggle'|'range'|'choice',def,onChange})`, `get`, `set`), one saved object `tdr-settings`, one panel however many options there are; a corrupt/unavailable save just takes defaults. **Haptics:** a buzz on a hit (18ms), a touchdown (40-60-40-60-140), a turnover/stop (60-40-60) — and it needs NO edits to the game: it WRAPS `TDSound.sting` ('td' / 'lose' / 'stuff'), `TDJuice.bigHit` and `TDHit.tackle`. ON by default except where the OS asks for reduced motion (then OFF). ⚠️ **HONEST LIMIT:** iPhone Safari has no Vibration API, so this does nothing on an iPhone (the row says so on such a device); it works on Android. The 'flag' pattern is defined but no flag path calls it separately (penalties already ride the 'lose' sting). Verified: with `navigator.vibrate` stubbed, `sting('td')` → [40,60,40,60,140], 'lose' → [60,40,60], 'stuff' → [18], 'coin' → silent, switch OFF → nothing; the settings panel opens with its row.
  - **🔧 v4.79 regression fix:** the 🧱 CALL THE RETURN row (top right, +48) overlapped the `#hud-spot` readout by 29px at 375 wide (found by the end-of-board audit during a kickoff); moved to +96px (y 108–148, clear of the HUD and of every other control). The other overlaps the audit lists (`hud-score`×`hud-clock`×`hud-down`×`hud-spot`, `btn-mute`×`hud-score`) are older and unchanged.
  - **🎉 ROUND 21 "THE CALL SHEET BOARD" SWEPT 8/8 (v4.72–v4.79, 2026-10-20/26).** ①🛑 Goal-Line D v4.72 · ②🕵 Spy the QB v4.73 · ③🤝 Double Their Star v4.74 · ④⏱ The Computer Hurries Up v4.75 · ⑤🏳 The Computer Spikes It v4.76 · ⑥🧱 Call the Return v4.77 · ⑦🧩 Nickel and Dime v4.78 · ⑧🧠 They Scout You Back v4.79. Chart: `claude.ai/artifact/7a81BbSHGCjpbQxsz51AQ9`. The defense panel now has SEVEN situational calls (goal line, spy, double, prevent, dime, heavy plus the 3 always-on), each only on the screen where a coach would use it. **Honest loose ends:** ⑤ the computer's spike is NEUTRAL by simulation, not a weapon (this engine's clock makes a spike worth about nothing); ⑥ the return call was measured on single returns by a bot that cannot steer; the three simulated "what the others gave up" findings (man and zone are poor on 3rd-and-long) were left alone. **The paused state:** Max said to pause after this board.
  - **🧠 v4.79 — THEY SCOUT YOU BACK (Round 21, pick ⑧, inside `defcall.js`, no new file).** The mirror of 📊 Self-Scouting: nothing told the computer what YOUR defense looks like, so you could call the same blitz forever. Now `TDDefense` keeps your last four calls (`hist`; `consume()` records each play's call, `'none'` for no call; reset in `beginGame`), and when **3 of the last 4 are the same call** the next time you call it **35% of its EDGE is taken away; after 4 in a row, 70%** — "they have a screen ready for the blitz, a rub for the man, a quick out for the zone". Only the HELPFUL half of a call shrinks (sacks, stuffs, incompletions, takeaways, fewer big plays / fewer yards); a deviation that hurts YOU (the run defence a man call gives up, the deep ball a blitz leaves) stays at full price (`countered()`). The panel says so: `🧠 They have you scouted: BLITZ ×4 — mix it up` (`.dc-scout`), and any other call or a down with no call breaks the pattern. **Measured on the real `DefenseSim.play()`** (30,000 snaps each, 32 opponents, medium, 1st & 10 from midfield; yards a snap): **no call 4.74 · blitz 4.15 fresh → 4.73 (3 of 4) → 5.27 (4 in a row) · man 4.75 → 5.14 → 5.55 · zone 5.01 → 5.17 → 5.24** — a call you spam stops being worth more than no call at three and becomes WORSE than no call at four; a varied mix never sees it. First cut undid the call's weaknesses too (a scouted MAN call got BETTER: 4.86 → 4.49) and was rewritten as above. ⚠️ **ALSO FOUND IN THE REGRESSION:** with four situational calls up at once (their 4-yard line, 3rd & 8, vs a passing team: GOAL LINE + SPY + DOUBLE + DIME) the defense card was 870px tall and spilled off a 375×812 screen (top −29, bottom 841); two or more situational calls now drop their one-line blurbs (`.dc-compact`) and the card fits (29 → 783).
  - **🧩 v4.78 — NICKEL AND DIME (Round 21, pick ⑦, inside `defcall.js`, no new file).** Two more conditional calls, defensive PACKAGES, each the wrong call in the other's spot. **🧩 DIME** (3rd/4th down, 7+ to go; `dimeOn()`): `incomplete +0.13, bigPass −0.06, passGain 0.88, stuff −0.03, runGain 1.10`. **🧱 HEAVY** (3rd/4th down, 2 or less to go; `heavyOn()`): `stuff +0.26, runGain 0.55, bigRun −0.06, incomplete −0.12, sack −0.03, bigPass +0.04, passGain 1.2`. **Measured on the real `DefenseSim.play()`** (25,000 snaps each, 32 opponents, medium; the chance the snap gains the yards to go; opponent's pass lean forced where noted):
        3rd & 8     none 24.6 · blitz 19.5 · man 29.2 · spy 22.2 · **DIME 19.0**   (pass-heavy 85%: none 28.2 / DIME 19.6 / man 22.4 / blitz 29.0 · run-heavy 20%: none 20.0 / DIME 18.7 / blitz 8.6 / man 38.8)
        3rd & 1     none 61.1 · blitz 50.8 · man 56.8 · zone 65.9 · **HEAVY 59.6**
                    vs a team that passes 85%:  none 50.9 · **HEAVY 58.3 (worse)**      vs a team that runs 80%: none 74.8 · **HEAVY 60.9 (14 points better)**
So the dime is a strong answer to the pass on long downs (the best at the league's mix) but no better than no call against a team that runs and far behind a blitz there; and the heavy is a specialist: right against a run, wrong against a throw, ≈ neutral at the league's mix (59.6 vs 61.1). First cuts: DIME with `runGain 1.25` was WORSE than no call (26.2 vs 24.9) because the extra yards on runs ate the smothered passes; HEAVY at `stuff +0.14` barely moved the needle (59.2 vs 61.6) and with `incomplete −0.05` was equal to no call against a pass-heavy team — so its pass penalty was raised to −0.12 so it is genuinely wrong there. Verified in the real game: the DIME button joined SPY on 3rd & 8, HEAVY showed on 3rd & 1, neither on 1st down.
  - **🧱 v4.77 — CALL THE RETURN (Round 21, pick ⑥, `src/retcall.js` = `window.TDRet`, no save).** While a kickoff or punt is still in the air a row of three buttons sits top-right (where `#ingame-ctrls` is, which is hidden while returning): ⬅ WALL L · ⬆ WEDGE · ➡ WALL R (tap again to cancel). The called side's three coverage men (`TDRet.WALLS`: L = men 0,1,4 · M = 1,5,2 · R = 3,6,2, by their `startKickoff` lanes) are BLOCKED — **72% speed (the middle wedge 85%) for 1.5 s** after the catch (`updateKickoffCoverage`: `retMul`) — and **the other four read it and run 12% faster for the same 1.5 s**. ⚠️ It is a bet on where you will run: through your wall is a lane, away from it is into four faster men. The buttons disappear the moment the return goes live (`G.retT0`, also `TDRet.paint()` each HUD tick) and reset every kick. **Measured in the real game, a bot running straight up (yard line they ended at; no call = 23–24):** WEDGE **25 / 28 (+2 to +4)** · wall R straight 23 (0) · wall R and run right 24 (+0.5) · wall L straight 23 · wall L run left 17 / 24. First cuts: walls at 50% speed for 1.9 s with others ×1.08 gave the wedge **+5–9 yards with no downside for a bot that just runs straight** (31 vs 22, again 29 vs 24) and the left wall +11 — a buff worth ~2 points a game, so it was eased to 72% / 1.5 s / ×1.12 and the wedge to 85% (the wedge is the lazy runner's call). Single returns per cell; a bot cannot steer, so read this as "the wedge is a small edge, the walls are neutral until you steer".
  - **🏳 v4.76 — THE COMPUTER SPIKES IT (Round 21, pick ⑤, inside `DefenseSim`, no new file).** Behind, in Q2 or the last quarter, with **6–22 seconds** left, a down to spare (1st–3rd) and the last play having kept the clock running (`G.cpuClockRunning`), their next play is a spike: **6 seconds, no yards, the down is gone** (an `inc` with `secs: 6`, `tag: 'spike'`, not credited as anybody's pass breakup). ⚠️ **HONEST RESULT: IT IS NEUTRAL, NOT A WEAPON.** The chart said the pick must "only happen when right"; in this engine's clock (every play costs 12+ seconds, a hurried run 16) a spike saves only 6–10 seconds and costs a down, so over 8,000–10,000 drives each (from their 45, up 3 → they trail by 3, ball kept running): clock **30 → reach FG range 4.7% with no spike, 3.4% with it** (the spike HURTS them); clock **18 → 3.7% vs 0%** (hurts); clock **22 → 3.6% vs 3.6%** (equal); clock 14 → 0 vs 0. The window was therefore cut from 30 to 22 seconds, where it is exactly neutral — it is here so a team behind with twenty seconds left behaves like a real team, not as an edge for them. Say so if it is asked about: it does not change the odds.
  - **⏱ v4.75 — THE COMPUTER HURRIES UP (Round 21, pick ④, inside `DefenseSim` in `main.js`, no new file).** When THEY trail late in a half (`DefenseSim.cpuHurry()`: Q2 or the last quarter, 2:00 or less on the clock, not overtime, `oppScore < score`) they run a two-minute offense, the mirror of your own 🏃 hurry-up: a play that keeps the clock running costs **16 seconds instead of 32** (`HURRY_CLOCK` 0.5; an incomplete already stopped it at 12), and the price is real — **12% more throws, 5 points more incompletions, and all yards ×0.88**. ⚠️ It trades yards for time; it is not free time. **Measured on the real `DefenseSim.play()`** (6,000 drives each, 32 opponents, medium, from their own 25 with 90 seconds on the clock, a drive ends on a turnover, 4th-down fail or reaching their 38-plus FG range): chance to get into field-goal range inside the 90 seconds **2.6% → 12.8%** (3.4 → 4.65 plays a drive). A real threat, a modest one — nowhere near the NFL's 25–30%, deliberately. Pure gating checked: true in Q4 at 1:30 behind or in Q2 at 1:00 behind; false at 2:10, when ahead, when tied, in Q1 and in overtime. Not shown in the play-by-play text (the clock is the tell).
  - **🤝 v4.74 — DOUBLE THEIR STAR (Round 21, pick ③, inside `defcall.js`, no new file).** The fourth conditional call: a full-width 🤝 DOUBLE button appears only against a team that REALLY throws (`TDScout.passLean(oppTeam) ≥ 0.62`, the Scouting Report's own number; `TDDefense.doubleOn()`). Mods `bigPass −0.07, incomplete −0.04, passGain 0.97, sack −0.02, intAdd +0.004, runGain 1.08` — the deep ball is gone and the short one is easier; the run defence is a little softer. **Measured on the real `DefenseSim.play()`** (20,000 snaps each from midfield, 1st & 10, opponent lean forced; yards a snap / share of snaps that gain 15+): against a team that passes 75%: **no call 4.37 / 6.1% · man 3.72 / 4.9% · DOUBLE 4.17 / 1.6%** — so it is the best answer to the BIG PLAY (a quarter of what the others allow) and a middle answer to the yards (man is better on yards, which is why it is not the only call); at a 35% pass team (where it is not offered) it is 4.28 vs 4.36 for no call. First cuts: `passGain 1.12` made the call as good as no call on yards with MORE 15+ plays (8.0% vs 5.4%) because the multiplier stretched ordinary completions into 15-yarders; then `passGain 1.0, bigPass −0.05` was the same 5.12 yards as no call (5.8% big). Small samples: a measurement run in the same page drifted between 3.9 and 5.1 yards a snap (a `TDScout.passLean` override left over from an earlier call), so only the numbers within one run are compared.
  - **🕵 v4.73 — SPY THE QUARTERBACK (Round 21, pick ②, `defcall.js` + `DefenseSim.play()` in `main.js`, no new file).** The third conditional call: a full-width 🕵 SPY button on **3rd or 4th down with 6+ to go** (`TDDefense.spyOn()`), mods `spy:1, sack −0.08, bigPass +0.08, incomplete −0.03`. It needed something to spy ON, so **the computer's quarterback now scrambles**: on those downs 20% of pass plays (`SCRAMBLE_P`) become "Quarterback scrambles for 7–18"; with a spy armed they become "The spy has him! 0–2 yds". ⚠️ **NOT A BUFF TO THEM:** the scramble is paid for by an `0.85×` factor on their ordinary-pass yards on those downs (`LONG_FIX`), tuned on the real `DefenseSim.play()` at 3rd & 8, 80,000 snaps each, 32 opponents, medium: **old (no scramble) 23.27% first downs / 4.94 yds a snap → no call now 23.61% / 4.79 (neutral, +0.3 pts)**. The calls on that down: **SPY 20.65% / 4.87 · blitz 22.69% / 4.13 · man 31.3% / 5.09 · zone 32.16% / 5.05** — so the spy is the best answer to the CONVERSION and the blitz to the YARDS (and man/zone are poor on 3rd and long, a finding about the existing calls, left alone). First cuts: P 0.08 left the spy a no-op (18.96 vs 19.51); P 0.20 with a mild spy (sack −0.04, bigPass +0.03) made it dominate every call (16.7% vs 22.9% blitz), so the rush cost was doubled. `G.scrambleP`/`G.longFix` are tests-only knobs. Verified in the real game: the button is up on 3rd & 8, absent on 3rd & 3 and on 1st down.
  - **🛑 v4.72 — GOAL-LINE DEFENSE (Round 21 "The Call Sheet Board", pick ①, inside `defcall.js`, no new file).** Round 21 (artifact `claude.ai/artifact/7a81BbSHGCjpbQxsz51AQ9`): ①🛑 Goal-Line D · ②🕵 Spy the QB · ③🤝 Double Their Star · ④⏱ The Computer Hurries Up · ⑤🏳 The Computer Spikes It · ⑥🧱 Call the Return · ⑦🧩 Nickel and Dime · ⑧🧠 They Scout You Back. The second CONDITIONAL call (the pattern PREVENT set): a full-width 🛑 GOAL LINE button appears in the defense panel only while their ball is **inside your 8** (`G.cpu.spot ≥ 92`, `TDDefense.goalOn()`), mods `stuff +0.20, runGain 0.55, bigRun −0.08, incomplete −0.10, passGain 1.25`. **Measured on the real `DefenseSim.play()`** (20,000 snaps each, 32 opponents, from their 5, the chance the snap is a touchdown; the opponent's run/pass lean forced through `TDScout.passLean`):
        they pass   none   blitz   man    zone   GOAL LINE
        30%         39.8   20.4    46.3   40.1   **14.1**   ← best by far against a running team
        56%         38.0   25.0    37.0   40.5   27.3       ← about blitz; better than man/zone/none
        80%         35.6   29.7    27.3   41.0   37.6       ← worse than blitz and man
So it is the right call against a team that runs (the Scouting Report says which) and a bad one against a team that throws — the same "know what is coming" idea as the other calls. First checked wrong: a stale cached `defcall.js` made the call a no-op in the sim (identical to no call) until the cache was reloaded. Verified in the real game: the button was absent at their 40 and present at their 5.
  - **🎉 ROUND 20 "THE MOMENTS BOARD" SWEPT 8/8 (v4.64–v4.71, 2026-10-14/20).** ①🕑 Two-Minute Warning v4.64 · ②🕺 Excessive Celebration v4.65 · ③🌬 Read the Wind v4.66 · ④💥 Shoestring Tackle v4.67 · ⑤🎯 Aim the Kickoff v4.68 · ⑥🪄 The Juke v4.69 · ⑦🎭 Fake Spike v4.70 · ⑧🏊 Swim Move v4.71. Chart: `claude.ai/artifact/LokySjV1Qer8d5KP96TcVk` (swept). **Regression at 375×812:** the pre-snap controls (including 🎭 FAKE SPIKE at left −56 above ⏱ SPIKE) and every live-only button forced on at once (including 🪄 JUKE at right −112) have NO overlaps with each other, the D-pad, the action pad or `#ingame-ctrls`; no sideways scroll; 0 console errors. **Two moments are yard-/sack-neutral for an ordinary thumb by simulation of the real `DefenseSim.play()`** (💥 4.708→4.754 yds/run; 🏊 sack 5.73%→5.81%). **Loose ends:** 🪄 juke and 🎭 fake spike were not measured in real play (a bot cannot time them); the scratchpad chart generators of rounds 18–20 were cleaned out mid-session, so a generic `chart.py` + `board.json` was rebuilt (in the session scratchpad, not the repo) — the ARTIFACT is the source of truth.
  - **🏊 v4.71 — THE SWIM MOVE (Round 20, pick ⑧, `src/swim.js` = `window.TDSwim`, no save).** Inside the computer's pass play the sack was one line (`Math.random() < 0.10 + dStop×0.10 + D.sack`). Now it is a moment: the panel says "PASS RUSH! You beat your man" and the TDJump panel (same slot as 🙌 FALL ON IT and 💥 THE SHOESTRING TACKLE, `kind: 'swim'` on the `pile` result) drops in — tap as you swim over the top. **80 / 55 / 30%** (right on it / close / early-late) → the SACK, else the completion the play would have been (never a dead down, per v4.43). ⚠️ **It REPLACES the sack roll:** an ordinary thumb wins 57.5%, so the moment comes up `FREQ = 1.74×` as often (capped at 0.9) and the sack rate for an ordinary thumb is what it was; the blitz you called, your defense and the weather all feed the same `sackP`, so they are worth what they were. Without a panel to draw the play flips an ordinary-thumb coin. **Measured on the real `DefenseSim.play()` (`_play`), medium, 32 opponents in rotation, pass plays:** old **4.118 yds/pass, sack rate 5.73%** (86,011 passes) → ordinary thumb **4.092, 5.81%** (neutral, −0.03 yds, 0.7σ) · perfect timing **3.753, 8.00%** (+40% sacks) · never taps **4.591, 2.99%** (−48% sacks). Verified in the real game with `FREQ` forced up: the panel read 🏊 SWIM MOVE with its own text, pressing resolved it and the drive carried on.
  - **🎭 v4.70 — THE FAKE SPIKE (Round 20, pick ⑦, in `clockplay.js` + `main.js`, no new file).** Exactly when the ⏱ SPIKE button is up (last two minutes, not winning), a 🎭 FAKE SPIKE button appears above it (left edge, −56; `TDClock.fakeOffered()` reads the button's own advice so the two can never disagree). Unlike the spike it is a **REAL SNAP** (`fakeSpike()` → `snap()`), so it is a gamble: **they buy it 60% of the time, ×0.75 for every fake already tried this possession** (`TDClock.fakeBuy(uses)`: 0.60 / 0.45 / 0.34, `G.fakeUses`, reset with `pumpUses`); if they buy it **every defender keeps 30% of his speed for 0.9s** (`G.spikeFakeUntil`, applied in `updateDefense`) and you throw into acres of grass; if they do not, you have spent the down and the clock on an ordinary play instead of the guaranteed clock stop. ⚠️ Not a free upgrade of the spike: the spike stops the clock for sure and costs a down; the fake gives that up for a shot. Verified in the real game: with a Q4 0–3 situation both buttons showed; forcing the buy, the press snapped the ball (`state: live`), banner 🎭 FAKE SPIKE!, `spikeFakeUntil` active, a linebacker moving at 48 px/s against ~190. Not measured: completion/scoring rate (rare by construction: it exists only in the final seconds).
  - **🪄 v4.69 — THE JUKE (Round 20, pick ⑥, `src/juke.js` = `window.TDJuke`, no save).** A 🪄 JUKE button (right edge −112, the slot 🌀 BOOTLEG uses before the snap) is up whenever the man with the ball (not a QB still dropping back) has a defender level with or in front of him **16–60px** away. **Timing is the distance when you press:** 25–46px = **85%**, 47–60px = 45% (he adjusts), 16–24px = 30% (he has you); ×0.75 for every juke already tried this possession (`G.jukeUses`, reset with `pumpUses`); one a play. **Win:** he is stunned 0.7s (8% speed, in the pursuit branch of `updateDefense`), you slide 34px away from him and nobody can tackle you for 0.4s (`G.stiffUntil`). **Lose:** you stumble (30% speed for 0.35s via `runSpeed()`) and the tackle that follows is twice as likely to knock the ball loose (`G.jukeBad` × the fumble roll). Verified (chance forced): win → slid 34px, stun set, banner 🪄 JUKE!; lose → trip + `jukeBad`, banner ✋ HE READ IT; pure table 16/24 → .30, 25/46 → .85, 47/60 → .45, 61 → 0, two prior jukes → .48. ⚠️ First cut hid the button for any back behind the line (`canPass()` is true for him too) — it now excludes only the QB. Not measured: real-play yards (a bot cannot time a juke).
  - **🎯 v4.68 — AIM THE KICKOFF (Round 20, pick ⑤, inside `kick.js` + `fieldpos.js`, no new file, no save).** Your kickoffs were a power bar and nothing else. Now the kickoff opens with the same swinging crosshair a field goal has (`K.state` starts at `'aim'` for `mode === 'kickoff'`; a punt still starts at power) and a live label says what it is on: **⬆ MIDDLE** (the middle 56px; exactly the kick it always was), **↗ CORNER KICK** (the next 38px each side) or **⚠ SIDELINE — MAY GO OUT** (the last 18px). `KickGame.kickZone(aimX)` is the one place that knows the bands, the payload carries `zone`, and `TDFieldPos.afterKickoff(from, yards, rnd, zone)` prices them (`KO_ZONES`): **corner** = 3 yds less distance and a return 15% shorter; **sideline** = 5 yds less, a return half as long, and **35% go out of bounds (their ball at their own 40, the real rule)**. The ball flies to where you aimed. Swept over 200,000 kicks each (power spread across the usable range, `from` the 35), their average start (smaller is better for you): middle **24.39**, corner **23.13**, sideline **25.56** at power .5–.9 → a **skilled corner kick gains 1.3–1.8 yds, the sideline LOSES 1.2–1.5**, and a kicker who just taps anywhere on the bar (33% middle / 45% corner / 21% sideline) gains **+0.3 to +0.5 yds a kickoff** — a lean, visible reward for aiming and a trap at the edge. First cut (corner returns 20% shorter) measured +2.1 for the corner and +0.75 for a random tap, which was too generous, so it was eased to 15%. Verified in the real game: after a touchdown and the extra point the kickoff opened at `aim`, a tap in the corner band locked a corner kick (zone 'corner'), the power tap kicked it and the banner read the result (a 72-yard kick was a touchback).
  - **💥 v4.67 — THE SHOESTRING TACKLE (Round 20, pick ④, `src/chase.js` = `window.TDChase`, no save).** When the computer BREAKS a run (`ordinaryRun()`'s big-run branch: 10–30 extra yards) the panel says "BREAKAWAY! He is clear — run him down!" and the TDJump timing panel drops in (same slot as 🙌 FALL ON IT: `kind: 'chase'` on the `pile` result, `DefenseSim.tap()` picks the moment from `played.kind`): tap as you dive. Table 75 / 50 / 25% (right on it / close / early-late). **A save keeps 35% of the breakaway's extra yards** (a 5-yd run + 25 extra becomes 5 + 9 = 14, not 5: a hit is a real stop that is still a good play for them), a miss is exactly the old breakaway. ⚠️ **It REPLACES the breakaway, it does not add a roll:** an ordinary thumb saves 52.5%, taking 34% off the extra yards, so breakaways are made `FREQ = 1.52×` as common to keep an ordinary thumb's yards unchanged. A fumble's lost recovery calls `ordinaryRun(false)` so a breakaway moment can never nest inside a fumble moment; with no panel to draw a breakaway is the breakaway it was. **Measured on the real `DefenseSim.play()` (new test hook `DefenseSim._play`), medium, every one of the 32 opponents in rotation, mean yards per RUN play:** old **4.708 ± 0.025** (150,000 plays) → ordinary thumb **4.754 ± 0.023** (+0.05, 1.3σ: neutral) · perfect timing **4.471** (−0.24) · never taps **5.083** (+0.38); runs of 15+ yards: 5.98% → 5.39% / 3.61% / 7.29%. Verified in the real game with `FREQ` forced up: the panel read 💥 BREAKAWAY, pressing resolved it and their spot moved on (44 → 57). Not priced in points per drive (yard-neutral, and fewer 15+ yard runs at an ordinary thumb, so scoring if anything slightly lower).
  - **🌬 v4.66 — READ THE WIND (Round 20, pick ③, inside `kick.js`, no new file, no save).** In a WINDY game (`TDWeather.current() === 'wind'`, 12% of games) every FIELD GOAL (not the practice page, punts or kickoffs) now rolls its own cross-wind: `K.wind` = ±(0.4–1.0), drawn on the kick screen as `🌬 WIND ◀ ◀ 15 MPH` (1–3 arrows, 25 mph at full strength). The ball is **pushed sideways by `K.wind × 60px`** (`landAim()`; used for both the flight and the make/miss judgement; 🧥 All-Weather Gear shrinks the push by its `weatherResist`), so you aim into it. ⚠️ **It REPLACES the old flat ×0.85 field-goal multiplier for wind (the roll in `doKick` is skipped when `K.wind` is set), it does not stack.** 60px was swept in Python over a uniform-aim model (crosshair 186–354, gate 210–330, strengths 0.4–1.0, both directions): a **blind** kick makes **0.85 of what it did with no wind** (= the old multiplier), a **good aimer who ignores the wind** makes 0.84 (≈ the same), and one who **compensates makes 1.00** — a 16-point reward for reading the arrow, with 70/80/90px giving 0.79/0.73/0.68 blind so 60 is the one that matches. Rain, snow and blizzard keep their flat multipliers (no direction to read). `KickGame.peek()` now also returns `wind` and `landAim`. Verified in the real game with the weather forced to wind: wind −0.62 (15 mph, blowing left) moved an aim locked at 277 to land at 239 (inside the posts, a made kick at 40 yards).
  - **🕺 v4.65 — EXCESSIVE CELEBRATION (Round 20, pick ②, `src/celebbig.js` = `window.TDCelebBig`, no save).** A third row on the touchdown panel (`#pat-choice`): **③ 🕺 GO BIG?**, a toggle that is OFF every time (`showPATChoice` resets it). Turn it on and pick your try (kick or two): the crowd goes wild — **+15 coins, +8 XP, +45 on the momentum meter** (new plain `TDMomentum.bump(n)`; momentum's effect only starts above 30 and tops out at ±4%, so this is mostly style) — **but 12% of the time (`TDCelebBig.flagged`) it is flagged: 🟨 EXCESSIVE CELEBRATION, and your kickoff is from your own 20 instead of your 35** (`G.kickFrom = 20`, the same free-kick door the safety uses; `startKickoffKick` shows the banner and clears it). ⚠️ **It is a fun gamble, not a better play:** the flag costs ~15 yds of field position (≈ 0.9 expected points) 12% of the time ≈ −0.1 a use, and the reward is coins and a few % of momentum, so ignoring it is free and correct. Verified in the real game: label toggles OFF↔ON, a forced flag set `kickFrom` 20 and `celebFlagged`, momentum 0 → 45, the toggle reset, the XP kick played, and the next kickoff showed the banner, consumed `kickFrom`, and had its power bar's goal line at 1.0 (a kick from the 20 cannot reach the end zone). ⚠️ **HARNESS TRAP (cost 6 tool calls): never stub `Math.random` to a CONSTANT while Phaser builds objects** — Phaser derives texture keys from it, a constant makes every key collide, `addCanvas` returns null and a perfectly good `scene.add.text` throws "Cannot read properties of null (reading 'context')" inside the kick screen. Force the roll by overriding the module's own pure function (`TDCelebBig.flagged`) instead.
  - **🕑 v4.64 — THE TWO-MINUTE WARNING (Round 20 "The Moments Board", pick ①, `src/twomin.js` = `window.TDTwoMin`, no save).** Round 20 (artifact `claude.ai/artifact/LokySjV1Qer8d5KP96TcVk`): ①🕑 Two-Minute Warning · ②🕺 Excessive Celebration · ③🌬 Read the Wind · ④💥 Shoestring Tackle · ⑤🎯 Aim the Kickoff · ⑥🪄 The Juke · ⑦🎭 Fake Spike · ⑧🏊 Swim Move. At the first play boundary where the clock is **≤ 2:00 in the 2nd or 4th quarter** (once a half, never in overtime or a Two-Minute Drill) `tickPeriodAtBoundary()` asks `TDTwoMin.due()`: **the clock is set to exactly 2:00** (a play that carried it to 1:48 gives the 12 seconds back — the real rule: the warning happens AT two minutes), both teams catch their breath (`TDGas.timeout()`), the ⏳ play clock resets, and the banner says 🕑 TWO-MINUTE WARNING. It is NOT a timeout (nobody's three are touched) and cannot be farmed or declined: it fires on the clock alone, `G.twoMinDone` per half, reset in `beginGame`. Verified: pure `due()` true at (Q2, 120s) and (Q4, 60s), false at 121s, Q1, already-done, overtime and 0s; in the real game a Q2 play that took the clock 140 → 108 left it at 120 with the banner and `twoMinDone[2]` set.
  - **🎉 ROUND 19 "THE PLAYBOOK BOARD" SWEPT 8/8 (v4.56–v4.63, 2026-10-14).** ①🐢 QB Sneak v4.56 · ②🎣 Play Action v4.57 · ③🏹 Bullet or Lob v4.58 · ④🌀 Bootleg v4.59 · ⑤🐺 Wildcat v4.60 (+ the shared 📋 `TDCalls` special-call button) · ⑥✈️ Jet Sweep v4.61 · ⑦🪁 Hot Route v4.62 · ⑧🎯 Read Option v4.63. Chart: `claude.ai/artifact/NYSC6zvT9aV3oFxskdmAau` (v9, swept). **End-of-board regression:** 124 `<script>`s on ONE cache version (`?v=238`), 0 console errors; at 375×812 the right-hand pre-snap column is seven buttons (📋 −168, 🌀 −112, 🎣 −56, ⚡ 0, 🐢 +56, 🗣 +112, 🧱 +168) with 6px gaps and NO overlaps with each other, the D-pad, the action pad (screen/lob clear it by 7px) or `#ingame-ctrls`; every live-only button forced on at once overlaps only 🧤 THROW AWAY × 🛝 SLIDE, which can never be up together (behind vs past the line); no sideways scroll; many snaps played through Q4 with draw/screen/play-action/bootleg/wildcat/jet/option/hot route all called, 0 errors. **Loose ends:** every R19 number comes from a scripted straight-running bot (small n); the three biggest unmeasured things are the jet's breakaway rate, the wildcat's real value to a steering player, and the read option's GIVE (the bot runs straight into the stacked linebacker). The right-hand column is now FULL: ROUND 20's buttons must go on the 📋 cycler, a menu, or a different side. Pre-existing and untouched: `#hud-score` overlaps `#hud-clock` by 2px and `#btn-mute` at 375px with a long team name.
  - **🎯 v4.63 — THE READ OPTION (Round 19, pick ⑧, `src/option.js` = `window.TDOption`, the third call in the 📋 `TDCalls` cycler: OFF → 🐺 → ✈️ → 🎯).** Arming it puts the back 3.6 yds left of the QB, 5.2 yds behind the line (route `hold`). At the snap the READ MAN — `defense[1]`, the end on the right, with a pulsing gold ring so you know whom to watch — rolls `decide()`: **crash** (goes for the back) or **stay** (goes for the QB), 50/50. For the first 350ms he LEANS toward a target at 35% speed; **one time in four the lean is a FEINT** (he leans one way and goes the other); then he commits and REALLY chases his target at full speed, and stays committed 600ms after the decision whoever then has the ball (`TDOption.target` is asked inside `updateDefense` and overrides tx/ty/speed). Nothing after that is scripted: HAND (give) or run it yourself (keep). ⚠️ **The first cut did nothing**: the other tacklers decided every play (give: −2.1 yds whether the end crashed or stayed), so `TDOption.others()` now keeps every OTHER front-seven defender at 55% speed for the first 900ms (the line zone-blocks everyone but the read man). ⚠️ **And the harness lied about timing again** (physics 2x the scene clock): `TDOption._timeScale(2)` for tests only, same as the draw. Measured with a straight-running bot after that: **KEEP when he crashed on the back: +18.0 yds; KEEP when he stayed on the QB: −1.9** (the read matters, n=1 each); **READ strategy** (follow the lean: keep on a RB-lean, give on a QB-lean): +4.1 and −1.4. GIVE came out −1.1 to −1.4 whichever way he went — the bot hands off and runs STRAIGHT UP into the stacked linebacker, so only a steered runner can show what the give is worth. **Read the numbers as "the keep reads correctly, the give is untested"**, n=1–3 per cell. The feint rate is 25% so a perfect reader is wrong 1 in 4.
  - **🪁 v4.62 — HOT ROUTE (Round 19, pick ⑦, `src/hotroute.js` = `window.TDHotRoute`; NB `TDHot` is the Hot Hand, hence the name).** When they BLITZ (`G.blitz` — the game has always shouted it at the snap) a 🪁 HOT button shows (right edge −56, the slot 🎣 PLAY ACTION uses before the snap). It exists only while it can work: they are blitzing, you still have the ball behind the line, **no rusher is within 5.2 yds of you**, and the hot man is within 13.5 yds of his hole. Press it and the WR nearest where the blitzer came from (x≈226) drops his route (new `hot` route in `routeVelocity`/`routePath`, 1.05× route speed) and cuts to a hole **3.6 yds past the line, two thirds of the way from where he stands toward the blitzer's side**, and stops there. ⚠️ **The first cut never appeared**: the hole was fixed at x=238, which is 18+ yds from a receiver split to the sideline, so `REACH` failed on every spread formation (0 of 6). The hole now follows the man. **Prices:** he gives up his deep/medium route (nobody else changes), it does nothing against coverage (no blitz, no button), and the window is geometric (rush home = gone). Measured in the real game with the blitz forced and the hot route pressed 0.1s after the snap, nearest defender to the hot man ~0.6s of physics later: **7.3 / 6.9 / 2.4 yds** (hot, n=3) against **1.3 / 2.3 yds** for the receiver left on his ordinary route (n=2). Small samples; completion rate untested.
  - **✈️ v4.61 — THE JET SWEEP (Round 19, pick ⑥, `src/jet.js` = `window.TDJet`, registered in the 📋 `TDCalls` cycler as the second call: OFF → 🐺 → ✈️).** Arming it lines your WR #2 up 10 yds off the quarterback on the side his formation puts him, just behind the line (`DEPTH` 52px), with the back holding to fake; at the snap he runs ACROSS behind the quarterback (new `jet` route: `-jetSide × S` until 230px from his start, then upfield). `canHandOff()`/`handOff()` now hand the ball to HIM (`G.jetOn`) while he is within `HANDOFF_DIST` — measured: HAND turns green **0.24s after the snap (scene time)**, about half a second of physics, and the window runs until he is past (the stationary-QB sack comes at ~0.93s). He takes it at speed: a 600ms +15% burst (`runSpeed()` × `TDJet.burst`). Miss the window and he runs on as a decoy. Not offered under 🛡 MAX PROTECT. Arming clears the four older fakes and vice versa. Verified in the real game, bot taking the hand-off the instant HAND lit and holding up: **+0.7 / −1.0 / +74 (a touchdown)** against −4.0 for the same bot's quick hand-off to the back — better, with a breakaway in 1 of 3 (small sample, no steering, so treat the breakaway rate as unmeasured; **tune the burst down first if jets score too often**).
  - **🐺 v4.60 — THE WILDCAT (Round 19, pick ⑤, `src/wildcat.js` = `window.TDWild` + `src/calls.js` = `window.TDCalls`, no save).** ⚠️ **A new shared button first:** by now four fakes (draw, screen, play action, bootleg) had a button each and the next one would have landed on the D-pad at 375×812, so the calls that CHANGE WHO HAS THE BALL (🐺 wildcat now, ✈️ jet sweep and 🎯 option next) share ONE 📋 SPECIAL button (right edge, −168) that cycles OFF → 🐺 → ✈️ → 🎯 → OFF, listing only the calls that can be made (`TDCalls.register({id,icon,label,can,arm,disarm,afterSnap,newPlay})`). Arming one clears the four older fakes and vice versa (`TDCalls.clear()` is called from each older module's toggle): a down is exactly one call. **Wildcat:** arming moves the back to 4 yds behind the line (a normal back is 4–10), splits the QB out wide to the side with more room (a decoy: route 'streak', `updateReceivers` lets him run one, you cannot throw to him), and **stacks the box** (linebackers up 1.4 yds, the safety up 2.4 yds). At the snap `TDCalls.afterSnap()` (end of `snap()`) hands the ball to the back; the defense holds at 8% speed for 350ms for the first wildcat of a possession, 200ms for the second, 0 for the third (`G.wildUses`, reset with `pumpUses`). Not offered on 3rd/4th and more than 5 to go. He can still throw (a halfback pass). ⚠️ **The first cut was a buff:** back at 2.4 yds and no stacked box measured **+2.4 yds** for a straight-running bot against **−4.0** for a hand-off at the snap (the back's 6-10 yd depth is a big part of why a normal run loses yards in this engine). With the back at 4 yds and the box stacked: **+0.1 / −0.3 / −2.0 (a fumble)** against −4.0/−3.8/−4.0 — still ~+3 yds over the bot's quick hand-off, shrinking as they learn. Small samples (3 each); the bot is a poor baseline for a real player's run.
  - **🌀 v4.59 — THE BOOTLEG (Round 19, pick ④, `src/bootleg.js` = `window.TDBoot`, no save).** A 🌀 BOOTLEG button before the snap (right edge, −112, two slots above ⚡ POWER-UPS) arms it; one of bootleg / play action / draw / screen per down (each toggle cancels the others). At the snap the back stays home (`hold`) and the quarterback takes over from you for 500ms: `controlBallCarrier()` drives him sideways at 130 px/s AWAY from the back (`G.bootDir`), then he is yours. The down linemen "bit on the fake": for 800ms they keep 70% of their speed (`updateDefense`). **Prices:** no throwing for 350ms (`G.fakeLockUntil`), and **every throw while he is moving (> 50 px/s) on a bootleg has its bad-throw chance ×1.6** ("on the run", in `throwTo`). Measured with a stationary quarterback after the roll-out (real game, stepped by hand): a sack/tackle at **~1370ms against 480–990ms without it** (n=4 vs n=3; the harness's own clock makes absolute numbers soft), and the quarterback ended 63–65px (6½ yds) toward the sideline. First cut (DL ×0.55, roll 150 px/s) bought 1570ms — about 2–3× — which was too much for a one-button call, so it was eased to the numbers above. Not measured: completion rate on the run.
  - **🏹 v4.58 — BULLET OR LOB (Round 19, pick ③, `src/lob.js` = `window.TDLob`, no save).** Every pass was one speed on one flat line. **The ordinary throw IS the bullet and is byte-for-byte what it always was** (520 px/s); new is a 🏹 LOB button (right edge +168 — the slot 🧱 SCREEN uses before the snap; this one exists only after it, clears the action pad by 7px) that arms the NEXT throw as a lob: 360 px/s (flight ×1.44, min 380ms), the ball swells 1.7× on a yoyo tween so you can see it climb, and when it comes down **only the defensive BACKS can contest it** (`resolvePass`'s nearest-defender loop skips LB/DL when `G.lobThrow`) — a lob is the throw for a receiver a linebacker is on top of. The prices: it hangs, so the backs break on it from ×1.25 the usual reach (`updateDefense`), and the bad-throw chance is ×1.4. An armed lob lapses with the play (`snap` clears `G.lobArmed/lobThrow`; the HUD turns it off when no throw is possible). ⚠️ **Design change from the chart:** it said a bullet should be harder to catch and easier to pick off; making the default throw riskier would have shifted every completion in the game, so the bullet stays as is and all the cost sits on the lob. Verified in the real game, same setup (receiver with a linebacker at 8px, backs far away): the bullet was a CONTESTED catch (jump-ball panel, flight 432ms); the lob was not contested (flight 608ms = +41%, `G.lobThrow` true). Not measured: completion rate by throw type.
  - **🎣 v4.57 — PLAY ACTION (Round 19, pick ②, `src/playaction.js` = `window.TDPA`, no save).** A 🎣 PLAY ACT button before the snap (right edge, ABOVE ⚡ POWER-UPS at −56 — the one free slot left; left +168 overlaps the D-pad, right +168 is the screen) arms it: the back stays home (`route='hold'`, shared with the draw — a down is play action OR draw OR screen, each toggle cancels the others), the quarterback cannot throw for 450ms (`G.fakeLockUntil`, which `throwTo` already honours), and for 900ms the **linebackers** step up toward the line instead of dropping into zone (`updateDefense`: `ty` blended toward `losY − 6`, speed ×(1 − s/2)). The rush and the defensive backs are NOT fooled (the pump fake is the coverage-only flinch; this is the run-stopper one). ⚠️ **It only works if the run is a threat:** the bite `s = 0.25 + 0.55 × (your share of runs)` from 📊 self-scouting (`TDSelf.now().passLean`; no read yet → 0.5 → 0.525), so a team that only passes gets 0.25 and one that mixes it gets up to 0.80. The price is the back (not an option) and a narrow window (0.45s to the sack at ~0.93s). Measured (the real `updateDefense`, no read → s 0.525; sampled at 0.8s of physics): the two linebackers sit **2.8 yds off the line against 4.5–5.6** (n=2 armed, n=2 not); the gap between them and the two wide receivers widened only ~2 yds (20 → 22) — **a step, not a gift**, like the pump fake. Small samples. Verified: the button arms/cancels with draw and screen; the `hold` route; no errors.
  - **🐢 v4.56 — THE QB SNEAK (Round 19 "The Playbook Board", pick ①, `src/sneak.js` = `window.TDSneak`, no save).** Round 19 (artifact `claude.ai/artifact/NYSC6zvT9aV3oFxskdmAau`): ①🐢 QB Sneak · ②🎣 Play Action · ③🏹 Bullet or Lob · ④🌀 Bootleg · ⑤🐺 Wildcat · ⑥✈️ Jet Sweep · ⑦🪁 Hot Route · ⑧🎯 Read Option. Within **2½ yards of the marker (or of the goal line, whichever is closer)** a 🐢 SNEAK button (right edge, +56 — 🙏 HAIL MARY's slot; they never show together) and a ④ QB SNEAK choice on the 4th-down panel run `sneak()` in main.js: the QB goes under centre (L+22), the real `snap()` happens, and a 520ms film (`G.state='pass'`, so nobody is tackled mid-lunge) drives him forward. The pile moves per `TDSneak.chance(d)`: **≤½yd 90%, 1yd 78%, 1½ 62%, 2 48%, 2½ 36%** (easy +8pts, hard −8). A move puts the ball AT the marker (a touchdown if the goal line is the nearer line), a stop leaves it +0.2 yds short with the down used, and **3% of sneaks come out in the pile** through the normal fumble scramble. ⚠️ Designed to be a good bet from inches and a bad one from two yards, so the field goal is still right from the 2 (48% × 6 < a 3-pointer kicked at ~90%). Verified in the real game by forcing the rolls: win at 1 yd → first down at 41.3 (the chains came out); stop → 2nd down at 41.5; 3 yds → button hidden/unavailable; goal-line sneak from 1.5 → TOUCHDOWN +6; strip roll → FUMBLE LOST; 0 errors. Not measured against the normal run (no honest baseline: a scripted runner is stopped 4 yds deep).
  - **📍 v4.55 — OUT OF BOUNDS FIX (Max: "it's still a wall").** v4.47 only covered scrimmage plays; **kickoff, punt and interception RETURNS run through `controlReturner()`**, which is where a game starts, so the first thing a player ran was still a wall. Added `checkReturnOutOfBounds()` (kickoff block of `update`, → `endKickoffReturn()`, banner OUT OF BOUNDS) and loosened `boundary.js` (`EDGE` 24→30, `PUSH_MS` 160→90) so a thumb on a phone gets it without leaning on the wall. Verified: a held up+left kickoff return ended OUT OF BOUNDS at x=20 with the ball spotted at the 17. Lesson: **a rule about the field must be asked in EVERY mover** (`controlBallCarrier`, `controlReturner`, the CPU's runners) — v4.47's tests only teleported a scrimmage runner to the edge.
  - **🎉 ROUND 18 "THE FINE PRINT BOARD" SWEPT 8/8 (v4.47–v4.54, 2026-10-13/14).** ①📍 Out of Bounds v4.47 · ②🛝 QB Slide v4.48 · ③🗣 Hard Count v4.49 · ④🎯 Pooch Punt v4.50 (a green band on the punt bar — NOT a separate mode, which measured strictly better than a boot) · ⑤🦶 Toe-Tap Catch v4.51 · ⑥🔀 Both Teams Get the Ball v4.52 · ⑦🎭 Draw Play v4.53 · ⑧🧱 Screen Pass v4.54. Chart: `claude.ai/artifact/H28ESddktaBoHUvPHFTUoh` (v9, swept). **End-of-board regression:** 115 modules, ONE cache version (`?v=227`), 0 console errors; at 375×812 NO overlaps among the pre-snap controls and no sideways scroll — and the audit caught a REAL bug: 🧱 SCREEN's first slot (left, +168) overlapped the D-pad by 5px (button bottom y599, D-pad top y594), so it moved to the right edge under 🗣 HARD COUNT (clears the action pad at y606 by 7px); a full game was played through four quarters into overtime (both teams' possessions ended, then a score ended it via `TDOT.decided`). Not re-verified: the full-screen menu audit and the 56 overlays (nothing in R18 adds an overlay; the new UI is eight button/bar changes). **Honest loose ends for next time:** ⑧ screen breakaway rate is unmeasured (n=4, bimodal); ⑦ draw measured with a scripted bot only (n=3/2/5); ⑤ the frequency of an organic toe-tap catch is unmeasured; ③ hard count worth ~3.5 yds a game by construction not by simulation of real play. Still-open older gap: landscape phones (812×375), left-edge buttons collide with the D-pad (the new left-edge 🎭 DRAW and 🛝 SLIDE inherit it).
  - **🧱 v4.54 — THE SCREEN PASS (Round 18, pick ⑧, `src/screen.js` = `window.TDScreen`, no save).** A 🧱 SCREEN button before the snap (left edge, +168, under 🎭 DRAW; the two are mutually exclusive — arming one cancels the other) makes the back swing 84px out to the flat and WAIT there (a new `screen` route in `routeVelocity`/`routePath`), and sends the TWO linemen on his side (`offense[6]`+`[5]` right, `[4]`+`[5]` left) out as escorts: `updateLine()` skips them (`TDScreen.escorting`) and `TDScreen.update()` steers each one to the nearest linebacker/back to where the back waits (never a down lineman — the rush is supposed to come through), then, once he has the ball, to the nearest defender level with or ahead of him. A defender within 34px of an escort is `sealed` (`updateDefense` multiplies his speed by `diff().rushSlow`, the speed a pass-blocked rusher keeps). Not offered under 🛡 MAX PROTECT or in 🙌 3 WIDE. Armed/escort state clears each play. ⚠️ **The first cut did nothing**: escorts stood at spots 54px ahead of the back and sealed a defender in 0 of ~800 frames; the back was tackled for −4 yds whether or not they were there. Making them FIND a man (seal count 116–434 frames per armed run) is what made it work. ⚠️ The screen NEVER weakened the pocket in this engine: a stationary QB is sacked at ~930ms armed vs ~1000ms unarmed (the lone remaining blocker is enough) — so the price of the call is only the throw window (the back needs ~0.5s to reach the flat; earlier throws sail "OVERTHROWN"; a QB standing still is sacked at ~0.93s). **MEASUREMENT IS THIN — read it as "works", not as a number:** back caught at the flat and run straight up, n=4 each: with escorts −0.9 / −1.0 / −0.6 (a fumble) / +80.8 (touchdown) yds; the same route without escorts −4.0 / −4.0 / −4.0 / −3.9. Full throw-and-run, 1 of 1 each way: escorts +51.6 (TD), none −6.7. **TUNE NEXT SESSION:** the breakaway rate is the unmeasured number (1 in 4 with escorts, and the harness's straight-up bot has no steering); if screens score too often, soften the seal factor (`rushSlow` 0.32 on Medium) before touching anything else.
  - **🎭 v4.53 — THE DRAW PLAY (Round 18, pick ⑦, `src/draw.js` = `window.TDDraw`, no save).** A 🎭 DRAW button before the snap (left edge, the +112 slot 🧢 PUMP FAKE uses once live) arms it: the back STAYS HOME (`route = 'hold'`, a new case in `routeVelocity`/`routePath`) while the receivers run their routes, so it looks like a pass. Hand off LATE (`handOff()` → `TDDraw.handoff()`) and, in the read window, the rush is caught going the wrong way: for 0.9s down linemen and a blitzing LB move at ×0.30 of pursuit speed (×0.24 against a blitz — more committed), linebackers at ×0.60 (`updateDefense`'s pursue branch), and for the first 0.65s nobody can tackle the back (it reuses `G.stiffUntil`, the free run a broken tackle gives). ⚠️ **It must be READ:** before 0.75s (they have not bitten — "they read the draw") or after 2.4s (the rush is home) nothing happens; if your 📊 self-scouting says your last 20 calls were over 65% runs the box is stacked and the bite fades toward nothing (`bite()` is pure and swept). Armed state clears every play; unavailable under 🛡 MAX PROTECT (the back is blocking) and in 🙌 3 WIDE (no back). ⚠️ **The clock is the GAME clock** (`G.scene.time.now`), the same clock the defenders and the bite run on; the hand-stepped harness runs physics at 2x it, hence a tests-only `TDDraw._timeScale(2)`. Measured with a scripted bot (QB stands still, hands off at 0.82s physics, back holds up): **draw −2.2 yds (n=3) vs the same hand-off with no bite −5.3 (n=2) vs a quick hand-off at the snap −4.1 (n=5)** — small samples, so read it as "clearly better than a held-back run and about 2 yards better than a quick one", not a precise number. First cut (RUSH 0.40, no free run) measured −4.2: barely better than the control, so the free run + a deeper overrun were added. A stationary QB is sacked at ~0.97s, so the useful window without moving is 0.75–0.97s; a QB who steps away has longer.
  - **🔀 v4.52 — BOTH TEAMS GET THE BALL (Round 18, pick ⑥, `src/overtime.js` = `window.TDOT`, no save).** Overtime was pure sudden death (first score of any kind wins). Now the modern NFL rule: a **touchdown (a lead of 6+) ends it at once**; a **field goal does not — the other team gets a drive**; and once both teams' possessions have ended, the next score of any kind wins. The whole rule is one pure function, `TDOT.decided(margin, ended)` = `margin ≠ 0 && (|margin| ≥ 6 || (ended.you && ended.cpu))`, asked by main.js's `otDecided()` in the three places that used to say `G.overtime && G.score !== G.oppScore` (`defenseNextPlay`, `finishCpuDrive`, `startNextPlay`). A possession ENDS when the drive does: `finishCpuDrive()` calls `TDOT.driveEnded('cpu')`, `startNextPlay()` calls `driveEnded('you')` when `G.next.fresh`. `TDOT.start()` runs only when overtime FIRST begins (not at each extra 2:00 period, so a second OT is the sudden death it already is) and `beginGame` resets it. The first time somebody leads but the game goes on it says "OVERTIME — THEY GET A DRIVE". ⚠️ **Arcade overtime has no kickoff or coin toss — the ball stays where it is, so the drive in progress when time ran out is the first possession** (unchanged). With the module missing the old rule runs. Verified: a 9-row truth table (+3 no, +6 yes, +3 both-ended yes, −3 only-you-ended no, 0 never, …); in the real game a +3 OT field goal did NOT end the game (kick-off started), their drive ending then did; a +7 lead ended it at once; trailing by 3 after their drive let the game go on, and my drive failing then ended it. 0 errors.
  - **🦶 v4.51 — THE TOE-TAP CATCH (Round 18, pick ⑤, `src/toetap.js` = `window.TDToe`, no save).** An OPEN catch that comes down within **34px (~3.5 yds) of either sideline** now holds the field still (`G.state = 'jump'`, so every guard the jump ball needed is inherited) and shows the TDJump timing panel titled 🦶 TOE-TAP: tap as his foot comes down. Table 98 / 90 / 70% (green / close / early-late) → catch, else "ONE FOOT OUT!" incomplete. ⚠️ **It REPLACES the 12% drop roll (`DROP_CHANCE`) on those catches, it does not add one:** an ordinary thumb (40/30/30) catches 87.2% vs the 88% the roll gave; ignoring the panel still catches 70%; Sticky Gloves' `dropCut` is passed as the bonus. `toeTap()` in main.js sits right before the drop roll in `resolvePass()` and returns false (old roll runs) if the module is missing, Superstar mode is on, or there is nowhere to draw. Contested catches still go to 🙌 JUMP BALL first. Verified in the real game: a green tap on an open catch at x=24 → catch (receiver is the carrier, state live); a settled-late miss at x=509 → "ONE FOOT OUT!", down advances; a midfield catch shows no panel; pure `near()` is true at 20/34/500, false at 40/266. Not measured: how often an organic pass lands in the zone (the harness's organic throws never reached it in ~5 tries) — it is rare by construction.
  - **🎯 v4.50 — THE POOCH PUNT (Round 18, pick ④, in `kick.js` + `fieldpos.js`, no new file, no save).** A punt that comes down **3–12 yards short of the goal line** (`TDFieldPos.COFFIN_LO/HI`) is now the coffin-corner kick: **downed where it lands, no fair catch, no return** (`kind: 'downed'`, banner "DOWNED · NO RETURN · THEIR 11"). The punt power bar draws that band in GREEN just under the orange TOUCHBACK zone with a POOCH label, the hint reads "TAP in the GREEN to POOCH it", and the result banner says POOCH! — so it is aimed, not a roll. ⚠️ **Design change from the chart:** the chart imagined a separate POOCH button, but a punt already IS a power meter, so a pooch is just landing short with precision; a separate mode with its own scale measured as strictly better than a boot (−6 to −10 yards of their start for an average thumb, it removes the touchback risk). The band keeps the risk: overshoot is still a touchback, undershoot is still a fair catch / return. Measured with a pure copy of `afterPunt` (40,000 punts a cell, thumb noise σ = .08/.14/.22 of the bar, aiming for 7 short): the band is worth **+2.6 / +1.8 / +1.0 yards** of their start, and nothing to someone who never aims. Verified in the real game: from the 30 the band was 0.69–0.85 of the bar, a tap at 0.72 punted 59 yards and they started at their 11 with the DOWNED banner; the pure rule gives downed at 12/10/3, touchbacks at 60+. `KickGame.peek()` now also returns `goalPower` and `coffin`.
  - **🗣 v4.49 — THE HARD COUNT (Round 18, pick ③, `src/hardcount.js` = `window.TDHard`, no save).** The offense's half of 🔇 Silent Count: a 🗣 HARD COUNT button before the snap (right edge, the +112 slot 🤸 DIVE uses once live — they can never be up together). A bark: 14% a defender jumps = **OFFSIDE ON THE DEFENSE, +5** (half-the-distance rule, first down only if it reaches the marker, down replays), 5% YOUR line flinches = **FALSE START −5** (`TDPlayClock.foulPacket('falsestart')`, newly exported), else "They did not bite". Both flags go through main.js `presnapFoul()` (now on the `__td` bridge; `foul.good` prints "+5" and plays the coin sting) and never touch the game clock. Each bark also spends 3s of ⏳ the play clock, so it pushes you toward the false-start danger window. ⚠️ **A free five yards every down would be a bug:** they LEARN — chance ×0.8 per bark this game (same shape as the 🧢 pump fake), swept: always barking yields **0.70 expected jumps = 3.5 yards a game**; road ×0.7 (crowd covers the cadence); never on 4th down, in the no-huddle or in a drill; one bark a down. Verified in the real game by forcing the roll: jump → OFFSIDE banner, +5 spot, down replayed, game clock unchanged, a DL stepped across; flinch → FALSE START −5; nothing → button reads NO BITE; 4th down blocked.
  - **🛝 v4.48 — THE QB SLIDE (Round 18, pick ②, `src/slide.js` = `window.TDSlide`, no save).** A scrambling QB could only keep running or get hit. Now once he is **14px+ past the line with the ball and a tackler within 70px**, a 🛝 SLIDE button (left edge, the slot 🧤 THROW AWAY uses behind the line — the two can never be up together) ends the play right there: `slideState()`/`slideDown()` in main.js → `endPlay('tackle','QB SLIDES')`, key `V`, no fumble roll (a tackle is 12%). ⚠️ **It is a trade, not a free escape:** it forfeits whatever he would have run before the hit. Measured in the real game (QB placed 1.6 yds past the line, held up): of 6 scrambles from the moment the button appeared, 3 went for 2 yards (2 of those were FUMBLES) and 2-3 broke free for a touchdown or 45+ yards. So `GIVE_PX` = 0 (no extra price). Verified: slide at +2 yds spotted +2 (first down kept), a slide short of the sticks on 4th down is a turnover on downs, button hidden before/after, 0 errors.
  - **📍 v4.47 — OUT OF BOUNDS (Round 18, pick ①, `src/boundary.js` = `window.TDBounds`, no save).** Round 18 "The Fine Print Board" (artifact `claude.ai/artifact/H28ESddktaBoHUvPHFTUoh`; ①📍 Out of Bounds · ②🛝 QB Slide · ③🗣 Hard Count · ④🎯 Pooch Punt · ⑤🦶 Toe-Tap Catch · ⑥🔀 Both Teams Get the Ball · ⑦🎭 Draw Play · ⑧🧱 Screen Pass).
    The headline finding: **the field has no out of bounds** — every runner is clamped inside the white line, pressing into it just slid along it. Now the man you are steering who keeps **pushing** into the sideline for 0.16s steps out: `checkOutOfBounds(delta)` in main.js (after `checkTouchdown`, before `checkTackle`) asks `TDBounds.push()`; play ends `endPlay('tackle', 'OUT OF BOUNDS')` at that spot. A runner's body stops dead at x=20 (measured), so `EDGE` = 24 ("leaning on the wall"); standing at the wall without pushing does nothing. ⚠️ **The clock is the real rule, not a free stop**: stepping out charges 12s (incomplete) instead of 32 ONLY in the last 2:00 of Q2/Q4 or in overtime (`stopsClock`); otherwise it is a normal 32s play. Human-driven carrier only (AI runners drift to the middle; a Superstar-mode teammate's carry is not yours to steer; never on a two-point try). Out of your own end zone is still a safety. Verified in the real game: Q1 cost 32, Q4 1:30 cost 12, Q2 2:20 cost 32, Q2 1:00 stops it, right edge works, hugging without a push stayed live, banner reads OUT OF BOUNDS, 0 errors.
  - **🙌 v4.46 — THE HANDS TEAM (Round 17, pick ⑧, `src/handsteam.js` = `window.TDHands`, no save).** Down by a score with the clock running out, the other team scored and then kicked off like it was the first
    quarter: the same deep boot. Now when **they score in the last period with 2:00 or less left and are STILL behind by 1–8 points**, they try an **onside kick** and you are the hands team. `TDHands.advise()` is a pure
    function of `{quarter, quarters, clock, my, opp, overtime}` (their side: `my` = their score after the score that just happened): last period only, `0 < clock ≤ 120`, never overtime, behind by 1…8 (swept: 12 hand-written
    cases + 60,000 random contexts, 4.1% of random contexts qualify). `takeYourBall()` asks it after a touchdown OR a field goal instead of `startKickoff()` (`G.lastDriveEnd`; not in two-player). `startCpuOnside()` is the
    mirror of v4.20's `startOnsideScramble()`: the tee is THEIR 35 (65 yards from your goal), the ball comes DOWN the screen 110–130px and squirts 30–70px in ANY direction (`ONSIDE KICK!`, 1.1s of flight with everybody frozen),
    then it is the very same `'loose'` race (`G.onsideLoose` makes `resolveMuff()` call `resolveOnside()`): you steer your hands man, their three nearest men run at the ball after a 0.30s read (`G.looseReactAt`), first one within
    26px falls on it. Win it and it is your ball where it ended (about your 45–55) with the clock charged 8s ("🙌 YOU RECOVERED IT!"); lose it and it is their ball there and you are on defense ("⚡ They recovered it…"),
    through the existing `fresh` / `turnoverSpotCpu` door. `special.js`'s `onsideFlash(recovered, byThem)` gained the second argument for the wording. ⚠️ **A RACE YOU CAN WIN, AND CANNOT WIN BY STANDING STILL** (the v4.8 rule): your man waits
    **110–160px (11–16 yards) past the landing**, which a pure simulation of the race (the game's own constants: 205 px/s for you, `koCover` 180/198/214 for them, 26px to fall on it, three chasers, ball resting anywhere in a 30–70px
    ring) turned into: going straight for it at once wins **74% (Medium; Easy 77, Hard 71)**, a 0.15s read plus a wobble **57%**, moving 0.2s late **54%**, 0.4s late **41%**, **standing still 0%** — an ordinary player wins a bit more often than not, a
    good one about three in four, which is what real hands teams do (the first geometry, 20–50px back, was a 100% win). **RARE ON PURPOSE:** about 4 in a hundred random situations qualify, and in real games it needs them to score late while
    two scores down, so expect it once in a few dozen games (it is the only way to test it: force the situation). Verified in the real game: Q4 1:20, 21–7, their touchdown (+7, they trail 7) → "ONSIDE KICK!" with their seven men
    across the tee at y≈430–450 and my man at (322,721); a bot running straight at it recovered **4 of 4 in the real loop** (my ball at my 49–53, "🙌 YOU RECOVERED IT!", clock 80 → 72) and standing still lost (their ball at their 44, "⚡ They recovered it…",
    then their drive began in the defense panel at 1st & 10 on their 44 with 72s left).
    **🎉 ROUND 17 "THE FLIP SIDE BOARD" IS SWEPT 8/8 at v4.46 (`?v=218`).** ①🧎 They Kneel It Out v4.39 · ②📍 Takeaways at the Spot v4.40 · ③🏈 Touchback or Return v4.41 · ④🛑 Stop the Two-Point Try v4.42 · ⑤🙌 Fall On It v4.43 · ⑥🙏 Knock It Down v4.44 ·
    ⑦🏃 The Pick-Six Return v4.45 · ⑧🙌 The Hands Team v4.46.
    **End-of-board regression (2026-10-13): 108 modules (108 script tags = 108 `src/*.js`, none missing, none orphaned, every file parses), ONE cache version `?v=218` on all of them, 0 duplicate `window.TD*` globals;
    56 `.ov` overlays all fit 375×812 with no sideways scroll, and so do this round's four moment panels (Fall On It, Knock It Down with PREVENT + Ball Hawk, the goal-line stand, the low Hail Mary); TWO full games
    played to the final whistle by an autopilot that taps the defense panel (final 0–8 and 0–3 — both ended by 🧎 They Kneel It Out), the MVP card at game over fits, 0 console errors.** Not in the regression (rare by
    design, verified by forcing the situation in each pick's own entry): the CPU's Hail Mary, the loose-ball fumble, the pick-six and the onside kick.
    Open gaps, found and not fixed: landscape phones (812×375) — the left-edge buttons (🧤 THROW IT AWAY, 🧢 FAKE, ⚡ POWER) collide with the D-pad.
  - **🏃 v4.45 — THE PICK-SIX RETURN (Round 17, pick ⑦, `src/pickreturn.js` = `window.TDPickRet`, no save).** In the one-player game an interception was a line of text — "INTERCEPTED — YOUR
    BALL" — and then your own first down (the live pick-six, `startPickSix()`, exists only for two-player defense). Now a pick caught in the field of play is **run back, live**: the tap-through panel gives
    way to the field and you steer the runner with the arrows / D-pad (a swipe dashes) against the other team's seven men; a tackle spots your drive where it happens ("RETURNED 10 YARDS!"), the end zone
    is a **pick-six** (6 points, the celebration, the film, the 🏅 Pick Six badge, the try). It reuses the kickoff / punt-return machinery untouched (`startPickReturn()` calls `startKickoff(true)` exactly like
    `startPuntReturn()`: `controlReturner`, `updateKickoffCoverage`, `checkKickoffTackle`, `checkTouchdown`, the replay recorder), starts **where the ball was caught** (v4.40's spot, on a random lane), and a
    pick in YOUR end zone is still a touchback (`G.turnoverTouchback`; a hail-mary pick too). The seams: `apply()` sets `G.pickCaught`, the dsim line says "Caught on your own 47 — run it back!", the drive
    banner "INTERCEPTED — RUN IT BACK!", and `takeYourBall()` starts the return instead of `setupPlay` (so a quarter break in between still shows its break first; a halftime clears it); `G.pickRet` (the
    one-player flag, so two-player `startPickSix` is untouched) makes `endKickoffReturn` skip the kickoff's 8 seconds (the pick already charged its 32) and say how far you got; `G.losYards = spot` so the
    touchdown is 100 − spot yards long for the records. ⚠️ **IT MUST NOT TURN EVERY PICK INTO A TOUCHDOWN.** Pure pursuit at 198 px/s cannot catch a 205 px/s runner who is past it, so a thin chase is a
    free touchdown (a first layout scored 92–98% of returns). The other team is laid out as a gauntlet: the covered receiver beside him, **four men across the lane 6–13 yards ahead, one more 15–26 yards
    ahead, the quarterback back at the line**, each chasing after a reaction delay (0.15–0.9s; `holdUntil`, honoured by `updateKickoffCoverage`, zero for every kickoff and punt) at the usual
    `koCover` speed (180 / 198 / 214). MEASURED with a pure simulation of the game's own rules (60 fps, a D-pad's 5 directions, tackle at 15px; 2,500 returns per row from the spots picks really happen
    at; no dashes): an "ordinary" runner (looks 0.4s ahead, decides every 0.2s, errs a third of the time) averages **10.0 yards, median 8.4, 3.4% pick-sixes on Medium** (Easy 13.9 / 11.6%, Hard 7.9 / 0% —
    Hard's chasers are faster than the runner, which is how kickoff returns already work there); a perfect-lookahead bot gets 26.6 yards and 39%. The real loop agrees: seven returns by the same bot in the real game
    were 12, 5, 6, 1, 0, 3 and one 45-yard touchdown. ⚠️ **AND A RETURN IS WORTH POINTS, SO THERE ARE FEWER PICKS** (the v4.40 lesson again). Priced in expected points (0.058 a yard from your own 20,
    80,000 drives of the real `DefenseSim`): the return alone is **+0.053 points a drive (+0.64 a game)**, a buff. `PICK_SCALE` multiplies the base interception roll AND the share of incompletions that
    are tipped balls (`play()`'s `ps`; Ball Hawk gear and your defensive calls still add on top): **scale 1.00 −0.461 · 0.85 −0.506 · 0.80 −0.528 · 0.70 −0.548 against −0.511 before (SE 0.010) → 0.85**: interceptions
    10.1 → 8.4 per 100 drives (they fall by less than the scale: a drive that no longer ends in a pick keeps going), takeaways 15.1 → 13.3, their scoring 1.383 → 1.415 points a drive, average return 9.4 yards,
    2.8% of picks are scores. Verified in the real game: a forced pick → the dsim line + banner, the field comes back with the picker at the catch spot (47) and the chasers across the lane held for the
    first beat; a straight run was tackled and the banner said "RETURNED 8 YARDS!" with your drive at the 55; a pick that ends the quarter shows the break first and the return after it; a pick in your end
    zone is a touchback at the 20 with no return; with everybody asleep the runner scored (+6, "TOUCHDOWN!", `pendingXP`, the replay, the try, then your kickoff) and `pickRet`/`pickSix` cleared; at 375×812 the HUD
    reads "INTERCEPTION! Run it back to THEIR endzone!" with the runner and the gauntlet on screen. ⚠️ HARNESS TRAP (added to the verify notes): `V.RUN` hand-steps the scene, and when the preview pane IS awake the
    real loop is stepping it too — everything runs ~2×, which made the first bot "score" three times in a row. Check that `G.scene.time.now` advances on its own before choosing between `V.RUN` and plain waiting.
  - **🙏 v4.44 — KNOCK IT DOWN (Round 17, pick ⑥, `src/knockdown.js` = `window.TDKnock`, no save).** v4.37 gave YOU the Hail Mary; the computer never throws one — with its clock down
    to the last few seconds it ran one more ordinary play and the period ended on the next tap. Now it is **the offense's own rule asked from their side**: `TDKnock.advise()` is
    `TDHail.advise()` called with the computer as "my" (verified identical over 60,000 random contexts, plus twelve hand-written cases: the half at any score, the game only when they
    trail by 1–8, ≥25 yards out, clock 0<c≤12, never overtime, never a stopped clock, never Q1/Q3). On that snap `DefenseSim.tap()` does not call `play()`: the line under the field map
    says "🙏 HAIL MARY! :06 left in the game — everybody runs for the end zone…", a beat later (900ms, taps swallowed) the same timing panel as 🙌 Jump Ball / 🙌 Fall On It drops in
    ("🙏 HAIL MARY! They heave it! Tap as the ball comes down to knock it away.", marker 🖐) and what you did finishes the play through the ordinary `apply()`: a catch is a touchdown
    (`y = their yards to go`, so their six, the try and the 🛑 goal-line moment all run as always), a ball you stop is **knocked down (75%) or intercepted in your end zone (25%, a touchback
    at your own 20)**, the mirror of the offense's "knocked down or picked off". ⚠️ **ODDS = THE OFFENSE'S, FLIPPED.** Offence: perfect timing 24%, ignoring it 4%. Defence: they catch it
    **6% / 14% / 24% / 24%** (green / close / early / late) × the SAME distance fade (`TDHail.factorFor`: 1.0 inside 45 yards, 0.45 at 95). An ordinary thumb (40/30/30) lets them catch 13.8%,
    **11.5% at 60 yards — one in nine, exactly what your own Hail Mary is there**; never tapping 20%, careful 7.8%, perfect 5.0% (TDJump never lets a stop pass 95%). **🛑 PREVENT (v4.25) finally
    does something on the one snap it exists for**: armed PREVENT ×0.65 on their catch chance, armed ZONE ×0.85, man/blitz/none ×1 (ordinary thumb at 60 yards: 11.5% → 7.5% / 9.8%); the
    panel says "🛑 Your prevent is deep." 🖐 Ball Hawk gear widens the green zone like everywhere else (`perk` line). **IT IS RARE ON PURPOSE.** Measured with the REAL `DefenseSim` and its real clock
    (a simple model of your own drives: 32s a play, 12s on an incompletion, ~5.5 plays a drive; 20,000 halves each): a Hail Mary fires in **22% of halves** (the computer has to be on
    offence with the clock under 12s); they score on it **12.8% (ordinary) · 21.0% (never taps) · 8.0% (careful) · 5.3% (perfect)** = 2.84 / 4.76 / 1.80 / 1.17 touchdowns per 100 halves. Add the end of
    the game (they must also be behind by one to eight, about a fifth of the time): **about one game in four, and it costs an ordinary thumb ≈ 0.03 touchdowns ≈ 0.2 points a game** —
    it is a moment, not a balance change (unlike v4.43 there was no roll to replace: the computer simply never threw one). Box score: a knocked-down hail is always a pass defended
    (`noteDefense`: `tag:'hail'`), a caught one tackled nobody (`apply()` skips the credit), a pick is an interception; `celebration.js` gained a `knock` splash ("KNOCKED DOWN!") and the
    fanfare plays. `takeawaySpot()` special-cases a hail pick (touchback at the 20, not "your ball on your own 27"). ⚠️ NOT-HANG: a flag older than 6s heals itself on the next tap
    (`HAIL_STALE_MS`), a `TDJump.begin` that throws or cannot draw decides the ball as if you had ignored it, a beat left over from an older Hail Mary can never start a newer one's moment
    (`seq`), and `start()`/`beginGame` cancel everything. Verified in the real game: Q2 :08 (they trail 3–14) → the beat line, three stray taps did nothing, the panel came up at ~0.9s;
    never tapping settled itself as a pick and the next tap ended the half (`state 'qbreak'`, quarter 3, a fresh clock); a green tap with a stop roll → "BATTED AWAY! … That is the half."; with
    a catch roll → "TOUCHDOWN" (spot 100); Q4 :06 trailing 3 with PREVENT armed (it was offered, and `TDKnock.begin` received `call:'prevent'`) → "🛑 PREVENT · 🙏 BATTED AWAY! … That is the game!";
    Q4 :06 trailing 3 with a catch → +7 and `state 'gameover'` after the banner (10–14, 0 errors); at 375×812 the panel sits at the top over the dimmed card with the Hail Mary line, the call
    buttons and PREVENT visible below it.
  - **🙌 v4.43 — FALL ON IT (Round 17, pick ⑤, `src/fallon.js` = `window.TDFallOn`, no save).** When the computer fumbled, `DefenseSim.play()` returned "FUMBLE! You
    recovered it!" and the drive ended in your favour — a 100% recovery, where the real number is nearer half, and you never touched it. Now a fumble is a **loose ball** and you play
    it: the same timing panel as 🙌 Jump Ball / the tipped ball / 🛑 the goal-line stand ("🙌 FALL ON IT! The ball is loose! Tap as it gets to your hands." — marker 🙌, the log line
    under the field map says "FUMBLE! The ball is loose…"). **Right at your hands 80%, close 55%, early/late 30%.** `play()` builds both endings up front like the tipped ball
    (`{ r:'pile', win, lose }`; `win` is the old `{ r:'fum' }`) and `DefenseSim.tap()` lets you decide; a tap or SPACE during the moment belongs to the moment (`G.dsimPile`; a stale flag
    heals itself on the next tap so the panel can never be stranded; if `TDJump.begin` throws or cannot draw, the old automatic recovery runs). 🖐 Ball Hawk gear widens the green zone
    (12% → 22%) and the panel says so — `TDJump.begin` gained a `perk` line option for that. ⚠️ **IT MUST NOT CHANGE HOW OFTEN YOU TAKE THE BALL AWAY.** v4.28's ordinary thumb (40% green /
    30% close / 30% off) recovers **57.5%**, so the chance of a fumble is multiplied by **1/0.575 = 1.74** (`TDFallOn.FREQ`) — Ball Hawk, the defense you called and the weather go through the
    same factor, so they are worth what they were. ⚠️ **THE FIRST CUT FAILED THE MEASUREMENT.** A lost recovery was "they fall on it, no gain, the down is gone". Over 60,000 drives of the
    real `DefenseSim` (all 32 opponents, expected points at 0.058 a yard, the tipped ball's own numbers in) takeaways were level (15.07 vs 15.09 per 100) but **their scoring fell from 1.387 to
    1.349 points a drive** (−2.7%, 2.4 standard errors): the extra fumbles it took to keep takeaways level were ordinary runs before, and a dead down costs a drive far more than its yards. So a
    lost recovery is now **the normal run it was** (`ordinaryRun()`, built up front — same yards, same stuffs and losses, "FUMBLE — it bounces right back to them. Run for 5 yards."; on 4th down
    it can still convert). **80,000 drives each: takeaways 15.0 → 14.8 per 100 (fumble takeaways 4.17 → 4.04), their scoring 1.391 → 1.391 points a drive, your margin −0.519 → −0.524 (SE 0.010).**
    Loose balls happen about 7 per 100 drives (about one a game; 4.2 fumbles before). By thumb (25,000 drives, fumble takeaways per 100): never taps **2.24** (30% recovered — ignoring it costs two in
    five, never all) · ordinary 4.04 · careful **4.97** (70%) · perfect **5.80** (79%). A forced fumble is credited in the 📊 box score whether you or they recovered it (`noteDefense`: `r:'fum'` or
    `tag:'fumlost'`). Verified in the real game: a forced run-fumble put the panel up with nothing applied (down/spot unchanged), stray taps and a habit SPACE at ~100ms did nothing, a green tap
    with a winning roll ended the drive "FUMBLE — YOUR BALL!" (spot taken at the line: your ball on their 40) and a full real drive → banner → your first down in `presnap` with both panels hidden;
    a losing roll left them 3rd & 2 at their 45; 4th-down lose → "STOPPED ON DOWNS — YOUR BALL!"; never tapping settles itself in about 2.4s; a throwing `TDJump.begin` fell back to the old
    recovery; at 375×812 the panel sits at the top over the dimmed card with the log line visible below the field map.
  - **🛑 v4.42 — STOP THE TWO-POINT TRY (Round 17, pick ④, `src/goalline.js` = `window.TDGoalLine`, no save).** After a touchdown the computer went for two on a flat
    25% and then converted on a flat 45% (`cpuDriveEnd()`), with no input from you at all — the biggest goal-line stand in the sport and you were a spectator. Now when
    they go for two the banner says "CHI GO FOR TWO!", the field holds still and you get the same timing panel as 🙌 Jump Ball and the tipped ball from the defense's side
    ("🛑 GOAL-LINE STAND! They go for two! Tap as the ball is snapped to stuff them at the line.", the marker is a 🛑): **right on the snap stops them 76%, close 54%, early/late 30%**.
    ⚠️ **IT REPLACES THE 45%, IT DOES NOT ADD A SECOND ROLL.** v4.28's ordinary thumb (40% green / 30% close / 30% off) stops **55.6%**, so they convert **44.4%** — the coin it
    replaced was 45%. By tap error (40,000 taps each, pure): never taps 29.7% stopped · mashing ±300ms 47.3 · ordinary ±130ms 61.5 · careful ±70ms 70.7 · perfect ±25ms 76.5.
    Ignoring the moment still stops three in ten (the panel settles itself after about a second and a half), so it is never a punishment for not playing. Their 25% go-for-two rate
    and the kick they take the other three times in four are untouched. Until the moment is decided only the six is on the board; `cpuDriveEnd()`'s tail is now a local `finish()`
    that either runs at once (every other ending) or from the moment's callback; a stopped try says "CHI TRY STOPPED!  +6", plays the 🕺 stop dance (`TDCeleb.splash('stop')`) and
    the fanfare; a converted one says "2-POINT CONVERSION!  +8". `TDJump.begin` gained `icon` (the marker the ball drifts toward) and `ball`. If there is nowhere to draw it the old
    coin runs exactly as before (verified with `TDJump` removed: 0.2 < 0.45 → "+8"). Verified in the real game: stuffed (tap at 1000ms, winning roll → opp 0 → 6), converted (never
    tap, losing roll → 8), and a kick (no panel, "TOUCHDOWN  +7").
  - **🏈 v4.41 — TOUCHBACK OR RETURN (Round 17, pick ③, `src/touchback.js` = `window.TDTouchback`, no save).** Every kickoff against you came down in the same
    place — your returner on his own 8-yard line — and you always ran it out; there was no touchback on a kick TO you at all (they exist only for your own kicks,
    `fieldpos.js`). Now **38% of their kickoffs sail into the end zone** (`P_DEEP`; the ball is caught 1–8 yards deep, uniformly — measured 37.9% over 200,000 rolls).
    While the ball is still falling a 🧎 TOUCHBACK button is up (`#btn-touchback`, the 🙋 FAIR CATCH's strip and the same idea — they never share the screen: one is a
    punt in the air, the other a kickoff; like it, it must not inherit `body.returning {display:none}`); tap it and the play is over the instant the ball comes down:
    **your ball on your own 25** (`TB_SPOT`, the same 25 your OWN booming kick gives them in fieldpos.js), the clock burns the usual 8s. Ignore it and you run it out of the
    end zone against the same seven men.
    ⚠️ **THE DECISION HAS TO BE REAL, SO THE NUMBERS WERE MEASURED.** Pure kinematics of the real rules (they steer straight at you at `koCover` 198px/s, a tackle is 15px,
    you run 205px/s), a returner who re-picks the widest lane every 0.35s ("careful") or 0.15s ("sharp"), 2000–3000 returns each: from the usual start of a normal kick
    they come out at **21–24**; from the end zone with the coverage at its usual place **14–19** — a knee would simply always win by eight. A kick that reaches the end zone
    has OUTKICKED its coverage, so on a deep kick the seven men start `OUTKICK_PX` further back: 0px → 14–19 · 60px → 17–21 · 100px → 20–22 · **140px → 22–25**. Shipped at
    **130px**: an ordinary returner who runs it out does a little worse than the free 25, a good one about as well, and everybody gets the variance — a tackle on the 12 or a
    long one. (Real flows: from 2 yards deep a run came out at the 25, from 6 yards deep at the 23, standing still in the end zone → touchback.) The balance effect of the
    whole thing is a yard or so on 38% of kickoffs either way — a flavour feature, not a lever.
    ⚠️ **A SMALL REAL BUG ON THE WAY:** `endKickoffReturn()` clamped a tackle inside your own end zone to the 1-yard line (the worst of both worlds). A kickoff put the ball
    there, so being brought down in the end zone is a TOUCHBACK, the 25 (not a safety — real football's momentum rule). Punts keep their old behaviour (`!G.puntPlay`).
    Hooks: `startKickoff()` (roll, returner depth, `back` px for the coverage, the longer 900ms flight, the button), `touchbackKick()` + `endKickoffTouchback()` (new),
    `endKickoffReturn()` (the end-zone rule + `TDTouchback.hide()`). Layout at 375×812: the button is at [12,381,78,431] (the fair catch's slot), the label is 48 of 62px, and
    nothing else visible overlaps it.
  - **📍 v4.40 — TAKEAWAYS AT THE SPOT (Round 17, pick ②, in `src/main.js`: `DefenseSim.takeawaySpot()` + `TAKEAWAY_SCALE`; no save, no new module).**
    ⚠️ **A PLAIN BUG, OLDER THAN ANY BOARD:** `cpuDriveEnd()` set `G.turnoverSpotYou` for a blocked kick, a missed field goal and a safety, but never for a
    turnover, so after an interception, a fumble or a stop on downs `takeYourBall()` fell through to `startKickoff()`. Confirmed in the real game: a pick with them on
    their own 30 started a kickoff return **8 yards from my goal line**. (It is the open gap Round 15 found and left.) Now the ball is where it was taken: a stop on
    downs and a fumble right where the play started (`G.cpu.spot`), an interception `INT_DEPTH` 4–22 yards downfield of it (mean 13 — the pass was caught
    downfield), and a pass caught in YOUR end zone is a touchback, your ball at your own 20. The log line says where ("Your ball on their 42." / "Touchback — your ball
    at your own 20."), the quarter break keeps the spot, halftime clears it (that rule already existed in `finishCpuDrive`). Verified in the real game: a natural fumble
    at their 42 → `spotYou` 58 → the tap hands back → **presnap at my 58, 1st & 10 (fd 68), no kickoff**; an interception at spot 88 + max depth → "Touchback" and spot 20;
    a stop on downs at the end of Q1 → the quarter break kept the 47 → presnap at 47 in Q2.
    ⚠️ **AND THEY HAD TO GET RARER, OR THE FIX IS A BUFF — the part that took the measuring.** Spotting takeaways moves your average start after one from your own ~28
    (a kickoff return) to your own ~47, about +1.1 expected points each, and a takeaway ended **23 of every 100 CPU drives** (the real number is nearer 11). I ran the
    REAL `DefenseSim` code headlessly (`DefenseSim.start()` + `tap()` in a loop, 0.4ms a drive, every one of the 32 opponents in rotation so pass-heavy and run-heavy teams
    both count, the tipped ball's two numbers decided on the spot instead of on its 1.5s real-time timer: `TIP_OF_INC` and an ordinary thumb's 0.595 grab) and priced a
    drive with a flat expected-points line (0.058 per yard from your own 20; kickoff and punt starts 28 and 38). Margin per CPU drive, 12,000 drives each:
        old (a takeaway is a kickoff)        takeaways/100 22.6   their pts/drive 0.905   your margin −0.111
        spot, scale 1.0                                22.2                0.906                +0.149   ← +2.2 points a game for free
        spot, scale 0.8                                19.1                0.987                +0.030
        spot, scale 0.65                               17.9                1.033                −0.028
        spot, scale 0.5                                15.4                1.095                −0.112   ← shipped
    So `TAKEAWAY_SCALE = 0.5` multiplies the BASE interception (4.5% + defense) and fumble (3% + defense) rolls only; Ball Hawk gear and your defensive calls still add on top,
    unscaled, so they are worth exactly what they were. The price is real and is the honest trade: **takeaways are rarer (23 → 15 per 100 drives) and worth a lot more, and their
    offense scores about a fifth more often (0.91 → 1.10 points a drive)**; your margin per drive is unchanged to the third decimal. ⚠️ **THE FIRST RUN MADE THE WRONG
    CALL:** measured with the tipped ball switched off (so every interception was the plain roll) the neutral scale came out at 0.6; with it emulated it is 0.5, because the
    picks that come out of tipped INCOMPLETIONS are a separate stream that the scale does not touch. Measure the thing the player actually plays.
    Not built here (and still open): the interception RETURN (pick ⑦ of this board) — until then a pick is spotted where it was caught.
  - **🧎 v4.39 — THEY KNEEL IT OUT (Round 17, pick ①, `src/kneel.js` = `window.TDKneel`, no save).** The computer's drive only ever decided run, pass or
    kick, so a team ahead by three with ninety seconds left kept throwing and handed you the ball back with time to win. Now `TDKneel.advise(ctx)` — a pure
    function like `TDClock.advise` / `TDHail.advise` — answers one question: **can they run it out?** Only in the LAST period, only when they are AHEAD, only
    on downs 1–3 (three kneels), never in overtime, never when a timeout has just frozen the clock (a kneel on a stopped clock wastes a down), and only if
    the clock cannot outlast the kneels they have left: `burn = 42 × (kneels left − your timeouts)` (42s is the cost of YOUR kneel in clockplay.js; each timeout
    you hold stops the clock for one snap, so each takes a kneel off what they can burn) — `clock ≤ burn` means they kneel. In `DefenseSim.tap()` it sits after
    the 4th-down decision and before the twelfth-man false-start roll; a kneel spends the roar and the formation read (nobody snaps it), costs −1 yard,
    burns its own 42s (`apply()` now takes `p.secs`) and is nobody's tackle (the defensive box score skips `p.tag === 'kneel'`).
    ⚠️ **A SECOND GAP HID BEHIND IT: YOU COULD NOT FIGHT BACK.** The ⏱ TIMEOUT button is in the top controls row, which is hidden for the whole of the computer's
    drive (`body.returning`), so a defense that wanted to stop the clock simply could not — the one exception was 🧊 icing the kicker through its own button. A
    kneel with no answer would have been a wall, so the panel now has a ⏱ TIMEOUT row (`#kn-row`, under the ice row; same rule as that one: its button
    swallows its own tap because the whole panel is "tap to continue") that appears only while it can save you something: last period, they are ahead, the clock
    is inside the 126s window, you hold a timeout, the drive is not already ending (a pending kick has the ice row). Its text says which situation it is: "🧎 THEY ARE
    GOING TO RUN OUT THE CLOCK" when a kneel is imminent, "⏱ THE CLOCK IS AGAINST YOU" otherwise. `TDGame.defTimeout()` is the real timeout: one comes off,
    `G.clockStopped = true`, banner, the top counter updated.
    **VERIFIED** — pure sweep of **12,000** down × quarter × clock × score × timeouts × flag combinations against an independent restatement: 0 wrong; the row's
    seven rules all right. Real flows on the 1-player panel: no timeouts, 100s left → kneel (clock 58, spot 49) → kneel (16, 48) → kneel (0, 47) → the next tap
    ends the game "17–21 final"; **three timeouts in hand, 100s → no kneel, they play football** (a draw for 7, burned 32s) and the row reads "THE CLOCK IS AGAINST
    YOU · 3 left"; **one timeout, 80s → they kneel (clock 38) and the row offers the timeout**; a real `pointerdown` on the button → timeouts 1→0, clock stopped, the
    panel did NOT also run the next play; the next snap burned 0s and was a normal play (a tipped ball), then the kneel finished it. Layout at 375×812: the card
    with calls + formation tell + twelfth-man bar + the new row is **648px** tall (82→730) and nothing scrolls; with a field-goal unit out the row hides (that
    row belongs to the ice row). Not built: a kneel at the end of the first half (only the last period) — a lead at the half is not one to sit on.
  - **🏁 Round 16 — "The Hands-On Board" (drawn 2026-10-07, right after Round 15 swept).** Artifact
    `YBnBDfjwAXzKVFFZWAnZ6z`. Max: *"Yeah, do the next board. Make a new board… Do everything the same way, then
    just go ahead."* **Theme: the ball in your hands** — moments where the game still DECIDES something while you
    stand there (a first down is a flat yes/no, a fumble is a coin flip, a contested catch is a roll, a final play is
    the same play as any other). Order: ①📏 Bring Out the Chains **v4.30 ✅** · ②📋 The Drive Chart **v4.31 ✅** · ③🧤 Throw It
    Away **v4.32 ✅** · ④🤸 Dive for the Marker **v4.33 ✅** · ⑤🧢 The Pump Fake **v4.34 ✅** · ⑥🏈 The Fumble Scramble **v4.35 ✅** · ⑦🙌 Jump Ball **v4.36 ✅** · ⑧🙏 The Hail Mary **v4.37 ✅**.
    Chart is generated by `scratchpad/r16/chart.py` from `state.json` (the ARTIFACT is the source of truth if the
    scratchpad is gone).
    **🎉 SWEPT 8/8 (v4.30 → v4.37, 2026-10-07/09).** End-of-board routine: 101 module tags and 101 `window.TD*` globals (none
    duplicated, every `src/*.js` loaded), ONE cache-buster (`?v=209`, all 101 modules served 200), 56 `.ov` overlays force-opened at
    375×812 with nothing hanging off the screen and no sideways scroll, plus the round's three lazily-built panels (the drive chart
    modal 14–361px, the jump-ball / Hail Mary panel with its card at 16–359px), the front screen clean (scroll width 375), a whole
    game played to the final whistle through dsim / dwait / kick / qbreak (finished 0–3), 0 console errors.
    **Open questions for next time (found, not fixed):** (1) on a LANDSCAPE phone (812×375) every left-edge button collides with the
    D-pad — 🧤 THROW IT AWAY × ◀ 2728px², 🧢 FAKE × ◀ 744px², and ⚡ POWER × button 2 (2904px²): every edge button has only ever been measured
    in portrait; (2) the CPU never throws a Hail Mary and when YOU defend the last play there is no "knock it down" moment — the natural mirror
    of v4.28's tipped ball and v4.37; (3) the older gap from Round 15 is still open: a 1-player TAKEAWAY gives you a kickoff return from your own 8
    instead of the ball where it was taken (`G.turnoverSpotYou` is never set from the sim).
  <!-- R16-ENTRIES: newest first -->
  - **🛠 v4.38 — NO ONSIDE KICK WHEN NO KICKOFF IS COMING (off-board bug fix, `src/special.js` + one argument in `src/main.js`).** Found the first time a
    🙏 Hail Mary won a game in a natural run (Q4, 17–21, 40s left → a run burned 32s → the game offered the prayer → touchdown → extra point): instead of
    ending, the game parked on **"⚡ ONSIDE KICK? Risky!…"** for a kickoff that was never going to be kicked. Cause: `TDSpecial.onsideOffered(my, opp, quarter)`
    was `my < opp || quarter >= 4` — "is it Q4?" — so ANY made kick or touchdown+try on the last snap of the game opened it (and so did one at the end of the
    half, and a score in sudden-death overtime). It is older than this round (v1.x); the Hail Mary just made the situation easy to reach. `onsideOffered` now takes an
    optional `{ clock, quarters, overtime }` and answers false when the clock is at 0 in the last period or at the half, or in overtime. `main.js` passes it at the
    one call site. Swept 250 quarter × clock × score × overtime combinations against an independent restatement of the rule: 0 wrong; the old two-argument call
    behaves exactly as before; a trailing team with time left (Q4, 30s) is still offered it. Real chain re-run: 17–21, Hail Mary touchdown (23), extra point good (24),
    the onside panel never shown, `gameover` → "SEAHAWKS WIN!".
  - **🙏 v4.37 — THE HAIL MARY (Round 16, pick ⑧, `src/hailmary.js` = `window.TDHail` + the film in `src/main.js`: `hailMary()` / `hailThrow()` / `hailArrive()` /
    `hailResolve()`; no save).** On the very last snap of a half — or of a game you are losing by 1–8 — a gold 🙏 HAIL MARY button appears under ⚡ POWER-UPS
    (right edge, PITCH's slot: pitch is live-only and this is pre-snap-only, so they are never up together; the SPIKE button on the left can be up at the
    same time). Tap it: the real `snap()` happens (clock, play clock, self-scouting, everything), then `G.state = 'hail'` and the play is a FILM of tweens
    — the quarterback drops back 34px, both receivers and the back run for the same spot 2.6 yards deep in the end zone, the five men in coverage collapse
    on it, the two rushers close on the quarterback, and 1.25s in the ball goes up (it grows 2.3× and shrinks again, 1.5–2.6s in the air) while the camera
    follows it. When it comes down it is 🙌 JUMP BALL's moment (v4.36) with its own title, odds and panel text ("🙏 HAIL MARY! … PRAYERS ANSWERED!!!"),
    placed LOW (`.jb-low`) because the pile is at the top of the screen. **Caught = a touchdown** (`endPlay('touchdown')`, the receiver is the carrier, the
    extra point / half break follow as for any TD — verified Q2: 14→20, `patdecision`); **missed = knocked down (75%, `endPlay('incomplete')`, a down is
    spent) or picked off for a touchback (25%, `turnoverSpotCpu = 20`)**. Everything ends through `endPlay`.
    **WHEN IT EXISTS** — `TDHail.advise(ctx)`, a pure function like `TDClock.advise`: not in overtime, a two-point try or on a stopped clock (a timeout means the
    next play burns 0s, so it is NOT the last one — the button disappears when you call it); `0 < clock ≤ 12` (the shortest play the clock allows is an incomplete
    pass, 12s, so any snap from there on is the last); only the last period or the middle one (Q2 of 4); in the last period only when trailing by 1…8 (a
    touchdown has to be able to change the ending); and at least 25 yards from the end zone. **Swept 6144 situations** (4 quarters × 8 clocks × 8 margins × 6
    spots × 4 flag sets) against an independent restatement of those rules: 0 mistakes. In the game: shown for Q4/trailing/8s/own 40; hidden when leading, tied,
    down 11, with 20s left, in Q1, 15 yards out, after a timeout, and during the 4th-down panel (it appears once you choose to go for it).
    **THE ODDS** are the jump ball's own machinery with a longer table: win chance **24% green / 10% close / 4% early-late, × a distance factor** (1.0 inside
    45 yards, sliding to 0.45 at 95: the ball really does die in the air from your own 5). Touchdown % by how you tap, 45 / 60 / 80 / 95 yards out (pure
    simulation, 40000 taps each, tap error around the perfect moment): never taps **4.0 / 3.3 / 2.5 / 2.1** · mashing ±300ms 10.3 / 8.9 / 6.4 / 4.6 · "ordinary" ±130ms
    15.9 / 13.4 / 9.4 / 7.2 · careful ±70ms 20.7 / 17.3 / 12.7 / 9.3 · perfect ±25ms 24.1 / 20.0 / 14.5 / 10.8. With v4.28's own ordinary thumb (40% green / 30% close /
    30% miss) at 60 yards it is **11.5% — about one in nine**, which is what a real one is. ⚠️ **THE PERK ARITHMETIC WAS WRONG ON THE FIRST CUT:** gloves / Sure Hands /
    a hot hand were added to every grade at a third of their strength, and because the biggest number in this table is 24% that nearly DOUBLED an ordinary thumb at
    full gear (13.4% → 24.5%). They now widen the green zone (`zoneBonus`, a new option on `TDJump.begin`) and SCALE the odds (`× (1 + perk × 0.8)`): full gear at 60
    yards is 19.1%, gloves +0.10 is 15.3% — still a prayer. (The first cut also had the first table, 28/12/5, which gave an ordinary thumb 16% at 60 yards: cut to 24/10/4.)
    **VERIFIED IN THE REAL GAME:** the real button tap starts the film and hides the button; panel up ~2.9s later with the right title; a tap at 1000ms + roll 0.01 →
    touchdown (17 → 23, pending extra point, next drive 1st & 10 at the 20); never tapping + roll 0.5 → knocked down (3rd down, same spot); + roll 0.1 → touchback
    (`fresh`, spot 20); a Q4 incomplete with the clock at 0 → "FINAL — YOU LOSE" with coins and XP; a Q2 miss → the half break. Layout at 375×812: HAIL MARY at
    [297,437,363,487] directly under POWER-UPS, the label is 45 of 62px, no overlap among the 20 visible buttons, nothing off-screen; the low panel's card is
    [16,389,359,576] with 18px to spare above the D-pad.
    ⚠️ **TWO BUGS FOUND BY THE HARNESS, ONE REAL:** (1) the film's 13s watchdog was a `delayedCall` on the SCENE clock, so a watchdog left over from film #1 ended
    film #2 early whenever two films started within 13s of each other (my back-to-back trials) — each film now has an id and every timer/callback checks it
    (`hailSeq`); in a real game two films are a quarter apart so it could not bite, but it was one stale timer from a hang-or-wrong-ending. (2) NOT a bug: after a
    scripted flow `body.kicking` was left on, which hides every control (verify-visibility trap #3) — the harness now clears `kicking`/`returning` when it stages a down.
    Hooks: `update()` ('hail' branch: freeze + `updateHUD`), `snap()` (`TDHail.hide()`), `setupPlay` and `chooseFourthDown('play')` and `callTimeout` (`updateHailBtn()`),
    `create()` (`TDHail.setup(hailMary)`), `beginGame` (`hailCancel()` kills the tweens and the panel), `TDJump.begin` options `title/sub/winText/success/zoneBonus/low`.
    ⚠️ **NOT BUILT (open):** the CPU never throws one — when YOU are defending the last play of a half the game still just runs the clock, and the defense side has no
    "knock it down" moment. That is the natural mirror of this pick (and of v4.28's tipped ball) and a fine candidate for a later board.
  - **🙌 v4.36 — JUMP BALL (Round 16, pick ⑦, `src/jumpball.js` = `window.TDJump`, no save).** ⚠️ **FOUND WHILE READING `resolvePass()`: a contested
    ball had NO catch outcome at all.** When a defender is within `CATCH_CONTEST` (15px) of the receiver as the ball arrives, the game rolled an
    interception (40%) or a knock-away (60%) and RETURNED — the chart's "an interception, a knock-away or a catch" was wrong; a covered receiver
    could never come down with it, and you never touched any of it. Now the whole field holds still (`G.state = 'jump'`) and a panel drops over the
    top of the field: a 🏈 drifts along a track toward 🙌 his hands, and you tap as it gets there (the whole screen is the button; SPACE works too).
    It is the offense's half of v4.28's tipped ball, built the same way on purpose (same track and habit-tap rule), so a kid who learned one knows the
    other. Hands at 72% of a 1400ms flight; green ±0.06 (a 168ms window), yellow ±0.15 (420ms); a tap in the first third (476ms) is swallowed; if
    nobody taps it settles itself at 1650ms (verified: 2314ms including the result beat — it can never hang, even in a hidden pane).
    Win chance by grade: **green 65% · close 35% · early/late 10%**. A WIN is a normal catch (`catchAndRun`: you control him, the defender is right
    there, so most often a short gain, and the usual 12% fumble applies). A LOSS falls through to the OLD roll, byte for byte (`contestedRoll()`:
    40% interception, Cannon Arm and Maxwell still count; else BROKEN UP) — so it REPLACES the roll and does not add a second one.
    **THE NUMBERS** (pure simulation of the panel's own `grade()`/`chance()`, 30000 taps each; tap error in ms around the perfect moment):
    never taps **10% catch / 36% pick / 54% knocked away** (was 0 / 40 / 60 — never worse on picks) · mashing ±300 → 30 / 28 / 42 · "ordinary" ±130
    (+30 late) 46 / 22 / 32 · careful ±70 58 / 17 / 25 · perfect ±25 **65 / 14 / 21**. With v4.28's own definition of an ordinary thumb (40% green / 30%
    close / 30% miss) it is **40 / 24 / 36**. ⚠️ **COVERAGE MUST STAY RELEVANT.** By a crude yardstick (open throw = 75% × 12yd = +9; a catch on a covered
    ball ≈ +8; a pick ≈ −40) a covered throw was −16 and is now about −6 for an ordinary thumb: still much worse than the open man, so nobody should
    start throwing into traffic — the first cut (70/40/12 and a wider green) gave an ordinary thumb 48%, so it was tightened to 65/35/10 and ±0.06.
    **PERKS NOW COUNT ON A COVERED BALL** (they never got this far before): `TDShop.gloveBoost().catchBonus + TDTraits.catchFor + TDHot.catchAdd` is the
    "bonus" — added to every grade's chance AND widening the green (+0.12 → 18% of the track instead of 12%, with a "🧤 Good hands: a wider window" note);
    the weather's `catchMult` (with All-Weather Gear) and Maxwell (×0.8) multiply the result. Chance is clamped to 2%–95%.
    Verified in the real loop with a fixed roll: panel up (`display:flex`, "🙌 JUMP BALL!"), a habit tap swallowed and the moment still live, a tap at 1008ms +
    roll 0.05 → the receiver is the ball carrier and `hasPassed` is set, a real `pointerdown` on the panel and a `Space` keydown (default prevented) both
    count, never-tap + roll 0.2 → interception (`next.fresh`, `turnoverSpotCpu` 42), never-tap + roll 0.6 → knocked away (2nd down), and with `TDJump`
    removed the old roll runs exactly as before. (Two of every four staged throws were not contested at all — the corner was in zone, or the route bent —
    so the harness retries; and a constant-roll stub makes the fumble roll after the catch fire too, which is the test, not the game.)
    Hooks: `resolvePass` (the contested branch → `jumpBall()` else `contestedRoll()`), a `'jump'` branch in `update()` (freeze + `updateHUD`), `setupPlay` and
    `beginGame` cancel a stray panel. Superstar mode (`TDStar.on()`) keeps the old roll. Layout at 375×812 (screenshot): the card sits under the scoreboard
    over the top of the field; the whole screen is the tap target, so the D-pad underneath cannot be hit by mistake.
  - **🏈 v4.35 — THE FUMBLE SCRAMBLE (Round 16, pick ⑥, in `src/main.js`: `fumble()` / `startFumbleScramble()` / `resolveFumbleScramble()`, no save, no new module).**
    `resolveFumble()` was `Math.random() < 0.5` after a one-second freeze: your team recovered half the time whatever you did while you stood
    there — the third and last place the ball sat on the grass with nobody allowed to move (v4.8/v4.9 fixed the muffed punt, v4.19 the
    dropped pitch, v4.20 the onside kick). It is now the same live `'loose'` race, in the middle of a play. The ball squirts **44–80px AWAY
    from the man who hit him, up to 90° either side**, and is clamped inside the field (110 ≤ y ≤ 1090), so no recovery can be a safety or a
    touchdown by accident. Then "FALL ON IT!!!": the three nearest DEFENDERS are held in the pile for **0.62 / 0.50 / 0.42s** (easy/medium/hard),
    you drive the man who fumbled it with the D-pad (or a swipe-dash), and your two nearest TEAMMATES pile in on their own after **0.58s** at
    `WR_SPEED`. First man inside `RECOVER_DIST` (26px) falls on it; you are checked first, then your teammates, then theirs; 4.2s cap, closest
    side wins (verified: nobody moving → settled at exactly 4201ms, no hang). **Yours:** the play ends where the ball lay (`endPlay('tackle',
    'YOU RECOVERED IT!')`, the fumbler is moved to the ball for the spot and the stat book — verified: a 10-yard loss from the 35 → 3rd down at
    the 25, next snap set there). **Theirs:** `turnoverSpotCpu` = where the ball lay (verified 75, and the CPU drive started at 75). A two-point-try
    fumble is "no good" either way. In 2-player the friend's defender is added to the chasers (the muff scramble left him frozen if he was
    not one of the nearest three).
    ⚠️ **NEUTRAL FOR AN AVERAGE PLAYER, ON PURPOSE.** Turnovers are 12% of tackles × the old 50% = 6% a play; a race a good player wins 95% of
    the time would have quietly made the whole offense far easier. Calibrated with a pure simulation (2500 fumbles per context, you steering
    8-way at 205px/s with a ±0.12s reaction, mixed over where your teammates are: 20% a sack with the line right there, 35% a run, 45% a
    catch-and-run), win % for a mean reaction of 0.05 / 0.25 / 0.40 / 0.55 / 0.75s / never: **EASY 100 99 93 77 46 34 · MEDIUM 100 94 77 45 19 16 ·
    HARD 99 84 51 19 7 6**. MEDIUM at ~0.5s ≈ the old coin flip; the difference is SKILL — hold the D-pad toward the ball while it bounces and you
    win it. ⚠️ **WHERE YOUR TEAMMATES ARE MATTERS A LOT, and the first cut got it wrong:** the simulation put them 40–130px away, but a quarterback
    sack-fumble has your whole line within 40px and a catch-and-run has them 100–200px back. With 0.45s/0.55s the real-loop bot (D-pad toward the
    ball after a fixed reaction) won, behind the line: 0.25s 13/13, 0.5s 9/13, never moving 8/13 (the line falls on it); twelve yards downfield:
    0.25s 8/8, 0.5s 0/8, never 0/8. Hence the mixed-context table and the retune to 0.50s/0.58s. Final real-loop check: behind the line 0.25s 6/6,
    0.6s 2/6, never 3/6; twelve yards downfield 0.25s 6/6, 0.45s 4/6, never 0/6. Geometry over 300 forced fumbles: always inside ±90° of "away from
    the tackler", 44–80px, never in an end zone. The old `OFF_RECOVER_CHANCE` constant stays as the documented TARGET (puntreturn.js's comment
    still points at it) but no code reads it.
    Hooks: `updateLooseBall` (mates + the pile-up delay: `(G.onsideLoose || G.fumbleLoose) && time < G.looseReactAt`), `resolveMuff` (dispatch to
    `resolveFumbleScramble` AFTER pitch and onside), `G.fumbleLoose` reset in `snap`, `beginGame`, `startKickoff`, `muffThePunt`, `dropThePitch`,
    `startOnsideScramble` ('loose' is shared by four things now), `__td.resolveFumble` → `__td.resolveFumbleScramble`. The dropped-pitch and onside
    scrambles were re-run after the change and settle as before. Still decided elsewhere: WHETHER the ball comes out (`FUMBLE_CHANCE`, the dive strip,
    the pump-fake risk), and the CPU's fumbles when you defend (inside `DefenseSim`).
  - **🧢 v4.34 — THE PUMP FAKE (Round 16, pick ⑤, in `src/main.js`: `pumpState()` / `pumpFake()`, no save, no new module).** A 🧢 FAKE button
    (left edge, 6px under 🧤 THROW IT AWAY; key `F`) shows while you are a quarterback behind the line who could still throw, have not
    faked this play, and have NO defender within 4.4 yards (`PUMP_ROOM = 44`px). Tap it and the coverage — everybody but the DL — loses
    speed for 450ms: to **45%** on the first fake of a drive, **70%** on the second, **100%** on the third ("They have seen that one —
    nobody bites", and the button goes grey and says SEEN IT). For 300ms you cannot throw (a real tap on a receiver button during the
    lock does nothing — verified) and the rush keeps coming at full speed. ⚠️ **NOT THE 🎩 FLEA FLICKER'S BITE:** that one sends the
    coverage BACKWARD toward the line and opened receivers by nine yards when I first borrowed it; the pump only SLOWS them and keeps
    their normal target (one `speed *=` line in `updateDefense`, just before the final `steer`).
    ⚠️ **THE POCKET IS ABOUT ONE SECOND — MEASURED, NOT GUESSED.** A quarterback who stands still is sacked **967ms** after the snap
    (12 of 14 snaps: 966–968ms; the two outliers, 17ms and 134ms, were stale state from the previous trial). My first cut — 560ms
    lockout, 480ms bite, 2.5× fumble window of lock+350ms — made the fake tappable only in the first half-second, before the
    receivers had broken, and every later tap was a sack: 13/13 plain plays ended in a sack before 1160ms and the faked ones coughed
    it up 5/13 (first fake) and 2/13 (second, third). So it was retuned to a **300ms lock, 450ms bite, 2× fumble for 600ms after the
    tap**, and the button HIDES once a rusher is inside 4.4 yards: a fake you cannot finish is a trap, not a choice (the rush closes
    ~63px/s from 76px, so the button is gone by ~0.5s for a quarterback who stands still; one who scrambles keeps it).
    **What it buys** — 8 plays, both DL parked 330px away so only the coverage is measured, each receiver's distance to the nearest
    non-DL defender every 100ms: the share of receivers within 25px (2.5 yd) drops from **58–63% to 21–38%** for about half a second
    after the lock, a contested catch (inside 15px = the game's own `CATCH_CONTEST`) from **17–21% to 8–13%**, mean separation
    **+5 to +9px** (a yard at best). A step, not a gift. A fake tapped at the snap helps 0.7–0.9s and is gone by 1.0s; one tapped at
    0.6s only helps after 0.9s (too late for a quarterback who stands still) — so the per-drive count, not the timing, is what stops
    "tap it every snap" from being free. Verified with a stubbed roll (0.18 sits between a normal 0.12 and the doubled 0.24): no fake →
    tackle; hit 149ms and 534ms after the fake → `'fumble'`; hit 834ms after → tackle again. The count: 0.45 / 0.70 / 1.0 / 1.0
    (`pump-stale` from the second use on). Resets: `snap` (pumped, bite, lock, strip window), and `pumpUses` on `beginGame`,
    `startCpuDrive` AND `startKickoff` — a kickoff is a new possession, halftime included.
    Hooks: `updateDefense` (the slow), `checkTackle` (`pumpRisk`), `throwTo` (first line: the lock), `controlBallCarrier` (`consume('pump')`
    / key F), `updateHUD` (`can-pump`, `pump-stale`), `bindTap('btn-pump','pump')`, `__td.pumpFake` / `pumpState`. Real-tap check: FAKE at
    350ms → receiver tap at 410ms ignored → throw at 700ms completed, on the 1st, 2nd and 3rd fake of a drive.
    Layout at 375×812 (screenshot + rects): FAKE sits at [12,493,78,543] directly under GROUNDING, no overlaps with any visible button,
    "SEEN IT" is 33px of 62px. ⚠️ **OPEN GAP, NOT FIXED — older than this pick:** on a LANDSCAPE phone (812×375) the left-edge
    buttons collide with the D-pad (🧤 THROW IT AWAY × ◀ 2728px², 🧢 FAKE × ◀ 744px²) and ⚡ POWER × button 2 (2904px²). Every edge
    button was only ever measured in portrait.
  - **🤸 v4.33 — DIVE FOR THE MARKER (Round 16, pick ④, `src/dive.js` = `window.TDDive`, no save).** A 🤸 DIVE button (right edge, under
    🔄 PITCH; key `X`) appears only when ALL of these hold: you are RUNNING (not still behind the line with a pass on), a tackler
    is within ~60px, and the ball is SHORT of the line to gain — or the goal line — by under 1.7 yards (the dive covers 1.8).
    Tap it and the runner launches 18px straight up the field (a 240ms lunge, body flattened) and the play is over where he lands:
    over the line it is a first down — or a TOUCHDOWN if the ball broke the plane (`checkTouchdown`, verified: from 12px out →
    "TOUCHDOWN! +6"); short of it, he is down short. ⚠️ **IT HAS TO COST SOMETHING OR IT IS FREE YARDS:** a diver has the ball away
    from his body, so it fumbles **18% against 12% for an ordinary tackle** (🔒 Iron Grip and the weather count exactly as they do
    on any other fumble: grip 0.5 → 9%, rain ×1.5 → 27%); verified a forced strip goes into the `'fumble'` state. ⚠️ **AND IT ONLY
    EXISTS WHERE IT MEANS SOMETHING** — not mid-field (a dive that gains a yard of nothing would be tapped every play), only within
    reach of a line that decides something. It pairs with 📏 the chains: an 11px-short dive landed 0.7 yd past the marker and the
    chains came out ("CHAINS OUT…", next 1st down). Layout: with PITCH, THROW AWAY and DIVE all forced on at 375×812 nothing
    overlaps anything (power 381–431, pitch 437–487, dive 493–543; the action pad starts at 606).
  - **🧤 v4.32 — THROW IT AWAY (Round 16, pick ③, `src/throwaway.js` = `window.TDThrowAway`, no save).** A quarterback with a rusher on
    him and nobody open can put it in the stands. 🧤 button (left edge, the slot 👀 MOTION uses PRE-snap, so the two are never
    on screen together; key `T`) appears only while **a rusher is within 72px and you are still behind the line**. ⚠️ **THE RULE
    IS THE POINT:** from OUTSIDE the pocket (x outside 196–336, a little wider than the tackles) it is just an incompletion —
    "THROWN AWAY", you lose the down but not the yards; from INSIDE it is **INTENTIONAL GROUNDING — loss of down AND 10 yards** (the
    button turns red and says ⚠ GROUNDING; two dashed pocket lines are drawn on the grass, red inside / green outside, so the
    rule can be SEEN). It needs a cost on both sides or it is a free escape from every sack: the legal throw costs the down
    (on 4th down it ends the drive — verified, they take it at the spot), the illegal one costs ten yards (and never into your own
    end zone — from the 4 it clamps to the 1, because "I threw it away and gave them two points" is not the lesson). The throw is
    a 380ms ball to the nearer sideline in state `'pass'` (nobody can be tackled mid-throw), then `endPlay('incomplete', …)`;
    `G.groundingPenalty` makes endPlay's incomplete branch spot the ball at LOS − 10, so `next`, the 4th-down turnover spot and 📋
    the drive chart's net yards all fall out of the existing code. Verified: pure grid (in pocket+rusher → grounding,
    clean pocket → no button, rolled out → legal, across the line → none); live: 2nd & 10 grounding → `los 20, down 3, fd 40`;
    rolled out → `los 30, down 3`; 4th down → turnover on downs, CPU at their 70; own-4 grounding → `los 1`. Screenshot at 375×812
    shows the red ⚠ GROUNDING button, the pocket lines, and the blue/yellow lines from pick ①.
  - **📋 v4.31 — THE DRIVE CHART (Round 16, pick ②, `src/drives.js` = `window.TDDrives`, no save).** There was no per-drive
    record anywhere (the box score has players, the win-prob chart a line). Now every possession of BOTH teams is
    written down AS IT HAPPENS — start spot, plays, net yards, how it ended, points — and read back in two places: a
    **📋 THE DRIVES** section in the 📊 Box Score (the last finished game stays until the next kickoff) and a floating
    **📋 DRIVES** button on the quarter/halftime break screens (`#drv-break`, opens `#drv-modal`; SPACE is disabled
    while it is open, like the Box Score, so you cannot end the break behind it). ⚠️ **IT IS A RECORD, NOT A SECOND
    SIMULATION:** every number is read off a decision main.js already made. Hooks: `setupPlay` → `beginYou` (idempotent,
    not on the two-point try), `endPlay` → `yourPlay` (+ the safety branch), `onKickDone` → `yourKick`, `startCpuDrive` →
    `beginOpp`, `DefenseSim.apply` → `play('opp')`, `cpuDriveEnd` → `endOpp(kind, msg, pts)`, `startBreak('half')` →
    `closeAll('END OF HALF')`, `endGame` → `closeAll('END OF GAME')`, `resolveTwoPoint` → `addPts('you', 2)`.
    ⚠️ **A TOUCHDOWN DRIVE'S POINTS ARE NOT KNOWN WHEN IT ENDS** — the six come at the whistle and the try comes after, so the
    drive closes with 6 and the extra point / two-pointer ADDS to it (else the chart says +6 where the board says 7).
    Results colour by who they are good for (their touchdown red, their interception green). Verified: a scripted
    drive reads "3 plays · 76 yds · TOUCHDOWN +7" and the score moved by exactly 7; across 7 CPU drives the chart's
    points (14) equalled the scoreboard's (14); whole games including overtime play to the final whistle with no open
    drive left over and 0 errors; the modal fits 375×812 (card 62→750), the break button sits at y=756.
  - **📏 v4.30 — BRING OUT THE CHAINS (Round 16, pick ①, `src/chains.js` = `window.TDChains`, no save).** ⚠️ **THE FIELD HAD NO
    FIRST-DOWN LINE — NOT ONE.** `drawField` paints yard lines and numbers and nothing else (the little defense map has
    a first-down line; the real field never did), so "3RD & 4" meant counting numbers in your head. Now two lines
    are on the grass, under the players, from the huddle to the whistle: 🟦 the line of scrimmage and 🟨 the line
    to gain (`chainState()` in main.js, repainted from `updateHUD` only when something moved; off on kicks, returns, the
    defense map and the dead ball; no yellow line on goal-to-go). **And when the ball is stopped within 27 inches of
    the line, either side, they bring out the chains:** "📏 CHAINS OUT…" (a white tick where the ball is and the
    inches on the line), 1.5 s of suspense, then the verdict — "FIRST DOWN! / BY 7 INCHES", "SHORT! / BY 5
    INCHES", "DEAD EVEN" (4th down adds "TURNOVER ON DOWNS"). ⚠️ **THE VERDICT IS THE GAME'S OWN RULE, NEVER RANDOM**
    (`spot >= firstDownYards`, `next` was decided from the same `spot` before the chains come out) — it only makes
    you wait. Not in the no-huddle, not on a touchdown or a goal-to-go. ⚠️ **TWO NEIGHBOURS HAD TO BE RESPECTED:** a
    🟨 penalty wipes the play, so a flag mid-measure silences the verdict (`chainOk`); and flag.js's 🚩 COACH'S
    CHALLENGE is offered on exactly these close-short spots ("the referee spotted it 0.1 short"), so its panel now
    waits until the verdict has landed (the verdict is the thing you are being asked to challenge). Verified: pure
    grid (40.2 vs 40 → made by 7 in, 39.9 → short by 4, 39.2 / 41 → no chains, goal-to-go → none); live:
    CHAINS OUT (61ms) → "SHORT! BY 5 INCHES" (1383ms) → challenge panel (2161ms); made-by-7-inches gets the
    first down unchanged (`next.down 1, fd 50.2`); a far-short tackle shows no chains (1600ms dead ball, unchanged);
    4th-and-inches short reads the verdict then TURNOVER ON DOWNS (and the CPU gets it at the 60). Screenshot at the
    huddle shows the blue and yellow lines under the players.
  - **🏁 Round 15 — "The Whole Team Board" (drawn 2026-10-05, right after Round 14 swept).** Artifact
    `LX8uxkq9zSMeNskmUeWbV9`. Max: *"You can just choose automatic. Do the next board and finish that."*
    **Theme: the other two phases** — defense and special teams, the places where you mostly watch.
    Order: ①🕺 Sack Dance **v4.22 ✅** · ②📊 Defensive Box Score **v4.23 ✅** · ③🦶 Punts That Matter **v4.24 ✅** · ④🛑 Prevent Defense **v4.25 ✅** ·
    ⑤🚫 Block the Kick **v4.26 ✅** · ⑥🧠 Read the Formation **v4.27 ✅** · ⑦🙌 The Tipped Ball **v4.28 ✅** · ⑧🏈 You Kick Off **v4.29 ✅** — **🎉 ROUND 15 SWEPT 8/8**.
    ⚠️ **Found while checking the code (each is a pick):** punt distance did NOTHING — `puntYards` is only a
    banner and every drive the CPU starts after a punt begins at its own 25; you NEVER kick off (after your
    scores / a safety / a deferred opening kick `startCpuDrive()` just spots them at 25); the defensive box
    score is `noteTakeaway()` rotating between three men and nothing else; celebrations fire only from the
    touchdown branch of `endPlay`. Chart is generated by `scratchpad/r15/chart.py` from `state.json`.
    ⚠️ Max (v1.30) had chasing taken OUT of 1-player defense — nothing on this board puts you back on a runner.
    **🎉 SWEPT 8/8 (v4.22 → v4.29, 2026-10-05/07).** End-of-board routine: 95 modules, ONE cache-buster (`?v=197`),
    63 overlays all fit 375×812 (no overhang, no sideways scroll), the worst-case defense panel (formation +
    Twelfth Man + calls + Prevent) is 614px tall at 375×812, whole games play to the final whistle, 0 console errors.
    **Open questions for next time (found, not fixed):** a 1-player TAKEAWAY still gives you a kickoff return from your
    own 8 instead of the ball where it was taken (`G.turnoverSpotYou` is never set from the sim); the sim's CPU never
    kicks off to YOU with a coverage team to beat (you return it, they don't cover) — fine, just noting.
  <!-- R15-ENTRIES: newest first -->
  - **🏈 v4.29 — YOU KICK OFF (Round 15, pick ⑧, `src/fieldpos.js` + `src/kick.js` + `src/main.js`, no save).** When THEY
    score you field a kickoff; when YOU scored, the other team just started at its own 25 — nobody kicked
    anything. Now `startCpuDrive()` runs a kick first whenever NOTHING set a spot (`G.turnoverSpotCpu == null`
    — after your TD + try, a field goal, a failed two-pointer, a safety, a deferred opening kick, the second
    half; turnovers, punts, misses and blocks all set a spot so they skip it; not 2-player, not the drill).
    `KickGame` gained `mode:'kickoff'` — the punt's one-tap boot with `K.boot`/`K.noRush` flags (no uprights, NO
    pocket), on a longer scale: **yards = 35 + 45 × power (+ the kicker's leg, ±6)**, `KICKOFF_BASE/RANGE` in kick.js
    (keep them in step with fieldpos.js). The power bar marks the GOAL LINE (orange "END ZONE" zone, "BOOT IT!
    65 TO THE GOAL LINE"). `TDFieldPos.afterKickoff(from, yards)` → where they start: **out the back (landed ≥ 110)
    = touchback, their 25 · into the end zone = a knee 40% (+5% per yard deep, max 90%) else brought out 15–32 ·
    short of the goal line = caught where it lands and returned 12–30 (4% a 35–60 chunk), capped at 99 so never a
    TD.** A SAFETY is a FREE KICK from your own 20 (`G.kickFrom = 20`, HUD "FREE KICK"). Result goes through the
    door a turnover already uses (`G.turnoverSpotCpu`) and the banner reads "KICKOFF — 68 YDS / TOUCHBACK · THEIR 25".
    Measured: power → their average start: .00→52, .20→43, .40→34, .55→27, .67→24, .80→23, ≥.90→25 (touchback);
    a kid tapping uniformly in 40–100% of the bar averages **25.9** (the old flat 25), leg 90 → 24.6, leg 50 → 27.9 —
    so a booming kick is worth about what the old constant was and the whole cost is in a short one.
    ⚠️ **ALSO FOUND AND FIXED HERE (it would have broken this pick): a FAILED 4th DOWN never set a spot** — "TURNOVER
    ON DOWNS" handed them the ball at THEIR 25 wherever you were stopped (free in your own territory), and with the
    kickoff it would have sent you to the tee. Now `G.turnoverSpotCpu = 100 − spot` (their yards), verified: stopped at
    your 33 → their 67. ⚠️ **ALSO FOUND, NOT FIXED: a 1-player TAKEAWAY still gives YOU a kickoff return from your own
    8, not the ball where it was taken** (`cpuDriveEnd('turnover')` never sets `G.turnoverSpotYou` from the sim);
    the CPU gets YOUR turnovers at the spot, so this is asymmetric against you — a candidate for a future pick.
    Verified live: normal kickoff (tap → spot 25 → dsim at 25), free kick from 20 (power .42 → their 53), the opening
    kick when the other team receives (kick screen first, then their drive at 31), 2-player still goes straight to the
    live red offence, a whole game plays to the final whistle with 0 errors.
  - **🙌 v4.28 — THE TIPPED BALL (Round 15, pick ⑦, `src/tipped.js` = `window.TDTipped`, no save).** The biggest play on
    defense was a roll: one line of `DefenseSim.play()` said "interception" and a banner told you. Now the
    interception roll (≈5% of passes) AND 7% of incompletions become a **tipped ball**: the panel flips to a
    full-card overlay (`#tb-over` inside `.dsim-card`), a 🏈 drifts across a track toward your 🙌 and you TAP as it
    arrives (the panel tap and SPACE are the grab — `DefenseSim.tap()` forwards to `TDTipped.press()` while
    `G.dsimTip` is set). Grades → catch chance: **right in your hands 85% · close 50% · too early/late (or never
    tapping) 35%**; 🖐 Ball Hawk gear / 🦅 trait widen the zones (`zones(hawk)`, capped at shop.js's 0.2). `play()`
    returns `{r:'tip', win, lose, hawk}` with BOTH outcomes pre-built; main.js applies `win` (the old pick) or
    `lose` (an incompletion tagged `tag:'tip'`, which `noteDefense` always credits as a pass defended). Falls
    back to the old roll if `TDTipped` is missing. ⚠️ **IT REPLACES THE ROLL, IT DOES NOT ADD A SECOND ONE** —
    measured with the moment stubbed at a grade distribution (30,000 drives each; picks per 100 pass plays):
    old **4.95** · ordinary thumb (40% green/30% close/30% miss) **4.82** · perfect timing **7.04** · never
    tapping **2.89**; points/drive .69 / .70 / .65 / .76. Two first-cut mistakes the numbers caught: a 25%
    miss floor made ignoring the moment cost MORE THAN HALF of your picks (that is punishing someone for not
    playing — raised to 35%), and tipping 10% of incompletions ran an ordinary thumb 16% hot (cut to 7%).
    ⚠️ **A HABIT TAP MUST NOT BURN THE MOMENT:** anything in the first third of the ball's flight
    (`IGNORE_BEFORE = 0.34`) is swallowed — verified, the play does not advance and the moment stays live.
    It can never hang: a 1.75s timer settles an untouched ball as "late" (rAF may be paused in a hidden pane).
    Verified end to end through the real tap: a tipped ball started after 17 taps, the habit tap was
    ignored, a press at the hands caught it ("RIGHT IN YOUR HANDS!" → "PICKED OFF!", 🕺 dance, drive ending
    as a takeaway), 0 console errors; overlay fits the card at 375px. ⚠️ **PREVIEW TRAP, AGAIN:** the pane
    served a CACHED index.html (still `?v=191`, no tipped.js) — a `?r=N` on the URL fixes it. And a
    synchronous 4×6000-drive simulation that READ `innerText` every tap froze the page for minutes (layout
    thrash): count through a wrapped `noteDefense` instead of the DOM — 25× faster.
  - **🧠 v4.27 — READ THE FORMATION (Round 15, pick ⑥, `src/formation.js` = `window.TDFormation`, no save).** The 1-player
    defense sim never said how they lined up (only the 2-player live defense draws `RED_FORMATIONS`). Now each
    snap shows a little diagram (OL squares, blue QB, gold backs, orange receivers; SVG, `#fm-row` right under
    the field map) with the formation's NAME and what it usually means: 🏃 **I-FORMATION / JUMBO** = run, 🎯 **SPREAD /
    TRIPS RIGHT / TRIPS LEFT / EMPTY** = pass, 🤷 **SINGLE-BACK** = could be either. `DefenseSim.play(tw, fm)` runs
    the INTENT the look was drawn for (still the team's real `TDScout.passLean`, exactly as before — a
    pass-first team passes as often as its scouting card said), and `tap()` calls `TDFormation.take()` AFTER the
    Twelfth Man's false-start check so a replayed down keeps its look. Hidden when the drive is ending and on
    4th down until they decide to go for it (the next tap there is a kick, not a play). **THE TELL LIES:**
    30% of decisive looks are disguises and 45% of snaps are the neutral look; the play-by-play says so when
    they fool you ("🎭 They showed a RUN look and threw it — play-action!" / "…a PASS look and ran it — a draw!"),
    measured 15.3% of plays (expected 16.5%). ⚠️ **THE FIRST CUT WAS A CHEAT CODE:** with a 20% bluff and no
    neutral look, a player who read EVERY snap (man vs a pass look, blitz vs a run look) took their scoring from
    0.94 → 0.34 points a drive (−64%): the 🛡️ calls have always been strong WHEN THEY MATCH, and nobody could
    ever know. The calls were not wrong — knowing the answer was the whole advantage. At 25/30 it was still
    −53%; at the final 30% bluff / 45% neutral (vs an opponent leaning 64% pass): no call 0.72 (old sim 0.71),
    read every snap right **0.51 (−29%)**, read half the snaps **0.58 (−19%)**. ⚠️ **A down-and-distance
    nudge (nobody runs on 3rd and 12) was built and switched OFF (`SITUATION = 0`):** it raised their scoring
    15% on its own because passes carry the big plays; this pick is about information, not about making them
    better. Verified: the look row renders at 375px (card 217→595, no overflow), `row4th` hidden, bluff
    announcements ≈ expected, 0 console errors. `_tune(bluff, even)` is exported for re-measuring.
  - **🚫 v4.26 — BLOCK THE KICK (Round 15, pick ⑤, `src/blockkick.js` = `window.TDBlockKick`, no save).** When they
    line up a FIELD GOAL or a PUNT the defense panel gets a second row under 🧊 icing: **🚫 SEND EVERYBODY**,
    with the odds printed on it — field goal **8% block / 9% flag**, punt **12% / 10%**, else nothing — and an
    honest word on when it is worth it (a made kick has to beat you). 💥 **BLOCK** = the kick is dead and it is
    YOUR ball where it was kicked from (their spot − 7 for a FG, − 8 for a punt → `G.turnoverSpotYou`); it goes
    through `cpuDriveEnd`'s TURNOVER branch so it pays like a takeaway (coins, XP, momentum, challenge),
    plays the 🕺 "BLOCKED!" dance and credits a man (`TDGameStats.noteBlock()` → new `blk` stat, shown in the
    box score, +40 toward Player of the Game; the takeaway that follows goes to the same man via `lastCredit`).
    🚩 **FLAG** = roughing the kicker/punter: 15 yards and an AUTOMATIC FIRST DOWN. ⚠️ **The flag has to REWIND
    the drive, not end it:** their kick was queued as the drive's ENDING (`endDrive('fieldgoal')`) and the next
    tap resolves it, so `cpuDriveEnd` returns early and `DefenseSim.resume(yards, line)` puts the drive back on
    the map at +15 with fresh downs (verified: 70 → 85, 1st & 10, panel back up). EV (P of NO points, 25/35/45/52
    yd): 8.4/18.9/29.4/36.8% with no rush → 16.3/25.0/33.8/39.9% sending everybody (counting a flag as a 15%
    stop) — worth it when ANY make beats you, a gift of a first down when it doesn't. Measured rates over
    40,000 rolls: FG 7.8/9.3, punt 11.8/10.1. Verified every path live through the real tap (block 37, flag,
    none → the normal kick, punt block → 78) and at phone width (both rows + the tap button end at y=655).
    ⚠️ **FOUND, NOT FIXED (candidate extra): a 1-player TAKEAWAY gives you a KICKOFF, not the ball where you took
    it.** `cpuDriveEnd('turnover')` from the sim never sets `G.turnoverSpotYou` (only fgmiss / blocks / live
    defense do), so an interception at their 40 starts you with a kickoff return from your own 8. The CPU DOES
    get your turnovers at the spot, so it is asymmetric against you.
  - **🛑 v4.25 — PREVENT DEFENSE (Round 15, pick ④, `src/defcall.js`, no save).** A fourth defensive call that is
    ONLY on the panel when a coach would reach for it: **the end of a half (Q2 or Q4) · their ball · last 80
    seconds · you lead by ONE SCORE (1–8)** (`TDDefense.preventOn()`, read off `__td.G`). It is the first
    conditional call in the game, on its own full-width row (blurb stays visible at phone width — the
    situation is the explanation). Mods fold into the same `play()` numbers as the other three: sack −.07,
    stuff −.06, incomplete −.12, bigPass −.08, bigRun −.08, passGain ×.90, runGain ×1.30. ⚠️ **It has to be
    the WRONG call sometimes** (defcall.js's own rule), so it was tuned against the other calls over 2,500
    CLOCK-AWARE drives per cell (80s left ≈ 3 plays, up 3): they need a lot → prevent wins; they are
    close → prevent loses. TD% by call — their ball 50 from goal: none 1.9 / blitz 2.6 / man 3.5 / zone 1.0 /
    **prevent 0.0**; 35 to go: 10.8 / 11.2 / 14.5 / 7.8 / **0.9** (FG 7.8 vs 13.9 with no call); **20 to go: 36.4
    / 30.0 (blitz best) / 39.4 / 40.6 / prevent 40.7 — the worst TD number on the board**, so soft
    coverage inside the 25 hands them the score. Clock facts that made this matter: a quarter is 150s, a
    run/catch burns 32s and an incompletion 12s, so "late" is only ~2–3 plays. Verified in the panel:
    button present only when `preventOn()` (tied, up 13, Q3, clock 100 → absent), pressing it runs one
    snap and prefixes the play-by-play with "🛑 PREVENT ·".
  - **🦶 v4.24 — PUNTS THAT MATTER (Round 15, pick ③, `src/fieldpos.js` = `window.TDFieldPos`, no save).** ⚠️ **A
    BUG IN DISGUISE:** `puntYards` only drew a banner and every drive the CPU started after a punt began at
    its own 25 — a 20-yard shank and a 70-yard bomb were the same punt; a MISSED or BLOCKED field goal of
    yours had the same hole (CPU at the 25 whether you kicked from your 40 or your 5). Now `onKickDone` asks
    `TDFieldPos` where they start and sets `G.turnoverSpotCpu` (the door turnovers already use):
    **punt** lands `puntYards` past the LOS → ≥ goal line = TOUCHBACK (their 20), else their yards = 100 −
    landing + a return (fair catch 25% / 40% inside their 20 / 60% inside their 10; else 1–13, 5% a 20–38
    chunk, capped at 99 so never a TD); **blocked kick** = theirs where it was kicked (LOS − 7); **missed
    FG** = spotted where kicked, never inside their 20. XPs untouched. The punt banner gets a second line
    ("FAIR CATCH · THEIR 12"). **The power bar now shows the goal line** (orange zone + "TOUCH-BACK" label +
    "BOOT IT! 58 TO THE GOAL LINE") because a bigger punt is no longer always better from midfield — a 64-yd
    punt from the 50 is a touchback (20) where a 45 is a coffin-corner (their 5). 🦵 **Your kicker's leg now
    adds up to ±6 punt yards** (`legYards`, kick.js `puntYards`), the thing v4.17 had to leave alone.
    Measured: uniform power × LOS 15–55 → mean start ≈ 28.5 (old 25); from your 25 a shank (23) = their 58,
    average (48) = 33, good (67) = 11; kicker leg 90/50 = +5/−5 yds. Verified live: 8 real punts set
    `turnoverSpotCpu` to what `afterPunt` says; missed FG (55 → their 52, 90 → 20), blocked FG (60 → 47),
    blocked punt (30 → 77); a made FG and a missed XP leave it null. ⚠️ **GLOBAL-NAME COLLISION CAUGHT BY
    LOADING THE PAGE:** the first cut was `window.TDField`, which `field.js` (🎨 Field Designer) already
    owns — mine overwrote it and `drawField` died with `TDField.look is not a function`. Renamed
    `TDFieldPos`. Check `grep -ho "window\.TD[A-Za-z0-9]* *=" src/*.js | sort | uniq -d` before naming a new module.
  - **📊 v4.23 — THE DEFENSIVE BOX SCORE (Round 15, pick ②, `src/gamestats.js` + `src/boxscore.js`, no save).**
    The defense had ONE stat, `takeaway`, handed to LB/CB/S in rotation. Now every play THEY run in the
    1-player defense sim is credited to one of your three named defenders: `TDGameStats.noteDefense(p)`
    (called first thing in `DefenseSim.apply`; `play()` results now carry `side:'pass'|'run'`) writes
    **tackles, sacks, tackles for loss, passes defended, interceptions, forced fumbles**. WHO is a
    weighted draw (a run → 55% LB/15% CB/30% S; a sack → 65/10/25; a pass defended → 15/60/25; an
    interception → 10/55/35…), nudged by trait (🛡 BRUISER tackles, 🦅 BALL HAWK picks + PDs, ⚡ PLAYMAKER
    sacks/takeaways, 🧱 WALL run stops) and by rating (×ovr/70). ⚠️ **It is a stat book, not a second
    simulation** — it never changes who wins a play, so it cannot disagree with the scoreboard. The
    takeaway now goes to the man who MADE the play (`lastCredit`); the old rotation is only the fallback
    for 2-player live defense. 55% of incompletions are credited as a pass defended (some are just
    misses). Box score: defender rows read "3 sacks · 11 tackles · 3 for loss", 3 new team tiles (sacks /
    tackles / passes defended; grid is now 3×3, fits 375px), and `scoreOf` lets a defender win ⭐ Player of
    the Game (sack 35, forced fumble 30, TFL 8, PD 10, tackle 4; coins +3 a sack). Verified over 500
    simulated drives: sacks 85 = 85 SACK lines, interceptions 91 = 91, forced fumbles 30 = 30, PD share
    0.55, takeaways 125 = 91 + 30 + 4 stops; a sample game's POTG was a linebacker with 3 sacks.
  - **🕺 v4.22 — SACK DANCE (Round 15, pick ①, `src/celebration.js`, no save).** The move you picked and
    paid for used to play from ONE place (the TD branch of `endPlay`). Now `TDCeleb.splash(kind)` plays it,
    with a caption, on a **sack / interception / fumble recovery / stop on downs** in the 1-player defense
    sim (`DefenseSim.apply`; `play()` now tags sacks `tag:'sack'`). Caption replaces the move's name
    ("SACK!", "PICKED OFF!", "FUMBLE — YOURS!", "STOPPED ON DOWNS!", "BLOCKED!" is reserved for ⑤). No coins,
    no new unlock — it is a celebration, not a reward. A sack that ALSO ends the drive on 4th is celebrated
    once, as the stop. Verified over 400 simulated drives: the splash fired exactly as often as the
    play-by-play said it happened (65/65 picks, 18/18 fumbles, 69 sacks + 1 sack that was the 4th-down stop).
    `#celeb-fx` is z-index 120, `pointer-events:none`, so it floats over the defense panel without eating
    a tap.
  - **🏁 Round 14 — "The Pro Moves Board" (drawn 2026-09-29, right after Round 13 swept).** Artifact
    `H1STHBaKV6E6NgP9fMSVtb`. Max opened it himself — *"I think you can continue to round 14… generate
    another new board and continue."* **Theme: the craft** — the small professional things real
    players and coaches do to steal an edge, plus the two places the game still settles something
    interesting with a dice roll. Order: ①🎯 Two-Point Chart **v4.13 ✅** · ②🧊 Ice the Kicker **v4.14 ✅** ·
    ③🔥 The Hot Hand **v4.15 ✅** · ④👀 Pre-Snap Motion **v4.16 ✅** · ⑤🦵 Your Own Kicker **v4.17 ✅** · ⑥🔄 The Pitch **v4.19 ✅** · ⑦⚡ The Onside
    Scramble **v4.20 ✅** · ⑧📣 The Twelfth Man **v4.21 ✅** — **🎉 ROUND 14 SWEPT 8/8**, plus the off-board 🧱 The Pocket v4.18 (Max's idea).
    ⚠️ **The grep check came back unusually clean this time** — motion (the only hits are the CSS
    `prefers-reduced-motion` kind), laterals, icing, a two-point chart, a per-player hot streak and a
    kicker on the roster are ALL absent. Thirteen rounds have covered the big systems; what is left is
    craft. ⚠️ **Two picks are unfinished business rather than new ideas:** ⑦ `TDSpecial.rollOnside()`
    is still `Math.random()` while every player stands still — precisely the thing Max caught on the
    muffed punt, which took v4.8 *and* v4.9 to put right (the `'loose'`-ball machinery exists now, so
    it is mostly plumbing a proven system into a second place); and ⑧ the defensive drive is still
    tap-to-progress, the one part of the game with nothing to do. ⚠️ **⑤ is the only pick that changes
    a SAVED shape** — `tdr-roster` has been an eight-man array since v1.19 and has to grow a ninth man
    without anybody opening MY TEAM to find their squad reset.
  - **📣 v4.21 — THE TWELFTH MAN (Round 14, pick ⑧, `src/twelfth.js`, no save).** The one part of the game
    where you had NOTHING to do — their drive in the tap-to-progress defense sim — now has a hand on the
    crowd dial. A timing bar (`#tw-row`, a SIBLING above `#dsim-calls`) sweeps across the panel; ONE press
    per play stops it (green ±0.11 of centre = DEAFENING, yellow ±0.26 = LOUD, else a ragged cheer). The
    result lasts for ONE snap (`take()` in `DefenseSim.tap`, like 🛡️ defcall's `consume`). Effects: a
    chance they **FALSE START** (−5, SAME down, no clock, your defence call stays armed), a few more
    incompletions, a touch less yardage — each scaled by `0.35 + 0.65×crowd noise`, so a tiny quiet
    stadium gets ~⅓ of it. **Not a tapping contest:** one press, a second `roar()` is a no-op (checked),
    mashing is worth nothing. **Worth nothing on the road:** `TDCrowd.stands()` is false away, so the row
    is one dim line ("🚌 ROAD GAME…") and `roar()` returns null; hidden entirely for drill/all-star/house.
    ⚠️ **THE FIRST CUT WAS 2× TOO STRONG AND ONLY A DRIVE-LEVEL MEASUREMENT SHOWED IT.** The constants
    (−4% yardage, +8% incompletions, 12% false start) LOOK small, but a drive is a chain of conversions:
    per 3,000+ drives a perfect roar in a packed stadium cut points/drive 0.81 → 0.37 (−54%), against
    −26% for crowd.js's whole −6% cap and −31% for a lone 12% false start. Now −1.5% / +2% / 5%:
    perfect+packed ≈ the crowd's own cap (−26% vs one opponent, −19% vs another), perfect+typical
    stadium ≈ half (−13% / −8%), ≈0.24 false starts a drive at the top. **Measure drive-level (points per
    drive), never per-play yardage:** per-play also double-counted false starts (a replayed down is not a
    lost one). The button swallows its own pointerdown (the panel advances the drive on touch — same
    lesson as icing.js). Hooks in main.js: `DefenseSim.render` → `TDTwelfth.refresh({ending})` (after
    `dsimEnding` is set), `play(tw)` (`cpuPow × tw.pow`, `inc + tw.incomplete`), `tap()` (take + false
    start before `apply(play())`), `beginGame` → `TDTwelfth.newGame()`.
  - **⚡ v4.20 — THE ONSIDE SCRAMBLE (Round 14, pick ⑦, in main.js `startOnsideScramble`, no save).** The
    onside kick used to be `TDSpecial.rollOnside()` = `Math.random() < 0.22` while everyone stood still —
    the muffed punt again. Now the squib lands ~12 yards out and SQUIRTS 30–70px in ANY direction (a real
    onside bounce), then it is the `'loose'` scramble v4.8/4.9 built (`G.onsideLoose`; `resolveMuff`
    routes to `resolveOnside`): you drive your man, their 3 nearest run at the ball after a 350ms read,
    first there recovers; where it ENDS is where the next possession starts (your ~47 / their ~54, no
    more fixed 45/48). **Geometry is fixed by simulation, so don't nudge one number alone:** 8000 trials →
    reaction 0.25s ≈ 33%, 0.4s ≈ 20% (a typical thumb), 0.6s ≈ 5%; standing still ≈ 0.5% (live: 0/8).
    A superhuman instant bot won 9/12 live, which is the point — it is a skill now. `rollOnside()` stays
    in special.js as the fallback if the offense array is missing. Verified both outcomes flow on: win →
    1st&10 at the recovery spot with all 7 men visible; loss → CPU drive. ⚠️ In a HIDDEN preview pane the
    1100ms `delayedCall` into `'loose'` sometimes doesn't fire inside a harness window (scene time) —
    that is the harness, same as the muff.
  - **🔄 v4.19 — THE PITCH (Round 14, pick ⑥, `src/pitch.js`, no save).** Once your runner has crossed the
    line, a 🔄 PITCH button (right edge, under ⚡; key `P`) and an orange ring appear on the nearest
    teammate who is LEVEL or BEHIND him within 135px and not blocking (a lateral can never go forward).
    The ball flies fast and short (`pitch()` in main.js, state `'pass'`, never sets `G.hasPassed`). Clean
    → he is the runner, +650ms burst. Dropped → **a LIVE BALL**: the v4.8/4.9 muff scramble reused
    (`G.pitchLoose` flag, `'loose'` state, `resolveMuff` routes to `resolvePitchScramble`) — the ball
    squirts PAST him (46–64px, v4.9's lesson), your man is the one you chase, 3 defenders chase it, first
    there wins; you → still live and running, them → turnover at the spot. Drop chance (pure,
    `TDPitch.dropChance`): 5% clean, +≈0.16 with a defender on his hip (<62px), +6% long, −0.6×Sure Hands,
    ×weather fumble mult, capped 45%. ⚠️ Gated to AFTER the line so the button never shows on an
    ordinary dropback (QB+RB are always level). Verified clean + forced-drop + defence-recovers paths.
  - **🧱 v4.18 — THE POCKET (off-board, Max's idea; `src/kick.js`, no save).** *"The field goal is only
    one player attacking you — what if you have a whole pocket, a team trying to block you, and another
    team trying to get you?"* The kick screen had ONE rusher and no blockers. Now five of YOUR blockers
    (your colours, `k_blocker`) stand in front of the kicker and THREE of theirs charge three gaps. Each
    rusher runs to the wall, is HELD by his blocker (they shove), then beats him (blocker falls) and
    sprints for the ball; first man home blocks the kick. Hold time is random per man, so there is no
    single moment to count down to — the red HURRY (`K.rush > 0.6`) now means "somebody just got
    through", ~0.6s before the block. **Tuning kept honest:** the first man through arrives 3.1–5.0s, mean
    3.6 (the old fixed `rushMs` was 3.4; measured over 80 simulated kicks at 3400, after the final
    WALL_AT .52 / DASH_AT .18 tuning), so difficulty and
    🦵 Golden Toe still mean what they meant; a strong 🏟 offense rating (`TDDraft.boost().off`, clamped
    0.92–1.12) holds blocks a bit longer. `K.rush` is still the most dangerous man's progress, so
    `peek()`/HURRY semantics are unchanged; `K.rusher` is still the middle man.
  - **🦵 v4.17 — YOUR OWN KICKER (Round 14, pick ⑤, `src/kicker.js`, save `tdr-kicker`).** In
    🏟 MY TEAM → 📋 ROSTER a new card lets you SIGN a kicker (first one free, a replacement costs 25🪙):
    three prospects each time — 💣 BOMBER (big 🦵 leg, loose 🎯 aim), 🎯 SNIPER (the reverse), ⚖️ STEADY —
    so it is a real choice. 70 is neutral and changes nothing; leg moves the power the kick needs (±10%),
    accuracy moves how fast the aim swings (±25%). Folded into kick.js beside Golden Toe, REAL games only
    (practice drills untouched); his name shows on the kick screen. He keeps his own record (FG, XP,
    longest) via ONE line in main.js `onKickDone`, and grows +1 every 4 makes (long FG → leg, short → aim).
    ⚠️ **DELIBERATE DEVIATION from the chart: he is NOT a ninth entry in `tdr-roster`.** That array is
    8 long and trades/salary/growth/injuries/dynasty index it by SLOTS/OFF_END; a ninth man would touch
    all of them and need a migration. He has no spot during a play, so he has his own key — no existing
    save changes at all (verified: roster still 8). draft.js only gained `TDKicker.cardHTML()` in
    rosterHTML and `render` on the `TDDraft` export. Punts are not counted/affected (punt distance is
    only a banner number in this game — faking an effect there would be dishonest).
  - **👀 v4.16 — PRE-SNAP MOTION (Round 14, pick ④, `src/motion.js`, no save).** Send a receiver
    jogging across the formation and **watch what they do about it**: somebody runs across with him =
    MAN (that defender has him wherever he goes), nobody moves = ZONE (they are guarding grass, and a
    receiver leaving one zone is somebody else's problem). The best part is that the game does not
    have to explain it — you can just look. Measured both ways: **in man the corner travels 163px
    across with him; in zone he moves exactly 0.**
    ⚠️ **AND IT IS WORTH DOING BECAUSE IT BEATS THE BLUFF.** 🗣️ Audibles (v2.5) put a tell on the 🗣️
    button — BLITZ? / MAN? / ZONE? — and **about one look in five is a deliberate lie**. That question
    mark is the entire point of this pick: motion is how a real quarterback finds out which time he is
    being lied to. It calls a new `TDAudible.reveal()`, and from that moment the button and the panel
    stop guessing — MAN? becomes **MAN!** and the panel reads "👀 Motion caught them in". **Caught
    live on a real disguise in testing: the button said BLITZ?, the defence was actually in man, and
    motion turned it into MAN!** `reveal()` returned the truth in 400/400 rolls.
    **The price:** 4 seconds off ⏳ the play clock (a new `TDPlayClock.spend`, which can take you into
    the red but never past zero — the foul is still decided by the ordinary tick on the ordinary
    rules), one motion a down, and ⏰ the no-huddle hides the button outright because there is no time
    to look. Its own side button under ⏱️ SPIKE rather than a fifth chip in `#ingame-ctrls`; at
    375×812 it sits y437–487, six pixels under the spike button and 107 clear of the D-pad.
    ⚠️ **IT REALLY MOVES HIM, SO HIS SNAP SPOT IS RE-RECORDED** — `sideOf()` reads `startX` to decide
    which way a route mirrors, so without that he runs his route toward a sideline he is no longer on.
    Exactly the trap 🧑‍🤝‍🧑 personnel.js hit in v4.10. A snap mid-jog stops him where he stands and
    records THAT spot (478 → cut at 451 → `startX` 451).
    ⚠️ **AND THE NON-OBVIOUS WIRING: audible.js only rewrites its button label inside `sync()`**, which
    main.js calls when a play is set up or snapped — neither of which is "a man just finished going in
    motion". Without motion.js calling it, the answer you paid four seconds for sits unwritten until
    the next snap, which is far too late to use. **A getter changing is not the same as the screen
    changing; find out who repaints it.**

  - **🔥 v4.15 — THE HOT HAND (Round 14, pick ③, `src/hothand.js`, no save).** Some days one player
    cannot be stopped, and the game had no idea who was having a good day.
    ⚠️ **THE ONE THING IT MUST NOT BE IS 🔥 MOMENTUM (v4.1)**, and the difference fits on a line:
    **momentum is the TEAM and any good play feeds it** — a sack, a takeaway, a stop by a defence you
    never see — **while the hot hand is ONE MAN and only his OWN touches feed it.** Proven in both
    directions: a defensive takeaway moves the team meter **0 → 26 and leaves every player's heat at
    exactly 0**, and one receiver catching three in a row takes **him** to 66 while moving the team
    meter **not at all**. They can point opposite ways, which is the point — a team can be reeling
    while one man is having the game of his life, and that is usually why the game is still close.
    ⚠️ **KEYED TO THE MAN, NOT THE SHIRT.** 🧑‍🤝‍🧑 Personnel (v4.10) can change who is standing in a
    spot mid-drive, so heat is stored against the same key 📊 the stat book uses. Verified: a hot
    receiver reads 66, the tight end runs on **cold at 0**, earns his own 22, and the receiver returns
    with his streak intact. Heat on a SPOT would have handed a substitute somebody else's good day.
    ⚠️ **ITS OWN FLOATING FLAME, NOT THE NAME LABEL.** Two files already write those labels — main.js
    sets them up and personnel.js rewrites them at every line-up — so a 🔥 appended there would be
    wiped by the next substitution, or would survive over a man who had gone cold. One Phaser text
    object, created once, following the hottest man at +13/−20 and hidden the moment nobody qualifies.
    **Deliberately small, because the flame is doing most of the work:** +5 points of catch and +3%
    speed at full heat, fading in from the threshold rather than snapping on — measured live, the
    carrier runs 204 → 210 px/s. Heat bleeds 9 every play, so four quiet plays put him out; it is a
    record of what you have done LATELY, which is the only kind of hot that means anything. Nobody hot
    returns exactly 0 and ×1, so a game where nobody gets going is the old game untouched.
    🧪 **A measurement that measured nothing, again:** the first speed check read 0 px/s both hot and
    cold, because the play was not live and nothing was driving the carrier. Same family as the v4.12
    tick count and the v4.10 goal-line trials — **check that the thing you are measuring is actually
    running before you believe the number.**

  - **🧊 v4.14 — ICE THE KICKER (Round 14, pick ②, `src/icing.js`, no save).** ⚠️ **THE PICK HIT A WALL
    ON ITS FIRST LINE: THERE WAS NOTHING TO ICE.** `cpuDriveEnd('fieldgoal')` simply awarded three
    points, so **every field goal the computer had ever attempted, from any distance, went in** — the
    only kick in the game that could not miss (their extra points have always been 94%, and their
    two-point tries could always fail). Nobody decided that; it was just never revisited. So the first
    half of this pick is honest kicking:
    **20 yds 97% · 30 yds 86% · 40 yds 76% · 50 yds 65% · 55 (the limit) 60%**, which across every
    distance they actually kick from is **77%** — roughly one in four now misses, where it used to be
    none in any. A miss is spotted where it was taken, so you take over there rather than fielding a
    kickoff, which is a better prize than the automatic three points ever were.
    ⚠️ **AND THE ICING ITSELF IS SMALLER THAN YOU THINK, ON PURPOSE.** In real football the evidence
    for icing is thin — kickers make about the same share either way, and the practice swing may even
    help. A game that turned it into a 30% swing would be teaching something false, so it is **6 points
    of percentage** and the panel says so out loud. The lesson is not "icing works", it is "it is a
    small edge that costs a timeout, so spend it when the kick actually matters" — and the card
    refuses to recommend itself from 25 yards, anywhere in the first half, or when you are more than
    eight ahead late.
    ⚠️ **THE BUTTON HAD TO SWALLOW ITS OWN TAP.** It lives inside the 🛡 defense panel, and that whole
    panel advances the drive when you touch it — without `stopPropagation` you would pay for the
    timeout AND watch the kick sail through on the same tap. Verified on a real thumb-style event: the
    timeout is spent, the score is unchanged, and the kick is still pending on the very next frame.
    ⚠️ **AND THE FIRST DRAFT OF THIS FILE'S OWN COMMENT WAS WRONG** — it printed 92/82/71 because it
    described a formula that had already been changed, and the 0.66 floor made every kick from 49 to
    55 yards identical, so a 55-yarder was no braver than a 49-yarder. Both fixed; the numbers above
    are the measured ones. **Same family as the v4.10 comment bug: check the comment against the code,
    not against the intention.**

  - **🎯 v4.13 — THE TWO-POINT CHART (Round 14, pick ①, `src/twopoint.js`, no save).** The ①/② panel
    has offered the choice since v1.x and never said a word about it. Real coaches do not guess here;
    they carry a laminated card and read it while the crowd is still cheering. **The whole idea in one
    sentence: LAND ON A NUMBER THAT MAKES THEM NEED AN EXTRA SCORE.** Up 5, a touchdown beats you — go
    for two and their touchdown only TIES. Down 10, a touchdown and a two still leaves you short — go
    for two and it ties. Every line on the card is that same thought, which is why the *reason* is the
    feature and the recommendation is just the headline.
    ⚠️ **ADVICE, NEVER AUTOPILOT** — it rings a button and never presses one, the same rule 🧮 the
    Fourth-Down Helper (v3.1) lives by, and going for two when the card says kick is allowed to be the
    best moment of your game. `advise()` is pure, so all 30 scores were checked without playing a down:
    **go at −10, −5, −2, +1, +5, +12; kick at the other 24.**
    ⚠️ **AND THE CARD IS NOT ALWAYS RIGHT, SO IT SAYS SO.** Two late-game overrides beat it: tied with
    20 seconds left → take the point and the lead (a chart is a plan for the rest of the game, and
    sometimes there is no rest of the game), and down 1 with 20 seconds left → two WINS it now. Early
    in a game it volunteers that the kick is not a mistake, because with three quarters left it isn't.
    Verified live through the real `showPATChoice` hook with the right button ringed, and at 375×812
    with the wordiest line on the card: the stack runs 244→568 of 812 with no sideways scroll.

  - **🏁 Round 13 — "The Game Day Board" (drawn 2026-09-17, right after Round 12 swept).** Artifact
    `50618cb0-d796-44a4-96cc-c729da1a2878`. ⚠️ **Max reversed the stop order again** — "if it's swept,
    then build a new board, upload it, and start working on it" — so the autopilot is RUNNING again.
    **Theme: game day itself** — the hour before kickoff and the moments between whistles. Order:
    ①🪙 Coin Toss **v4.3 ✅** · ②👕 Home & Away Jerseys **v4.4 ✅** · ③🙋 Punt Returns & the MUFFED PUNT **v4.5 ✅** (finished in **v4.8** — see below) ·
    ④⏳ The Play Clock **v4.6 ✅** · ⑤🔇 Silent Count **v4.7 ✅** · ⑥🧑‍🤝‍🧑 Personnel Packages **v4.10 ✅** · ⑦📈 Win Probability **v4.11 ✅** ·
    ⑧😮‍💨 The Gas Tank **v4.12 ✅** — **🎉 ROUND 13 SWEPT 8/8 (2026-09-25).** ⚠️ **The grep check killed two ideas**: blocked kicks (v1.28 already gives the
    kick game a rusher who can block one) and kick returns (`startKickoff`/`controlReturner` have
    existed for ages — which is exactly what makes the PUNT return a clean gap). ⚠️ **⑤ depends on ②
    and ④** — it needs to know you are on the road and needs a snap count to be silent about.
  - **😮‍💨 v4.12 — THE GAS TANK (Round 13, pick ⑧ — THE LAST, `src/gastank.js`, no save).** Your
    runner used to be exactly as fast on his fortieth carry as his first.
    ⚠️ **RANKED LAST BECAUSE IT TOUCHES SPEED, AND SPEED IS WHAT EVERYTHING ELSE ALREADY TOUCHES** —
    👟 cleats, 🎡 the spin, ⚡ power-ups, 🎓 the plan, 🎓 staff, 🧑‍🤝‍🧑 chemistry, 🎲 house rules, 🌈 ball
    skins and ⭐ traits. It folds in at the SAME single place they do (`runSpeed` → `TDShop.speedMult`)
    rather than inventing a ninth path, and a full tank returns **exactly 1**.
    ⚠️ **THE SAFE SIZE OF THE PENALTY WAS A MEASUREMENT, NOT A FEELING: you run at 205 and a defender
    CHASING you runs at 194.** The whole cushion is ELEVEN pixels a second, so the obvious "10% when
    tired" would have ended every long run with you being reeled in from behind — which does not read
    as tired, it reads as broken. An empty tank costs **6%** (205 → 192.7): the cushion shrinks to
    nothing without ever being taken away. **When a number can break the feel of the game, derive it
    from the speeds that are already there.**
    **Two kinds of tired, because the chart promised both.** 🏃 A LONG RUN empties it (measured
    **13.1/s** on a real sprint: 94 → 22 over 5.5 seconds; the bar appears at 74 and goes red at 28).
    🕐 A LONG DRIVE wears you down too — each snap lowers the **ceiling** the huddle can refill you
    to (−4, floor 68), measured walking 96·92·88·84·80·76·72·68 and then HOLDING, and resetting to
    100 the moment the ball changes hands. ⏰ The no-huddle refills at **0.39×** (28.5/s → 11.0/s),
    which is the honest cost the hurry-up never had — it was pure upside before this. ⏱ A timeout or
    the end of a quarter gives everything back, which is now **the timeout button's third job**.
    ⚠️ **A DEAD BRANCH, CAUGHT ONLY BECAUSE THE TICK WAS COUNTED.** "If the state is `qbreak`, refill"
    got **zero ticks** — `updateHUD` does not run while a break screen is up, so the rule was code
    that looked like a rule. The rest now lives in `startBreak`, where the break actually happens.
    **A staged test that never ran also reported a perfect result** (a ceiling that never moved, in a
    state where nothing ticks) — count the ticks before believing the measurement.

  - **📈 v4.11 — WIN PROBABILITY (Round 13, pick ⑦, `src/winprob.js`, no save).** The broadcast
    number, and 🔥 Momentum's opposite: momentum is what you have DONE, this is what is LEFT.
    **⚠️ THE WARNING ON THE CHART WAS THE FEATURE** — *"a number that flatters you is worse than no
    number"* — so nothing in it is invented. It thinks with **the league's own engine** (season.js:
    42% of drives score, 62% of those are touchdowns) and **adds up every way the rest of the game
    can go, drive by drive, exactly**.
    ⚠️ **THE FIRST CUT USED A BELL CURVE AND IT WAS NOT HONEST ENOUGH.** Football scores are lumpy —
    0, 3 or 7 — and with one drive left "expected margin, give or take" is nonsense: either they
    score or they don't. An exact convolution costs a few thousand sums, only runs when the situation
    changes, and makes symmetry **exact to 0** instead of approximately right.
    ⚠️ **ONE CONSTANT IS MEASURED, NOT BORROWED, AND IT MATTERED MORE THAN THE MATHS.** The league
    assumes six drives a side = a drive every 50 seconds. A drive you actually PLAY takes **83
    seconds** (timed over real possessions with an in-page autopilot), because a single run costs 32
    seconds of clock. So a game holds about **seven** drives, not twelve — the difference between
    calling a one-score fourth quarter a coin flip and telling you to hurry. The split is deliberate:
    **the clock is mechanical and was measured; how often a drive scores depends on how good you
    are, and there the league's own 42% is the fairest assumption available.**
    ⚠️ **AND NOBODY KNOWS HOW MANY DRIVES ARE LEFT, SO IT DOESN'T PRETEND TO.** Drives ran 23–139
    seconds, so ten minutes might hold six possessions or nine. Averaging over that uncertainty
    **cut the worst calibration error from 3.7 points to 1.5** — the model had been surer than it had
    any right to be. It also killed a rounding artefact that made the number JUMP as the clock slid
    past a boundary (2 drives left at 0:41, 1 at 0:39); the biggest one-second move with nothing
    happening is now **0.41%**.
    📐 **Calibration, 20,000 simulated games / 160,000 predictions:** every band within **1.5 points**
    (60–70% says 65.2%, really won 63.7%). Possession is worth 55/45 at kickoff and 99/87 up seven
    with a minute left. **Three refusals:** never 0% while the clock runs (clamped 1–99% — telling a
    nine-year-old he cannot win with a minute left is unkind *and* untrue); **never speaks** (v2.8 was
    spent emptying a full announcer bar, so a swing flashes on the number instead — count the voices
    already talking); and never lurches without football happening.
    ⚠️ **`style.display = ''` DOES NOT SHOW AN ELEMENT** whose stylesheet says `display:none` — it
    hands it back to the stylesheet. The row rendered its text, reported 0×0, and looked for all the
    world like a CSS bug. 375×812: the row is 54px at x12–66, the buttons start at **x84**, and ⏳ the
    play clock ends at y121 against this row's y124 — the same collision the play clock documented,
    measured rather than assumed. Afterwards it draws 🎢 "How the game was won" in the 📊 Box Score.

  - **🧑‍🤝‍🧑 v4.10 — PERSONNEL PACKAGES (Round 13, pick ⑥, `src/personnel.js`, no save).** The first
    HARD one on the board, and the one the two previous sessions kept tripping over: it was built as
    modules on a branch on 2026-09-21, parked unwired because another session owned `main.js`, and
    only wired up now. Rebased onto v4.9 clean, then finished, verified and squashed to one commit.
    **What it is:** the game has always put the same seven men on the field for every snap of every
    game — a QB, a back, two receivers, three linemen. 🧩 Formations move those seven AROUND; this
    changes WHICH men are out there. ⚖️ **REGULAR** is the game exactly as it was (every question
    `main.js` asks answers "no change", so the default play is byte-for-byte the old one). 🙌 **3 WIDE**
    sits your back down and brings the 🏥 bench receiver on in the slot. 🧱 **HEAVY** sits receiver #2
    down and plays your **TIGHT END** — roster slot 4, who has existed since your first draft and had
    **never taken a snap**, because the field only had room for seven and none of those seven was his.
    **The prices are real and they are the point:** 3 WIDE has nobody to hand to (`canHandOff` refuses),
    🛡 MAX PROTECT quietly plays as ⚖️ BALANCED because its tighter pocket came from that fourth
    blocker, and an empty backfield draws more pressure. HEAVY loses your second receiver — the tight
    end is a step slower and doesn't shake himself open — and pays you back on the ground.
  - **⚠️ A SUBSTITUTE HAS TO BE A REAL MAN EVERYWHERE THE GAME KEEPS SCORE, or the promise is a lie.**
    Four files each ask `TDPersonnel.subAt(spot)` — "is somebody different standing here?" — and get
    `null` on ⚖️ REGULAR, which is what keeps the default untouched: ⭐ `traits.js` runs HIS trait
    (verified: a SPEEDSTER sub moves `speedFor(3)` 1.02 → 1.10, a BRUISER moves `stiffFor(3)` 0 → 0.18),
    📊 `gamestats.js` gives him his own box-score line and lets him win ⭐ Player of the Game (**the
    bench receiver won it in testing**), and 🌟 `nicknames.js` shouts his name ("THE FRIDGE FINDS THE
    END ZONE!"). ⚠️ **Nothing is written to your saved roster.** 🏥 injuries.js really does swap a
    stand-in into a slot because an injury lasts games; a personnel change lasts a few plays, and
    saving it every down would leave your back on the bench for good if the game closed mid-drive.
  - **⚠️ `place` AND `steer` WERE MAIN.JS-ONLY, AND personnel.js CALLS BOTH.** Lining a substitute up
    (`place`) and walking the tight end to his block (`steer`) threw `TypeError` on the very first
    snap. They are on the `__td` bridge now. **`__td` is not just a debug handle — it is the bridge
    every add-on drives the field through**, so a helper an add-on calls has to be listed there.
  - **📐 MEASURED, NOT HOPED (real loop, medium, the harness's own game).** The pile: **6/6** QB sneaks
    out of 🧱 HEAVY pushed **+1.5 yds** (`-1.5 → 0.0` every time), **0/6** out of ⚖️ REGULAR. Stopped
    **0.8 yds short** of the goal → pushed in for **six points**; **2.2 short** → still short; the same
    sneak out of REGULAR is marked where he fell. Blitz rate over 600 play calls: **27.2% ⚖️ → 38.2% 🙌
    → 29.8% 🧱**. The 💡 nudge speaks **once** a game ("💡 3rd & 9: try 🙌 3 WIDE in 🗣️") and is silent
    the second time. A possession change puts back **both** the package and the name tags.
    ⚠️ **AND ONE CLAIM DID NOT SURVIVE THE MEASUREMENT.** The module's comment promised *"from the 2,
    that step is a touchdown."* It isn't: a straight-ahead sneak is stopped ~1.5 yds **behind** the
    line, so the push only restores the line — from the 2 it scores **0/6**. The push scores when you
    are stopped within a yard and a half of the goal, which is a different and smaller promise. The
    comment now says what was measured. **A comment that overstates is a bug with a longer fuse:
    nobody tests it, and Max reads these.**
  - **🧪 TWO HARNESS TRAPS, BOTH OF WHICH GAVE CONFIDENT WRONG ANSWERS FIRST.** ① **`choose()` is
    refused unless `G.state === 'presnap'`** — a staged test that flips packages after setting
    `state = 'live'` silently keeps the FIRST package for every later case, which made ⚖️ REGULAR look
    like it pushed the pile. Reset the state before every switch. ② **10 goal-line trials came back
    identical (`spot: 90`, both packages) because the game had slipped into `qbreak`** and no play ever
    snapped. ⚠️ **ASSERT THE PLAY ACTUALLY WENT LIVE** (`live`/`handed` flags) — a trial that quietly
    does nothing reports as cleanly as one that works. Also: a scripted runner who takes the hand-off
    standing still is tackled at his spawn spot for **-8 yds**; hold the D-pad from the hand-off on.

  - **🏃 v4.9 — …AND NOW THE BALL SQUIRTS PAST YOU, SO YOU REALLY HAVE TO RUN (`main.js` only).**
    ⚠️ **v4.8 MADE THE RACE REAL, BUT MOST OF THE TIME NOBODY RAN.** It still dropped the ball anywhere
    in an 80×60 box centred **on** the returner — and **43% of that box is inside `RECOVER_DIST`**
    (26px). On those landings `updateLooseBall` found him already standing on it on its very first
    frame, and the "scramble" lasted zero frames. Measured on the REAL punt, driven by the REAL game
    loop, with nobody touching anything: **recovered 5 times in 7, all 5 instant** (landed 6–25px away).
    v4.8's own notes said *"stand still and they take it"* — true only in its test, which placed the
    ball by hand with the nearest gunner 212px away. In a real punt the gunners start 70–95px away.
    **The fix:** the ball keeps going the way a real muff does. The punt was coming down the screen at
    you, so it pops out **past** you with that momentum — a 25°–155° fan toward your own goal line,
    away from the gunners — and always at least `MUFF_MIN` = `RECOVER_DIST + 20` = 46px (max 64, ~6
    yards). ⚠️ **Not a random direction, on purpose:** a ball squirting upfield lands between the
    gunners, and a race you lose before a nine-year-old can move a thumb is a coin flip with extra
    steps — the exact thing this feature exists to remove.
    **Swept over every landing spot (2,489 per difficulty), gunner starts taken from
    `startPuntReturn`:** never touch → **0 recoveries on easy, medium AND hard**; start pushing within
    **0.73s (easy) / 0.69s (medium) / 0.67s (hard)** of "MUFFED IT!!!" → you win it on ANY landing
    (typical landing: 0.91 / 0.86 / 0.83s). A kid reacting to the banner (~0.3–0.5s) always gets it
    back; one who daydreams loses it. **The real-loop trials agree with the model to ~30ms** (medium:
    300 / 700 / 850ms reactions all won, 1000ms lost, never-touch lost 3/3). The ordinary FUMBLE
    bounce (~line 1609) is deliberately untouched — it isn't part of Max's request.
  - **🧪 THREE MORE HARNESS TRAPS, ALL FOUND WHILE CHECKING THIS.** ① **When the preview pane is
    VISIBLE, Phaser's REAL loop runs** (`loop.frame` advances on its own at 60fps) — and `_verify.js`'s
    `RUN` steps the scene AGAIN on top of it, so timers, tweens and physics all run ~2× fast. The
    harness assumes a hidden pane. **When visible, don't pump: just wait on `requestAnimationFrame`
    and let the real loop drive** — that is also simply the most faithful test there is. ② **Stepping
    the scene on SYNTHETIC time freezes every tween** (3.87's TweenManager keys off the real loop), so a
    punt flight never lands. ③ **The pane flips between visible and hidden on its own**, which pauses
    the real loop mid-trial and silently corrupts wall-clock reaction timing — one "win" came out of
    exactly that. When the pane can't be trusted, **finish with an analytic sweep of the real geometry**
    and use the measured trials as the check on the model, not as the whole answer.

  - **🏃 v4.8 — THE MUFF IS NOW A REAL SCRAMBLE (finishes Round 13 pick ③, `main.js` only).**
    ⚠️ **THIS WAS MAX'S OWN REQUEST AND IT HAD BEEN HALF-BUILT FOR THREE VERSIONS.** He asked for it
    on 2026-09-17: *"can you make it so you can actually miss the punt? Or you can catch it but you
    drop it, **and you have to run for it and get the ball back**?"* v4.5 built the miss and the drop
    beautifully — and then settled the loose ball with `Math.random() < OFF_RECOVER_CHANCE` while
    every player stood frozen. The file's own comments called it "a **LIVE BALL**"; it wasn't one.
    The chart showed ③ as ✅ the whole time, which is exactly how a half-built idea disappears.
  - **🏃 WHAT IT DOES NOW.** The bounce lands (480ms), then the game enters a new `'loose'` state:
    you drive your returner with the D-pad, the **three** nearest gunners run at the BALL rather than
    at you, and the first man within `RECOVER_DIST` (26px) falls on it. ⚠️ **There is no randomness
    left in the path at all** — a muff was already the unluckiest moment in the game, and deciding
    the recovery with a second coin flip on top made it something that happened to you *twice*. Now
    it is a race you win by getting there. ⚠️ Only 3 of the 7 chase: all seven converging is both
    hopeless and unreadable on a phone. ⚠️ It cannot hang — after `LOOSE_MS` (4.2s) the pile goes to
    whoever is **actually closest**, which is the same question answered early, not a dice roll.
  - **🐛 THE BUG WAS IN MY TEST, AND IT PASSED CONVINCINGLY BEFORE IT WAS RIGHT.** Staging a loose
    ball by hand, I set the positions and the state but forgot `ballFollow = false` — which the real
    `muffThePunt` does. So `updateBall()` glued the ball **to my own player** every frame: the
    "race" was the ball chasing me, I won it from 170px away without pressing anything, and both
    scenarios reported `byYou: true`. ⚠️ **A staged state must reproduce EVERY flag the real entry
    point sets, not just the interesting ones.** With `ballFollow` fixed: run for it and you recover
    at 24px while the nearest gunner is still 212px away; stand still and they take it.
  - **🧪 TWO HARNESS TRAPS COST MORE TIME THAN THE FEATURE.** (1) A **stale `delayedCall`** from a
    previous scenario (`delayedCall(1500, startCpuDrive)`) fired during the next test and dragged the
    game into `dsim` — a clean reload per scenario is not optional. (2) `G.scene.time.now` read
    13652 right after the call while `update()` was being handed `time=50478`, so a deadline computed
    from the wrong clock can expire instantly. Verified the right way by **counting frames inside
    `updateLooseBall`**: 51 live frames with `expired=false`, then a real resolution.

  - **🔇 v4.7 — THE SILENT COUNT (Round 13, pick ⑤, `src/silent.js`, no save).** The pick the last
    three were building towards: 📣 the crowd (v3.0), 👕 home-and-away (v4.4) and ⏳ the play clock
    (v4.6) all meet here. ⚠️ **CROWD NOISE HAD ONLY EVER POINTED ONE WAY** — crowd.js tilts THEIR
    offense and hands them a flat +3% on the road, but nothing in eleven rounds ever made noise cost
    YOU anything at the line, which is the one thing a hostile crowd is actually famous for.
    **On the road the noise takes two things:** ⏳ **TIME** — the play clock is **11 seconds instead
    of 15**, because the call takes longer to get in. *This is the half you feel every down, and it is
    what makes the other half bite:* a shorter clock means you reach the red more often, and the red
    is the only place a false start lives, so the two compound with no third effect bolted on.
    🏃 **CALM** — the false-start chance **doubles**.
    **🔇 THE SILENT COUNT is the answer:** snap on a look, not a call. Chance drops to **0.45× —
    below even the home rate**, because a line watching the ball genuinely is the calmest a line ever
    gets. ⚠️ **THE COST IS A PASSING COST ONLY, and that is worth knowing before tuning it.** It rides
    on main.js's `ppRush()`, which `updateDefense` reads **inside the `qbHasBall` branch** — the moment
    the ball is handed off or thrown, everyone switches to PURSUE_SPEED and the number stops applying.
    So going silent makes your POCKET worse and does nothing to a running play. Narrower than the real
    football version, but it is the honest description of what the code does, and it makes the trade
    cleaner: **silent is cheapest on the downs you were going to run anyway.**
    ⚠️ **"SPICIER, NEVER UNFAIR" IS HELD IN CODE, NOT BY PICKING NICE NUMBERS.** `playclock.fullSecs()`
    CLAMPS whatever silent.js asks for to at least `DANGER_AT + 5`, so there are **always five seconds
    in which a snap is completely safe**. That floor lives in playclock.js ON PURPOSE — a number wrong
    in silent.js cannot reach through and make the road unfair. Swept with 0/1/3/9/11/15/99/−4/NaN:
    every one lands in [9, 15].
    ⚠️ **`chanceAt()` STAYED PURE.** v4.6 left it as a pure function of one argument specifically so
    this pick would be small; everything situational multiplies on in the new `liveChance()`. That is
    why ⑤ cost playclock.js five lines.
    **Where the switch lives:** a row in the 🗣️ AUDIBLE panel beside 🛡 pass protection — `#sc-row`,
    a **sibling** of `#aud-body` (audible.js rewrites that body's innerHTML every render; protect.js
    learned this in v4.2). `#ingame-ctrls` is full at four buttons and ⏳ the play clock already had to
    shorten its own label to fit beside them, so there is no room up there at all. ⚠️ **And opening
    that panel PAUSES the play clock**, which is why it is a safe place to put a decision.
    ⚠️ **IT SAYS ONE SENTENCE, ONCE A GAME** (the first road line of scrimmage points at the 🗣️
    button). A feature buried in a panel a nine-year-old has to go looking for is a feature nobody
    finds. crowd.js says nothing because it happens every down; this happens once.
    **Verified:** every getter exactly neutral at home (`noiseMult` 1, `clockSecs(15)` 15, `rushMult`
    1, the row renders to empty, and `set(true)` is refused outright) so a home game plays precisely
    as it did before the file existed; road-shouting 0.300 > home 0.150 > road-silent 0.068 at 2.0s;
    the clock reads 11 on three consecutive road downs and the call is sticky across them; the row
    renders two ≥40px taps that do not run a play; the panel with BOTH rows fits 375×812 at 353×676
    with 68px to spare; 0 console errors.
  - **⏳ v4.6 — THE PLAY CLOCK (Round 13, pick ④, `src/playclock.js`, no save).** ⚠️ **THESE ARE THE
    TWO PENALTIES v3.9 DELIBERATELY LEFT OUT.** 🟨 `penalty.js` hooks `endPlay` and judges plays that
    actually RAN, so it could never call the two fouls that happen in the silence BEFORE the snap:
    ⏳ delay of game and 🏃 false start. This is that missing half of the rulebook, and it hooks the one
    place penalty.js cannot reach — the `presnap` branch of `update()`. They can never collide:
    penalty.js parks a play that has ENDED, this parks one that has not STARTED, so unlike 🟨 vs
    🚩 the Coach's Challenge no sequencing was needed.
    **The clock is 15 REAL seconds** (the game clock doesn't run between plays — `advanceClock` only
    fires when a play ends) and it **PAUSES whenever any `.ov` panel is open, during 🎓 the tour, and
    in a hidden tab**. That pause is not a courtesy, it is the feature: opening 🗣️ AUDIBLES to read
    four play descriptions is not dawdling, and a play clock that punished you for using the rest of
    the game would be a bug wearing a rulebook.
    ⚠️ **A FALSE START IS ONLY POSSIBLE IN THE LAST 4 SECONDS**, rising from 0 at 4.0s to 30% at 0.0s.
    That shape IS the balance: if it could happen on any snap the lesson would be "snap immediately",
    which would quietly delete 🗣️ audibles, 🧩 formations, 🎩 tricks and 🛡 protection — four features
    that live in exactly the seconds it would be telling you to skip. **Eleven of the fifteen seconds
    are completely safe.** Brakes in the penalty.js spirit: never on 4th down (the heartbreak rule),
    never two in a row, never on your first snap of a game, at most two a game.
    ⚠️ **AND IT GIVES ⏱ TIMEOUT A REASON TO EXIST AT THE LINE** for the first time since v1.7 — a
    timeout buys a fresh play clock, which is precisely why real coaches burn one there.
    ⚠️ **A DELAY NEVER COSTS THE DOWN** (5 yards, replay it — the real rule), half-the-distance is
    honoured, and **two delays in a row with nobody there PARKS the clock** rather than walking the
    team backwards forever on an iPad left on the sofa.
    **TWO BUGS FOUND IN VERIFICATION.** ① **THE TIE FRAME.** The first cut ticked the clock before
    reading the hike, so pressing HIKE on the exact frame it expired still gave you a delay of game —
    you beat the clock and were penalised for it. The tap is read first now and **every tie goes to
    the player**; a snap that got away before zero is a legal snap. ② **A 375px COLLISION.** Under
    430px `#ingame-ctrls` drops to y104 with its buttons starting at x84, and "⏳ 14 PLAY CLOCK" is
    103px wide — it ran straight under ⏱ TIMEOUT. That is the v1.44/45 status-bar pain exactly. The
    words now drop under 430px and the ⏳ hourglass carries the meaning alone (41px, 31px of daylight).
    ⚠️ **AND THE STALE-CACHE TRAP BIT AGAIN, EXACTLY AS IN v4.3.** The tie-frame fix tested as still
    broken for three rounds because the browser was serving a CACHED `index.html` whose script tags
    still said `?v=160` — the fix was on disk and not on the page. **Bumping `?v=` does not help if the
    HTML itself is cached: load `index.html?cb=<something new>` to force it.** Checking
    `document.querySelector('script[src*="main.js"]').getAttribute('src')` is the two-second way to
    know which build you are actually testing, and it should be the FIRST thing checked when a fix
    "doesn't work".
    ⚠️ **AND `document.hidden` IS TRUE IN THE PREVIEW PANE** even at 1280px with real rects — so the
    clock correctly refused to run at all, which read exactly like a dead feature. Patch it with
    `Object.defineProperty(document,'hidden',{get:()=>false})` to simulate a foregrounded tab.
    **Verified:** 24 pure-rule assertions (the chance curve is 0 outside the danger window and rises
    monotonically inside it; a 1..99 sweep proves a pre-snap penalty can never reach yard 0, so it can
    never hand them a safety; the down never advances); the clock drains at real time and freezes for
    both pre-snap panels; delay of game lands the exact spot/down/marker with the **game clock
    untouched**; the false start fires with the ball never snapped and all six brakes hold; the
    cooldown and the per-game cap hold; the walk-away park works and you can still just play from it;
    80 modules on one cache-buster, 56 overlays all fitting portrait, no sideways scroll, 0 console
    errors.
    🔇 **WHAT PICK ⑤ WANTS FROM THIS FILE:** `chanceAt()` is a pure function of one argument on
    purpose — the Silent Count multiplies it by road noise and divides it back down in exchange for a
    slower start. That is deliberately a small change.
  - **🙋 v4.5 — PUNT RETURNS & THE MUFFED PUNT (Round 13, pick ③, `src/puntreturn.js`, no save).**
    ⚠️ **UNTIL NOW A PUNT WAS A KICKOFF.** When they punted, `takeYourBall()` called `startKickoff()` —
    same deep boot, same wall of coverage, same "RETURN IT!". A punt differs in three ways that all
    matter and are all now real: **it is shorter** (fielded at your own 26–48, not your own 8, so the
    return starts with real field position and less room), **the gunners are already there** (two
    sprinted down while it hung; the rest are still coming), and therefore **you may say no** — 🙋
    FAIR CATCH ends it the instant you touch it.
  - **🙋 THE FAIR CATCH IS ONLY A DECISION BECAUSE OF THE MUFF, AND VICE VERSA.** Catch it with a
    gunner on top of you and you can drop it — and a muffed punt is a **LIVE BALL** either team can
    fall on. *Free yards, or the chance of handing them the ball.* ⚠️ Build one without the other and
    you have built nothing: a fair catch with no risk to avoid is just a worse return, and a muff with
    no fair catch is bad luck happening *to* you. The dials, all measured: **a muff is never random**
    (`muffChance()` is 0 beyond 95px — caught in space you will never drop it, and it is monotonic, so
    closer is never safer), **a fair catch is 100% safe by construction** (`catchThePunt` returns on
    `G.puntFair` *before* the muff check exists), **a muff is not an automatic turnover** (the same
    `OFF_RECOVER_CHANCE` your fumbles use), and the ceiling is **34%** even on your chest.
  - **🙋 IT REUSES THE `kickoff` STATE ON PURPOSE**, so `controlReturner`, `updateKickoffCoverage`,
    `checkKickoffTackle` and the replay recorder all work here untouched; `G.puntPlay` is the only
    thing that tells the two apart. ⚠️ `#btn-faircatch` must **not** inherit
    `body.returning { display:none }` the way the pre-snap buttons do — a punt return *is* a return,
    so that rule would hide the button at the only moment it is meant to exist.
  - **🐛 THE BUG I WROTE AND CAUGHT BEFORE SHIPPING:** `startPuntReturn()` calls `startKickoff()` for
    the setup it needs — but `startKickoff` also fires **its own ball tween**, which landed underneath
    the punt, set `koLive` early and shouted "RETURN IT!" over a ball still in the air. `startKickoff`
    now takes an explicit **`asPunt`** flag that skips the kick itself. ⚠️ Reusing a function for its
    side effects means auditing *all* of them, not just the ones you wanted.
  - **⚠️ THERE ARE NOW **TWO** CARDS BETWEEN THE MENU AND THE KICKOFF, AND IT LOOKS EXACTLY LIKE A
    HANG.** `beginGame` holds the game behind `TDScout.pregame(…, afterScout)` → `TDToss.pregame(
    openingPlay)` → kickoff. Tapping only 🏈 LET'S PLAY hands off to the **coin toss**, which holds it
    again, so the state sits on `'menu'`. I spent a while treating this as a v4.5 regression before
    proving `startKickoff()` itself was fine and finding the second gate. ⚠️ **`#toss-panel` is NOT a
    `.ov`**, so an overlay sweep does not see it either — which is what made it invisible to the
    check. `_verify.js`'s `clearGates()` now walks BOTH gates and `finishGates()` closes the toss.

  - **👕 v4.4 — HOME & AWAY JERSEYS (Round 13, pick ②, `src/homeaway.js`, no save).** ⚠️ **MAX'S OWN
    IDEA**, asked for mid-Round-12 and parked when full screen jumped the queue: *"wear different
    jerseys depending on which game it is, and the jerseys should matter."* The second half of that
    sentence is the point — a white shirt that only looks different is a costume.
  - **👕 THE GAME ALREADY KNEW WHO WAS HOME AND WAS THROWING IT AWAY.** `divisionRoundRobin` builds
    the second half of the season by flipping every pairing (`[a,b]` → `[b,a]`), so the FIRST team in
    a pair has always been the home team — and the schedule screen has said "(division rivals, home &
    away)" in its caption this whole time. But `pairFor()` only answered "who do I play?", looping
    over both slots and returning the other one, which dropped the order on the floor. A new
    `homeAway()` reads it. **Verified on a real season: 3 home, 3 away, weeks 4–6 the exact mirror of
    1–3, same opponent each time (LAR/NYG/BUF → LAR/NYG/BUF).** The schedule chips now say `@`.
  - **👕 ON THE ROAD:** white jersey (helmet stays YOUR colour so you never lose track of who you
    are), **no 📣 home crowd** — those are your seats, your streak, your stadium, and none of them
    travelled — and a **hostile crowd instead: +3% to their offense**. ⚠️ Deliberately HALF the home
    ceiling of 6%: the road should be a headwind you can feel, not a tax. A kid losing away should
    lose to the other team, not to a multiplier. ⚠️ Season games only — a quick game, a 👑 boss game
    and the 🏆 playoffs are all HOME, so everything tuned before this file needs no re-tuning.
  - **🐛 THE BUG: THE KIT COLOURS ARE INTS, NOT CSS STRINGS.** `AWAY_JERSEY` was written `'#eef2f7'`,
    but every kit colour in this game is a Phaser colour int (`G.team.jersey` for Seattle is **8772**,
    i.e. 0x002244) and `makeChibiTexture` hands it straight to `graphics.fillStyle()`. So the white
    kit **silently did nothing**: the away flag was right, the crowd was right, the schedule said `@`
    — and the players ran out in their home shirts. Fixed to `0xEEF2F7`.
  - **🧪 AND THE TEST THAT CAUGHT IT MATTERS AS MUCH AS THE FIX.** A screenshot showed the wrong
    shirts but could not say why, and **sampling a pixel out of the texture was useless** — the
    shoulder pads are drawn under a dark rim, a shading pass and a white sheen, so both teams sampled
    to the same muddy grey. ⚠️ **Wrap the painter instead**: `makeChibiTexture` is a global (main.js
    is a classic script), so recording its arguments answers the question exactly — away paints
    15659767, home paints 8772, helmet identical in both.

  - **🪙 v4.3 — THE COIN TOSS (Round 13, pick ①, `src/toss.js`, no save).** ⚠️ **The point is the
    SECOND choice, not the first.** Calling heads is a 50/50 guess; what matters is that winning it
    lets you ⚡ TAKE THE BALL or ⏳ DEFER — and deferring is what nearly every real NFL team does and
    what a nine-year-old has never heard of. Get a stop after deferring and you can end the first half
    with the ball AND start the second with it. The pick is a lesson wearing a coin costume.
  - **🪙 IT WAS NEARLY FREE, AND AN OLD COMMENT PROVED IT.** All four halftime sites already said
    `startBreak('half', startCpuDrive)` under a comment reading *"you fielded the game-opening
    kickoff, so the OTHER team gets the ball to start the second half"*. That sentence contained an
    ASSUMPTION — *you* fielded the opening kick — which was simply always true. The toss just makes it
    conditional via a new `secondHalfKick()`; the clock, quarter and drive logic are untouched.
    Verified both ways, plus that removing the module returns the old behaviour exactly.
  - **🪙 IT CHAINS ONTO 📋 THE SCOUTING REPORT'S GATE** (`pregame(cb)` → return true to hold the
    kickoff, call back when done). Order is coaches → captains → football, and `G.state` stays 'menu'
    behind both cards so nothing runs underneath. ⚠️ Skipped for the ⏱️ drill, 🌟 All-Star, 🎲 house
    games and a half-time takeover — a toss in front of a practice field is ceremony, not football.
  - **🐛 THE BUG WAS NOT IN THE FEATURE, IT WAS IN HOW I TESTED IT — AND IT IS THE ONE THE DEVLOG
    ALREADY WARNS ABOUT.** The toss card never appeared and `TDToss.pregame` was provably never
    called, which looked exactly like a broken gate. The cause: I added `toss.js` but **did not bump
    the `?v=` cache-buster**, so the browser served the NEW toss.js beside the **cached OLD main.js**
    that had no toss chain in it. ⚠️ **A changed `src/` file behind an unchanged `?v=` serves stale.**
    `fetch(url, {cache:'reload'})` on the changed files, then reload, and it worked first time.
  - **🧪 `secondHalfKick()` was testable only because main.js is a CLASSIC SCRIPT** — its top-level
    functions are globals, so the rule could be checked directly from the console instead of playing
    to half time (the harness still cannot drive the `dsim` defence state past a boundary).

  - **🛡 v4.2 — PASS PROTECTION (Round 12, pick ⑧ — THE LAST, `src/protect.js`, no save).** The
    offensive mirror of 🛡️ Call Your Own Defense: three schemes, each a real trade. 🛡 **MAX PROTECT**
    keeps the back in — four blockers, a longer pocket, but no route to him and **no hand-off** (you
    cannot give the ball to a man blocking a linebacker for you). ⚖️ **BALANCED** is what the game has
    always done. 🏃 **FIVE OUT** releases everybody: routes 10% quicker, pocket 32% weaker.
  - **🛡 THE WHOLE POCKET IS TWO FUNCTIONS**, which is smaller than you would expect: `updateLine()`
    slides each 'OL' in front of the nearest unclaimed rusher, and `nearBlocker(d)` slows any rusher
    within BLOCK_DIST. So this file only had to make the back COUNT in both, and bend `rushSlow`.
  - **⚠️ AND `rushSlow` POINTS THE OTHER WAY TO YOUR INSTINCT** — it is the speed a BLOCKED rusher
    KEEPS, so SMALLER is a STRONGER pocket. 🛡 max multiplies it to 0.72, 🏃 five-out to 1.32, ⚖️
    balanced to exactly 1. Getting that backwards would have made every scheme do the opposite of its
    label in a way almost impossible to see on screen, so it is asserted in the tests by direction,
    not by value.
  - **🛡 VERIFIED BEHAVIOURALLY, NOT JUST ARITHMETICALLY.** Snapped the same down under each scheme and
    watched the back: on ⚖️ BALANCED he runs **12 yards downfield, 151px from the nearest rusher**; on
    🛡 MAX PROTECT he comes **up to the line and sits on one, 10px away**. `blocking()` names only the
    back, and releases him the moment the ball is thrown or handed off — otherwise a max-protect back
    would stand there blocking nobody while his team-mate ran.
  - **🛡 IT COSTS ZERO NEW SCREEN SPACE** — the three buttons live INSIDE the 🗣️ audible panel, which
    is where a protection call belongs in real football anyway. ⚠️ `#pp-row` is a **sibling** of
    `#aud-body`, never a child: audible.js rewrites that body's innerHTML on every render and anything
    of ours inside it would be wiped the first time Max opened the panel (verified it survives a
    re-render). ⚠️ **A nice accident falls out of the location:** ⏰ the hurry-up hides the 🗣️ button,
    so during a no-huddle you cannot change protection either — which is exactly right.
  - **🛡 THE SCHEME IS STICKY**, unlike the defensive call: a defensive call is one play, protection is
    a SCHEME teams live in, and making a nine-year-old re-pick it every down would turn a good idea
    into a chore. Resets to ⚖️ BALANCED each game — and because balanced is a perfect no-op, a game
    where Max never touches this plays byte-identically to v4.1.

  - **🔥 v4.1 — MOMENTUM (Round 12, pick ⑦, `src/momentum.js`, no save).** A swing meter from −100
    (they're rolling) through 0 to +100 (you are), top-centre under the 🎡 buff-pill lane.
  - **⚠️ THE BOARD'S WARNING *IS* THE FEATURE: "whoever is ahead gets better and runs away with it."**
    That is the obvious way to build a momentum meter and it is wrong — it is a machine for turning
    close games into blowouts. Four brakes, all MEASURED: ① **it never reads the scoreboard** to earn
    momentum (big plays, first downs, sacks, takeaways — things you DID); ② it **decays 0.88 a play**,
    so you cannot bank it; ③ ⚠️ **gains scale DOWN when you are ahead and UP when you are behind**
    (losses invert) — the one place the score is read, and it is used to damp the leader, never to
    reward them; ④ the effect is **±4% with a dead zone below ±30**, under crowd.js's ±6%.
  - **🔥 AND THE INVERSION IS PROVEN, NOT ASSERTED.** Six big plays while **21 ahead → +21**; level
    → **+54**; **21 behind → +86**. Six sacks while 21 ahead → −71, while 21 behind → only −18. And
    the cleanest number of the lot: a side **winning 49–0 cannot max the meter at all (73)**, while a
    side **losing 49–0 can (100)**. A takeaway LURCHES rather than nudges (−70 → −36 in one play),
    which is the swing-back the chart asked for.
  - **🐛 THE BUG: THE METER WAS HALF A LIE.** The first cut used `Math.max(0, tilt())` in all three
    effect functions, so momentum only ever HELPED you — the blue half of the meter sat there saying
    "they're rolling" while changing precisely nothing. ⚠️ **That is the same failure 📋 scout.js and
    📊 selfscout.js are written to avoid: a readout that doesn't predict the game is worse than no
    readout**, because it teaches Max to ignore what the game tells him. Now signed and symmetric —
    verified ±0.04 catch/arm and their offense ×0.96 / ×1.04, with the dead zone still silent.
  - **⚠️ IT STACKS WITH THE HOME CROWD AND THAT WAS CHECKED:** a maxed stadium (−6%) plus a full
    meter is **−9.76% to their offense**, which is more than any single system gives. It needs a rare
    confluence (maxed stands + hot streak + big occasion + a pinned meter that is decaying the whole
    time), but it is the number to watch if anything else is ever folded in here.
  - **🔥 WIRING:** three guarded main.js hooks (`endPlay` → `play()`, `cpuDriveEnd` → `theirDrive()`,
    `beginGame` → `newGame()`) plus two fold-ins in shop.js's `gloveBoost`/`armAccuracy` and one in
    the defense sim beside the crowd — the same route 🎡 TDSpin and ⚡ TDPowerup already take for a
    live buff. ⚠️ Overlap was tested against `#hud`'s CHILDREN (it is a zero-width container) and
    against a force-shown `#buff-pill`: no collisions at 375×812.

  - **⏰ v4.0 — THE HURRY-UP OFFENSE (Round 12, pick ⑥, `src/hurry.js`).** The ⏱️ Two-Minute Drill
    (v1.87) gave Max the *situation*; this gives him the *tools*. ⚠️ **The lever is the huddle, not a
    new play.** `advanceClock` takes 32 seconds off an ordinary run because those 32 are the play PLUS
    the huddle before it — so the no-huddle is simply **32 → 16**, twice the snaps out of the same
    clock, which is exactly what the real thing buys you.
  - **⏰ AND IT DELIBERATELY DOES NOTHING ON AN INCOMPLETE.** That one already stops the clock (12s,
    not 32), so there is no huddle inside it to skip. Verified across all four play results: only the
    running-clock play changes. A real and slightly surprising piece of football — throwing it away
    already saved you the time the hurry-up is trying to save.
  - **⚠️ THE BALANCE TRAP, AND THE GATE THAT STOPS IT.** Switch this on in Q1 and you simply get more
    plays than the other team every quarter, forever — more plays is more points, and it would not
    look like a bug, it would look like the game got easy. So it lives behind the SAME gate as ⏱️
    Spike & Kneel: **not in overtime, only in a period whose ending costs something (the half or the
    game), only when behind or tied, only with 17–96 seconds left.** Swept **3,648 quarter × score ×
    clock combinations: 0 rule violations**, and it appears in **Q2 and Q4 only**. ⚠️ The period is
    derived from `quarter` inside the file — that is v3.1/v3.6's bug and it is not coming back.
  - **⏰ IT TURNS ITSELF OFF, WHICH IS THE PART THAT WOULD HAVE ROTTED.** `update()` re-checks the gate
    at every line of scrimmage, so taking the lead, reaching half time, running the clock out or going
    to overtime all switch it off with nothing else having to remember to. All five verified.
  - **⏰ THE TRADE-OFF IS ONE CSS RULE.** Going fast means no standing at the line thinking, so
    `body.hurry` hides 🗣️ audible, 🧩 formation and 🎩 trick — three of the four things you would do
    there, and honest football rather than an invented penalty. Doing it in CSS means it cannot drift
    out of sync with the mode and costs main.js nothing.
  - **🐛 THE BUG: "YOU CANNOT SEE IT" IS NOT "YOU CANNOT PRESS IT".** `update()` runs from `setupPlay`,
    which is YOUR play — so through the other team's drive the button kept whatever it last showed.
    The big `#defense-sim` panel (z-index 40) covers it, which is exactly why this looked fine; but
    the defensive states where that panel is NOT up left a live button setting the tempo for a snap
    that was not yours. Fixed inside hurry.js with a state check on the tap (`presnap` / `dead` /
    `decision` are yours, nothing else is) — verified refused in `dsim`/`dpresnap`/`dlive`/`ddead`/
    `live`/`kickoff` and still working at the line. ⚠️ **`#btn-clock` has shipped with the same shape
    since v3.6** — it is a one-shot play rather than a mode, so it matters less there, but the pattern
    is worth knowing.
  - **⏰ WHERE IT LIVES:** left edge, stacked under ⏱️ `#btn-clock` (7px gap, measured — they genuinely
    can both be up: hurry to the line, then spike to stop the clock). **No new button in
    `#ingame-ctrls`** — that row is built for four and the v1.44/45 portrait pain is why. The CPU's
    drive is untouched: it is simulated a play at a time rather than snapped, so there is no huddle
    in it to skip.

  - **🟨 v3.9 — PENALTIES (Round 12, pick ⑤, `src/penalty.js`/`tdr-penalty`).** The referee has
    stood in the offensive backfield every down since the game was born and has never once thrown
    a flag. Now he does. ⚠️ **THE FLAG IS YELLOW AND THE CHALLENGE FLAG IS RED** — that is the real
    rule, and it is how you tell 🟨 penalty.js apart from 🚩 flag.js at a glance.
  - **🟨 THE POINT OF THE FEATURE IS THE CHOICE, NOT THE YARDS.** When the foul is on the DEFENSE
    you accept or decline, and the panel prints BOTH answers as down-and-distance — "1ST & 10 at
    the 29" against "2ND & 18 at the 16" — because comparing them IS the lesson. Declining is
    often right: five penalty yards are worth nothing when you just ran for twenty. Same philosophy
    as the 🧮 Fourth-Down Helper — show the reasoning, let the coach coach. A flag on YOU has no
    panel at all, because there is no decision to make: the other coach takes whichever is worse
    for you, and `worth()` computes it.
  - **🟨 THE BOARD PRINTED A WARNING ON THIS PICK AND IT WAS THE RIGHT WARNING** — "penalties that
    fire too often stop being football." So the rate is MEASURED, not felt: **6.4% of eligible
    plays, one flag every ~16 plays, 1.5 a game** over a 12,000-play sweep, with the CPU's drive
    independently at 6.5%. Four brakes hold it there: a base chance, a **cooldown** (verified 0
    back-to-back flags in 9,600 plays), a **per-game cap of 4** (verified never exceeded), and a
    list of plays the referee simply swallows his whistle on.
  - **🟨 THE "NO MISERY" RULES, WHICH ARE DELIBERATE AND NOT OVERSIGHTS.** ⚠️ **A flag NEVER wipes
    out a touchdown** — real football allows it, this game does not. No flags on interceptions or
    any turnover either. And **a penalty on YOU can never happen on 4th down**, while the defense
    can still be flagged there: the asymmetry always favours the player, on purpose.
  - **🟨 HALF-THE-DISTANCE IS IMPLEMENTED, AND IT IS WHAT STOPS THE RULEBOOK BEING A SCORING
    MACHINE.** A 15-yard flag on their 4 gives you the 3, not six points; a 10-yard holding call on
    your own 3 moves you to the 1.5, not a safety. Verified at both ends and on the CPU's side too
    (a penalty at their 97 spots at 99, never 100).
  - **🐛 THE BUG WAS ON THE HALF OF THE FEATURE NOBODY WOULD HAVE PLAY-TESTED: their drive.**
    `cpuPlay()` fired flags on the CPU's offense with no idea whether the play had just ended their
    drive — so **holding on their guard AFTER they failed on 4th down handed them a free replay of
    the down and took the ball back off you.** In real football that is the easiest decline a coach
    ever makes. Fixed by passing `turnover` in from `redPlayEnd` and swallowing the whistle;
    verified 0 flags-on-them across 4,000 rolls in that exact spot. ⚠️ **It was never going to show
    up in a play-test** — it needs a 4th-down stop and a 7.5% roll on the same snap.
  - **⚠️ THE OTHER THING THAT HAD TO BE RIGHT: IT MUST NEVER RUN WITH THE COACH'S CHALLENGE.** Both
    hook the same three lines of `endPlay`, both park the game with `deadUntil = MAX_SAFE_INTEGER`,
    and both replace `G.next` — two panels stacked, two callbacks racing, and a dead-ball timer only
    one of them would ever release. `endPlay` asks the penalty FIRST and **`return`s**, so the
    challenge is unreachable on a flagged play. That is also correct football: you do not argue the
    spot on a play a penalty already wiped off the board.
  - **🟨 `redPlayEnd` GETS THE PRE-PLAY DOWN, NOT THE POST-PLAY ONE.** "The penalty wipes out the
    play" means rebuilding the down from where it STARTED — hand `cpuPlay()` the finished numbers
    and a flag on a play that had just earned a first down becomes 1st & 20 instead of a replayed
    2nd & 17. Verified exact: back 10 from their 45 on 2nd & 7 → 2nd & 17 from the 35.
  - **🧪 TESTING NOTE WORTH KEEPING: RESTORING `localStorage` DOES NOT UNDO A SWEEP.** The 12,000-play
    frequency run snapshotted and restored `tdr-penalty` around itself — and the save came back
    **polluted anyway (1,479 phantom flags)**, because the module holds its state in a closure
    variable and writes that copy back on the next `save()`. ⚠️ **A module with an in-memory cache
    can only be reset by RELOADING THE PAGE.** Anything that sweeps a feature's real save has to
    clear the key and reload, not save/restore around it.

  - **📊 v3.8 — SELF-SCOUTING (Round 12, pick ④, `src/selfscout.js`).** 📋 The Scouting Report pointed
    the other way: what YOU call, how often, and who you keep throwing to. ⚠️ **It inherits scout.js's
    rule — THE REPORT HAS TO BE TRUE.** The counts printed on the card ARE the counts `callPlay()`
    asks about when the defense picks its plan, and the counts the man-coverage cushion asks about
    when a DB lines up over your favourite receiver. A card that said "you throw to #2 too much" and
    changed nothing would teach Max to ignore his own coaches.
  - **📊 THREE THINGS KEEP IT FROM BEING UNFAIR, and the board warned about exactly this.**
    ① **Minimum sample** — nothing is read until 12 plays; you cannot be "predictable" after handing
    off twice. ② **Hard cap** — 100% predictable buys the defense at most **+0.12 blitz chance and 7px
    of cushion** (24 → 17), against a base blitz of 0.15 normal / 0.30 hard. Verified across all 21
    run/pass mixes. ③ **A rolling window of the last 20 calls**, which is the one that makes it a GAME
    rather than a punishment: 20 straight runs reads 1.00, ten passes later it is 0.00, ten more and
    you are readable **the other way**. Being read is something you fix at halftime, like a real coach,
    not a state you get stuck in. ⚠️ Career totals are saved and shown, but **only the rolling window
    ever touches play** — a career of 400 runs must not haunt a game you came out throwing in.
  - **🐛 MEASUREMENT CAUGHT THE BALANCE BUG THE BOARD PREDICTED: ON EASY IT INVENTED A BLITZ.** Easy
    sets `blitzOdds = 0` **on purpose** — "easy = mostly tight man, no blitz" is a promise to a new
    player — and self-scouting was pushing that to 0.12 because you ran the ball a lot. Now a
    difficulty that says there is no pressure doesn't get overruled; on easy the read expresses itself
    through COVERAGE instead, which is where easy mode nearly always is anyway. ⚠️ **Anything else
    that ever adds to a difficulty knob has to ask the same question: is this knob zero ON PURPOSE?**
  - **🐛 …AND A SAVE-KEY BUG CAUGHT WHILE IT WAS STILL FREE.** `TDStats.shared.store()` **adds the
    `tdr-` prefix itself** (`stats.js`: `localStorage.setItem('tdr-' + key, …)`), so `KEY =
    'tdr-selfscout'` was writing to **`tdr-tdr-selfscout`**. Every other module passes a BARE name
    (`'quests'` → `tdr-quests`). ⚠️ **This is only ever free to fix before a feature ships** — a save
    key that has been released cannot be renamed without wiping what players saved under it, which is
    the same rule that keeps this repo named touchdown-rush. New modules: pass the bare name.

  - **💥 v3.7 — HITS YOU CAN FEEL (`src/bighit.js`, Max's "aggressive physics" note, 2026-09-16).** NOT a
    draft-board pick — one of four idea screenshots Max sent. ⚠️ **Most of that screenshot was already
    in the game** and the check is why this is the only part that got built: heavy rain and thick snow
    are `weather.js` (seven kinds, with real fumble/catch/FG effects), night games already dim the
    stadium, and the players are already big-headed chibis with helmets and face masks. The one real
    gap was the hitting. Screen shake existed but fired **only on `gain <= 1`**, so a defender could
    run you down after a twelve-yard gain and the game said nothing at all — the best-looking plays
    were the quietest. And there was **no tackle sound anywhere in the game**: sound.js knew a
    touchdown fanfare and nothing about a collision.
  - **💥 THE GRADE IS A V, NOT A LINE, AND THAT IS REAL FOOTBALL.** The hardest hits happen at BOTH
    ends of a play — a sack or a stuff is a defender meeting you in the hole (1.00 / 0.90); a
    chase-down after a long run is a defender catching you at FULL SPEED, so the curve climbs back to
    0.85 by twenty yards. The ordinary five-yard wrap-up is the **quietest** thing on the chart
    (0.38–0.45) because it is the thing that happens most. "More yards = bigger hit" gets the middle
    of the play wrong; "fewer yards = bigger" makes the best run of the game land like nothing.
    `grade()` is a pure function of a plain object, same shape as `TDFourth.advise()` and
    `TDClock.advise()`.
  - **💥 THE SOUND IS TWO SOUNDS, AND THE MIX IS THE WHOLE JOB.** `TDSound.hit(force)` = a THUMP whose
    pitch **slides down as it dies** (that drop is what an ear reads as "heavy" — a tone that holds
    its pitch is a beep) plus a burst of the already-baked hi-hat noise pushed through a **lowpass**,
    which keeps the rumble and throws away the hiss: shoulder pads, not a snake. ⚠️ **Peak volume
    0.085, deliberately UNDER the 0.10–0.12 the stings use** — a sting fires a few times a game, this
    fires forty times, so it has to sit under the music rather than on top of it.
  - **⚠️ TWO CAMERA KICKS ON ONE TACKLE READ AS A STUTTER, NOT A HIT.** bighit.js computes its own
    kick from the grade, so reusing `TDJuice.bigHit()` for the dust would have shaken the screen
    twice. juice.js therefore grew **`turf()`** — the same spray, no kick. ⚠️ Anything else that wants
    particles at a collision should use `turf()` and do its own camera work, or use `bigHit()` and do
    neither; never both.
  - **🐛 AND THE SAME BUG SHAPE FOR THE THIRD TIME IN THREE FEATURES: `p.gain || 0`.** That turned "I
    wasn't told what happened" into "he was buried for no gain" — 0.9, the second-loudest hit in the
    game — so any caller that forgot the field got a maximum crunch on every single play. **A missing
    value is not a zero.** `grade()` now returns 0 unless handed a real finite number. Same family as
    v3.1's `last` flag and v3.6's period check: *derive it, or refuse to guess — never let a falsy
    default stand in for a fact you were not told.*
  - **♿ REDUCE MOTION TURNS OFF THE CAMERA KICK ONLY.** The crunch and the turf still play: sound and
    dust are not motion sickness, and switching the whole feature off would take feedback away from
    exactly the players who most need a play to be legible.

  - **⏱️ v3.6 — SPIKE IT & KNEEL IT (Round 12, pick ③, `src/clockplay.js`).** The two plays where the
    POINT of the play is the clock, and they are OPPOSITES — which is the whole lesson. 🏈 SPIKE costs
    a down, gains nothing and **stops** the clock (6s, against the 32 an ordinary play burns and the 12
    an incompletion costs — a spike is quicker than both). 🧎 KNEEL costs a down, loses a yard and
    **feeds** the clock (42s, MORE than a normal play, because the offence milks the play clock first).
    Three kneels = 126s, which is most of a 150s quarter — so "can I still run this out?" is literally
    `clock <= 3 kneels` in the code rather than a number somebody picked, and **three kneels from 2:00
    with the lead really does end the game** (verified: 120 → 0 → gameover).
  - **⏱️ ONE BUTTON, BECAUSE ONLY ONE OF THEM IS EVER RIGHT.** Behind = spike, ahead = kneel; the
    button already knows which and relabels itself (cool teal 🏈 / warm orange 🧎, so you can tell them
    apart without reading). ⚠️ **AND IT IS NOT PERMANENT FURNITURE** — `display` starts at `none` and
    it is only shown at the line of scrimmage when a clock play is genuinely the call: **3.7% of
    downs**. That is the ONLY reason a phone can afford it. `#ingame-ctrls` is already **full at five**
    (the v2.5 warning printed above it: a sixth button pushed the row to x = −11 at 375px and sliced
    the ⏱ button off). It mirrors ⚡ POWER-UPS across the screen instead. Measured at 375×812:
    **0 collisions**, 163px clear above the D-pad, 219px from ⚡, 66×50 tap target, no x-scroll.
  - **⏱️ IT DOES NOT GO THROUGH `endPlay`, ON PURPOSE.** A spike is not an incomplete pass and a kneel
    is not a tackle: there is no carrier to measure, no catch to file, nothing for the 🚩 Coach's
    Challenge to review and nobody to celebrate. Routing it through `endPlay` would have quietly put a
    **fake catch in the box score** and offered you a flag on a play the referee never had to judge.
    It sets `G.next` the same way `endPlay` does and lets the existing machinery (quarter roll-over,
    the 4th-down panel, handing the ball to the CPU) take over — four surgical hooks in main.js, no
    changes to the play loop.
  - **🐛 v3.6's BUG WAS THE SAME SHAPE AS v3.1's: A COMMENT THAT ONE BRANCH DIDN'T IMPLEMENT.** The
    header said "end of a half or end of a game, never in between" and **only the KNEEL branch checked
    it**. So the spike came up at the end of Q1 and Q3 as well — the two quarter breaks a drive plays
    straight through (`startBreak`: inside a half, your drive carries over) — spending a down to stop
    a clock that was never going to cost you anything. `advise()` now **derives** the period from the
    quarter, main.js hands over `quarters: NUM_QUARTERS` rather than this file keeping a second copy
    of the constant, and the optional `lastPeriod` flag **can only widen the answer, never narrow it**
    — which is what stops v3.1's "caller forgot the flag" bug coming back in the other direction.
    ⚠️ **Found by sweeping 43,776 situations, not by playing.** (The ⏱️ drill needs no override at
    all: it sets `quarter = NUM_QUARTERS` on purpose, so it derives correctly for free.)
  - **⏱️ A KNEEL NEVER BACKS INTO YOUR OWN END ZONE.** That is a safety, and *"I pressed the
    win-the-game button and gave the other team 2 points"* is the worst surprise this game could hand
    a nine-year-old. Clamped at your own 1 (real teams don't kneel on their own 1 either) — verified
    by kneeling from the 1 and checking the opponent's score never moved.
  - **⚠️ `_verify.js` HAD SILENTLY STOPPED STARTING GAMES, AND IT WAS NOT A REGRESSION.** Every
    autoplay run was stalling at `state: 'menu'` with zero errors. Cause: `beginGame` **holds the
    kickoff** behind the 📋 Scouting Report card (`if (TDScout.pregame(…)) return;`), so the game does
    not begin until you tap 🏈 LET'S PLAY — and the harness's `closeModals()` **hid** that card, which
    is not the same thing: hiding it never fires the callback. Also `startGameWithTeam()` takes **no
    arguments** (it reads `allTeams()[G.menuIndex]`), so the harness's `'SEA'` was doing nothing.
    ⚠️ **Confirmed pre-existing by serving a pristine `git archive HEAD` copy on another port and
    watching it fail identically** — worth doing before blaming your own diff. The harness now taps
    `scout-go` for real. ⚠️ `autoplay` still cannot drive the `dsim` defence state; tap it through
    with `__td.DefenseSim.tap()`.

  - **🧮 v3.1 — FOURTH-DOWN HELPER: ADVICE, NOT AUTOPILOT.** Six rules checked in order, each a real
    piece of football reasoning (last minute behind → go, or kick if three actually ties · last minute
    ahead → make them go the length of the field · own half with more than a yard → punt, because a
    turnover there is how you lose a close game · in range → take the points, unless it is short
    yardage at the goal line where seven beats three · short past midfield → go · else punt).
    ⚠️ **It highlights a button and never presses one** — a helper that took the decision away would
    turn the most interesting moment in football into a cutscene. ⚠️ **The panel's second button is
    BOTH the field goal and the punt** (main.js relabels it), so those two answers highlight the same
    button; getting that wrong would point at a button that is not on screen.
  - **🧮 `advise()` IS A PURE FUNCTION AND THAT IS THE DESIGN, NOT A DETAIL.** It takes a plain context
    object — no globals, no DOM — so every situation in the game could be checked without playing a
    down: four distances × every 5-yard line × early and late, confirming it never recommends a field
    goal from out of range. **When a feature's whole job is a judgement, make the judgement a pure
    function and the verification stops being guesswork.**
  - **🐛 v3.1's BUG WAS THE WORST POSSIBLE ANSWER: "4th and 7, three down, fifty seconds left" → PUNT.**
    The late-game rule read `!!c.last && clock <= 120`, i.e. it required the caller to pass a `last`
    flag ALONGSIDE the `quarter` it was already being handed. A caller that passed `quarter: 4,
    clock: 50` and no flag fell straight through to the ordinary "your own half → punt" rule. It now
    derives lateness from the quarter, with the flag left as an override for a caller that genuinely
    knows better (overtime). **LESSON: a pure function must not depend on the caller repeating itself
    correctly — if you can derive it from what you were already given, derive it.**

  - **📣 v3.0 — HOME CROWD: THE STADIUM FINALLY PLAYS FOOTBALL.** Eleven rounds of building seats and
    the stadium only ever paid coins. Loudness = 🏟 seats (`stadium.js` level/18) × 0.55 + 🔥 streak
    (capped at six) × 0.30 + 0.15, all **multiplied by the OCCASION** (playoff/boss 1.0, rival 0.85,
    season 0.7, event 0.6, friendly 0.25) — because a friendly in a huge stadium is still a quiet
    afternoon. It folds into the SAME `G.oppOff` chain the 🎓 DC and the ⭐ 🧱 Wall use, **and** into
    the one `cpuPow` line the 1-player sim runs on, so the two paths can never disagree.
    ⚠️ **Capped at −6% — the same ceiling a maxed coach gets.** Home field is worth two or three
    points in real football; it must never be why you won. Starter stadium + no streak = exactly ×1.
    ⚠️ **Empty stands for ⏱️ the drill (practice field), 🌟 the All-Star Game (neutral site) and a
    🎲 house-rules game (garden kickabout)** — football reasons, not code ones.
  - **🐛 v3.0's BUG IS THE BEST KIND: A GUARD THAT ASKED "HAS THE GAME STARTED?" FROM INSIDE THE CODE
    THAT STARTS THE GAME.** `crowd.js` opened its stands test with `if (G.state === 'menu') return
    false` — sensible, and completely wrong: **`beginGame` computes every strength tilt BEFORE it
    leaves the menu state** (the state only changes at the very end, in `startKickoff`). So at the one
    moment the crowd was asked for its number the answer was "no game on", and `G.oppOff` came out
    **identical with and without the feature (0.9597 both ways)**. The stands question now asks only
    about the OCCASION, from flags `beginGame` has already set; "is a game running" is a separate
    question used only for drawing the readout. **Verification caught it; playing never would have —
    a feature that does nothing looks exactly like a feature that is working subtly.**
  - **🧪 And a measuring trap worth remembering: DON'T A/B TWO EXHIBITION GAMES.** The first attempt
    compared `G.oppOff` with the module and without it — and got 0.9923 vs 0.9741, i.e. the crowd
    apparently making them BETTER. `startGameWithTeam()` picks a RANDOM opponent, so the two runs
    were different teams. The honest test was to instrument the getter on ONE game: called once,
    value 0.9895, `G.oppOff` 1.0029 → 0.9923.

  - **🐛 v2.8 — "IT'S STUCK ON THE COMMENTS" (Max's bug report, 2026-09-13). THE ANNOUNCER BAR WAS ON
    SCREEN 100% OF THE TIME.** Measured over real downs: FOUR lines per down arriving inside a ~1.6s
    window, each wanting 1.2s of screen — and two of them **15 milliseconds apart saying nearly the
    same thing** (`🔴 Press coverage — everybody has a man.` at t=3265, `Press coverage!` at t=3280).
    The bar sits across the middle of the field where the players are, so it never got out of the way.
    ⚠️ **THE FIX WAS NOT TO TRIM THE LINE, IT WAS TO STOP SPEAKING IT.** v2.5's audible tell now lives
    ON the 🗣️ BUTTON (label reads `BLITZ?` / `MAN?` / `ZONE?`, red glow while it is showing their look):
    zero screen time, always visible instead of for 1.2s, and it is on the button your thumb is
    already going to. Plus main.js skips its own snap-time coverage call-out when the button is
    already showing it, `sayComment` now DROPS a line that arrives while another is still fresh
    (<320ms) instead of swapping it in, and the hold is 600ms not 850ms. **Result: 4 lines per down
    → 1, bar presence 100% → 10%.** Big moments never came through here anyway (TOUCHDOWN/FINAL are
    `showBanner`), so a crowded-out line only ever loses chatter.
    **LESSON: when you add a voice to a game, count the voices that are already talking.** A feature
    that is right in isolation can still be wrong as the fourth thing shouting at once.
  - **🧪 AND A TESTING TRAP THAT COST TIME: `G.scene.time.now` IS NOT A STOPWATCH ACROSS TOOL CALLS.**
    The preview pane sleeps between them, so one `V.RUN(150)` advanced Phaser's clock by **20,641ms**
    and made the new freshness guard look broken when it was fine. Same family as "rAF pauses in a
    hidden pane". Test time-based logic inside ONE synchronous burst.
  - **🎲🌟⚡ v2.9 — MAX'S FOUR CALLS after playing v2.7.**
    ① **A simmed game now gives 📈 XP ONLY** — no coins, no streak. Deliberately NOT
    `TDProgress.claimLevelUps()`, because that pays a coin bonus: a level earned by simming is
    celebrated and paid at the end of your next REAL game, so a sim still hands out zero coins.
    ② **A game you TAKE OVER at half time counts for all three** (coins, XP, streak) — "you played
    it". `G.simTakeover` is out of `endGame`'s guard list and out of records.js entirely.
    ③ **🌟 Superstar Mode counts for the 🔥 streak — and got harder in the same breath**, because the
    moment a mode's wins share a board with your real ones it must not be the easy way to fill it.
    ④ **⚡ POWER-UPS is its own button on the SIDE**, which also put `#ingame-ctrls` back to FOUR
    buttons and undid the v2.5 crowding.
  - **🌟 THE SUPERSTAR RETUNE IS THE CLEAREST "TUNE IT BY MEASURING" STORY IN THE REPO.** Max: "you
    can score a million touchdowns with it pretty fast." Three things were stacking — a 10% speed
    edge, a low 38px "open" bar, and a quarterback who threw to the star on every down however
    buried he was. Two passes to get it right:
    `edge 1.10 / bar 38` → a LAZY straight run reached **32–63px** (the million touchdowns) ·
    `edge 1.035 / bar 50` → a PROPER route reached only **24–26px** and three good routes in a row
    came back incomplete (too hard, the other way) · **`edge 1.05 / bar 42`** → jogging straight gets
    31–45px, a route with a real break gets **65–76px**, and pressure still forces contested throws.
    Four test plays now finish 0-0 where the old build was 13-0. A smothered receiver (<26px at the
    deadline) now gets the ball **thrown away** rather than gifted. ⚠️ Note found while measuring:
    **standing perfectly still in zone coverage leaves you wide open (~106px)** because nobody covers
    a man who does not run — it is a 0-yard catch, so it is not worth chasing, but don't be surprised.
  - **⚡ THE POWER-UPS BUTTON DOES TWO JOBS, AND WHICH ONE DEPENDS ON THE MOMENT.** At the line there
    is time to think, so it opens the picker and you choose your power on the field instead of walking
    back to the 🛍 Pro Shop; during a play there is no time at all, so it stays one instant tap that
    fires. **A picker on a live play would have made the feature worse** — you would be tackled
    reading a menu. The label says which job it is on (`POWER-UPS` / `TURBO` / `USED`). New spot
    measured at 375×812: right edge, vertically centred, x 297–363 y 381–431, **zero collisions
    against all twenty other fixed overlays.**

  - **🌟 v2.7 — SUPERSTAR MODE, AND THE QUESTION THAT DESIGNED IT.** You play a whole game as ONE man.
    ⚠️ **What happens when the ball goes somewhere else?** In this game the player has ALWAYS been
    whoever is holding the ball — **there is no AI ball carrier anywhere in main.js** and there never
    needed to be one. A mode where the QB could throw to the OTHER receiver would need a brain for a
    man running with the ball: a whole new system and a whole new set of ways to break. So the
    offense runs through YOU, which is the fantasy anyway, and the mode is built almost entirely out
    of parts that already exist — `controlStar` is `controlBallCarrier`'s movement block, the throw
    is `throwTo(1)`, the catch is `resolvePass` (which already weighs the nearest defender), and
    after the catch **there is nothing to write at all**, because you ARE the carrier.
  - **🐛 v2.7's FIRST BUG: THE QUARTERBACK WAS A TACKLING DUMMY.** He dropped back, stood perfectly
    still and waited 2.6s — sacked on EVERY down, one for a safety, ball never thrown once. **In the
    normal game the PLAYER is holding that quarterback up the whole time**, jinking him away from the
    rush without ever thinking about it. Take the player away and you have to put that back: he now
    feels pressure, slides off the nearest rusher (never past the line) and throws the instant he is
    hurried. 5/5 downs after. **When you automate a role the player used to fill, list what the
    player was silently doing — it is never just the obvious thing.**
  - **🐛 v2.7's SECOND BUG: THE STAR COULD NOT GET OPEN.** An AI receiver gets a "work open" nudge in
    `updateReceivers` worth 0.28 of a receiver's speed — **and your star no longer runs that code,
    because you are running him.** He was the one receiver on the field with no way to shake a
    defender: separation measured 12px through a whole route and every throw was contested. He now
    carries a **1.10 speed edge** (`TDStar.speedEdge()`, exactly 1.0 outside the mode so it cannot
    leak) and separation reaches 32–63px against a 38px "open" bar. **Taking a player out of a system
    also takes away everything that system was quietly giving him.**
  - **🌟 THE GUARD LIST IS NOW FIVE DEEP** (`!G.drillGame && !G.houseGame && !G.allStarGame &&
    !G.simTakeover && !G.starGame`) on the streak, the ladder and the staff, plus its own line in
    records.js's single `beat()` guard. A different control scheme cannot share a scoreboard with the
    real thing. Verified: a 77-0 Superstar game moved none of them; a normal game straight after did.

  - **🛡️ v2.6 — CALL YOUR OWN DEFENSE, AND THE RULE THAT MAKES A CHOICE A CHOICE.** 🔥 BLITZ / 👤 MAN /
    🛡 ZONE before every play the CPU runs. ⚠️ **It lives in the DEFENSE SIM, not on the grass** — in
    1-player mode `startCpuDrive` sends every drive to `DefenseSim`, the tap-to-progress map, so the
    field never sees the CPU's offense at all. That panel IS defense as Max experiences it. Choosing
    a call runs the play (the buttons `stopPropagation`, or the panel's own tap handler fires too and
    you get two plays for one tap).
    ⚠️ **EACH CALL HAS TO BE THE BEST ANSWER TO SOMETHING AND THE WORST TO SOMETHING ELSE.** The
    first cut failed that in both directions at once: 🛡 zone gave up the fewest yards AND killed
    every big play (right every down), while 👤 man gave up MORE yards than making no call at all
    (never worth choosing). Final, 600 plays per cell, **yards allowed per play**:
    `vs KC (72% pass): man 3.42 < zone 3.91 < none 4.01 < blitz 4.24` ·
    `vs CHI (60% run): blitz 2.50 < none 3.21 < zone 3.95 < man 4.54`. Guessing wrong is worse than
    not calling — **which is what makes 📋 the Scouting Report worth reading.** v2.3, v2.5 and v2.6
    are one idea in three pieces: know what is coming, and do something about it.
  - **🐛 `bigPlay` HAD TO BECOME TWO NUMBERS, AND THAT IS THE REAL LESSON OF THIS PICK.** The 8%
    chance of a 10–30 yard chunk is worth **~1.5 yards a play — about a third of everything a drive
    gains** — so it is the strongest lever in `DefenseSim.play()`, and whichever call cut it won every
    down no matter what else it did. It is also the one number that must point OPPOSITE ways for the
    two kinds of play: a blitz means nobody is home if they THROW past it, but extra bodies in the box
    if they RUN into it. `bigPass`/`bigRun`. **When one knob dominates the outcome, tuning the others
    is theatre — find the dominant term first and check it can express what you actually mean.**
  - **🐛 `endDrive()` RENDERED BEFORE IT SET `G.dsimEnding`,** so a finished drive still drew the call
    buttons and still offered you a blitz on a play that was never going to happen. The flag is set
    first now. **A repaint that asks "what state are we in?" has to run AFTER the state changes** —
    the same shape as the v1.94 house-rules bug, where the flag was cleared before the things that
    read it.
  - **🐛 AND A PRE-EXISTING PHONE OVERHANG: `.dsim-card` was 385px wide on a 375px screen.**
    `width: min(93vw, 470px)` with `padding: 16px` ADDED on top, no `box-sizing`, since the panel was
    built. Fixed while measuring the new buttons. Worth grepping for other `width:` + `padding:` pairs
    without `box-sizing`.
  - **🛡️ "TAP TO CONTINUE" WAS QUIETLY THE ENEMY OF THE FEATURE.** It is the biggest, goldest thing on
    the panel, so a nine-year-old taps it every down and never discovers the three calls at all. It
    now reads **"▶ NO CALL — JUST PLAY"**, which is what it actually does — the third option instead
    of the obvious one. ⚠️ When you add a choice to a screen that already has a big friendly button,
    that button is now one of the choices and has to say so.

  - **🗣️ v2.5 — AUDIBLES, AND THE HALF OF THE FEATURE THAT ISN'T THE BUTTON.** The defense's plan for
    a down has been decided before the snap since v1.6 (`callPlay` sets `G.blitz`/`G.coverage` in
    `setupPlay`) — but the game only ever TOLD you about it as the ball was snapped, which is a
    heartbeat too late to act on. ⚠️ **An audible is only a decision if you can see something first**,
    so half of this pick is THE TELL at the line, and the other half is three calls that each answer
    one thing the defense can be doing: 🔥 HOT ROUTES vs a blitz, 🎯 CROSSERS vs man, 🪟 SIT DOWN vs
    zone.
    ⚠️ **THE TELL LIES ABOUT ONE TIME IN FIVE, ON PURPOSE.** A tell that is always right is not a
    read, it is an answer key — you stop looking at the defense and just obey the caption. The
    disguise is rolled ONCE per down and remembered, so the caption, the panel and the button can
    never contradict each other (rolling it per-read was the first instinct and would have).
    ⚠️ **Right pays, wrong costs nothing** — a correct call adds a capped catch bonus through the
    SAME `gloveBoost` chain the gear/spin/staff/balls use (0.185 vs 0.105 on the same snap). For a
    nine-year-old, getting it right should feel clever; getting it wrong shouldn't feel like a fine.
  - **🗣️ THE HOOK IS `updateTrickBtn`, AND THAT IS THE WHOLE TRICK.** That function is already called
    at exactly the three moments an audible cares about — a play is set up, the ball is snapped, the
    🎩 trick is armed — so one line inside it (`TDAudible.sync()`) gives the 🗣️ button the same
    lifetime as the 🎩 one AND makes arming the trick cancel an audible for free, because the trick
    rewrites those same routes. **One call at the line, not two.** Look for a function that already
    fires at your moments before adding new ones.
  - **🐛 v2.5's TWO PORTRAIT BUGS — AND THE SECOND ONE WAS YEARS OLD.** 🗣️ AUDIBLE is the FIFTH button
    in `#ingame-ctrls`, and at 375×812 five × 66px pushed the row to **x = −11**, slicing ⏱ TIMEOUT
    off the left edge of the phone — the v1.44/45 overhang again. Measuring that turned up an older
    one: **the HUD's "1ST & 10" and "Ball on the own 30" run to x=134, and this row has always
    started left of that**, so the scoreboard had been printing underneath these buttons since the
    row was added (at four buttons it started at x=81 — still overlapping). A `≤430px` media query
    now shrinks the row AND drops it below the scoreboard (`top: safe-area + 92px`): measured
    33–363 at y 104–146, **zero collisions against all nineteen fixed overlays**.
    ⚠️ **A SIXTH BUTTON IN THAT ROW HAS TO RE-MEASURE THIS.**
  - **🧪 And a measuring lesson: `#hud` is an empty container.** Its four lines (`#hud-score`,
    `#hud-clock`, `#hud-down`, `#hud-spot`) are positioned independently, so `#hud`'s own
    bounding box is a zero-width point and an overlap test against it **returns a clean pass while
    the text visibly runs under your buttons**. Test against the CHILDREN. A screenshot caught what
    the measurement missed.

  - **🎲 v2.4 — SIM THIS GAME, AND THE RULE THAT A SHORTCUT MUST COST SOMETHING.**
    Hand a regular-season week to the computer and watch it tick in. ⚠️ **It runs on the LEAGUE'S OWN
    ENGINE** — new read-only `TDSeason.simNext()` runs the same `simGame()` that already plays the
    other seven teams' games and hands the score back WITHOUT recording it, and simgame.js then
    reports it through the same `reportResult()` a played game uses. If your simmed weeks ran on a
    different engine, your record would be measured on a different yardstick than everyone else in
    the same table.
    ⚠️ **A SIMMED GAME EARNS NOTHING BUT THE RESULT** — no coins, XP, 🔥 streak, 🏅 ladder,
    📖 records, 🎓 coach levels or ⭐ player stats. Otherwise the fastest way to get rich is to never
    play football. **The panel says so BEFORE you press the button** — a cost you only discover
    afterwards is a trap, not a trade-off.
    ⚠️ **THE PLAYOFFS CAN NEVER BE SIMMED.** `simNext()` returns null outside `phase === 'regular'`:
    the semifinal and the Max Bowl are the two games the whole year is for.
  - **🎮 TAKING OVER AT HALF TIME PUT THE GUARD LIST FOUR DEEP.** `startSeasonGame` now takes an
    optional `resume` ({my, opp, quarter}) and seeds the score after `beginGame` — without it the
    call is byte-identical. That game flies `G.simTakeover`, which now sits beside `drillGame`,
    `houseGame` and `allStarGame` on the streak, the ladder and the staff, plus **one line in
    records.js's single `beat()` guard** (the same one place 🎲 house rules uses). Without it you
    could sim to 28-0, take over, and bank a "personal best" the computer scored for you. It DOES
    still count in the standings — a win is a win in the table.
  - **🐛 v2.4's BUG, AND IT IS A GOOD ONE: THE TAKEOVER GUARD NEVER FIRED.** simgame.js kept its OWN
    copy of the flag, set it in `takeOver()` and then called `startSeasonGame` → `beginGame` → which
    RESETS the flag. The mirror was switched off a microsecond after it was switched on, so the
    record book was never actually protected. `TDSim.takeover()` now READS `G.simTakeover`.
    **ONE FLAG, ONE OWNER — a flag two files both write is a flag that will disagree with itself.**
    (Related to the v1.94 lesson about *where* a flag is cleared; this one is about *who* owns it.)
  - **🎲 Two smaller rules worth keeping:** the tick-in uses `setInterval`, not rAF — **a scoreboard
    that stops when you look away is a bug** (same family as the film.js playback timer) — and the
    quarter-by-quarter split decomposes the score into real 7s and 3s so it **always adds up to the
    engine's exact total** (verified for every total 0–70). The drama is invented; the score is not.

  - **📋 v2.3 — THE SCOUTING REPORT, AND THE RULE THAT SHAPED IT: THE CARD HAS TO BE TRUE.**
    A pre-kickoff card that said "expect the pass" and meant nothing would teach Max to ignore his
    own coaches, so `TDScout.passLean()` does both jobs — it is what the card SHOWS *and* what the
    CPU ROLLS AGAINST. ⚠️ **There are TWO places the other team calls a play and both had to be
    wired**: `DefenseSim.play()` (1-player's tap-to-progress drive, a flat `0.56` for every team in
    the league until now) and `pickRedFormation()` (2-player's live defense, where the look already
    leaned run/pass but was picked by an even shuffle). Miss either and half the game contradicts
    the card. The tendency is derived from the team's own ⭐ ratings — a monster offense throws it
    (KC 10/7 → 72% pass), a defense-first club hands it off (CHI 5/8 → 40%) — with a fixed seed off
    the team code so **a team plays the same way every time you meet it and can actually be learnt**
    (and so a 🚚 rename never changes how a team plays: the seed uses `ratingKey`).
    ⚠️ **The league average is still 0.56** (measured 0.5711 across all 32 teams): spreading teams
    out must change WHO is dangerous in which way, not how hard the league is. With `scout.js`
    missing, `pickRedFormation` returns to an exactly even shuffle (verified 207/193/201/199 of 800)
    and the sim to the flat 0.56.
  - **📋 HOLDING THE KICKOFF IS THE OTHER HALF.** `beginGame` asks `TDScout.pregame()`, and a `true`
    answer means "the card is up, you wait" — `G.state` is still `'menu'` there and `update()`
    returns early on `'menu'`, so the game is **fully parked with nothing running behind it**.
    ⚠️ **Every path back calls `done`** (the button, the backdrop, a 45s safety timer) and
    `release()` is once-only — the 🚩 flag.js discipline, which is what keeps a held game from
    becoming a stuck game. The Phaser keyboard is disabled while the card is up, **or SPACE would
    call `startGameWithTeam()` and start a second game behind it**.
  - **📋 EVERYTHING ELSE ON THE CARD IS READ, NEVER INVENTED** — the real ⭐ ratings, the real season
    standings, a head-to-head counted game by game, and their star *borrowed from* 📊 League Leaders
    (`TDLeaders._rivalStar`) so the two screens never disagree about who their best player is.
    ⚠️ **The head-to-head refuses games that teach you nothing**: a 🎲 house-rules game (it asks
    `TDHouse.live()`, exactly as records.js does before saving a personal best), a ⏱️ drill and the
    🌟 All-Star Game. Verified end-to-end: a real 63-0 giant-ball game recorded nothing, a real
    21-17 game recorded exactly. Zero new `endGame` lines — the history wraps `TDGameStats.finish`
    (the injuries.js trick), which runs *before* `TDHouse.endGame()` clears the silly-game flag.
  - **🐛 v2.3 FIXED ONE IN VERIFICATION: "about 5 throws in 10" for a team that leans RUN.** The
    lean was being read out as a whole number out of ten, so a 48%-pass team's sentence said the
    even split the sentence was trying to say it wasn't. It now reads out as a percentage.
  - **🧪 TWO TESTING LESSONS FROM THIS PICK, BOTH COST TIME.** ① **A long synchronous loop makes the
    preview pane reload itself** — 3,000 iterations of `pickRedFormation` did it — and the reload
    lands on the **browser-cached previous build**, where the new module simply does not exist. That
    looks exactly like "my feature is broken". Chunk verification loops and yield. ② **A hidden pane
    suspends network I/O** (`ERR_NETWORK_IO_SUSPENDED`), so scripts silently fail to load and
    `__td`/`TDScout` come back undefined — take a screenshot to wake the pane, *then* reload. ③ And
    when a src file changes but keeps the same `?v=`, the browser serves the stale copy:
    `fetch(url, {cache:'reload'})` then reload.

  - **🐛 v1.99 ALSO FIXED A BUG LIVE SINCE v1.84: `TDStaff.gameWon` WAS NEVER CALLED.** staff.js had
    the levelling code from the day it shipped and nothing in main.js ever invoked it (`git log -S`
    confirms the line never existed), so for fifteen versions the screen promised "every game you win,
    they get better" and no coach ever levelled up once. `endGame` now calls it with the same guard
    list as the streak and the ladder. **Lesson: an exported function nobody calls looks exactly like
    a working feature — when a module exposes a hook, grep for its CALLER before believing it works.**
  - **📝 Round 10's picks all hang off EXISTING hubs** — 🛍 Pro Shop (ball, mascot, house rules,
    rebrand), 🏆 Trophy Case (poster, all-star, awards) and the 🎯 Practice Arcade (the quiz). Still
    **no new front-screen chips**, per the v1.44/45 lesson.
  - **🚩 THE COACH'S CHALLENGE IS THE ONLY FEATURE THAT CHANGES A CALL MID-GAME.** It uses the
    "hold the clock, ask, roll on with the answer" shape the ⚡ onside kick has used since v1.63:
    `endPlay` asks `TDFlag.offered(call)`, and a yes parks `G.deadUntil = MAX_SAFE_INTEGER` and calls
    `TDFlag.ask(done)`. ⚠️ **Saying yes PARKS A LIVE GAME, so every path back must call `done`** —
    throwing, declining, the 6s panel auto-timeout, and `ask()` with nothing pending all do. If you
    ever add a fourth path, it must call back too or the game freezes. ⚠️ **It is `window.TDFlag`,
    NOT `TDChallenge`** — that name belongs to 📋 Daily Challenges (v1.35). Needing a timeout to throw
    is also why the ⏱️ drill can never offer one; that is not special-cased anywhere.
  - **🏥 INJURIES OWN A NEW THING: THE BENCH.** Before v1.88 the squad was exactly the 8 starters
    in `tdr-roster` and nothing else. `injuries.js` signs 4 backups (`tdr-injury`) and works by
    REALLY SWAPPING a stand-in into the roster — `TDDraft.playerAt` / `TDDraft.swapIn` /
    `TDDraft.makeBenchPlayer` are new additive helpers in `draft.js`. That swap is the whole trick:
    team strength, the box score, ⭐ Player of the Game, 🌱 growth and 🌟 nicknames all read the
    roster, so one swap makes every one of them show the man who actually played. ZERO main.js edits
    (it wraps `TDGameStats.finish`, after the original, so the man who played gets the credit).
    ⚠️ **`heal()` must check the stand-in is STILL in that slot before swapping the starter back** —
    Free Agency and the draft can both replace a starter mid-injury, and swapping back blindly threw
    away a signing the player had paid for. If the slot changed, your signing wins and the returning
    man goes to the bench. ⚠️ **The bench is kept within 14 of the squad average (`BENCH_GAP`)** —
    a bench frozen at signing strength drifts further behind every week until one injury guts the
    team. Fairness rules that must survive any edit: one hurt at a time, 1–3 games, a guaranteed
    clear game after each, nothing before 4 games played, always somebody available, never lost for good.
  - **⏱️ THE TWO-MINUTE DRILL IS THE FIRST PICK THAT REALLY TOUCHES `main.js`.** Everything up to
    v1.86 was a self-contained `src/X.js` with a hook or two. The drill had to change how a game
    STARTS (no kickoff, a rigged 0–4 scoreboard, ball on your own 20, no timeouts) and how it ENDS
    (one possession only), so `main.js` now carries a small set of `G.drillGame` guards:
    `beginGame` takes a 6th `isDrill` arg; `tickPeriodAtBoundary` returns `'gameover'` for a drill
    (no 5th quarter, no overtime); the two `G.next.fresh` possession-change sites call `endGame()`
    instead of `startCpuDrive()` — ONE line each, and it covers both winning and losing;
    `returnToMenuFromGameOver` reopens the drill screen; and `TDStreak`/`TDRanked` are skipped for
    drills so failing one costs you nothing. **Every guard is written so the flag being off leaves
    the original behaviour byte-identical — when editing near these, keep it that way.**
    Four points down is load-bearing: three leaves a field goal as a safe fallback, seven lets you
    play for a tie. `DRILL_SECONDS` / `DRILL_DEFICIT` sit beside `NUM_QUARTERS`.
  - **🏕️ Training Camp grew past its board description on Max's instruction** (2026-09-01): the
    board said "put ONE player on a programme"; he asked for the whole squad in camp with one or
    two breaking through per game, plus an upgradeable facilities section. It hands XP to the
    existing 🌱 Player Growth system in `draft.js` via two new additive helpers there,
    `TDDraft.grantXp(idx, xp)` and `TDDraft.squad()` — deliberately NOT a second rating system.
- **Name:** the game is now **Touchdown Fun** (renamed from "Touchdown Rush" in v1.13). Only the
  *player-facing name* changed. On purpose we did NOT rename the repo, the folder, the
  `maxthestar.github.io/touchdown-rush` web address, the `tdr-` save keys, or the Abacus world-counter
  namespace `touchdown-rush-maxthestar` — changing those would break the live link and wipe everyone's
  saved coins/uniforms/streak and the worldwide counters. The name and the plumbing are allowed to differ.
- **Live site:** https://maxthestar.github.io/touchdown-rush/ (GitHub Pages, served from `main`).
- **Last updated:** 2026-09-13.
- **📦 CrazyGames portal build:** refreshed to v1.57 on 2026-08-22 and staged in
  `~/Desktop/CrazyGames Submission/` (`touchdown-fun-READY.zip` — 568 KB, 33 files, index.html at root).
  Recipe = a COPY of the repo with 3 changes so it makes ZERO external requests: vendor Phaser (CDN→local
  `phaser.min.js`), swap `src/stats.js` for a no-network stub (keeps the `TDStats` API, local saves only),
  strip the `#side-tracker` aside + the external `og:image`/`twitter:image`/`og:url` meta. Verified it
  boots, plays, and makes 0 external requests with 0 console errors. Dad does the actual signup + upload
  (see the folder's "READ ME FIRST" guide). Rebuild this zip from the repo before each upload.
- **✅ v1.33 (the 🎡 Lucky Spin) is PUSHED & LIVE** — the first Round-3 feature, shipped 2026-08-15
  (`src/spin.js` new; `index.html` + `src/shop.js` edited; commit `6adfd4b`).
- **✅ v1.34 (🎡 FREE SPINS in the daily rewards) is PUSHED & LIVE** — shipped 2026-08-15 (commit `693127f`).
  Edits: `src/spin.js` (free-spin credits), `src/shop.js` (3 daily days → free spins), `index.html`
  (badge + credits note + legend), `?v=51`.
- **✅ v1.35 (📋 DAILY CHALLENGES) is PUSHED & LIVE** — the 2nd Round-3 pick, shipped 2026-08-15 (commit
  `4d61638`). New `src/challenges.js`; 6 one-line `TDChallenge.bump()` hooks + an `onMenu()` hook in
  `src/main.js`; a menu bar + modal + toast in `index.html`; `?v=52`.
- **✅ v1.36 (🏆 TROPHY CASE) is PUSHED & LIVE** — the 3rd Round-3 pick, shipped 2026-08-15 (commit
  `9ee2334`). New `src/trophy.js` (read-only showcase); one `TDShop.uniformCatalog()` export in
  `src/shop.js`; one `onMenu()` hook in `src/main.js`; a menu bar + modal in `index.html`; `?v=53`.
- **✅ v1.37 (🌱 PLAYER GROWTH) is PUSHED & LIVE** — the 4th & last Round-3 pick, shipped 2026-08-15. All in
  `src/draft.js` (growth math + roster UI) + two one-line hooks in `src/main.js` (`addGrowth` in endGame,
  `onMenu`) + a sprout badge & growth CSS in `index.html`; `?v=54`. **🎉 The Round-3 board is fully swept.**
- **✅ v1.38 (😈 RIVAL NEMESIS) is PUSHED & LIVE** — the 1st Round-4 pick, shipped 2026-08-15. New
  `src/nemesis.js`; a `startRivalGame` on the `window.TDGame` bridge + a `rivalGame` flag/buff/record hooks
  in `src/main.js`; a 😈 RIVAL button + modal & CSS in `index.html`; `?v=55`.
- **✅ v1.39 (🏅 ACHIEVEMENT BADGES) is PUSHED & LIVE** — the 2nd Round-4 pick, shipped 2026-08-17. New
  `src/achievements.js` (`window.TDAchieve`): 20 badges — 10 milestones read from career totals + 10
  live "big first" moments (💣 40-yd TD, 🔥 hat trick, 🦅 pick-six, 🥅 long FG, 🎩 trick score, ✌️ 2-pt,
  💪 broken tackle, 🛡️ shutout, 💥 blowout, 😤 comeback). Each pops a gold `#ach-toast` ribbon + pays
  coins; the Trophy Case badge wall now draws the full set (with a `0/20` count). Old saves are seeded
  silently (no spam). Wiring: eight one-line `TDAchieve.*` hooks in `src/main.js`, a `listForCase()`
  read in `src/trophy.js`, toast element + CSS + `0/20` label in `index.html`; `?v=56`.

### 🆕 Round 5 — "The Hook Board" (a fresh chart, opened 2026-08-17)

A new Add-On Draft Board (Artifact `ad034ff2-f062-455c-b022-01881a083ab2`) with eight retention add-ons
ranked easiest→hardest. Built so far: 🔥 Streak Heater, 📖 Record Book, 🎟️ Reward Road, 🃏 Card Packs,
and now 🏟️ Stadium Builder (the 5th pick). On deck: 🏅 Ranked Ladder, 🎯 Practice Arcade, 🎬 Film Room.

- **✅ v1.40 (🔥 STREAK HEATER) is PUSHED & LIVE** — the 1st Round-5 pick, shipped 2026-08-17. New
  `src/streak.js` (`window.TDStreak`, key `tdr-streak` = `{cur,best}`): back-to-back wins pay an
  escalating coin bonus (×2 = +5 … +30 cap) folded into the payday total, a fiery `#streak-fire` banner
  flies in on a streak win (and a cold "snapped!" flash when a hot run ends), and a `#streak-flame` pill
  shows top-right on the menu only while a streak is alive (tap it to flare). Wiring: one
  `TDStreak.recordResult()` in `endGame` + one `onMenu()` hook in `src/main.js`; pill + banner + CSS in
  `index.html`; `?v=57`.
- **✅ v1.41 (📖 RECORD BOOK) is PUSHED & LIVE** — the 2nd Round-5 pick, shipped 2026-08-17. New
  `src/records.js` (`window.TDRecords`, key `tdr-records`): tracks personal bests — most points in a
  game, biggest win, longest TD, longest FG, most TDs in a game (best win streak read live from
  streak.js) — plus a live-read Career shelf (games, level, Max Bowls, coins, badges). Beat a best and a
  gold `#rec-toast` "NEW RECORD!" ribbon flashes at game's end (queued, capped at 3 so a big game can't
  spam). Opened from the Trophy Case via an "📖 OPEN RECORD BOOK" button → its own `#records-modal`
  (reuses the `.trec` tiles; beaten-this-game records glow gold). Wiring: four one-line `TDRecords.*`
  hooks in `src/main.js` (startGame / td / fg / gameOver); button + modal + toast + CSS in `index.html`;
  `?v=58`.
- **✅ v1.42 (🎟️ REWARD ROAD) is PUSHED & LIVE** — the 3rd Round-5 pick, shipped 2026-08-17. New
  `src/road.js` (`window.TDRoad`, key `tdr-road` = `{rp,claimed}`): a free tier ladder — finishing a game
  earns +10 road points (a win adds +10 more), and passing a tier's line lights up its 🎁 CLAIM button
  (rewards are coins via `TDShop.earn` and/or free spins via `TDSpin.grantFreeSpins`, escalating; the
  road never ends — every +300 RP past the last tier is another 200-coin bonus). A 3rd slim menu bar
  (`#road-bar`, teal, glows when a reward is ready) opens `#road-modal`, which draws the tier track with
  CLAIM buttons (a 400 ms debounce stops one tap claiming two tiers). Wiring: one `TDRoad.addPoints()` in
  `endGame` + one `onMenu()` hook in `src/main.js`; bar + modal + CSS in `index.html`; `?v=59`.
- **✅ v1.43 (🃏 CARD PACKS) is PUSHED & LIVE** — the 4th Round-5 pick, shipped 2026-08-17. New
  `src/cards.js` (`window.TDCards`, key `tdr-cards` = `{owned,packs,plays}`): an 18-card collectible set
  across 4 rarities (Common/Rare/Epic/Legendary, weighted 60/27/10/3). Open a pack → 3 cards (the 3rd is
  always Rare-or-better), new ones fill the album, doubles auto-sell for coins (5/15/40/120). Earn a free
  pack every 3 games (starter pack on first load) or 🃏 BUY PACK for 150 🪙 (`TDShop.spend`). Opened from
  the Pro Shop via a "🃏 CARD PACKS" button → `#cards-modal` (opener + animated reveal strip with NEW!/
  dupe tags + the album grid); an unopened-packs badge sits on the 🛍 SHOP menu button. Wiring: one
  `TDCards.gameDone()` in `endGame` (celebrates an earned pack) + one `onMenu()` hook in `src/main.js`;
  shop button + badge + modal + CSS in `index.html`; `?v=60`.
- **✅ v1.44 (📱 PHONE-LAYOUT FIXES) is PUSHED & LIVE** — shipped 2026-08-18. CSS-only (`index.html`):
  (1) On phones the 540×720 FIT canvas letterboxes so the Phaser "CHOOSE YOUR TEAM" title (internal Y=56)
  lands ~screen Y 185–205 — where a 3rd stacked bar sat. A `@media (max-width: 500px)` block tightens the
  three status bars (challenges / trophy / Reward Road) to height 25 with tops +92/+120/+148, packing them
  back into the old two-bar footprint so the Reward Road bar clears the title (verified +1–8px on 375×812
  & 390×844). iPad keeps the roomy default (34px) — the road bar sits below the title there. (2) The Card
  Packs reveal used content-box 92px cards that wrapped 2+1 on phones; now `box-sizing:border-box`,
  `width: calc((100% - 16px)/3)`, `max-width:116px`, `flex-wrap:nowrap` → three cards always fill one row
  (shrink on phones, capped on iPad). `?v=61`. Verified all four Round-5 modals on both phone & iPad.
- **✅ v1.45 (📱 iPad TITLE FIX) is PUSHED & LIVE** — shipped 2026-08-18. The centered Phaser "CHOOSE YOUR
  TEAM" title (world x 121–419) reached LEFT into the fixed top-left status bars on wide screens (measured
  39px overlap on iPad — its left edge at screen x≈187 vs the bars' right at x≈226), and there's no
  vertical room to drop it below them (the huge team code sits right underneath). Fix in `src/main.js`
  `buildTeamMenu`: a `fitTitle()` that, on wide screens (`innerWidth ≥ 700`), shrinks the title just enough
  for its left edge to clear the bars — `scale = max(0.62, (270 − 232·540/vw)/halfWidth)` — and re-runs on
  `scene.scale` resize. Phones (bars compacted up out of the way) keep the title full size. Verified +6px
  clearance on iPad mini 744 (scale .68), iPad 834 (.80) & iPad Pro 1024 (.99, near full); phone untouched
  (scale 1, clears vertically). `?v=62`.
- **✅ v1.46 (🔇 QUIET THE 404s) is PUSHED & LIVE** — shipped 2026-08-18. The live console showed
  "Failed to load resource: 404" from `stats.js` reading the **world review counter**: Abacus `/get` 404s
  a counter nobody has ever hit (worldwide `reviews` was still 0/uncreated), and the browser logs that 404
  no matter how the `fetch` is handled — code can't hide it. Fix: `peek()` now, on a 404, quietly
  `/create`s the counter at 0 once (guarded by an in-memory flag + a persistent `tdr-seeded-<counter>` so
  it can never fire twice or hit an existing counter → no 409), after which every read is a clean 200. The
  dashboard's `peekCareful` geo-scan is left ALONE on purpose (auto-creating ~250 country counters would be
  wrong). Also created the live `reviews` counter at 0 by hand so it's clean immediately, not after one
  residual 404. `?v=63`; `dashboard.html` stats.js bumped `?v=22→23`.
- **✅ v1.47 (🔇 QUIET THE DASHBOARD SCAN) is PUSHED & LIVE** — shipped 2026-08-18. `dashboard.html` ONLY
  (game unchanged, still `?v=63`). The 🌍 player-tracker used to scan all 249 country codes on every visit,
  and the ~244 countries with no players each 404'd (Abacus has no "list keys" endpoint — probed, none —
  and auto-creating 249 country counters would be wrong). Now a normal load / 🔄 refresh only re-checks the
  flags already in `tdr-known-countries` — those all exist, so the console stays quiet (0 geo requests when
  none are known yet; we deliberately don't probe the viewer's own country, which may have no counter) —
  and a new **🔍 "find countries"** button runs the full world-discovery stroll on demand
  (that's the only way to find new countries, and it necessarily 404s the empty ones — so it's opt-in, not
  every visit). Verified: normal load = 0 console errors; 🔍 = full stroll runs (chatty on purpose).
- **✅ v1.48 (🏟️ STADIUM BUILDER) is PUSHED & LIVE** — shipped 2026-08-19 (`?v=64`), the 5th Round-5 pick. New
  `src/stadium.js` (`window.TDStadium`, key `tdr-stadium` = `{stands,field,lights,screen,roof,extras}`, each
  a tier index 0…3): build up your own home stadium by spending coins on SEATING, THE FIELD, LIGHTS,
  JUMBOTRON, THE ROOF and GAME-DAY EXTRAS. Each upgrade grows a little emoji stadium in the pop-up (more
  seat rows, day→night→laser sky, a dome, a jumbotron, a jet flyover, champion turf), raises your STADIUM
  LEVEL (0…18) and packs in more FANS (8,000 → 97,900 maxed). The hook: **gate receipts** — bigger crowd =
  bonus coins at the end of every game (`gateReceipts()` = `min(15, floor(capacity/6000))`), so it pays you
  back the more you build. Lives INSIDE the 🛍 Pro Shop (a "🏟️ STADIUM" button next to Card Packs, with a
  ⬆️ badge when you can afford an upgrade) — deliberately NO new menu bar/chip, so the delicate phone
  status-bar/title layout (v1.44/v1.45) is untouched. Reuses the `.chal-row`/`.chal-btn` row look and a
  400 ms buy debounce (same as Reward Road). Wiring: one `TDStadium.gameBonus()` in `endGame` (before the
  FINAL screen, so gate receipts land in the payday) + one `onMenu()` hook in `src/main.js`; shop button +
  `#stadium-modal` + `.stad-*` CSS in `index.html`; new `<script src="src/stadium.js?v=64">`; game bumped
  `?v=63`→`?v=64`. Verified live via DOM/JS: clean boot (0 errors), buy deducts coins & grows the stadium,
  can't-afford shows a gentle note (no purchase), debounce blocks double-taps, `gameBonus` pays into the
  payday (a real `endGame()` tallied +15 with 0 errors), persistence works, maxed render is correct, and
  the pop-up has no horizontal overflow on a 375 px phone.

### 🆕 Round 6 — "The Superstar Board" (a fresh chart, opened 2026-08-19)

A new Add-On Draft Board (Artifact `e9e25465-46cc-429a-853b-fe0790815343`, a night-stadium football
draft-board design) with eight fun picks ranked easiest→hardest: ①📣 Hype Announcer ②🎉 Halftime Show
③🎽 Uniform Designer ④⚡ Power-Up Plays ⑤🏅 Ranked Ladder ⑥🎯 Practice Arcade ⑦🏆 Playoff Tournament
⑧🎬 Film Room. (Picks ⑤⑥⑧ carried over from Round 5.)

- **↔️ Pick ①📣 Hype Announcer — SKIPPED as already-in-game.** The game already has a rich live
  play-by-play system: `sayComment()` fires punchy calls on snaps / runs / sacks / picks / safeties (small
  in-world text at 270,235) and `showBanner(msg,big)` shows the big score callouts ("TOUCHDOWN! +6"). A
  second commentary layer would just duplicate/clutter it, so we moved on rather than build something
  redundant. (If Max wants MORE hype later, the real gap is juicier *visuals* on marquee moments, not more
  text — a separate polish task.)
- **✅ v1.49 (🏅 RANKED LADDER) is PUSHED & LIVE** — shipped 2026-08-19 (`?v=65`), the 5th Round-6 pick
  (built first, since Pick ① was redundant). New `src/ranked.js` (`window.TDRanked`, key `tdr-ranked` =
  `{step,stars,peak,w,l,champ}`): a competitive rank you climb by WINNING — Bronze → Silver → Gold →
  Platinum → Diamond → 👑 Champion, three divisions each (III→II→I), 3 ⭐ to fill a division. A win = +1 ⭐
  (fill three → promote, +30 🪙, or +100 for a whole new tier); a loss = −1 ⭐ (can drop a division) but you
  **never fall out of a tier once earned** (the division floor holds — keeps the badge safe). Champion is
  the top: wins there add Champion stars. Distinct from the XP *level* (which only ever grows) — rank
  reflects how you're playing NOW. Wiring: one `TDRanked.recordResult(won)` in `endGame` BEFORE the FINAL
  screen (so promotion coins count in the payday) which also flies in a `#rank-toast` ribbon on any rank
  change; opened from the 🏆 Trophy Case via a "🏅 RANKED LADDER" button → `#ranked-modal` (big rank badge +
  ⭐ row, the full tier climb lit up to your peak, W–L / win-rate / best-rank). No new menu bar (phone
  layout untouched). Verified live via DOM/JS: promotions/new-tier/demotion/tier-floor all correct, coins
  30/100/40 exact, Champion accrual + no champ demotion, `endGame` pays into the payday with the ribbon
  over the game-over screen (0 errors), and the pop-up has no overflow at 375 px.
- **✅ v1.50 (🎉 HALFTIME SHOW) is PUSHED & LIVE** — shipped 2026-08-19 (`?v=66`), the 2nd Round-6 pick.
  New `src/halftime.js` (`window.TDHalftime`, no persistence — it's an in-the-moment mini-game): at
  HALFTIME a quick tap-to-the-beat show plays — the band strikes up, a big 🥁 pulses on the beat, and you
  tap along to fill a HYPE METER before a 6-second timer runs out. Tap ON the beat (while the drum glows)
  for a PERFECT (+11 vs +5). Fuller meter → better rating (1–3 ⭐) → more bonus coins (5…25, into the
  game's payday), with a 🎉 celebration spray. **Integration is deliberately non-invasive:** it's a DOM
  overlay (`#halftime-modal`) shown ON TOP of the existing halftime break via a single line in
  `startBreak()` — `if (kind === 'half' && window.TDHalftime) TDHalftime.start();`. The overlay covers the
  field so taps drive the show (the "tap to continue" listens on the game *canvas*, a sibling beneath, so
  those taps never leak through), and the game keyboard is switched off while it's up so SPACE can't skip
  the break. When the show finishes it awards coins, flashes the result, then tucks itself away after ~2 s
  — revealing the untouched break screen (score + silly ad + "tap to continue") to tap through to the 2nd
  half. Verified live via DOM/JS: taps fill the meter (+5 / on-beat +11), rating+coins correct (25 at
  100%), the real `startBreak('half')` flow works end-to-end (show on top, break built underneath, keyboard
  off, NO premature resume; then dismiss → keyboard back → `endBreak()` resumes the 2nd half), 0 errors,
  no overflow at 375 px. **NOTE:** the 6-second timer means a `start()` left running between DOM-poke tool
  calls will auto-finish on its own (that's correct behaviour, not a bug) — test the coin award in one
  synchronous call.
- **✅ v1.51 (🎽 UNIFORM DESIGNER) is PUSHED & LIVE** — shipped 2026-08-19 (`?v=67`), the 3rd Round-6 pick.
  New `src/uniform.js` (`window.TDUniform`, key `tdr-custom-uniforms` = an array of
  `{id,abbr,name,jersey,helmet}`, jersey/helmet as `0xRRGGBB` numbers — same shape as the built-in
  uniforms). Design your OWN kit: pick a jersey + helmet color from a 16-swatch palette, name it (🎲
  random-name button), with a live SVG jersey+helmet preview that recolors as you go. SAVE it to your
  Locker (a wardrobe, cap 6, each editable/deletable). **Integration:** a saved kit is just a two-color
  "team", so `allTeams()` in main.js now `.concat(TDUniform.customTeams())` → custom kits appear right in
  CHOOSE YOUR TEAM and the field chibi wears them (the player texture is drawn from exactly
  `jersey`+`helmet`, so NO new art). Saving jumps the menu to the new kit via the existing
  `window.TDMenu.showTeam(abbr)` bridge; I also added a small `TDMenu.refresh()` (clamps `G.menuIndex` +
  repaints) so deleting the kit you're currently "standing on" can't leave the menu card pointing past the
  end of the list. Lives in the 🛍 Pro Shop (a "🎽 UNIFORM DESIGNER" button by Card Packs/Stadium) — NO new
  menu chrome. Verified live via DOM/JS: design→save (hex→int colors, persisted), kit in
  `allTeams()`/`teamByAbbr`, menu jumps to it, a real `startGameWithTeam()` wears it (`window.TEAM` = the
  custom colors) w/ 0 errors; edit-in-place (same id, no dup); validation (empty name / identical colors
  blocked); delete + the delete-while-worn clamp (start-game did NOT crash); the 6-kit cap (save blocked +
  ＋NEW hidden at cap, back below); no overflow @375px. Two small main.js edits only (`allTeams()` concat +
  `TDMenu.refresh`).
- **✅ v1.52 (⚡ POWER-UP PLAYS) is PUSHED & LIVE** — shipped 2026-08-19 (`?v=68`), the 4th Round-6 pick.
  New `src/powerup.js` (`window.TDPowerup`, key `tdr-powerup` = the equipped power id). A once-a-game HERO
  MOVE you equip ahead of time and fire YOURSELF at the right moment (vs the Lucky Spin's random buffs):
  ⚡ TURBO LEGS (×1.7 run speed, 3 s), 🧤 STICKY HANDS (+0.6 catch, 4.5 s), ❄️ FREEZE DEFENSE (defenders
  ×0.15 speed, 2.6 s). Equip one in the 🛍 Pro Shop ("⚡ POWER-UP PLAYS" button → `#power-modal` picker);
  in a game, a `#btn-power` ⭐ button in `#ingame-ctrls` fires it — only mid-play (state `live`/`pass`),
  once per game (button greys via the shared `.off`; a `#power-flash` splash + hint toasts). **Uses the
  exact safe mechanism the Lucky Spin does — no game-loop rewrite:** `TDPowerup.speedMult()/catchAdd()/
  defSlow()` are live multipliers folded in by shop.js (`speedMult() *= puSpeed()`, `gloveBoost` `extra +=
  puCatch()`) and by ONE line in main.js `updateDefense` (`boost *= TDPowerup.defSlow()`); idle = ×1/+0/×1
  so no-fire is byte-identical baseline. Only other main.js edit: `TDPowerup.newGame()` in `beginGame`
  (resets your one use). Verified live via DOM/JS: equip+persist; fire TURBO in a live play → `speedMult`
  1.2→2.04 (folds into `runSpeed`); STICKY → `gloveBoost.catchBonus` 0.2→0.8; FREEZE → `defSlow` 0.15 and
  the `updateDefense` fold runs clean across 1.5 s of pumped frames (0 errors); once-per-game guard (2nd
  fire blocked), must-be-live guard (presnap fire → hint, not used), `newGame` resets; the in-game button
  shows the equipped icon and all FOUR in-game buttons (⏱/🧩/🎩/⭐) fit a 375 px phone (right edge 363<375);
  picker no overflow. **NOTE:** checked the Spin overlap first (as promised) — kept it distinct by making
  it player-*triggered* + swapping in FREEZE (which the Spin has no equivalent of).
- **✅ v1.53 (🎯 PRACTICE ARCADE) is PUSHED & LIVE** — shipped 2026-08-19 (`?v=69`), the 6th Round-6 pick.
  New `src/arcade.js` (`window.TDArcade`, key `tdr-arcade` = `{target: best pts, fg: longest FG yd}`). A
  self-contained hub of skill drills you can play any time (no full game) — **purely additive, ZERO edits
  to main.js/shop.js** (like the Halftime Show, it's its own little DOM world and never touches the Phaser
  sim; it just pays coins via `TDShop.earn`). Two drills: **🎯 TARGET PRACTICE** (targets pop up on a
  yard-lined field, tap them before they vanish, 🔥 combo bonus for chains, 20 s clock — 10+combo pts/hit,
  best pts saved) and **🦵 FIELD GOAL CHALLENGE** (a marker sweeps a meter, tap KICK to stop it in the
  green zone; a make backs you up 5 yd — the green shrinks + sweep speeds up — miss and you're out; longest
  made yd saved). Coins: target `min(20, pts/25)`, FG `min(25, makes×4)`; a 🏆 NEW BEST! ribbon + celebrate
  on a record. Opened from the 🛍 Pro Shop ("🎯 PRACTICE ARCADE" button); `#arcade-modal` swaps
  `#arc-stage` between hub / drill / result and shows `#arc-hud`. Verified live via DOM/JS: hub renders
  both cards+bests; target hit scores (10→12 w/ combo); FG make/miss judging via `getBoundingClientRect`
  (GOOD in-zone → makes+1/yard+5, wide → NO GOOD → result); result shows score+coins+NEW BEST and persists
  `tdr-arcade`; nav (PLAY AGAIN / ← ARCADE); `close()` clears all spawn/timer intervals (no leak) + resets
  mode + restores keyboard; hub/target/FG all fit a 375 px phone, 0 errors. **VERIFY GOTCHA:** the FG
  drill's tap-judging needs real layout (`getBoundingClientRect`) — a HIDDEN browser pane reports
  `innerWidth 0` so every rect is 0 and kicks read as "wide"; take a screenshot first to wake the pane,
  and always `TDArcade.open()` (not just `_startFG()`) so the modal is actually laid out.
- **✅ v1.54 (🏆 PLAYOFF TOURNAMENT) is PUSHED & LIVE** — shipped 2026-08-21 (`?v=70`), the 7th Round-6
  pick. New `src/playoffs.js` (`window.TDPlayoffs`, key `tdr-playoffs` = `{v,titles,bestRound,run}`): a
  16-team **single-elimination bracket** you jump into from the 🏆 SEASON hub — win FOUR games in a row
  (Round of 16 → Quarterfinal → Semifinal → THE FINAL) to lift the trophy; lose once and you're OUT.
  Everyone else's games auto-play (the same power-rated `simGame` upset math as `season.js`), so the
  bracket fills in around you. Round wins pay +10/+15/+20 🪙 and the title pays a **+150 jackpot**; your
  trophies & furthest run persist. **Mirrors the season.js pattern — the bracket file never touches Phaser.**
  Surgical `main.js` hooks: a `G.playoffGame` flag + a rising `roundBuff()` (no bump R16 → +7.5% in THE
  FINAL, applied to the opponent only) in `beginGame`; a `startPlayoffGame(you,opp)` on the `TDGame` bridge
  (calls `beginGame(team,opp,false,false,true)`); a `TDPlayoffs.reportResult(G.score,G.oppScore)` line in
  `endGame` beside the season one; and a return-to-bracket branch in `returnToMenuFromGameOver`. Opened from
  a `#open-playoffs` button INSIDE the Season modal → its own `#playoffs-modal` (a "YOUR RUN" ladder of
  rungs + trophy cap) — **no new menu chip/status bar** (phone layout untouched). Verified via DOM/JS: a
  4-win run advances 0→1→2→3→champion with the buff rising exactly 1.000/1.025/1.050/1.075 and coins
  +10/+15/+20/+150; a loss knocks you out and crowns the sim winner; the REAL integration (`startPlayoffGame`
  → `beginGame` applies the buff [oppOff matched `tilt(off)×1.05` at round 2] → `__td.endGame()` reports →
  bracket advances → return reopens the modal + clears the flag) is clean; persists across a real reload;
  no overflow at 375px; 0 console errors.
- **✅ v1.55 (🎬 FILM ROOM) is PUSHED & LIVE** — shipped 2026-08-21 (`?v=71`), the **8th & FINAL Round-6
  pick — 🎉 the board is SWEPT!** New `src/film.js` (`window.TDFilm`, key `tdr-film` = an array of saved
  highlights). A **persistent career highlight reel**, deliberately DISTINCT from the transient instant
  replay (which films only the last ~2.5s of the current play and is reset every play). Every touchdown you
  score, we harvest the ball's real route from `G.replay`, boil it to ~30 points, and keep your best dozen;
  open the Film Room from the 🏆 Trophy Case to re-watch them traced out on a `<canvas>` mini-field (◀ ▶ to
  flip clips, 🔁 to replay), each classified 💣 bomb (40+ yд) / 🦅 pick six / 🎩 trick / 🏈 TD, capped at 12
  (weakest dropped when full). **Self-contained** (its own DOM + canvas theater, never touches Phaser) with
  **exactly ONE guarded `main.js` hook**: a `TDFilm.capture({yds:100-G.losYards, opp, q, pickSix, trick,
  frames:G.replay})` line beside the existing `TDRecords.td(...)` in the TD branch of `endPlay`. Opened from
  a `#open-film` Trophy Case button → `#film-modal`. ⚠️ Its playback uses `setInterval` (rAF pauses in bg
  tabs) so in a HIDDEN pane the route traces slowly — a screenshot wakes the pane. Verified via DOM/JS:
  capture classifies types correctly + resamples the path + skips too-short plays; the cap keeps the best 12
  (drops the 3 weakest of 15); the REAL hook fires through `__td.endPlay('touchdown')` (65-yд bomb vs the
  right opp, correct path); ◀▶ nav wraps; the empty state shows a friendly nudge; no overflow at 375px;
  0 console errors. **⚠️ Heads-up:** the `git add` for this commit (`bf23bf1`) also swept in a concurrent
  session's uncommitted CrazyGames edits (a balance pass — `PLAYER_SPEED` 215→205, `DEF_SPEED` 186→190,
  `PURSUE_SPEED` 190→194, `OL_SPEED` 188→193, `BLOCK_DIST` 27→30 — and the `#btn-fs{display:none!important}`
  fullscreen-button hide). Those are good/intended changes and are now live; noted so the history is honest.

### 🆕 Round 7 — "The Franchise Board" (a fresh chart, opened 2026-08-22)

A new Add-On Draft Board (Artifact `b9a02152-c952-4f10-8c97-1f550e8128a5`, reusing the R6 night-stadium
design) with eight brand-new picks ranked easiest→hardest — this round is about making the game feel like
YOURS: ①🕺 Touchdown Celebrations ②⭐ Player of the Game ③📊 Box Score ④🎨 Field Designer ⑤🙋 Create-A-Player
⑥🏈 Special Teams Tricks ⑦🎃 Season Events ⑧📚 Dynasty Mode. (Each was checked against the codebase first —
all eight are genuinely new.)

- **✅ v1.58 (🕺 TOUCHDOWN CELEBRATIONS) is PUSHED & LIVE** — shipped 2026-08-22 (`?v=73`), the 1st Round-7
  pick. New `src/celebration.js` (`window.TDCeleb`, key `tdr-celebration` = `{owned, equipped}`): pick your
  signature end-zone move and it plays a big splashy animation over the field every time YOU score. Eight
  moves — 🙌 Raise the Roof / 🏈 Spike It / 🕺 The Dance (free) and 💪 Flex On 'Em (60) / 🔥 On Fire (120) /
  ⚡ Electric (180) / 👑 Crown Me (300) / 🚀 Blast Off (450) bought with coins via `TDShop.spend` — each with
  one of four animation styles (`bounce`/`spin`/`pulse`/`shake`), 10 flying particles and a name flash.
  **Self-contained** (its own `#celeb-fx` DOM overlay, never touches Phaser) with **exactly ONE guarded
  `main.js` hook**: `if (window.TDCeleb) TDCeleb.play();` beside the other TD hooks in the `endPlay`
  touchdown branch. The picker lives in the 🛍 Pro Shop (a "🕺 CELEBRATIONS" button → `#celeb-modal`, big
  looping preview + an 8-card grid) — no new menu chip/status bar. Honors `prefers-reduced-motion` (drops
  the particles and the bounce, keeps a calm label). Verified via DOM/JS: grid renders 8 cards with correct
  EQUIPPED/EQUIP/price tags; buying spends exactly the price, marks owned + auto-equips, and updates the
  preview; buying while broke is blocked with a friendly note (nothing saved); a REAL `__td.endPlay(
  'touchdown')` fires the equipped move (💪 + `celeb-pulse` + 10 particles, score→6); persists across a
  reload; 3-column grid with no overflow at 375px; 0 console errors — then re-verified on the LIVE site.

- **✅ v1.59 (⭐ PLAYER OF THE GAME) is PUSHED & LIVE** — shipped 2026-08-22 (`?v=74`), the 2nd Round-7
  pick. New `src/gamestats.js` (`window.TDGameStats`, **no persistence** — these are this game's numbers):
  a per-game STAT BOOK that counts catches, carries, yards, TDs, made FGs and takeaways for YOUR drafted
  players, matching each on-field guy to his roster spot (`offense[0]`=QB, `[1]`=RB, `[2]/[3]`=WRs; the
  three defensive starters rotate takeaway credit since the 1-player defense is the mini-map sim). Roster
  names are read **read-only** from `tdr-roster` (no draft.js edits), with friendly fallbacks ("Your QB")
  if you've never drafted. At the final whistle the top performer — scored by
  `td*60 + takeaway*50 + fg*35 + rec*5 + yards + passTd*30 + passYds*0.5` — is crowned in a gold
  `#mvp-modal` spotlight (emoji, name, position pill, stat line, coin bonus) that lands ON the FINAL
  screen ~850 ms after the whistle; the bonus is `8–35` coins scaled by TDs/takeaways/yards. A game where
  nobody did anything awards nothing and shows no card. **Seven guarded one-line main.js hooks:**
  `newGame()` in `beginGame`, `play(result, carrierIdx, gain)` at the top of `endPlay` (after the 2-pt
  early-return; gain = `100-losYards` on a TD, 0 on an incomplete, else `spot-losYards`), `noteCatch()` in
  `catchAndRun`, `noteFG()` in `onKickDone`, `noteTakeaway()` at BOTH turnover spots, and `finish()` in
  `endGame` **before** `buildGameOverOverlay` so the bonus lands in the payday. The game keyboard is
  switched off while the card is up (SPACE can't restart behind it). Verified via DOM/JS: the engine
  credits receptions vs carries correctly (a catch also gives the QB a completion + pass yards + pass TD),
  incompletes credit nobody, FG/takeaway logged, MVP + stat line correct; a REAL `catchAndRun` →
  `endPlay('touchdown')` → `endGame()` crowned the real roster name ("Max Vance · WR · 1 catch · 80 rec
  yds · 1 TD · +19 🪙") with the card on top of FINAL and the keyboard off; dismiss restores it; quiet game
  = no award; no overflow at 375px; 0 errors — then re-verified live.
  **📊 Foundation note:** `table()` returns the full stat sheet (every tracked player + side), which the
  next pick (Box Score) reads instead of duplicating the counting.

- **✅ v1.60 (📊 BOX SCORE) is PUSHED & LIVE** — shipped 2026-08-22 (`?v=75`), the 3rd Round-7 pick. New
  `src/boxscore.js` (`window.TDBoxScore`): a broadcast-style post-game sheet — a final-score strip
  (win/loss tinted), six team-total tiles (total / rushing / receiving yards, TDs, FGs, takeaways) and a
  row per player with exactly what they did, plus a ⭐ POTG tag on the Player of the Game and a gentle
  "quiet day at the office" for anyone who didn't touch it. **It does NO counting of its own** — v1.59's
  `gamestats.js` already keeps the book, so this only READS `table()` / `teamTotals()` / `game()`. That
  means **zero new main.js hooks** and the two can never disagree. `gamestats.js` gained only the
  scoreboard side: `finish(info)` now records `{my, opp, myAbbr, oppAbbr, myName, oppName}` and exposes
  `game()` + `teamTotals()` (team yards = rushing + receiving; `passYds` is deliberately NOT added, since
  it's the QB's view of the same yards). So the single main.js change is passing that info into `finish`.
  Opened from the ⭐ card (`#open-box` "FULL BOX SCORE") or later from the 🏆 Trophy Case
  (`#open-box-trophy` "LAST BOX SCORE") — it holds the last finished game until the next kickoff, with a
  friendly empty state before your first game. Verified via DOM/JS: empty state; a real game (SEA 17–ARI
  10) produced correct totals (54 total / 19 rush / 35 rec / 1 TD / 1 FG / 1 takeaway) and 7 player rows
  with real roster names and exactly ONE ⭐ POTG tag; both entry points open it (and opening from the star
  card closes that card); close restores the keyboard; 3-wide tiles, no overflow, sheet scrolls inside the
  card at 375px; 0 errors — then re-verified live.

- **✅ v1.61 (🎨 FIELD DESIGNER) is PUSHED & LIVE** — shipped 2026-08-22 (`?v=76`), the 4th Round-7 pick.
  New `src/field.js` (`window.TDField`, key `tdr-field` = `{turf, endzone, logo}`): design your home field
  — **8 turfs** (Classic Grass, Emerald, Blue Turf, Red Turf, Purple Reign, Teal Tide, Midnight, Snow Day —
  each a pair of mown stripes), **8 end-zone colours**, and **12 midfield logos** (★ 🏈 ⚡ 🔥 👑 🦅 🐉 🌟 🦈
  🐻 🚀 💎), with a live CSS mock-up of the field in the picker and a "↩︎ CLASSIC LOOK" reset.
  **⚠️ Unlike the self-contained pop-ups, this one really changes the PHASER field:**
  - `drawField` now reads `TDField.look()` for the stripe colours, end-zone colour, and midfield logo —
    guarded, so with `field.js` absent it falls back to the original `GRASS_DARK`/`GRASS_LIGHT`/
    `ENDZONE_COLOR` constants and `★` (byte-identical classic look; the reset restores exactly those).
  - `drawField` collects **everything it creates** into `G.fieldParts`, and a new `repaintField()` destroys
    those before redrawing. Exposed on the `TDGame` bridge, so the designer repaints the real field the
    instant you tap a swatch. **Verified ZERO object leak** — the scene display list stayed at exactly 61
    across three repaints (this was the main risk: `drawField` adds ~23 graphics/text objects each call).
  - `drawField` also seeds the end-zone label from `G.team` now (was hard-coded `'MAX FC'`), so a mid-game
    repaint keeps your team name painted in your end zone.
  - **`field.js` must load BEFORE `main.js`** so a saved design is applied on the very first draw.
  Lives in the 🛍 Pro Shop ("🎨 FIELD DESIGNER") — no new menu chip. Verified via DOM/JS: defaults match
  the original constants exactly; tapping turf/end-zone/logo saves + repaints live (a real game showed a
  genuinely blue field with crimson end zones); no leak; reset restores classic; the design survives a
  reload and is applied at startup (midfield text object literally `👑`); 8 swatches/row at 375px with no
  overflow; 0 errors — then re-verified live.

- **✅ v1.62 (🙋 CREATE-A-PLAYER) is PUSHED & LIVE** — shipped 2026-08-23 (`?v=77`), the 5th Round-7 pick.
  New `src/createplayer.js` (`window.TDCreate`): build ONE custom superstar — name (≤16 chars), jersey
  number (0–99), one of **7 positions** and one of the **10 existing ⭐ traits** — and he joins your MY TEAM
  roster as a real **72 OVR** starter, with a live jersey preview as you type.
  **⚠️ Roster integration is the whole trick here.** The roster lives in `draft.js`'s closure, so writing
  `tdr-roster` from outside would go stale and get overwritten on draft.js's next save. Instead **draft.js
  gained a small API** — `getCustom / setCustom / clearCustom / slotList / traitList` — and createplayer.js
  goes through it, so there's exactly one copy of the truth and MY TEAM, 🌱 growth, trades, payroll, the
  📊 Box Score and the ⭐ MVP award all just work. Your guy is a **completely normal player object** (plus
  `custom: true` and `num`), so nothing downstream needed special-casing. `setCustom(pos)` moves him
  between slots and hands the vacated slot back to a generated 60–70 player, so the team is **always 8
  deep** and there's **only ever one** custom player; `clearCustom()` sends him home the same way.
  draft.js's `playerRow` shows him a "🙋 #N YOURS" tag.
  **UX fix found in testing:** the card and the editor now have SEPARATE buttons (`#cap-edit` ✏️ opens the
  form, `#cap-make` 💾/✨ only ever saves). One button doing both jobs mis-saved the position (picking QB
  landed him at WR) because the first tap re-seeded the draft from the existing player — worth remembering
  if a similar two-mode pop-up shows up again. The game keyboard is off while the editor is open so typing
  a name can't hike the ball. Lives in the 🛍 Pro Shop — no new menu chip. Verified via DOM/JS: create →
  right slot/ovr/trait/number and saved to disk; team overall 64→65 (a fair nudge, still inside the +8%
  cap); EDIT prefills and moving RB→QB lands at slot 0 with the old RB slot refilled (roster still 8,
  exactly 1 custom); 3 growth cycles treat him normally (xp 0→54, potential 79); the stat book/MVP use his
  name; MY TEAM shows the tag; short names rejected; remove restores a normal player; survives a reload;
  no overflow at 375px; 0 errors — then re-verified live (test player cleaned up afterwards).

- **✅ v1.63 (🏈 SPECIAL TEAMS TRICKS) is PUSHED & LIVE** — shipped 2026-08-23 (`?v=78`), the 6th Round-7
  pick. New `src/special.js` (`window.TDSpecial`, no persistence — per-game weapons):
  - **🎭 FAKE PUNT / FAKE FIELD GOAL** — a third choice on the 4th-down panel (`#btn-fake`, worded by
    range). You line up to kick, then run a normal down while the defense sells out for the block.
    **Reuses the 🎩 trick play's proven "defense bites" window** instead of touching the play loop: the
    snap sets `trickActive` + a LONGER `FAKE_BITE_MS` (1050ms vs the trick's 780) because they came to
    block. Measured the real effect — on a normal snap coverage drifts **47.7px AWAY** from the line; on a
    fake it collapses **30.7px TOWARD** it, opening the lane. **Two per game**, and a fake does NOT spend
    your separate 🎩 trick play (verified).
  - **⚡ ONSIDE KICK** — after you score, gamble on getting the ball right back. Offered only when a coach
    really would (you're behind, or Q4). ~22% recovery (measured 23% over 4000 rolls). Recover → you keep
    it at your own 45; fail → they take over at midfield via the existing `G.turnoverSpotCpu` lever.
    **The flow is held open by parking `G.deadUntil` while the panel is up**, then releasing it — no new
    game state was needed, which is what kept this safe.
  - main.js hooks are all guarded: the fake button in `showFourthDownChoice`, a `'fake'` branch in
    `chooseFourthDown`, the bite at the snap, per-play + per-game resets, and the onside offer at the end
    of `onKickDone`. ⚠️ **CSS gotcha:** `#fourth-down .choice` (id+class) outranks a bare `#btn-fake`, so
    the fake's font/padding silently lost until the selector became `.choice.fake` — remember this for any
    button added inside an existing id-scoped panel.
- **✅ v1.64 + v1.65 (🙋 PLAYER on the front screen) are PUSHED & LIVE** — shipped 2026-08-23 (`?v=79`,
  then `?v=80`). **Max asked for Create-A-Player to be reachable straight from the menu** instead of only
  through the Pro Shop, so `#menu-meta` gained a 🙋 PLAYER chip (next to 🏟 TEAM) wired to the same
  `TDCreate.open()`; the Pro Shop button still works. That makes **EIGHT chips**, which needed the
  narrow-screen rules tightened — and shipping it exposed a sizing bug worth remembering:
  **the coin chip is the only variable-width item in that row.** At 641 coins it fit with 5px spare, but
  9999 overflowed by 4px and 10,516 by 8px (Max has had 10k+). v1.65 fixes it two ways: `shop.js`
  (+ draft.js's matching painter) now shorten the CHIP only — `10516 → "10.5k"`, `87400 → "87.4k"` (the
  exact number still shows in the Pro Shop; no coin math changed) — and the ≤380px rules go to chips 32px
  / gap 3 / coin 12px. Verified 641 / 9999 / 10.5k / 87.4k / 1001k all fit (worst case 22px slack), no
  label spill. **The row's HEIGHT is unchanged**, so the XP/challenges/trophy/road bars and the delicate
  Phaser "CHOOSE YOUR TEAM" clearance from v1.44/v1.45 are untouched.

- **✅ v1.66 (🎃 SEASON EVENTS) is PUSHED & LIVE** — shipped 2026-08-23 (`?v=82`), the 7th Round-7 pick.
  New `src/events.js` (`window.TDEvents`, key `tdr-events` = `{played, won}`).
  **⚠️ Max redirected this one mid-build and the redirect was right:** events are NOT a mode you pick from
  a menu — you just start a game during Halloween week and it IS 🎃 HALLOWEEN NIGHT. Twelve events across
  the year, each live for **about a week** (sitting on the real holiday where there is one — he chose
  "auto, wider windows"), so one comes around roughly monthly and still feels like an occasion: Oct 15 is
  a normal day, Oct 31 is not.
  Each dresses the game up completely — **his ideas, built as asked**: 🎃 Halloween = night game, black/
  orange field, 🎃👻🦇🕸️ in the end zones and 🧛🧙 in the stands; 🦃 Turkey Bowl = wind, 🦃🍂🥧 on the field
  and a "TURKEY TIME! 🍽️" party on a win; 🎄 Snow Bowl = blizzard, 🎄🎁⛄ decorations with **🎅 Santa (+🤶🦌)
  in the crowd** and "MERRY CHRISTMAS!" on a win — plus nine more, each with its own colours, weather,
  decorations, crowd and themed win celebration (fired via the existing `TDShop.celebrate`). Playing pays
  +15 🪙, winning +40 more; the events screen (opened from the 🏆 Season hub) tracks the 12-month collection.
  Wiring is all guarded and reuses existing paths: `beginGame` asks `TDEvents.begin()` (no new arg, no new
  bridge call — that's what made "automatic" simpler than the menu version), `drawField` takes the event's
  look FIRST then the Field Designer's, decorations ride in `G.fieldParts` so `repaintField()` clears them,
  `weather.js`'s `forGame()` gained an optional `force` argument, and `endGame` pays out.
  🐛 **Caught in testing:** the field only repainted FOR an event, so last week's Santa was still standing
  around during a normal game afterwards. `beginGame` now repaints EVERY game — verified event days theme
  up (47 field parts) and normal days come back completely clean (23, zero decorations), toggling both ways.

- **✅ v1.67 (📚 DYNASTY MODE) is PUSHED & LIVE** — shipped 2026-08-23 (`?v=83`), the **8th & FINAL
  Round-7 pick — 🎉 the board is SWEPT.** New `src/dynasty.js` (`window.TDDynasty`, key `tdr-dynasty` =
  `{year, history, hof, titles, lastSeen}`): finish a season and the calendar turns — players get a
  birthday, guys past 30 slide a little, and at **34 they retire** (a rookie takes the locker, so the
  roster is always 8 deep) into your 🎓 **HALL OF FAME**. Every season is written into **TEAM HISTORY**
  (year, record, Max Bowl or not). Your 🙋 created player never retires. It runs no games itself —
  `season.js` gained a small `snapshot()`, `draft.js` gained `advanceYear()` + `rosterAges()` (ages
  back-filled for old saves), and ONE guarded line in `endGame` after `TDSeason.reportResult` turns the
  page. Opened from the 🏆 Season hub. 🐛 **Caught in testing:** the "already counted" guard keyed off the
  CURRENT year — which advances the instant we turn the page — so it never matched and one finished season
  counted three times. The mark now describes the finished SEASON (`team:phase:W:L:champion`) and clears
  whenever a season is back in progress. Verified clean-slate: 2026 win 5-1 🏆 → 2027 → lose 2-4 → 2028,
  exactly 1 title, repeats are no-ops, retiree in the HoF, roster stays 8.
- **✅ v1.68 (📱 PORTRAIT TIDY-UP) is PUSHED & LIVE** — shipped 2026-08-23 (`?v=84`). Max's words: on a
  phone the menu was *"really thin and all jumbled together."* Measured at 375×812 it was **five layers of
  chrome in the top 185px** (the 8-chip row + four full-width bars stacked four deep); the bottom two
  overlapped the canvas and the Phaser "CHOOSE YOUR TEAM" title had **10px** of clearance, while ~150px of
  width sat unused to the right. On phones (≤500px) the bars now sit in a **2×2 grid** (XP | CHALLENGES /
  TROPHY | REWARD ROAD): chrome 185px → **118px**, title clearance 10px → **77px**. The streak pill drops
  below the grid, bar innards tighten, `#xp-nums` hides (the fill bar shows progress), and the label is
  shortened to "CHALLENGES" so it reads in full. **Desktop/iPad untouched** — the change is entirely
  inside the ≤500px query, so v1.45's wide-screen title fix still governs there. Verified: no clipping,
  nothing off-screen, no page overflow, all three tappable bars still open their pop-ups.
- **🔁 FULL-GAME REGRESSION PASS (2026-08-23, on the live site):** all **31** feature modules load with
  **0 console errors**; one touchdown correctly fired five systems at once (🕺 celebration, 🎬 film capture,
  ⭐ stat book, 🎃 event theming, score); the whole end-of-game chain works (MVP crowned, 📊 box score built,
  event recorded, payday tallied) and returning to the menu clears the event theme (47 field parts → 23);
  **all 12 pop-ups open cleanly** (Playoffs, Film Room, Celebrations, Box Score, Field Designer,
  Create-A-Player, Season Events, Dynasty, Ranked, Arcade, Trophy, Season). Max's real save was snapshotted
  and restored afterwards.

### 🆕 Round 8 — "The Front Office Board" (a fresh chart, opened 2026-08-23)

A new Add-On Draft Board (Artifact `068b76ea-0171-4dfd-966d-c180461faadf`, same night-stadium design).
This round you run the whole club: ①📸 Sticker Book ②🎙️ Broadcast Booth ③🎯 Weekly Quests ④🚌 Road Trip
⑤💰 Free Agency ⑥🍿 Concession Stands ⑦🎓 Game Plan ⑧📖 Custom Playbook.

- **↔️ Pick ①📸 Sticker Book — SWAPPED OUT as already-in-game.** It was covered twice over: 🏅 Achievement
  Badges (v1.39) already rewards the exact same big moments (💣 40+ yd TD, 🛡️ shutout, 😤 comeback, 🔥 hat
  trick, 🦅 pick six…) on a badge wall, and 🃏 Card Packs (v1.43) already does the album/rarity/duplicate
  half. Max chose **🌟 Player Nicknames** as the replacement rather than build a third collection.
- **✅ v1.69 (🌟 PLAYER NICKNAMES) is PUSHED & LIVE** — shipped 2026-08-24 (`?v=85`), the 1st Round-8 pick.
  New `src/nicknames.js` (`window.TDNick`, key `tdr-nicknames`): nickname the guys on your roster and the
  ANNOUNCER uses it live — "THE ROCKET IS ROLLING!" on a big run, "TOUCHDOWN — THE ROCKET!" on a score,
  "RIGHT TO THE ROCKET!" on a catch. Type your own (≤14 chars) or hit 🎲 for one of 22 ready-made ones.
  **Saved against the PLAYER'S ID, not his roster spot**, so moving him around never hands his name to
  someone else, and a Dynasty retirement takes his nickname with him (stale ids are swept on load so the
  save can't grow). `draft.js`'s `rosterAges()` now returns `id` + `slot` for this. Three guarded main.js
  hooks, each simply swapping in a better line when the ball carrier has a nickname and falling straight
  back to the existing play-by-play otherwise (big-run call in `endPlay`, the touchdown call, and the catch
  call in `catchAndRun`). Lives in the 🛍 Pro Shop — no new menu chip. Verified: 8 rows render, edit/🎲/
  save/delete all work, a REAL touchdown by the nicknamed RB announced "TOUCHDOWN — THE ROCKET!" while a
  non-nicknamed player fell back normally; phone-safe, 0 errors — then re-verified live.

## ✅ Sync status — v1.11–v1.69 are all LIVE (v1.25–v1.29 pushed 2026-08-14; v1.30–v1.38 pushed 2026-08-15; v1.39–v1.40 pushed 2026-08-17; v1.41–v1.47 pushed 2026-08-18; v1.48–v1.53 pushed 2026-08-19; v1.54–v1.55 pushed 2026-08-21 — 🎉 Round 6 swept; v1.56 Film Room whole-field replay + v1.57 tab icon/share image pushed 2026-08-21; v1.58-v1.61 — Round-7 picks 1-4 — pushed 2026-08-22; v1.62-v1.68 picks 5-8 + the PLAYER button + the portrait tidy-up pushed 2026-08-23 — Round 7 swept)

Everything through **v1.19** was committed, pushed, and **live** at maxthestar.github.io/touchdown-rush.
On **2026-08-06** v1.11–v1.14 went up (commit `6daef38`) and **v1.15** (`047623a`); on **2026-08-09**
v1.16–v1.19 shipped together (commit `094c34f`). On **2026-08-10** this batch shipped (cache-buster now
`?v=41`) — **v1.20** (🎩 trick play — flea flicker), **v1.21** (🎮 two-player pass-and-play, finished),
**v1.22** (👑 Maxwell is now a BOSS TEAM), **v1.23** (📅 NFL-style season scheduling — divisions + rivals
twice), and **v1.24** (💰 better players cost more). *(The 🌍 online leaderboards idea was deleted from
the board on Max's call — it needs a real backend and he didn't want it.)*

On **2026-08-14** the **Round-2 add-on board** shipped as **v1.25** (cache-buster `?v=42`) — 📅 a real
**Draft Day** (a set date, not every single day), 🔀 **trading draft picks** on the clock (trade up / down +
CPU calls), 💵 **player salaries** with a team payroll & friendly cap, and 📣 **rivals come calling** (other
teams send you trade requests in a 📨 inbox with a badge). All four live in `src/draft.js` (+ new `dr-*` CSS
in `index.html`). Verified live in the browser via DOM/JS (see the v1.25 section below).

Same day, **v1.26** shipped (cache-buster `?v=43`) — 🏈 **two-point conversions**: after every touchdown you
choose ① KICK (+1) or ② GO FOR 2 (+2, one real snap from the 2-yard line), and the CPU goes for two too (its
TDs now score 6/7/8). All in `src/main.js` + a new `#pat-choice` panel in `index.html`. Verified by driving the
exported globals and stepping the frozen game loop by hand.

And **v1.27** (cache-buster `?v=44`) — 🎉 a **celebration when YOU convert a two-pointer**: `resolveTwoPoint`'s
success path now fires `TDShop.celebrate(null, '🎉', 'TWO POINTS!  +2')` (the same confetti party as level-ups /
shop buys; it respects "reduce motion"). A failed try stays quiet, and the CPU's conversions don't party.

And **v1.28** (cache-buster `?v=45`) — two things: 🥁 a low "**bum bum bum**" sting (`STINGS.stuff` in `sound.js`)
that plays when the defense **stuffs your two-point try** (and on a blocked kick); and 🏈 a **kick upgrade** — a
rusher (in the opponent's colors) now charges every kick, and if he beats you the **kicker is tackled and you
lose the ball** (`src/kick.js` + hooks in `src/main.js`). Verified by driving the exported globals + `KickGame`
and stepping the frozen loop by hand.

And **v1.29** (cache-buster `?v=46`) — 🌦 **weather now changes GAMEPLAY** (first of a new feature batch Max asked
for on 2026-08-14, shipped one-at-a-time): 🌙 night → harder to catch, 🌧️ rain → shaky field goals, 🌬️ new WINDY
→ passes flutter, plus two new EXTREMES 🥵 HEAT and 🥶 BLIZZARD. `src/weather.js` gained per-kind `catch`/`fg`
multipliers (+ `catchMult()`/`fgMult()`); `main.js` applies `catchMult` to both teams' completions, `kick.js`
can blow a good FG wide (locked once so it can't waver). Verified: FG-wide rates match `fgMult` (rain ~24%,
blizzard ~20%, clear 0%), all 7 overlays + announcer lines render, no errors.

And **v1.30** (cache-buster `?v=47`) — 🛡 **defense is simplified** (2nd of Max's 2026-08-14 feature batch): in
1-player, chasing a ball carrier is GONE — defense is now a **tap-to-progress mini-map** (`#defense-sim` +
`DefenseSim` in `main.js`) that simulates the opponent's drive play-by-play and reuses the old
`cpuDriveEnd()`/`finishCpuDrive()` for scoring & possession. **2-player keeps LIVE defense** (`startCpuDrive`
branches on `G.twoPlayer`) so P2 still runs the red offense. Verified over 400 frozen-clock drives: realistic
endings (punt 60% / turnover 19% / FG 14% / TD 7%), scoring deltas consistent (3/6/7/8), no errors, no loops.

And **v1.31** (cache-buster `?v=48`) — 🛍 **shop upgrade** (3rd of the batch): **4 new gear items** (each ties into
a recent feature) + **3 buyable uniforms**. New gear: 🎯 CANNON ARM (fewer thrown picks), 🧥 ALL-WEATHER GEAR
(shrug off the v1.29 weather penalties on catches & FGs), 🦵 GOLDEN TOE (easier kicks — steadier aim + more time
vs the v1.28 rusher), 🖐 BALL HAWK (more takeaways in the v1.30 defense sim). New 🎽 STYLES shelf sells FIREBALL /
AQUA STORM / VOID STAR uniforms for coins. Verified: perks correct at max (arm .5, weather .8, toe .6, hawk .2),
old saves normalize (no NaN), All-Weather cut rain FG-wide 20→6/80, Golden Toe rushMs 3400→5848, Ball Hawk
turnovers 19%→68%, buying a uniform works, no errors.

And **v1.32** (cache-buster `?v=49`) — 🏟 **draft board made more engaging** (4th & last of the batch, the
in-game half of "New Draft Board"): 🔥 a **TOP PROSPECT** badge highlights the best guy on the board each pick,
💎 **boom/bust reveals** tag every pick (STEAL / STUD / BIG UPGRADE / DEPTH), and a 🏅 **DRAFT GRADE** (A+→D)
recaps the class with a coin **bonus** and a 🏆 **personal-best** chase (`tdr-draftbest`). All in `src/draft.js`
+ CSS. Verified: a strong class graded A+ (+100🪙, NEW BEST stored), the badge + tags render, no errors. The
matching **planning chart** (the other half of "Both") is a fresh Artifact, not code.

And **v1.33** (cache-buster `?v=50`) — 🎡 **THE LUCKY SPIN** (the first pick off the new **Round-3** board):
a timed wheel of **buffs** you can spin every few minutes. Where it lands is a surprise — most spins are
duds or small stuff, but the shiny slices are SUPER rare, so hitting ⚡ TURBO or 🌟 GOD MODE is a real
event. That rarity is the whole hook ("just one more spin!"). All new code lives in **`src/spin.js`**
(+ a `#spin-modal` wheel, an `#open-spin` menu button, and a top-center `#buff-pill` in `index.html`;
+ CSS). Key design choices:
  - **11 slices, 4 rarity tiers, weighted.** Weights (heavier = commoner): Pocket Change 20, Fresh Legs 20,
    No Luck 15, Speed Boost 12, Sticky Hands 12, Coin Stash 9, Sure Hands 6, Truck Stick 5, Coin Jackpot 3,
    ⚡ TURBO 2, 🌟 GOD MODE 1 (total 105). So **GOD MODE ≈ 0.95%**, TURBO ≈ 1.9%, all legendaries ≈ 2.9%.
    Tune it in the `BUFFS` array — `weight` is the only knob for odds.
  - **Buffs are felt WITHOUT touching main.js.** `spin.js` exposes live getters
    (`speedMult / catchAdd / safeThrow / safeBall / truck`) and `shop.js`'s five perk functions quietly
    **fold them in** (guarded by `window.TDSpin`, so no buff = the old value, byte-for-byte). A speed buff
    *stacks* on your cleats; "Sure Hands" pushes `armAccuracy`/`gripFactor` to 1 (no picks/no fumbles);
    "Truck Stick"/"God Mode" floor `stiffChance`. Coins (Pocket Change / Coin Stash / Coin Jackpot) are
    instant `TDShop.earn`. The core game loop was **not edited at all**.
  - **Timed, with a countdown pill.** Buffs last 90–120s (`dur` per slice). A `#buff-pill` rides the top
    while one ticks (hidden on the menu, where the wheel button already shows status). Cooldown is
    `COOLDOWN = 3 min`; the 🎡 button glows when a free spin is ready.
  - **Everything persists** in `tdr-spin` = `{ last, id, until }` — the cooldown AND any buff-in-progress
    survive a reload (you can't refresh for a free spin; an already-expired buff never comes back).
  - **The wheel:** an SVG pie (`#spin-rot`) built in JS, spun with a CSS `transform: rotate()` + transition.
    Landing math brings the chosen slice under the top pointer with ~5–6 whole turns; the visual landing
    ALWAYS matches the awarded buff (verified for all 11). 🐛 **Gotcha fixed:** never apply the landing
    rotate inside `requestAnimationFrame` — browsers pause rAF for background/unfocused tabs, which froze the
    wheel (the buff still applied via a `setTimeout`, so it looked "stuck but working"). It's now set
    synchronously, so it always lands and still animates smoothly when you're watching.

  Verified live via DOM/JS (per house style, not screenshots-only): no console errors; the wheel renders 11
  slices in order on desktop AND a 375px phone; the geometry lands every slice under the pointer and matches
  the reveal; the perk-fold is exactly right for each buff and for GOD MODE, and is a perfect no-op with no
  buff; the pill/countdown/cooldown/ready-glow all work; the buff survives a reload and an expired one does
  not; and the 7th menu chip fits (right edge 364 ≤ 375) with the pill hidden on the menu. A couple of
  screenshots (desktop + mobile wheel, in-game pill) were grabbed as proof for Max.

And **v1.34** (cache-buster `?v=51`, shipped 2026-08-15) — 🎡 **FREE SPINS in the daily
rewards** (Max's follow-up: "replace a few things on the daily chart… write it as 'free spins'"). Three of
the 14 daily-reward days now hand out **free spins** instead of coins — **day 2 (×2), day 6 (×3), day 11
(×3)** (`DAILY` in `src/shop.js`). A "free spin" is a banked spin you can use on the Lucky Spin wheel
**without waiting out its 3-min cooldown**. How it fits together:
  - `src/spin.js` gained a **credits** count (persisted in `tdr-spin.credits`) + `TDSpin.grantFreeSpins(n)`.
    `ready()` is now "cooldown up **OR** credits > 0". In `doSpin`, if the timer is up it's your normal spin
    (restarts the cooldown, credits untouched — no wasted credit); otherwise it spends one credit and
    **leaves the cooldown running**. The wheel button reads SPIN! / FREE SPIN! / ⏱ m:ss accordingly, with a
    "🎡 N free spins ready" note (correct singular/plural), and the 🎡 menu button shows a teal count badge.
  - `src/shop.js` `claim()` now grants `r.spins` via `TDSpin.grantFreeSpins` and guards `r.coins` (a
    free-spins day has no coins — no NaN); the calendar cell + a legend line show "🎡 N FREE SPINS".
  - `index.html`: `#spin-badge` on the button, `#spin-credits` note in the wheel pop-up, legend text, CSS.

  Verified live via DOM/JS: the calendar shows FREE SPINS on days 2/6/11 (desktop + 375px phone); claiming
  day 2 banks exactly 2 credits with no coins added; a normal spin keeps credits + starts the cooldown; a
  free spin drops the count by one and preserves the timer; the badge/note/glow track the count and clear at
  zero; it all persists across a reload; no console errors.

And **v1.35** (cache-buster `?v=52`, shipped 2026-08-15) — 📋 **DAILY CHALLENGES** (the 2nd
Round-3 pick). Three little goals every day — e.g. "Score 2 touchdowns", "Catch 5 passes", "Force a
turnover" — that reset at your local midnight. Beat one and CLAIM its coins; beat all three and bag the
🎁 bonus (a **🎡 free spin + 50 coins**), tying challenges back into the Lucky Spin. How it's built:
  - **New `src/challenges.js` / `window.TDChallenge`.** A 12-entry POOL (kinds: td, fg, catch, takeaway,
    win, play). Each day a **date-seeded** RNG (`hashStr`→`mulberry32`) picks **3 different kinds**, so the
    set is steady all day and rotates daily (verified: 7 distinct sets over 7 days). Progress, claims, and
    the bonus persist in **`tdr-chal`** `{date, ids, prog, claimed, bonus}`; a new local day auto-rolls a
    fresh set and clears progress.
  - **Progress comes from the game, not the loop.** `main.js` calls `TDChallenge.bump(kind)` at six spots,
    each **co-located with the existing `TDProgress.addXP` award** so it fires on exactly the same real
    events: a touchdown (`endPlay`), a made field goal (`onKickDone`), a completed catch (`catchAndRun`), a
    pick-six and a defensive turnover (`startPickSix` + `cpuDriveEnd`), and finishing/winning a game
    (`endGame`). A 7th call, `TDChallenge.onMenu()`, refreshes the bar when the menu shows. Every hook is a
    guarded one-liner (`if (window.TDChallenge) …`), so with the module absent the game is byte-identical.
  - **UI in `index.html`:** a slim **`#chal-bar`** on the menu (stacked under the XP bar) that shows
    "N/3" and **glows "CLAIM!"** when something's collectable; a **`#chal-modal`** with a progress bar +
    CLAIM button per goal, the all-three bonus row, and a "New challenges in Xh Ym" countdown; and a small
    **`#chal-toast`** that flashes "CHALLENGE COMPLETE!" mid-game. All themed amber to sit apart from the
    green XP bar.

  Verified live via DOM/JS: today's set is 3 distinct kinds; bumping ticks the right goals and completing one
  fires the toast; the bar flips to CLAIM!/glow; the modal renders all three + the unlocked bonus + the
  reset clock; claiming the three paid 15+20+25 coins and the bonus paid +50 coins **and +1 free spin**
  (25→135 coins, spins 3→4); forcing a stale day re-rolls and clears progress; the bar hides in-game; a
  real game starts clean with the module loaded; no console errors.

And **v1.36** (cache-buster `?v=53`, shipped 2026-08-15) — 🏆 **THE TROPHY CASE** (the 3rd
Round-3 pick). A shelf that shows off everything you've earned: your 🏅 **records** (team level & title,
Max Bowl titles, games played, coins), a 🎽 **uniform cabinet** (all 9 styles — owned ones in colour, the
rest locked with a hint for how to earn them), and a 🏆 **badge wall** (10 milestones that light up as you
hit them). How it's built:
  - **New `src/trophy.js` / `window.TDTrophy`.** It OWNS no state — it just READS what other files already
    remember and renders it live each time you open it, so it's always in sync and can't corrupt a save:
    `TDProgress.level()/title()`, `TDShop.coins()` + the new `TDShop.uniformCatalog()`, and the raw
    `tdr-games` / `tdr-titles` / `tdr-draftbest` keys. Because it's read-only there are **no gameplay
    hooks** — just a single `TDChallenge`-style `onMenu()` in `showMenu` to refresh the bar.
  - **`src/shop.js`** gained one export, `uniformCatalog()`, returning every uniform with `{owned, how}` —
    "how" derived from the data it already has (a `price` → Pro Shop, the `DAILY` day map → daily reward,
    CHMP → Win the Max Bowl). No other shop behaviour changed.
  - **`index.html`:** a slim gold **`#trophy-bar`** on the menu (stacked under the challenges bar, shows
    "N/9 🎽"), and a **`#trophy-modal`** with the records strip, the uniform-cabinet grid, and the badge
    grid. All themed gold to sit apart from the green XP bar and amber challenges bar.

  Verified live via DOM/JS with a seeded save (3 uniforms owned, level 5, 12 games, 1 title, 620 coins, an
  A draft grade): the records tiles read 1 / Lv 5 PRO / 12 / 620; the cabinet marks GALAXY/GOLD RUSH/FIREBALL
  as ✓ Earned and the other six locked with correct hints (daily day, Pro Shop price, Max Bowl); all 10
  badges resolve correctly (6 unlocked, 4 locked with their requirement); the three menu bars stack with no
  overlap; desktop + 375px phone both clean; no console errors.

And **v1.37** (cache-buster `?v=54`, shipped 2026-08-15) — 🌱 **PLAYER GROWTH** (the 4th &
last Round-3 pick). Your drafted players now get **better the more you play** — each one earns a little
growth XP after every game and climbs toward his **potential**, so your rookies slowly become stars. It's
all built into the existing MY TEAM system (`src/draft.js`):
  - **The math.** Every player gets two new fields — `pot` (his ceiling) and `xp` (progress to the next
    +1). `growthCap(ovr)` gives lower-rated guys the most upside; `growNeed(ovr)` makes early +1s cheap and
    later ones dear. `addGrowth(win)` (called once at the final whistle) hands every starter `12` XP (`+6`
    on a win) and bumps his `ovr` each time `xp` fills, **stopping at `pot`**. Since the team boost is the
    average `ovr` (already capped at +8%), growth can't run away. Old saves get `pot`/`xp` back-filled on
    load (no NaN); a grown player's **salary is left alone** (your homegrown guys stay cheap — no cap
    surprises).
  - **Seeing it.** The 📋 ROSTER tab now shows a green **growth bar** + "▲ N potential" (or "MAXED ⭐") under
    each player; players who leveled up wear a **"▲+N"** badge and a **"🌱 N players grew"** banner sits up
    top — both clear once you've looked. A little **🌱 sprout** rides the TEAM menu button whenever there's
    unseen growth. The DRAFT/TRADE tabs are untouched (growth is roster-only).
  - **Hooks.** Two guarded one-liners in `main.js`: `TDDraft.addGrowth(win)` in `endGame`, and
    `TDDraft.onMenu()` in `showMenu` for the badge. `index.html` gained the sprout badge + growth CSS.

  Verified live via DOM/JS: from a 65-overall team, 8 winning games grew it to 67 (boost +1%→+1.4%); each
  player accrued XP and leveled toward — never past — his potential; blasting 60 games maxed all 8 exactly
  at their `pot` (0 over-cap, all show "MAXED ⭐", team capped at 74, +3%); the ROSTER tab shows bars /
  potential / "▲+N" badges / the "8 players grew" banner, the TEAM sprout shows then clears after viewing,
  the DRAFT tab has zero growth bars, and a real game starts clean; no console errors.

And **v1.38** (cache-buster `?v=55`, shipped 2026-08-15) — 😈 **RIVAL NEMESIS** (the first
Round-4 pick). One team in the league is your **arch-rival**, and the game keeps a running **head-to-head**
with them — your wins, their wins, current streak, who won last, and a 🔥 rivalry-heat meter — plus a
trash-talk line that fits the feud. Challenge them for a tougher-than-normal **grudge match**; beat them for
**+15 bonus coins** and bragging rights. How it's built:
  - **New `src/nemesis.js` / `window.TDNemesis`.** Owns the feud (persisted in `tdr-nemesis`), the modal, and
    the taunts. It leans on main.js's tiny `window.TDGame` bridge for team colours + to start the match, so
    it never touches Phaser. A rival is auto-assigned (a random real NFL team) the first time you hit the
    menu. `recordResult(win)` updates the record/streak/heat and stashes a `justPlayed` result; `onMenu()`
    pops the modal once after a grudge match with a 🏆/😱 headline.
  - **`src/main.js`:** a `startRivalGame(oppAbbr)` added to the `TDGame` bridge; `beginGame` gained an
    `isRival` arg → sets `G.rivalGame`, a **+6% opponent buff** (a notch below Maxwell's +10%), and pulls the
    intro line from `TDNemesis.introLine()`; `endGame` records the result + pays the win bonus; one
    `ensure()/onMenu()` line in `showMenu`. Existing 3-arg `beginGame` callers are unaffected (isRival falsy).
  - **`index.html`:** a 😈 RIVAL button in the CHALLENGE & WEATHER row (shows the rival's abbr, glows red for
    revenge) + a `#nemesis-modal` (rival badge, big record, streak, heat meter, taunt, CHALLENGE button) + CSS.

  Verified live via DOM/JS: a rival auto-picks (CHI/Bears); the modal renders record/streak/taunt/heat; wins
  & losses flip the streak sign, swap the taunt + intro line, grow the heat bar, and toggle the button
  ("CHALLENGE"↔"GET REVENGE") + the red revenge glow; the CHALLENGE button starts a grudge match
  (`G.rivalGame` true, opp = the rival, +6% buff) and closes the modal; after a win the modal auto-pops
  "🏆 YOU BEAT BEARS!" with the updated 4–1 record and clears `justPlayed`; a normal Quick Game is unaffected
  (rival/boss both false); the 3-button challenge row + modal are clean on desktop and a 375px phone; no errors.

The push path is healthy: this Mac's SSH key (`~/.ssh/id_ed25519`, "touchdown-rush-mac",
fingerprint `SHA256:NhURco+HMa7SkTP7UvmMAO0XKJL5Pr8nEXik36j05QU`) is on the MaxTheStar GitHub
account, `ssh -T git@github.com` returns "Hi MaxTheStar!", and GitHub Pages rebuilds the live site
within a minute or two of each push. Normal workflow: commit, then `git push origin main`.
(Heads-up: GitHub Pages' CDN can serve a stale copy for a minute — verify the live site with a
cache-busting query like `…/index.html?cb=1`.)

## 🎮 What's built (feature state)

- **Core game** — 7-on-7, snap, run/pass, 4 downs, first downs, touchdowns + extra points,
  field goals & punts (kick mini-game), kickoff returns, fumbles & interceptions.
- **A real game** — opponent that scores, 4 × 2:30 quarters, a game clock, sudden-death OT,
  TV/halftime breaks with animated commercials, instant replay on scores.
- **Pick your team** — all 32 NFL teams (codes + colors, no logos), 3 difficulties.
- **v1.1 — Soundtrack & trick plays** — a live chiptune soundtrack built from oscillators
  (`src/sound.js`), the halfback pass (anyone behind the line can throw), and a genuinely
  faster defense on Hard.
- **v1.2 — Play defense** — when the CPU has the ball you control a defender (the YOU tag):
  chase the runner, pressure the QB, break up passes, pick them off, stuff them on downs.
- **v1.3 — Coins, shop, daily rewards, premium** (this iteration — `src/shop.js`):
  - 🪙 **Coins** — earned by playing (TD 10, FG 5, XP 2, takeaway 3, win +25 / try +5).
  - 🛍 **Pro Shop** — 4 upgrades × 3 levels: Speed Cleats, Turbo Dash, Sticky Gloves,
    Catch Energy. Effects are read live during play by `main.js`.
  - 🎁 **Daily Rewards** — 7-day streak calendar; days 3 & 7 grant exclusive uniforms
    (GALAXY, GOLD RUSH) that then appear in the team menu. *(Grown to 14 days in v1.12.)*
  - ⭐ **Premium Pass** — *(REMOVED in v1.11 — the game can't take real money, so all rewards
    are free now. Its two uniforms, NEON ICE & BLACK DIAMOND, became free daily rewards in v1.12.)*
  - 🌍 **World tracker** moved to a side panel on the menu (off the game field).
- **v1.4 — 3D field view + a nicer-looking field** (this iteration — `index.html` + `main.js`):
  - 🎥 **3D / 2D view toggle** — the new cyan **3D** button (top-right, next to Mute) tilts
    the whole field back so you look *down* it into the distance (a pure CSS `perspective`
    tilt on the canvas — the physics and controls are identical). It defaults to 3D, eases
    2D↔3D over 0.45s, is flat on the team menu, and remembers your pick (`tdr-view`).
  - 🧾 **Scoreboard moved into the page** — score / clock / down / spot / hints are now real
    DOM boxes (`#hud` in index.html), not canvas text, so they stay flat & crisp on top when
    the field tilts. `buildHUD/updateHUD` fill them; the old canvas HUD + `hudStyle` are gone.
  - 🎯 **Tap-to-throw stays accurate in 3D** — `canvasTapToWorld` now reads `offsetX/offsetY`
    (the browser's transform-corrected tap position) instead of the on-screen bounding box.
  - 🎨 **Field & players got a glow-up** — mowed-grass stripes, goalposts, a midfield ★, yard
    numbers, bright sidelines, a night-stadium background, shaded chibi players/ball/ref, and
    soft **ground shadows** (`drawShadows`, repainted every frame) so everyone looks 3D.
- **v1.5 — 🏆 Season mode & the Max Bowl** (this iteration — new `src/season.js`):
  - 🏟 **A whole season** — you + 7 other teams form an 8-team league. You play a **6-game
    schedule**; each week the other teams' games are **auto-simulated** (power-rated, with
    upsets) so there's a real **standings** race. A new 🏆 SEASON button on the menu opens it.
  - 🥇 **Playoffs → the Max Bowl** — the top 4 seeds make the playoffs (1v4, 2v3), then the
    winners meet in the **Max Bowl**. Win it and you're the champion: a **+200 coins** jackpot,
    an all-time **championships** count (`tdr-titles`), and the exclusive gold **CHAMPIONS**
    uniform (defined in `shop.js`, granted via `TDShop.grantUniform`, shows in the team menu).
  - 💾 **Save & resume** — the whole season saves to `localStorage` (`tdr-season`); quit and
    pick up right where you left off. Miss the playoffs and the bracket is played out for you.
  - 🔌 **How it wires in** — `season.js` never touches Phaser. It calls `window.TDGame`
    (`main.js`) to start a game with the scheduled opponent (`beginGame(..., isSeason=true)`),
    and `endGame` reports the score back via `TDSeason.reportResult`; then you land back on the
    Season screen (not the plain menu). Quick Game is unchanged.
  - 🔇 Also fixed a v1.4 layout nit: on the menu the Mute button now sits in the far-right
    corner so it never overlaps the 🏆/🛍/🎁 row on a narrow phone.
- **v1.6 — 🧠 Smart football brains** (this iteration — all in `src/main.js`):
  - 📋 **A route playbook** — instead of the same three routes every down, each play now pulls a
    "concept" out of an 8-play `PLAYBOOK` (Slants, Verticals, Smash, Mesh, Out & up, Dig-post,
    Flood, Classic), and never calls the same one twice in a row (`callPlay`, run from `setupPlay`).
    Added 8 new route shapes on top of streak/slant/swing: `out, in (dig), corner, post, curl,
    comeback, drag, wheel, flat`. Routes are defined once in `routeVelocity` and **mirror** by the
    side the receiver lined up on (`sideOf` reads each receiver's snap-time `startX`), so a left and
    a right receiver break in opposite directions from one definition. `routePath` draws them all in
    the pre-snap preview.
  - 🏃 **Receivers work open** — in `updateReceivers`, a WR crowded within 40px slides toward the
    open grass (away from the nearest defender) to shake free. Just a nudge, so routes still look
    like routes.
  - 🛡 **The defense reads the play** — each down the CPU picks `G.coverage` = `man` (tight, glued
    to your guy) or `zone` (DBs drop to deep thirds via `dbZone`/`nearestThreatInBand`, LBs widen to
    the short middle), and may `G.blitz` (a linebacker shoots the gap at the QB). Odds scale by
    difficulty: easy ≈ 15% zone / 0% blitz, medium ≈ 42% / 15%, hard ≈ 55% / 30%.
  - 🎯 **Break on the ball** — the moment a pass is thrown, `throwTo` stores `G.passTarget` and any
    non-lineman defender within reach (118/145/165px by difficulty) drives hard to that spot to knock
    it down or pick it. A **wide-open** throw still sails in; a **covered** one gets contested. Reset
    in `resolvePass`.
  - 🔊 The announcer now calls the coverage/blitz at the snap ("BLITZ!!", "Zone coverage!",
    "Man to man!") so you can learn to read it.
  - ⚠️ **Only the offense-has-ball path got the brains.** When YOU play defense, the CPU offense
    (the red team's `updateRedReceivers`/juke AI) is unchanged — that's the natural next follow-up.
  - 🧪 Verified by frame-stepping the scene in the browser (the headless preview never paints the
    WebGL canvas, so the rAF loop is frozen — step `scene.update` + `physics.world.update` by hand,
    or just drive `__td.callPlay`): all 8 concepts appear with no repeats, every route breaks the
    right way and mirrors, man/zone/break-on-ball/blitz all fire with no errors.
- **v1.7 — 🛑 Safeties, 📖 tutorial, ⏱ timeouts, 🧩 formations & 👑 Maxwell** (this iteration —
  `src/main.js` + `index.html`):
  - 🛑 **Safeties (2 points)** — tackled with the ball in your OWN end zone = +2 for the defense and
    a free kick to the other team. Handled both ways: `endPlay` (you concede → `G.oppScore += 2`,
    `fresh` possession to the CPU) and `redPlayEnd`→`cpuDriveEnd('safety')` (you tackle them in their
    end zone → `G.score += 2`, ball kicked back to you). Guarded by `yardsFromOwnGoal(...) <= 0` /
    `redYardsFromGoal(...) <= 0`; a normal midfield tackle never false-triggers.
  - 📖 **HOW TO PLAY tutorial** — a friendly `#howto-modal` overlay (moving, passing, defense,
    formations/timeouts, 4th down). Auto-pops on a first-ever visit (`tdr-seen-howto`), or via the
    new 📖 HOW TO menu button. `z-index: 85` so it sits on top of the day-1 daily-rewards popup.
  - ⏱ **Timeouts** — `callTimeout` gives you 3 per half; a timeout sets `G.clockStopped`, and the
    next `advanceClock` is skipped (the clock stops for that play). Refills at halftime
    (`tickPeriodAtBoundary`). The `#btn-timeout` button shows how many are left. Works on offense
    AND while you're on defense (to stop their clock late).
  - 🧩 **Formations** — `FORMATIONS` (SPREAD / TRIPS R / TRIPS L / I-FORM); `layoutSkill(L)` places
    the RB + WRs and records `startX/startY`. `setupPlay` uses it; the `#btn-formation` button
    (`cycleFormation`, pre-snap only) cycles the look and redraws the preview. Because routes mirror
    off snap side, moving a WR across the ball actually changes how his route breaks.
  - 👑 **Maxwell (the next-hardest feature)** — a superstar CPU free safety, toggled on the menu
    (`toggle-maxwell`, persisted as `tdr-maxwell`). When on, `defense[6]` roams the deep middle as a
    center-field robber, breaks on the ball from way farther (reach 230 vs 118–165), closes faster,
    and picks it off far more often (`INT_CHANCE + 0.25` when he's the nearest defender). A gold
    "MAXWELL 👑" nametag (`G.starLabel`) floats over him.
  - 🧪 Verified in-browser: safeties both ways (+2, possession flips, no false positives on a normal
    tackle), timeout decrement + clock-skip + halftime refill, all 4 formations reposition & update
    `startX`, Maxwell's robber path + 230px break reach (a normal DB holds at 200px, breaks at 120px)
    + persisted toggle + nametag. Tutorial + menu screenshotted at iPad size — clean, no overlap.
- **v1.8 — 🧠 Smart routes for the CPU offense** (this iteration — all in `src/main.js`):
  - The v1.6 brains covered only YOUR offense. Now the CPU offense (when you play defense) runs the
    **same 8-play `PLAYBOOK`**: `callRedPlay` (fired from `redSnap`, no back-to-back repeats) assigns
    each red receiver a route, and `redRouteVelocity` is just `routeVelocity` with the downfield (vy)
    flipped — so their routes break exactly like yours, mirrored L/R off `sideOf`/`startX` (now
    recorded for `defense[1..3]` in `setupDefensePlay`). Red WRs "work open" when crowded, too.
  - **Your AI teammates now read man vs zone** (`G.dcoverage`, picked per down by difficulty in
    `callRedPlay`) in the rewritten `updateBlueTeammates`: `blueZone`/`nearestRedThreatInBand` drop
    the cover-DBs into deep thirds, and they **break on the ball** (`G.dpassTarget`, set in `redThrow`,
    cleared in `resolveRedPass`) — so the varied red routes have real coverage to beat.
  - 🧪 Verified in-browser (frame-stepped, since the headless preview never paints): red play-caller
    hits all 8 concepts with no repeats; a red post breaks inside AND downfield (`vy +152`); man
    coverage tracks, zone drops the DBs to deep thirds, break-on-ball rallies the nearest defender —
    no runtime errors in any defensive state.
  - ⚠️ The CPU offense still lines up in one standard set (no CPU formations) — a possible follow-up.
- **v1.9 — ⭐ Team ratings, turnovers, bad throws & pick-sixes** (this iteration — all in `src/main.js`):
  - ⭐ **Team ratings** — every NFL team has a fixed OFFENSE and DEFENSE score out of 10 in
    `TEAM_RATINGS` (e.g. SEA 6/9 = a defense team, NE 8/6 = offense, KC 10/7). `teamRating()` +
    `stars10()` power a menu display (overall + specialty headline, then ⭐ star bars) under the team
    name. The numbers also give a **gentle strength tilt**: `beginGame` turns each rating into a
    multiplier (`tilt(v)=1+(v-5)*0.015`, so 5 is neutral, 10≈+7.5%) stored on `G.myOff/myDef/oppOff/
    oppDef` and applied to your WR route speed, their coverage `boost`, their carrier/receiver speed,
    and your teammates' pursuit. Unlockable uniforms default to a balanced 5/5.
  - 🔁 **Turnover spotting** — an interception or fumble recovery now hands the ball over **right at
    the spot**, no kickoff. `G.turnoverSpotCpu` (their yards) / `G.turnoverSpotYou` (your yards) are
    set at the takeaway and consumed by `startCpuDrive` / the new `takeYourBall` (called from
    `finishCpuDrive`).
  - 🎲 **Bad throws** — both QBs (`throwTo` + `redThrow`) sometimes slip (`BAD_THROW_CHANCE`) and sail
    one into open space. `resolvePass`/`resolveRedPass` now handle a ball that lands away from the
    intended target: the nearest player of EITHER team within `LOOSE_BALL_DIST` makes a play — a
    defender picks it, or another receiver adjusts and catches it (shared `catchAndRun` hands you the
    controls).
  - 🏈 **Pick-six returns + control-follows-the-ball** — on defense, `pickMyDefender` switches the
    defender YOU drive to whoever's closest to the ball (22px hysteresis, `G.myDefender`; the YOU tag
    + `updateBlueTeammates` follow it). Per Max's call, `controlYourDefender` only runs that
    auto-switch on a **live run** (`G.state==='dlive' && G.ballCarrier !== defense[0]`) — while their
    QB is in the pocket, or the ball's in the air, you keep your own man. When you intercept,
    `startPickSix` makes you that defender and **reuses the whole kickoff-return system** (state
    `'kickoff'`, `G.pickSix`) to run it back — a tackle spots your new drive (`endKickoffReturn`),
    reaching the endzone is a defensive TD (`checkTouchdown`→`endPlay('touchdown')`).
  - 🧪 Verified in-browser: ratings render + screenshot-checked (no overlap with the DIFFICULTY
    buttons — they start at canvas y≈546, bars sit above); control switches to the nearest defender
    with hysteresis; pick-six enters the return state controlling the picker; turnover spots computed
    + consumed both ways; open-field catch/INT on a bad throw. No console errors.
  - ✅ UPDATE (v1.12): the pick-six extra point turned out to ALREADY work — a return TD goes through
    `checkTouchdown()` → `endPlay('touchdown')`, which sets `G.pendingXP`, so the dead-ball handler
    (and `endReplay`) kick the extra point exactly like a normal TD. Verified in-browser by stepping
    the real `update()` loop through a staged pick-six: TD → +6 → (replay) → XP kick, both the
    replay and no-replay paths. This earlier "skips the PAT" note was stale.
- **v1.10 — 🎓 Step-by-step tutorial, clearer tracker, UI de-clutter** (new `src/tour.js`):
  - 🎓 **Step tutorial (replaces the wall-of-text HOW TO)** — `src/tour.js` = `window.TDTour`. Short
    "coach-mark" tours (`menu` / `offense` / `defense`), each shown ONCE (localStorage `tdr-tour-*`):
    a dim backdrop + a gold spotlight ring on one button + a card with the tip, progress dots, Skip,
    and Next ▶ (last step = "Got it!"). main.js fires `TDTour.maybeStart('menu')` from `enterMenu`,
    `'offense'` at the first scrimmage `presnap` (in `setupPlay`), `'defense'` from `setupDefensePlay`.
    The 📖 HOW TO button **re-arms ALL tours** (`TDTour.reset()`) then replays the menu tour — so it
    shows the menu tour now AND makes the offense/defense tours pop again next play (handy on a device
    that's already seen them, e.g. "show it on my iPad"). The old `#howto-modal` +
    `openHowto/closeHowto/maybeShowHowtoOnFirstVisit` are **deleted**. The tours have NO screen-size
    gate — verified working at phone (375) and iPad (768).
  - The menu tour waits out the day-1 daily-gift popup (opens on a ~600ms timer): `anyModalOpen()`
    polling + a longer initial delay, so the gift shows first and the tour follows. During the
    `defense` tour the CPU snap is held (`update()` pushes `G.dsnapAt` forward while `TDTour.active()`).
  - 🌍 **Clearer world tracker** — split into "🌍 AROUND THE WORLD" (games/players/reviews, worldwide)
    vs "🏈 YOU (this device)" (games you've finished), and on localhost a pink "⚙️ practice numbers
    (test mode)" note (`#trk-dev`, set in `stats.js refreshTracker`) so the small dev counters aren't
    mistaken for the real world totals.
  - 🧹 UI de-clutter: removed the giant HOW TO overlay + its CSS; verified menu at mobile (375) and
    tablet (768) — tracker sits far-left, no overlap with the centered difficulty/PLAY stack.
  - 💳 **Premium payment (still declined):** a static kids' game can't take real money → Premium stays
    the clearly-labeled PRETEND unlock (the gold row + "$1.99 PRETEND" checkout already show in DAILY).
    Did NOT add a real payment collector or a prominent buy button. A real store would be a grown-up's
    project with a payment provider + their own business account.
  - 🧪 Verified in-browser: all 3 tours trigger + step through + mark seen (menu 5 steps, offense 4,
    defense 3); ring spotlights the right buttons; tracker relabeled; no console errors.
- **v1.11 — 🗑 Removed the Premium Pass + ✨ coin celebration** (this iteration — `src/shop.js` +
  `index.html`):
  - 💸 **Premium Pass fully removed.** Max asked to take it out because the game can't collect real
    money yet — so we deleted it everywhere instead of leaving a pretend checkout. Gone: the
    `#premium-modal` overlay + all `.prem-*`/`.day-prem` CSS in `index.html`; the `premium` state,
    `buyPremium()`, the daily "gold row" (`pCoins`/`pUniform` fields, the second cell row, the
    `#daily-premium` strip, the `prem-buy`/`prem-no` wiring) in `shop.js`. The **normal free daily
    rewards are untouched** (day 3 = GALAXY, day 7 = GOLD RUSH). The `tdr-premium` localStorage key
    is now unused (left in place; harmless). NEON ICE (`ICE`) + BLACK DIAMOND (`BLK`) were
    premium-only, so **nobody new earns them right now** — they're kept defined in `UNIFORMS` so
    anyone who already owns them keeps wearing them, and they're the obvious things to hand out for
    free when we build "Bigger daily rewards" (see the draft board).
  - ✨ **Coin celebration (the first draft-board pick, "really easy").** New `celebrate(originEl,
    emoji, labelText)` in `shop.js`: spawns a `#coin-fx` layer at `z-index: 200` (above the
    pop-ups), sprays 12 emoji that fly up/out along per-particle `--dx/--dy` CSS vars (`@keyframes
    coinFly`), floats a big `+N 🪙` / `LEVEL N!` label (`coinLabel`), and bumps `#coin-chip`
    (`chipBump`). Fired from `claim()` (coins, `+N 🪙`) and `buy()` (the gear's own icon, `LEVEL N!`
    — called BEFORE `renderShop()` so the tapped button still exists to spray from). Respects
    `prefers-reduced-motion` (keeps a gentle label, drops the flying coins). Pure sparkle — never
    touches game state or saved coins.
  - 🧪 Verify plan: daily modal shows a single free row (no gold row); CLAIM sprays coins + `+N 🪙`
    and bumps the counter; buying gear sprays the item icon + `LEVEL N!`; no `premium`/`prem-*`
    left in code (only a history comment in `shop.js`); no console errors.
- **v1.12 — 🎁 Bigger daily rewards + 🛍 more Pro Shop gear (to level 10) + 🏈 pick-six PAT confirmed**
  (this iteration — `src/shop.js`, `src/main.js`, `index.html`):
  - 🎁 **Daily rewards grew from 7 → 14 days** (`DAILY` in `shop.js`). Days 1–7 are unchanged; days
    8–14 add climbing coin gifts and **three more free uniforms**: a brand-new 🔥 **LAVA** (`LAV`,
    day 10), plus **NEON ICE** (`ICE`, day 12) and **BLACK DIAMOND** (`BLK`, day 14 finale) — the two
    ex-"premium" uniforms **re-homed as free rewards** (they were orphaned when the pass was removed
    in v1.11). Day 14 (100🪙 + BLACK DIAMOND) is the new grand finale. `claimableDay()` now wraps at
    `DAILY.length` instead of a hardcoded 7. The calendar CSS (`repeat(7,1fr)`) flows to 2 rows on its
    own; index.html subtitle/legend updated ("day 14 is the BIG one", "uniforms on days 3, 7, 10, 12 &
    14"). Verified: 14 cells, uniforms on the right days, no layout overflow (420px card, 2 rows).
  - 🛍 **Pro Shop max level 3 → 10, and two NEW items.** `MAX_LEVEL = 10`; `PRICES` is now a 10-step
    climb `[25,40,60,85,115,150,190,235,285,350]`. Each item's fixed 3-string `lvl` array was replaced
    by a `next(L)` label function (kept in sync with the perk math), and the shelf shows `Lv N/10`
    instead of dots. **Perks were re-tuned so level 10 is a sensible ceiling** (not 3.3× the old L3):
    cleats `1+0.02·lvl` (L10 +20% run), turbo `{15,15,55}·lvl`, gloves `0.02·lvl` (L10 ±20%), energy
    `500+180·lvl` ms. Two NEW gear items, both wired into `checkTackle` in `main.js`: 💪 **STIFF ARM**
    (`stiffChance()=0.04·lvl`, L10 = 40% to break the FIRST tackle of a play — shoves the tackler 28px
    clear and gives a ~500ms free run via `G.stiffUntil`; once per down, reset in `snap()` via
    `G.stiffUsed`) and 🔒 **IRON GRIP** (`gripFactor()=0.09·lvl`, main.js uses `FUMBLE_CHANCE*(1-grip)`,
    L10 = 90% fewer fumbles). Both exposed on `window.TDShop`. `gear` default now includes `stiff`/`grip`
    (old saves lazily default them to 0 via `gear[id]||0`, so it's backward-compatible).
  - 🏈 **Pick-six extra point** — investigated and confirmed it ALREADY works (see the v1.9 note update
    above); no code change was needed, so none was made (avoids a double-PAT bug).
  - 🧪 Verified in-browser (stepping the real `update()` loop + driving `checkTackle` with a staged
    tackle and a stubbed RNG): shop buys 1→10 with escalating prices, `speedMult` scales 1.02→1.20, MAX!
    caps at 10 and a further tap is a no-op; STIFF ARM breaks a tackle (stays live, shoves the defender
    past `TACKLE_DIST`, sets the free-run window); IRON GRIP turns a would-be fumble roll into a clean
    tackle; a NO-perk player still tackles/fumbles exactly as before (regression check); pick-six → XP
    in both the replay and no-replay paths; no console errors.
- **v1.13 — ✏️ Renamed the game to "Touchdown Fun"** (this iteration — display strings only):
  - Changed every place a PLAYER sees the name: the `<title>` + `apple-mobile-web-app-title` meta +
    the big `<h1>` logo + the review-box placeholder in `index.html`, the tutorial welcome line in
    `src/tour.js`, plus the titles of `README.md`, `kick.html`, `dashboard.html` and the friendly
    `// TOUCHDOWN FUN —` header comment atop each `src/*.js`.
  - **Left the plumbing alone on purpose:** the repo/folder name, the `maxthestar.github.io/touchdown-rush`
    web address, the `tdr-` localStorage save keys, and the Abacus world-counter namespace
    `touchdown-rush-maxthestar` are UNCHANGED — renaming any of them would break the live link, erase
    everyone's saved coins/uniforms/daily streak, or reset the worldwide counters to zero.
  - Cache-buster bumped `?v=33 → ?v=34` (and `dashboard.html`'s `stats.js?v=21 → 22`). 🧪 Verified live
    in the browser: tab title "Touchdown Fun 🏈", logo "🏈 TOUCHDOWN FUN", app-title meta "Touchdown Fun",
    review placeholder updated, all 8 scripts at `?v=34`, no console errors.
- **v1.14 — 📈 Player progression (your team levels up as you play)** (this iteration — new
  `src/progress.js` = `window.TDProgress`, plus `index.html` + `src/main.js` + one `shop.js` export):
  - ⭐ **XP from playing** — main.js banks XP right next to every coin reward: TD +12, FG +6, extra
    point +3, any takeaway (INT / safety / turnover) +8, and at `endGame` a big **+40 for a win / +15
    for a loss**. `addXP()` never pops anything mid-play — it just saves the XP (localStorage `tdr-xp`,
    lifetime total) and refreshes the menu bar if it's showing.
  - 🎚 **Team level curve** — `derive()` turns lifetime XP into a level: `xpToClear(L) = 100 + (L-1)*50`
    (L1→2 = 100 XP, then +50 each level). Titles climb with level: **ROOKIE → STARTER → PRO → ALL-PRO
    → SUPERSTAR → LEGEND → HALL OF FAME** (`titleFor`). Levels are unbounded.
  - 💪 **The reward is balanced** — `boost() = 1 + min(level-1, 20) * 0.005`: **1.0 at level 1, capped at
    +10% by level 21** and never higher. `beginGame` multiplies **only YOUR** `G.myOff`/`G.myDef` by it
    (never the opponent's), stacked on top of the ⭐ team-ratings tilt. Small on purpose so the game
    stays fair. Leveling up also pays **25 coins per level gained** (`claimLevelUps`, called from `endGame`).
  - 🎚 **Menu bar** — a new `#xp-bar` strip sits under the top-left money row (menu only): a green **LVL N**
    badge, the title, `into / need XP`, and an animated fill bar. `TDProgress.onMenu()` (from `enterMenu`)
    refreshes it. The **FINAL screen** now shows `⭐ +N XP` and, on a level-up, a pulsing **LEVEL UP! Lv N —
    TITLE** with a ⭐ celebration (reuses `TDShop.celebrate`, newly exported from shop.js).
  - 🔌 Load order gained `progress.js` (after `shop.js`, since it uses `TDShop.earn`/`celebrate` and
    `TDStats.shared`). All script tags bumped `?v=34 → ?v=35`.
  - 🧪 Verified in-browser (zeroed `tdr-xp`, walked the curve, then restored the local save): fresh = L1
    ROOKIE 0/100 boost 1.0; +100 XP → exactly L2 (0/150, boost 1.005); +700 → L5 PRO 100/300 (33% bar),
    gameXP 800; `claimLevelUps` from L1→L5 returned 5 and paid +100 coins (25×4); a second claim was a
    no-op (0 coins). Boost caps: L21 = 1.10, L142 = still 1.10. Menu bar renders + is visible; all scripts
    at `?v=35`; no console errors.
- **v1.15 — 🎥 Replay the big defensive stops** (this iteration — all in `src/main.js`; cache-buster
  `?v=35 → ?v=36`):
  - 🎬 **The replay system is now reusable.** It used to only fire after YOU score. Two new `G` fields make
    it general: `G.replayTitle` (the headline — `buildReplayOverlay` shows it, defaulting to
    "📺 INSTANT REPLAY") and `G.replayThen` (a callback for "what to do after the film"). `endReplay` now
    runs `G.replayThen` if set (then clears both), otherwise falls back to the old score flow
    (`startExtraPoint`/`startNextPlay`) unchanged — a purely additive change, so scoring replays are untouched.
  - 🎥 **Film the defense too.** `updateDefensePlay` now calls `recordReplayFrame()` every frame (it only ran
    on your offense + kickoffs before), so a defensive series has footage. `redSnap` already reset `G.replay`.
    During a D play the carrier is a red player, so the filmed `ci` is −1 and the spotlight ring falls back to
    the ball (already handled in `applyReplayFrame`).
  - 🛑 **The trigger** lives at the end of `redPlayEnd`: a `bigStop` is `result === 'tackle' && gain <= 0 &&
    G.replay.length >= REPLAY_MIN`. On a big stop it sets `G.replayTitle` (🎥 BIG SACK! if it's the QB behind
    the line, 🎥 TACKLE FOR LOSS! for any other loss, 🎥 BIG STOP! for a no-gainer), stashes the normal
    `finishStop` (banner → `ddead` → `defenseNextPlay`) as `G.replayThen`, and rolls `startReplay()`. Not a big
    stop, or too little film → it just calls `finishStop()` directly (no replay). `setupDefensePlay` re-establishes
    the camera afterward, so the hand-off back to the next down is clean.
  - 🧪 Verified in-browser by driving the real functions: (1) the reusable machinery — synthetic film +
    custom title + a `replayThen` sentinel → `startReplay` shows the custom title, `updateReplay` advances at
    0.45×, and `endReplay` runs the continuation + cleans up every overlay/flag. (2) `recordReplayFrame`
    yields a defensive frame (`ci === -1`). (3) `redPlayEnd` staged four ways: a QB sacked behind the line →
    replay "BIG SACK!", an RB stuffed at the line → replay "TACKLE FOR LOSS!", a normal downfield gain → NO
    replay (→ `ddead`), and a big stop with only 5 frames of film → NO replay. Fresh-tab boot: no console
    errors. (The overlay's *text* can't render in the frozen headless canvas, but it's the identical
    `buildReplayOverlay` the shipped score-replay already uses, so it renders on a real device.)
- **v1.16 — 🌦 Weather & night games** (this iteration — new `src/weather.js` = `window.TDWeather`, plus
  `index.html` + a light touch to `src/main.js`; cache-buster `?v=36 → ?v=37`):
  - 🌦 **Every game now has weather.** `weather.js` picks a look at kickoff: on AUTO it's a weighted
    surprise (40% ☀️ clear, 25% 🌙 night, 20% 🌧️ rain, 15% ❄️ snow); or you lock one in. `forGame()`
    (called from `beginGame`) applies it and returns a friendly announce line that main.js speaks through
    `sayComment` ("🌧️ Rain is falling!", "🌙 Night game!"…). Saved in `localStorage` as `tdr-weather`.
  - 🎨 **Pure atmosphere, painted over the field.** A see-through `#weather-fx` div (index.html) sits at
    `z-index: 9` — above the canvas, below the buttons (10+) and HUD (14) — the same over-the-field trick
    the 3D tilt uses. `apply(kind)` toggles body classes `wx-night` / `wx-rain` / `wx-snow` (+ `wx-active`);
    CSS draws a night vignette, sliding rain streaks (two `::before/::after` layers at different speeds),
    or drifting snow (radial-gradient flakes). It's gated `body:not(.menu).wx-active #weather-fx` so it only
    shows **in-game, never on the menu** (`enterMenu` adds `.menu`, `beginGame` removes it). Honors
    `prefers-reduced-motion` (freezes the rain/snow animation, keeps the tint). It never touches players or
    physics.
  - 🏈 **One gameplay bite — a slippery ball.** New `wxFumble()` in main.js returns `TDWeather.fumbleMult()`
    (clear/night 1.0, **rain 1.5×, snow 1.7×**); both fumble rolls — yours in `checkTackle` and theirs in
    `redCheckTackle` — multiply their odds by it, so wet/snowy games see a few more fumbles. Buy 🔒 IRON GRIP
    in the Pro Shop to fight back (its `gripFactor` still stacks in front).
  - 🎛 **The 🌦 WEATHER menu button** (`#cycle-weather`, under the 👑 Maxwell toggle) cycles AUTO → CLEAR →
    NIGHT → RAIN → SNOW and shows the current pick; `cyclePref` saves it.
  - 🔌 Load order gained `weather.js` (after `shop.js`/`progress.js`, before `season.js`, since it uses
    `TDStats.shared` for storage). All script tags bumped `?v=36 → ?v=37`.
  - 🧪 Verified in-browser (drove the real module): `TDWeather` exposes `forGame/fumbleMult/current/pref`;
    cycling the button walks AUTO→CLEAR→NIGHT→RAIN→SNOW with the right labels and persists `tdr-weather`;
    each kind applies the right body classes (clear = none; night/rain/snow = `wx-<kind>` + `wx-active`) and
    the right fumble multiplier (1.0 / 1.0 / 1.5 / 1.7); the announce lines fire; and the overlay gating is
    exact — `#weather-fx` computes `display:none` with `.menu` on the body and `display:block` without it.
    Fresh-tab boot: no console errors.
- **v1.17 — 🧩 CPU offense formations** (this iteration — all in `src/main.js`; cache-buster `?v=37 → ?v=38`):
  - 🧩 **The red (CPU) offense now comes out in different FORMATIONS**, just like your team can. New
    `RED_FORMATIONS` (SPREAD / TRIPS R / TRIPS L / I-FORM) mirrors your `FORMATIONS` into the red half of
    the field (their WRs at `L - 14`, their RB a little deeper at `L - rby`). `pickRedFormation()` chooses one
    each defensive down with **no back-to-back repeats** (like the playbook), remembered in `G.dformation`.
    It used to always line up the exact same standard set (the "possible follow-up" the v1.8 note flagged).
  - 🎯 **Your coverage lines up to match.** `setupDefensePlay` now places their skill players from the chosen
    formation, records each one's snap spot (`startX/startY`) so his route still mirrors off the side he lined
    up on, and **moves YOUR cover men across from their receivers** (a hair inside — `inside(x)`), plus shades
    the RB spy toward the middle (`rbGuardX`). So a TRIPS set really overloads one side of your defense the way
    it should, instead of leaving DBs stranded on empty grass.
  - 🧠 **Read the look.** Each formation leans run-or-pass via a `pass` field, used in `redSnap` (falls back to
    the plain `RED_PASS_CHANCE` if missing): **I-FORM ≈ 34% pass (a run look), SPREAD ≈ 62%, TRIPS ≈ 70%**. A
    pre-snap announcer callout ("🔴 They come out in TRIPS RIGHT!") names the look so you can learn to read it.
  - 🔌 No new file, no load-order change — it all rides in `main.js`. `RED_FORMATIONS`/`pickRedFormation` are
    exposed on `window.__td` for console testing. Script tags bumped `?v=37 → ?v=38`.
  - 🧪 Verified in-browser by driving the real functions (scene was live, so I stepped `setupDefensePlay` +
    `redSnap` directly): `pickRedFormation` over 60 picks = **0 back-to-back repeats**, all 4 looks seen; over 8
    staged defensive downs **every** position check passed — red WR1/WR2/RB land on the formation spots, `startX`
    is recorded, and your DB1/DB2/RB-spy line up across from their men; route-mirror `sideOf` is right (TRIPS L →
    both WRs left, TRIPS R → both right, SPREAD/I-FORM → split); and 400 sampled snaps gave pass rates I-FORM
    0.28 / SPREAD 0.55 / TRIPS 0.74 — you can read the formation. Pristine-boot console: no errors.
- **v1.18 — 🧹 Home-screen (team menu) cleanup** (this iteration — `src/main.js` team card + `index.html`
  menu CSS/HTML; cache-buster `?v=38 → ?v=39`):
  - 🧾 **The team card is now a real, grouped card.** The name + rating "note" + the offense/defense star
    bars used to be crammed together and literally **overlapped** (measured: name↔note −8px, note↔bars −1px).
    `buildTeamMenu` now draws a rounded `M.card` panel (depth 92, behind the text) and re-spaces the three
    lines with comfortable gaps (name↔note +11, note↔bars +16, verified across all 32 teams; widest name
    COMMANDERS and highest ratings KC both stay inside the card).
  - 🔎 **Ratings are bigger and clearer** — the star bars went 13px → **17px** with roomy line spacing, and
    the number now sits right before the stars: `🏈 OFFENSE  6/10  ★★★★★★☆☆☆☆`. No more squinting.
  - 🎚 **The bottom control stack no longer collides with the card.** It had ballooned to three labelled
    sections (DIFFICULTY / SUPERSTAR CHALLENGE / WEATHER) and, anchored to the viewport bottom, its top crept
    up over the ratings. Now 👑 Maxwell + 🌦 Weather share **one compact row** under a single "CHALLENGE &
    WEATHER" label (Maxwell shortened to `👑 MAXWELL`; `.diff-btn` got `white-space:nowrap` so labels never
    wrap). The ◀▶ team arrows moved up (`top:46% → 40%`) to flank the PLAYER, not the card.
  - 📱 **This is a portrait game, so portrait is the priority** and is now clean (phone + tablet). In
    **landscape** the canvas scales up and the card sits lower, so a `@media (orientation: landscape)` rule
    hides just the little section labels there — enough to keep the buttons off the ratings — while portrait
    keeps every label for clarity.
  - 🧪 Verified by screenshotting the real menu (this browser DOES paint the canvas — the old "screenshots
    time out" note applied to a different preview tool): portrait mobile (375×812) and iPad landscape
    (1024×768) both clean, no overlaps; COMMANDERS (widest name) fits; EASY/MEDIUM/HARD selection still
    highlights; and a full play-through (PLAY → kickoff → defense) ran with the 🌧️ rain overlay showing and a
    🧩 SPREAD CPU formation lined up — no JS console errors (only the harmless auto favicon/apple-touch-icon
    404s, which pre-date this work).
- **v1.19 — 🏟 MY TEAM: draft, scout & trade your own players** (this iteration — new `src/draft.js`,
  `window.TDDraft`; `index.html` gets the 🏟 TEAM button + `#team-modal` + a `.dr-*` stylesheet; one line in
  `main.js` `beginGame`; `spend` exposed on `TDShop`; cache-buster `?v=39 → ?v=40`):
  - 📋 **Your own roster.** You now have **eight named starters** (QB, RB, WR, WR, TE, LB, CB, S), each with a
    rating out of 99, sometimes a ⭐ **trait** (🚀 Speedster, 🎯 Cannon Arm, 🧲 Sure Hands, 🛡 Bruiser…), and the
    school/team they came from. A brand-new team is all honest 60s (regenerated automatically if `tdr-roster`
    is missing). Your **TEAM OVERALL** is the average, split into offense (first five) and defense (last three).
  - 💪 **A better team plays tougher** — `boost()` returns `{off, def}` multipliers that `beginGame` stacks on
    top of the ⭐ team ratings and 📈 level boost. A 60-overall unit is exactly 1.0; it climbs to **+8%** for a
    maxed (99) unit — small, CAPPED, and **YOUR team only** (never the opponent's), same spirit as everything
    else. Offense stars lift your offense, defense stars lift your defense.
  - 🎯 **The DRAFT (a real snake draft).** Six teams (you + five computers, named from the NFL list) take turns
    over three rounds in snake order (1→6, 6→1, 1→6), so you make **3 picks**. A 24-strong prospect class shows
    up from fictional **schools** (STATE U, TECH, COASTAL…). Computer teams grab the best available before your
    pick — grab your guy before they do! Each pick UPGRADES the weakest starter at that position (the button
    teases the gain, e.g. `DRAFT ⬆+24`).
  - 🔎 **Scouting = risk & reward.** A prospect's true rating is hidden as a fuzzy **range** (e.g. `81–94`) with
    a `? ???` trait until you **scout** him for **12 🪙** (spent through `TDShop.spend`). The computer teams
    already "know", so scouting lets you draft as smart as they do. Can't afford it → a friendly inline flash,
    and you can still gamble on an unscouted pick.
  - 🔁 **Trading.** The TRADE tab shows four offers from league (NFL) teams: you get one of their players for
    one of yours, usually a small upgrade that costs coins (some deals **pay you**). Accept → the swap and coins
    settle instantly; 🔄 NEW OFFERS reshuffles the block.
  - 🔌 **How it wires in** — `draft.js` never touches Phaser. It reads coins via `TDShop`, saves through the
    `TDStats.shared` helpers (`tdr-roster`), reads the team list lazily via `window.TDGame.nflAbbrs/teamByAbbr`,
    and the whole pop-up runs on **one delegated click handler** on `#team-body` (so re-renders never re-wire).
    `main.js` only gains the guarded `TDDraft.boost()` multiply in `beginGame`.
  - 🧪 **Verified** end-to-end in the browser via live DOM/JS (canvas-free, so no screenshot timeouts): all nine
    modules load with **no console errors**; the default roster generates + persists; a full draft ran (correct
    snake order — CPU picks before/after your slot, on-the-clock banner, pick log, scouting spends 12🪙 and
    reveals rating+trait, upgrade deltas, 3-pick completion recap); trades swap the roster and move coins the
    right way (including a "you get coins" deal); the "not enough coins" guard flashes and refuses; the
    `beginGame` boost math checks out exactly (SEA off/def × progression × roster boost, YOUR team only, no
    error); season/shop/daily still open & close (no regressions); and the six-chip menu row fits one line at
    375px with no XP-bar overlap.
- **v1.20 — 🎩 Trick play (the flea flicker)** (this iteration — all in `src/main.js` + `index.html`):
  - 🎩 **Once a game**, a new `🎩 TRICK` button appears in the `#ingame-ctrls` row **before the snap** (only
    while you still have it — `body.trick-ready`, toggled by `updateTrickBtn`). Tap it and `callTrick` sends all
    your receivers deep (routes → `streak`/`streak`/`wheel`) and redraws the pre-snap preview.
  - 🪤 At the snap (`snap`) the trick is spent (`G.trickAvailable=false`) and the **defense BITES**: for
    `TRICK_BITE_MS` (780ms) every coverage defender (DBs + LBs, *not* the DL) creeps toward the line at 0.32×
    speed (`updateDefense`), springing a receiver wide open deep. The pass rush is NOT fooled, so you still have
    to get the deep shot off. Reset each play in `setupPlay` and each game in `beginGame`.
  - 🧪 Verified via `__td`: the button shows only pre-snap-while-available; arming flips the routes to all-deep
    and marks the button `armed`; the snap consumes the one use and opens the bite window; a fooled DB drives
    straight at the LOS at 0.32× while the DL keeps rushing full speed; after the window it snaps back to normal
    coverage. No console errors.
- **v1.21 — 🎮 Two-player pass-and-play (finished)** (this iteration — `src/main.js`):
  - The old 2P only let a friend play ONE red defender while you had the ball. Now it's **symmetric and
    competitive, no computer**: Player 2 IS the red team. When YOU have the ball he plays a red defender
    (`p2Defender`, unchanged); when the **RED team** has the ball **he RUNS their offense** with the top
    D-pad / WASD, and you play defense. Whoever scores more wins.
  - 🔌 How: in `updateRedTeam`, an early `if (G.twoPlayer) { controlP2Defender(carrier); return; }` hands the
    red ball-carrier to Player 2 (reusing the P2 input handler) and skips the AI drop-back/handoff/juke/throw;
    `redSnap` forces the red play to a **run** in 2P (P2 has no throw button); the red receivers still run their
    routes as decoys. The `#dpad2` already survives the defense phase (`body.returning` only hides `#actions`).
    The "P2" tag now floats over the red defender on your offense and over the red **carrier** on their drive.
    `beginGame` re-syncs the `two-player` body class from `G.twoPlayer` each game.
  - ⚠️ Every P2 change is gated behind `G.twoPlayer`, so the **1-player game is byte-for-byte unchanged** (verified:
    same input drives the carrier at 215 in 2P, is ignored in 1P; red plays force-run in 2P, mix run/pass in 1P).
- **v1.22 — 👑 Maxwell is now a BOSS TEAM** (this iteration — `src/main.js`):
  - 👑 Maxwell used to be a superstar-safety toggle bolted onto any opponent. Now he's a whole **BOSS TEAM**:
    a new `MAXWELL_TEAM` (`abbr:'MXW'`, gold-and-black, `boss:true`) with **maxed 10/10 ratings**
    (`TEAM_RATINGS.MXW`), not pickable as your team. The menu 👑 toggle now means **"face the boss in Quick
    Game"**: `startGameWithTeam` swaps your opponent to Maxwell when it's on.
  - 💪 `beginGame` sets `G.bossGame = !!opp.boss` and, on top of the maxed rating tilt, gives Maxwell a **+10%
    whole-team buff** (`oppOff/oppDef *= 1.10`). The 👑 superstar free safety AI (range, ballhawk, robber) now
    keys off `G.bossGame` instead of the old menu flag, so it fires **only** when you're actually facing Maxwell.
  - 🧪 Verified: toggle ON → opponent is MAXWELL (gold, MXW), `bossGame=true`, off/def = tilt(10)×1.10 = 1.1825
    exactly; toggle OFF → normal random NFL opponent, `bossGame=false`. No errors.
- **v1.23 — 📅 NFL-style season scheduling** (this iteration — `src/season.js`):
  - 📅 The season used a plain 8-team round robin. Now, like the NFL, the league splits into **two divisions of
    four** and you play your **division rivals twice — home and away** (`nflSchedule`/`divisionRoundRobin`: a
    circle-method leg plus a home/away-flipped rematch leg = 6 rounds of 2 games). Zipped across both divisions
    that's the same **6 weeks × 4 games** the rest of the season already expects, so standings/sims/playoffs are
    untouched. `newSeason` stores `divA`/`divB`; the standings gain a color-coded **DIV** column, and the intro
    + schedule captions explain it. (Old in-progress `tdr-season` saves still load & finish on their old schedule
    — `divisionOf` guards missing `divA`.)
  - 🧪 Verified: fresh season → divA = you + 3, divB = 4; you play your 3 rivals exactly 2× each, every game is
    intra-division, all 8 teams play 6, 6 weeks × 4 games; a full 6-week + playoff run completes with no errors
    and the DIV column renders.
- **v1.24 — 💰 Better players cost more** (this iteration — `src/draft.js`):
  - 💰 Getting stars is now pricier. **Scouting** is tiered by a prospect's projected grade (mid of his shown
    range): `<70 → 8🪙, 70s → 12🪙, 80s → 18🪙, 90+ → 25🪙` (`scoutCost`, shown per-prospect on the button).
    **Trades** are priced off the incoming player's absolute rating, not just the upgrade:
    `coin = max(−15, round((ovr−60)×2.5) + (trait ? 12 : 0))` — a 90-overall costs ~75🪙+, a scrub can even pay
    you. Verified: all four scout tiers appear and match the rule; trade coins climb with incoming overall.
- **v1.25 — 🏟 MY TEAM Round 2: Draft Day, pick trades, salaries & rival requests** (this iteration —
  `src/draft.js` + new `dr-*` CSS in `index.html`). The four-pick "Add-On Draft Board, Round 2":
  - 📅 **A real Draft Day.** The draft is an EVENT now, not an every-day thing. We remember the next Draft Day
    in `localStorage` (`tdr-draftday`); a brand-new player can draft right away, but finishing a draft sets the
    next one `DRAFT_COOLDOWN_DAYS` (=7) out. While locked the 🎯 DRAFT tab shows a friendly countdown
    (`fmtCountdown`, e.g. "6d 23h") and hides START; "DRAFT AGAIN" is gone. `setNextDraftDay()` fires the moment
    the draft's order runs out (in `advanceDraft`). Verified: complete a draft → `draftReady()` flips false,
    reopen → the locked "DRAFT DAY IS SET" screen with a live countdown.
  - 🔀 **Trade draft picks on the clock.** On your pick you can 🔼 **TRADE UP** (spend `TRADE_UP_COST`=20🪙 +
    give up your last upcoming pick → an extra `draft.bonus` pick right now) or 🔽 **TRADE DOWN** (a CPU takes
    your pick now; you get `TRADE_DOWN_PAY`=30🪙 + a pick pushed to the end of `draft.order`). CPU teams also
    ring you: `maybeCallOffer` (~35%) sets `draft.callOffer = {team, coin}` — accept to trade down for their
    coins. The header pick count is computed live (`futureMinePicks()` + `bonus`) since trades change the total.
    Verified: trade-down +30🪙 and `order` 18→19 with a CPU pick logged; trade-up −20🪙 and `bonus` 0→1.
  - 💵 **Player salaries.** Every player carries a `salary` in make-believe $M, scaled by rating
    (`salaryOf(ovr, trait)` ≈ 60→$2M, 70→$7M, 80→$14M, 90→$23M, 99→$33M, +$2M for a ⭐ trait). The 📋 ROSTER
    shows each salary and a **TEAM PAYROLL** bar (`teamPayroll()`) under a friendly `SALARY_CAP` (=$180M) with an
    over/under note — informational, never blocks play. Old saves back-fill a salary on load. Salaries show only
    once a player is scouted/yours. Verified: fresh roster payroll $39–45M, chips scale with rating.
  - 📣 **Rivals come calling.** A 4th tab 📨 **REQS** with a count badge. On opening MY TEAM, rival teams may send
    a trade *request* for one of your BETTER starters (`makeRequest` targets your top 4 by overall, offers a
    same-position player usually a touch worse + coins to cash in). Requests persist in `localStorage`
    (`tdr-requests`, cap `MAX_REQUESTS`=4); Accept swaps the player and pays you, Reject dismisses. This is the
    mirror of the existing 🔁 TRADE tab (there YOU shop; here rivals chase your stars). Verified: badge shows a
    live count, Accept paid coins + swapped the starter, Reject cleared it.
  - 🔌 Interfaces unchanged: `window.TDDraft` still exposes `open / boost / teamOverall`; `main.js:2679` reads
    `boost()` in `beginGame` exactly as before. Added: `payroll` and a small `_debug` helper (harmless in play).
- **v1.26 — 🏈 Two-point conversions** (this iteration — `src/main.js` + a new `#pat-choice` panel in `index.html`):
  - **The choice.** After a TD (and after the optional score replay) we no longer auto-kick — the `dead`-state
    handler and `endReplay` now call `showPATChoice()`, which sets `G.state='patdecision'` and shows the
    `#pat-choice` overlay with two buttons: ① KICK · +1 and ② GO FOR 2 · +2 (keyboard ①/② work too, mirroring
    the 4th-down panel). `choosePAT('kick')` → the existing `startExtraPoint()` kick game; `choosePAT('two')` →
    `startTwoPointTry()`.
  - **The try.** `startTwoPointTry()` sets `G.twoPtTry=true` and calls `setupPlay({los:98, down:1, fd:100})` —
    one ordinary snap from the 2-yard line (fd 100 so it can only ever be a score, never a first down). A new
    guard at the TOP of `endPlay` (`if (G.twoPtTry) { resolveTwoPoint(result); return; }`) catches every ending:
    `resolveTwoPoint` gives **+2** on `'touchdown'` and **0** on anything else (tackle/incomplete/pick/lost
    fumble — all of which funnel through `endPlay`), then hands the ball to the other team on a kickoff. The try
    is untimed (no clock), just like a kicked PAT.
  - **The CPU goes for two too.** `cpuDriveEnd('touchdown')` no longer awards a flat 7 — it scores 6 for the TD,
    then ~25% of the time goes for two (≈45% good → +2) and otherwise kicks (≈94% good → +1). Net: CPU touchdowns
    now score **6 / 7 / 8** with the right banner. Verified distribution over 200 sims: 7 most common, with 8s
    and 6s appearing.
  - New globals exported on `window.__td` for testing: `showPATChoice, choosePAT, startTwoPointTry,
    resolveTwoPoint`. `G.twoPtTry` (and `G.pendingXP`) reset in `beginGame`. Verified: +2 on a converted try,
    +0 on a stuffed try, GO-FOR-2 sets up the 2-yard snap (`losYards 98`, presnap), KICK enters the `xp` kick,
    no console errors.
- **v1.27 — 🎉 Two-point celebration** (this iteration — `src/main.js`): converting a two-pointer is a big,
  gutsy moment, so `resolveTwoPoint`'s `'touchdown'` branch now throws a party — `TDShop.celebrate(null, '🎉',
  'TWO POINTS!  +2')`, the same floating-label + emoji-spray used for level-ups and shop buys (respects
  `prefers-reduced-motion` on its own). Only YOUR made conversion celebrates; a stuffed try and the CPU's
  conversions don't. Verified: a converted try spawns the `TWO POINTS!  +2` label + 12 confetti; a failed try
  spawns none.
- **v1.28 — 🥁 "Bum bum bum" + 🏈 the kicker can be tackled** (this iteration — `src/sound.js`, `src/kick.js`,
  `src/main.js`):
  - 🥁 **The "bum bum bum".** A new sting `STINGS.stuff` (three low descending square-wave notes, `[48,46,43]`)
    in `sound.js`. `resolveTwoPoint`'s fail branch now plays `TDSound.sting('stuff')` instead of `'lose'`, so
    getting **stuffed on a two-point try** lands with a dramatic thud. (A blocked kick plays it too.)
  - 🏈 **Block the kick / tackle the kicker.** The kick mini-game (`kick.js`) gained a **rusher** who charges the
    ball while you AIM/POWER: `K.rush` climbs `delta / K.rushMs` each frame, a sprite (`k_rusher`, drawn in the
    OPPONENT's colors from `window.OPP`) slides `RUSH_START → RUSH_END`, and at `rush >= 1` `getBlocked()` fires —
    ball pops loose, "TACKLED! LOST THE BALL", `judge()` returns `'blocked'`. When close, the hint flips to a red
    "🏃 KICK — HURRY!". `main.js` passes `rushMs: diff().kickRush` (easy 4200 / med 3400 / hard 2800) into
    `startKick` + `startExtraPoint`, exposes `window.OPP`, and `onKickDone` handles `outcome==='blocked'` (no
    points, ball to the other team, banner "KICK/PUNT BLOCKED — LOST IT"). The rusher art is rebuilt each `enter`
    so it always matches the current opponent. Verified: block → 0 pts + opponent ball; a quick kick is never
    falsely blocked (rush ~0.07); `rushMs` follows difficulty; visuals (charging rusher, HURRY hint, block) all
    render; no console errors.
- **v1.29 — 🌦 Dynamic weather EFFECTS on gameplay** (this iteration — `src/weather.js`, `src/main.js`,
  `src/kick.js`, `index.html` CSS). Weather used to be pure atmosphere (only slippery-ball fumbles); now each
  kind bites:
  - `weather.js` — `KINDS`/`PREFS` gained 🌬️ `wind`, 🥵 `hot`, 🥶 `blizzard`. `INFO[kind]` now carries `catch`
    (catch/pass-completion mult) and `fg` (field-goal make mult) alongside `fumble`. Signatures: night catch
    0.82; rain fg 0.75 (+fumble 1.5); wind catch 0.80/fg 0.85; snow catch 0.88 (+fumble 1.7); **hot** catch 0.88;
    **blizzard** catch 0.72/fg 0.78/fumble 2.0. New exports `catchMult()` + `fgMult()`. `forGame` AUTO weights:
    clear 34 / night 18 / rain 14 / wind 12 / snow 10 / hot 7 / blizzard 5. `say` lines tell the kid what to expect.
  - `main.js` — the player's catch (`resolvePass`) and the CPU's (`resolveRedPass`) multiply their catch chance by
    `TDWeather.catchMult()`; a new `wxIncompleteMsg()` gives weather-flavored incompletions ("THE WIND GOT IT!").
  - `kick.js` — `doKick` rolls `Math.random() > TDWeather.fgMult()` ONCE on a `good` kick to push it `wide`
    (weather), stored in new `K.lockedResult` so `judge()` can't waver between the flight and the final call;
    the miss banner names the culprit ("NO GOOD — RAIN!"). Guarded by `window.TDWeather` so the standalone
    `kick.html` is unaffected.
  - `index.html` — new `#weather-fx` overlays for `wx-wind` (racing streaks), `wx-hot` (warm shimmer), `wx-blizzard`
    (cold vignette + heavy snow), all added to the reduced-motion opt-out.
  - Verified end-to-end: all 7 `catch`/`fg`/`fumble` multipliers correct; a controlled FG batch blew wide at
    ~`1-fgMult` (rain 19/80, blizzard 16/80, clear 0/80); the three new overlays + announcer lines render; no errors.
- **v1.30 — 🛡 Defense simplified: a tap-to-progress mini-map** (this iteration — `src/main.js` `DefenseSim` +
  `#defense-sim` overlay & CSS in `index.html`). Single-player defense no longer chases a ball carrier:
  - **How it plays** — when the opponent gets the ball (`startCpuDrive`, gated `if (!G.twoPlayer)`), a DOM overlay
    shows a small field map (their end zone ↔ 🛡 yours, a ball marker + first-down line), the down & distance, a
    play-by-play line, and a big TAP button. Each tap runs one play via `DefenseSim.play()` (run/pass outcome from
    difficulty × YOUR `TDDraft.teamOverall().def` × weather `catchMult`/`fumbleMult`), `apply()` moves the ball &
    updates downs, and the drive ends on a score / punt / turnover / stop-on-downs. State is a new `'dsim'`
    (idle in the update loop; keyboard `space`/`1` also advance). Endings are **tap-driven** (`endDrive` sets
    `G.dsimEnding`/`G.dsimPending`; the next tap calls the SAME `cpuDriveEnd()` the live defense used, so scoring,
    the 6/7/8 TD try, safeties and the hand-back are unchanged). Clock/quarter boundaries mirror `defenseNextPlay`
    (`tickPeriodAtBoundary` each tap → qbreak resumes the sim, halftime/gameover exit).
  - **2-player is untouched** — `startCpuDrive` still calls the old live `setupDefensePlay()` when `G.twoPlayer`, so
    Player 2 keeps running the red offense on their possession. The old live-D functions (`updateDefensePlay`,
    `updateRedTeam`, `redPlayEnd`, `pickMyDefender`, `startPickSix`…) stay for that path.
  - ⚠️ Gotcha fixed in testing: `DefenseSim` first used `rint()` (a draft.js helper not in main.js) →
    `ReferenceError`; switched to `Phaser.Math.Between()`. `DefenseSim` is exported on `window.__td` for testing.
  - Verified: 400 frozen-clock drives ended punt 60% / TO 19% / FG 14% / TD 7% with consistent oppScore deltas
    (3/6/7/8), avg ~7 taps, no timeouts/errors; the mini-map DOM (down, yds-to-goal, ball %, first-down line,
    play-by-play) updates; 2-player still enters live `'dpresnap'`; the overlay renders correctly.
- **v1.31 — 🛍 Shop upgrade: 4 new gear items + 3 buyable uniforms** (this iteration — `src/shop.js`,
  `src/main.js`, `src/kick.js`, `index.html`). The shop went 6 → 10 gear items, each wired to a real mechanic
  (and, on purpose, to a recent feature):
  - 🎯 **CANNON ARM** (`arm`, `armAccuracy()` = `.05×lvl`) — `main.js` `resolvePass` multiplies the contested-pass
    INT chance by `(1 - armAccuracy())` (L10 = half the picks).
  - 🧥 **ALL-WEATHER GEAR** (`allwx`, `weatherResist()` = `.08×lvl`, 0..0.8) — blends a weather multiplier back
    toward 1.0: `main.js` catch (`wxCatch += (1-wxCatch)*resist`) and `kick.js` FG (`fg += (1-fg)*resist`). Softens
    the v1.29 penalties.
  - 🦵 **GOLDEN TOE** (`toe`, `toeFactor()` = `.06×lvl`, 0..0.6) — `kick.js` `enter()` slows `aimSpeed` (×`1-toe*.6`),
    raises `rushMs` (×`1+toe*1.2`, more time vs the v1.28 rusher) and lowers `powerToReach` (×`1-toe*.25`).
  - 🖐 **BALL HAWK** (`hawk`, `hawkBoost()` = `.02×lvl`, 0..0.2) — `DefenseSim.play()` adds it to the INT chance and
    half of it to the fumble chance (more v1.30 takeaways).
  - 🎽 **STYLES shelf** — new `#shop-uniforms` list + `SHOP_UNIS`/`buyUniform` in shop.js sells 3 uniforms with a
    `price` (FIREBALL 120 / AQUA STORM 160 / VOID STAR 240); buying spends coins, adds to `owned`, and jumps the
    team menu to the new look. New perks exported on `TDShop`.
  - 🛟 Save-compat: after `load('gear', …)`, `ITEMS.forEach(it => gear[it.id] ??= 0)` so old saves get the new
    item levels (no `undefined → NaN`). Verified end-to-end (see the sync-status note above); no errors.
- **v1.32 — 🏟 A more engaging draft board** (this iteration — `src/draft.js` + `dr-grade`/`dr-top` CSS). Three
  hooks added to the DRAFT tab:
  - 🔥 **TOP PROSPECT** — `draftHTML` finds the highest-ceiling guy on the board (`scouted ? ovr : hi`) and gives
    that row a gold badge + border, so there's always a "grab him before a CPU does!" target.
  - 💎 **Boom/bust reveals** — `draftPick` tags each pick (💎 STEAL ≥90 / 🌟 STUD ≥82 / 🔥 BIG UPGRADE Δ≥6 /
    ⬆ UPGRADE / 👍 DEPTH) in the log + the celebrate label, and stores `p._delta` for grading.
  - 🏅 **DRAFT GRADE** — `gradeDraft()` (called once when the draft finishes in `advanceDraft`) scores the class
    `avgOvr + ΣupgradeΔ×1.4 + traits×4` → A+/A/B/C/D, pays a coin **bonus** (A+ 100 … C 10), and tracks a
    personal best in `tdr-draftbest` (🏆 NEW BEST when beaten). The recap shows the big letter + a scouting report.
  - Verified: a strong class graded **A+** (+100🪙 awarded once, NEW BEST stored `A+`), reveal tags in the log, the
    TOP PROSPECT badge present (exactly one), grade recap renders; no errors.

## 🗂 File map (who does what)

| File | Job |
|------|-----|
| `index.html` | Page shell, all CSS, every HTML overlay/button, and the script load order (bump `?v=N` on every ship). |
| `src/main.js` | The Phaser game: field, players, plays, kickoffs, HUD, replay, team menu. Defense = a tap-to-progress mini-map (`DefenseSim`, v1.30) in 1-player; live defense kept for 2-player. |
| `src/kick.js` | The field-goal/punt/extra-point kick mini-game — now with a 🏈 **rusher who can block the kick / tackle the kicker** (v1.28, reads `rushMs` + `window.OPP`). **Loads before main.js** (main uses `KickGame`). |
| `src/sound.js` | Live chiptune soundtrack (oscillators) + stings (`td`/`win`/`lose`/🥁`stuff`). API: `window.TDSound`. |
| `src/shop.js` | Coins, Pro Shop (**10 gear items** + a 🎽 STYLES uniform shelf, v1.31), Daily Rewards, the ✨ coin celebration. API: `window.TDShop` (perks incl. `armAccuracy`/`weatherResist`/`toeFactor`/`hawkBoost`; + `window.TDMenu` in main.js). |
| `src/progress.js` | 📈 Player progression: XP, team level, titles, the menu level bar, the capped strength boost. API: `window.TDProgress`. |
| `src/weather.js` | 🌦 Weather & night games: 7 kinds (clear/night/rain/🌬️wind/snow/🥵hot/🥶blizzard), each with **gameplay effects** — `catchMult`/`fgMult`/`fumbleMult` (v1.29) — plus the over-field overlay and menu picker. API: `window.TDWeather`. |
| `src/season.js` | 🏆 Season mode: 2-division league (📅 NFL-style home-and-away divisional schedule, v1.23), standings, playoffs, Max Bowl, the season screen. API: `window.TDSeason` (talks to `window.TDGame` in main.js). |
| `src/draft.js` | 🏟 MY TEAM: your roster (💵 salaries + payroll/cap, v1.25), the NFL-style snake draft (📅 real Draft Day + 🔀 on-the-clock pick trades, v1.25), scouting & trades (💰 rating-priced, v1.24), and 📣 rival trade requests (v1.25); 🔥 TOP PROSPECT hype + 💎 boom/bust pick reveals + a 🏅 DRAFT GRADE recap with a coin bonus & personal best (v1.32, `tdr-draftbest`). API: `window.TDDraft` (`boost()` read by main.js; talks to `window.TDGame`, `TDShop`). |
| `src/stats.js` | World counters (Abacus) + review pop-up + the menu side-tracker. API: `window.TDStats`. |
| `src/tour.js` | 🎓 The step-by-step tutorial (coach marks). API: `window.TDTour` (`maybeStart`/`start`/`active`). |
| `src/ads.js` | Animated TV-break commercials. |
| `dashboard.html` | Private dev dashboard (world numbers + on-device reviews). Not linked from the game. |

Script load order matters: `stats → sound → shop → progress → weather → season → draft → ads → tour → kick → main`.

## 🧰 Conventions

- **Cache-buster:** bump every `?v=N` in `index.html` (and the `stats.js?v=` in `dashboard.html`)
  by 1 whenever files change, so browsers/iPads grab the new version instead of a saved copy.
- **Comments are kid-friendly on purpose** — Max reads the code.
- **localStorage keys are prefixed `tdr-`.** On `localhost` the world counters use a
  separate `-dev` namespace, so home testing never inflates the real world numbers.

## 💾 Persistence (localStorage keys)

`tdr-coins`, `tdr-gear`, `tdr-daily`, `tdr-owned-uniforms`, `tdr-trk`,
`tdr-games`, `tdr-reviews`, `tdr-country`, `tdr-counted-player`, `tdr-counted-geo`,
`tdr-known-countries`, `tdr-review-asked`, `tdr-muted` (🔇 sound on/off),
`tdr-view` (3D or 2D field view), `tdr-season` (the whole in-progress season),
`tdr-titles` (all-time Max Bowl wins), `tdr-maxwell` (👑 the superstar-defender toggle),
`tdr-tour-*` (which 🎓 coach-mark tutorials you've already seen — this replaced the old
`tdr-seen-howto` when v1.10 swapped the HOW TO modal for the step-by-step tour),
`tdr-xp` (📈 lifetime XP — your team level is derived from it),
`tdr-weather` (🌦 your weather pick: auto / clear / night / rain / snow),
`tdr-trivia` (🧠 the Football IQ Quiz — `{best, played, right, wrong}`),
`tdr-ball` (🌈 Ball Skins — `{owned, equipped}`),
`tdr-mascot` (🐯 Team Mascot — `{owned, equipped, name}`),
`tdr-house` (🎲 House Rules — `{on:[ids]}`),
`tdr-allstar` (🌟 All-Star Game — `{played, won, best, selections}`),
`tdr-awards` (🏅 Awards Night — `{tally, games, shelf, pending}`),
`tdr-rebrand` (🚚 Relocation & Rebrand — `{base, abbr, city, name, jersey, helmet}`),
`tdr-roster` (🏟 your eight drafted/traded starters — the array `draft.js` saves; a fresh default
team of honest 60s is regenerated automatically if it's ever missing).

## 📝 Notes & limitations

- **No real money — every reward is free.** The old pretend Premium Pass was removed in v1.11.
  A static GitHub Pages game can't take real money anyway (that needs a payment provider —
  Stripe / App Store / Play — *and* a grown-up's business account), so all daily rewards are
  simply free. If real payments are ever wanted, that's a backend + payment-provider project,
  not a front-end tweak.
- **Reviews stay on the device** they were written on (no shared database yet).
- **Browser-preview screenshots time out** on the WebGL canvas; verify changes via live
  DOM/JS state (`window.TDShop`, `__td.G`, element `innerText`) instead.

## ▶️ Run it locally

```
python3 -m http.server 8055
# game:      http://localhost:8055/index.html
# dashboard: http://localhost:8055/dashboard.html
```

## 🔮 Next up (ideas for the next cycle)

The 🏈 **Add-On Draft Board** (a chart Max keeps) ranked features easiest → hardest — and as of v1.24
**every pick on it is now built.** ✨ coin celebration (v1.11), 🎁 daily rewards + 🛍 Pro Shop + 🏈 pick-six
(v1.12), ✏️ Touchdown Fun rename (v1.13), 📈 progression (v1.14), 🎥 replay big stops (v1.15), 🌦 weather
(v1.16), 🧩 CPU formations (v1.17), 🏟 MY TEAM draft/scout/trade (v1.19), 🎩 trick play (v1.20), 🎮 two-player
(v1.21), 👑 Maxwell boss team (v1.22), 📅 NFL-style scheduling (v1.23), 💰 pricier stars (v1.24). The
🌍 online-leaderboards pick was **deleted** on Max's call (needs a real backend; not wanted right now).

Then Max opened a **Round-2 Add-On Draft Board** (a fresh chart) with four picks — and as of **v1.25 those
are all built too**: 📅 real Draft Day, 🔀 trading draft picks, 💵 player salaries, 📣 rival trade requests
(see the v1.25 section above). Round 2: swept.

Now there's a **Round-3 planning chart** (a fresh Artifact — engagement/retention ideas): 🎡 daily spin,
📆 daily challenges, 🏆 trophy case, 🌱 player growth, 😈 rival nemesis, 🃏 card packs. **First pick built:
🎡 the Lucky Spin = v1.33** (see its section above). The other five are still open.

**Fresh ideas for whenever Max wants more (the board's wide open):**

- 🏟 **MY TEAM follow-ups**: wire the ⭐ traits to real gameplay nudges (a 🚀 Speedster actually faster,
  🎯 Cannon Arm throws farther); show your drafted QB/RB names on the field; a yearly "draft day" tied to
  Season mode; or player growth (young picks level up as you play).
- 📅 **Season deepening**: seed the playoffs by division (division winners get a bye), or drop the 👑 Maxwell
  boss team into the league as the team to beat for the Max Bowl.
- 🎩 **More trick plays**: a second unlock (double-pass / hook-and-lateral), or earn extra trick uses.
- 🎮 **Two-player extras**: let Player 2 throw (a second action button) so the red offense can pass too.
