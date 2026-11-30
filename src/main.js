// ============================================================
// TOUCHDOWN FUN — Session 2: 7-on-7, the snap, run OR pass
// ------------------------------------------------------------
// Real football math: 1 yard = 10 pixels.
// The field runs top-to-bottom. Max's team (MAX FC, blue) drives
// UP the screen toward the top endzone. Defense (red) plays down.
//
// A "play" goes: line up -> SNAP (space) -> run with arrows,
// or throw to receiver 1/2/3 while the QB is behind the line.
// Get tackled, score, or throw incomplete -> next down.
// 4 downs to gain 10 yards = a first down. Reach the endzone = 6,
// then kick the extra point for +1 (7 total).
// ============================================================

// ---- Field dimensions ----
const PX_PER_YARD = 10;
const FIELD_WIDTH = 533;                  // 53.3 yards wide
const FIELD_LENGTH = 120 * PX_PER_YARD;   // 120 yards (100 + two endzones)
const ENDZONE = 10 * PX_PER_YARD;         // 10-yard endzones

// ---- Field colors (team colors live in NFL_TEAMS, chosen at the menu) ----
const ENDZONE_COLOR = 0x14337a;   // the painted endzones at each end
// Two greens for the "mowed grass" stripes — a real field has light and dark
// bands where the mower drove up and down. A touch richer than before.
const GRASS_DARK = 0x246b26;
const GRASS_LIGHT = 0x2f8a33;

// ---- Speeds (pixels/sec) — tune these to make it easier/harder ----
// ⚖️ BALANCE PASS (2026-08-21): the game was getting a little TOO easy — you
// could outrun everybody. So: you're a touch slower, the defense is a touch
// faster, and the pocket is stronger so the QB gets a fair beat to throw.
// The ORDER of these numbers still matters (that's what keeps the game fun):
//   WR_SPEED (195) > DEF_SPEED (190)     = receivers can still get open
//   PLAYER_SPEED (205) > PURSUE_SPEED (194) = you can still break a long run
const PLAYER_SPEED = 205;   // the player you control (was 215 — slowed a little so runs aren't automatic)
const WR_SPEED     = 195;   // receivers running routes (still faster than coverage = they get open)
const DEF_SPEED    = 190;   // defenders covering & rushing (was 186 — a tiny bit quicker now)
const PURSUE_SPEED = 194;   // defenders CHASING the ball carrier on a run (was 190 — they close you down sooner)
const OL_SPEED     = 193;   // your linemen mirroring the rush to protect the QB (was 188 — they keep up better = pocket holds)

// ---- Swipe controls (touch): while RUNNING, swipe the field to dash or cut ----
// A LONG swipe = a burst of speed (dash) in the swipe direction; a SHORT swipe =
// a quick change of direction. The D-pad still works normally. (Swiping only does
// this while you're running the ball, so it never clashes with tap-to-pass.)
const SWIPE_MIN_FRAC  = 0.05;   // ignore tiny drags (< 5% of the screen height = a tap, not a swipe)
const SWIPE_LONG_FRAC = 0.17;   // a long swipe (>= 17% of screen height) = a DASH; shorter = a quick cut
const DASH_SPEED    = 360;      // dash burst speed (you normally run at PLAYER_SPEED 215)
const DASH_TIME     = 320;      // how long the dash burst lasts (ms)
const DASH_COOLDOWN = 700;      // wait this long after a dash before you can dash again (ms)
const JUKE_TIME     = 200;      // how long a short-swipe direction change lasts (ms)
const BALL_SPEED   = 520;   // how fast a pass flies

// ---- Distances ----
const TACKLE_DIST = 15;   // defender this close to the ball = tackle
const BLOCK_DIST  = 30;   // lineman this close to a rusher = blocks him (bigger = stronger pocket; was 27 — the line now "reaches" a bit further, so the QB gets a real pocket like on TV)
const CATCH_CONTEST = 15; // defender this close to the catch = contested
const OVERTHROW_DIST = 55; // if the ball lands farther than this from the receiver, it's overthrown
const HANDOFF_DIST = 60;  // QB must be this close to the RB to hand off (else the HAND button is disabled)

// ---- Pass outcome chances (0..1) — tune for more/fewer drops & picks ----
const CATCH_CHANCE = 0.85; // an OPEN receiver hauls it in...
const DROP_CHANCE  = 0.12; // ...but might catch it and then drop it
const INT_CHANCE   = 0.40; // if a defender is right there, he PICKS IT OFF (else knocks it down)
const BAD_THROW_CHANCE = 0.12; // the QB sometimes slips and sails one into open space
const LOOSE_BALL_DIST  = 34;   // this close to a bad throw's landing = you can make a play on it

// ---- Fumbles — a big tackle can knock the ball loose ----
const FUMBLE_CHANCE      = 0.12; // this often, a tackle pops the ball out
const OFF_RECOVER_CHANCE = 0.5;  // ...and your team used to dive on its own fumble half the time (a coin flip). Now the recovery is a RACE
                                 // (see THE FUMBLE SCRAMBLE below), and this is the number it is TUNED to match for an average player.
// 🏃 A LOOSE BALL you can actually chase (a muffed punt — see updateLooseBall).
const RECOVER_DIST  = 26;    // close enough to fall on it
const LOOSE_MS      = 4200;  // the scramble cannot run forever
const LOOSE_CHASERS = 3;     // how many gunners dive for it (all 7 = hopeless)
// Where a muffed punt ends up, measured from the returner. ⚠️ MUFF_MIN MUST STAY
// WELL OUTSIDE RECOVER_DIST — see muffThePunt for the bug that happened when it
// wasn't, and why the ball now squirts PAST you instead of dropping at your feet.
const MUFF_MIN      = RECOVER_DIST + 20;   // 46px — you always have to take steps
const MUFF_MAX      = 64;                  // ~6 yards — far enough to be a race, not a marathon
// 🏈 THE FUMBLE SCRAMBLE (Round 16, pick ⑥) — see fumble() for the whole story.
// ⚠️ THESE NUMBERS ARE A SIMULATION: change them together or not at all. Win % for a player whose reaction
// after "FALL ON IT" averages 0.05 / 0.25 / 0.40 / 0.55 / 0.75 s / never moves (±0.12s), 2500 fumbles per context,
// you steering 8-way at 205px/s, mixed over where your teammates are when it comes out (20% a sack with the line
// right there, 35% a run, 45% a catch-and-run):
//     EASY    100  99  93  77  46  34
//     MEDIUM  100  94  77  45  19  16
//     HARD     99  84  51  19   7   6
// MEDIUM at ~0.5s is about the old 50% coin flip, so an average player's turnovers are roughly unchanged and the whole
// difference is SKILL: hold the D-pad toward the ball while it bounces and you win it back; a slow thumb loses it.
// (Checked in the real game loop with a bot: reacting at 0.25s won 13/13 behind the line and 8/8 twelve yards downfield.)
const FUMBLE_MIN = 44, FUMBLE_MAX = 80;                      // px — how far the ball squirts from the man who fumbled it
const FUMBLE_SWING = 90;                                     // degrees either side of "straight away from the man who hit him"
const FUMBLE_REACT = { easy: 620, medium: 500, hard: 420 };  // ms the pile-up holds the DEFENDERS before they go for it
const FUMBLE_MATE_MS = 580;                                  // ms before your two nearest teammates pile in (so never moving still wins about one in six on MEDIUM)

// ---- Kicking — on 4th down you can try a field goal or punt ----
// A field goal is worth 3 points. How far is the kick? From where the ball
// is, plus 17 yards (the snap is ~7 yards back and the posts are 10 yards
// deep in the endzone). If that's 55 yards or less, you're "in range".
const FG_MAX_DIST = 55;                     // longest field goal you're allowed to try
function fieldGoalDistance() { return (100 - G.losYards) + 17; }
function inFieldGoalRange()  { return fieldGoalDistance() <= FG_MAX_DIST; }

// After a touchdown you get one EXTRA-POINT kick, worth +1. How far it is now
// depends on the difficulty you picked (see DIFFICULTY above) — farther = harder.

// ---- Kickoffs — YOU return the kick: catch it deep and run it back ----
// A new possession (start of game, after a score, after a turnover) begins with
// a kickoff return: the ball is booted to your returner near his own goal, you
// run it back through the coverage team, and where you're tackled is where your
// drive starts. Break all the way through = a return touchdown!
// ---- Difficulty (picked on the team menu): EASY / MEDIUM / HARD ----
// Difficulty changes the KICKOFF (faster coverage = harder to return), the
// EXTRA POINT (longer kick), the pocket (rushSlow)… and on HARD, the whole
// defense moves faster on every down (defBoost), so hard mode is truly hard:
// coverage sticks to your receivers and the pursuit can chase you down.
// EASY and MEDIUM keep the normal, fair defense.
// koCover  = kickoff coverage speed (higher = harder to return)
// xpDist   = extra-point distance in yards (farther = harder kick)
// rushSlow = how slow a BLOCKED rusher gets (lower = stronger pocket = more time for the QB)
// defBoost = defense speed multiplier on scrimmage plays (1 = normal)
// redSpeed = how fast THEIR ball carrier runs when you play defense
const DIFFICULTY = {
  easy:   { label: 'EASY',   koCover: 180, xpDist: 22, rushSlow: 0.18, defBoost: 1.0,  redSpeed: 182, kickRush: 4200 },  // strong pocket, lots of time
  medium: { label: 'MEDIUM', koCover: 198, xpDist: 30, rushSlow: 0.32, defBoost: 1.0,  redSpeed: 192, kickRush: 3400 },
  hard:   { label: 'HARD',   koCover: 214, xpDist: 38, rushSlow: 0.50, defBoost: 1.09, redSpeed: 200, kickRush: 2800 },  // weak pocket, REAL defense
};
function diff() { return DIFFICULTY[G.difficulty] || DIFFICULTY.medium; }

// ============================================================
// A REAL GAME: a game clock, 4 quarters, and an opponent that SCORES
// ------------------------------------------------------------
// The other team really plays now. When your possession ends (a punt, a
// turnover, or after you score), the computer gets the ball and its drive
// plays out as a quick "watch it happen" sim with play-by-play — and it can
// SCORE. A game clock counts down through 4 quarters; when time is up, whoever
// has more points WINS. Tie? Sudden-death overtime (next score wins).
//
// The clock only moves at the END of each play (never mid-scramble), so it
// never surprises you — just like the clock flipping to the next down on TV.
// ============================================================
const QUARTER_SECONDS = 150;   // game-clock seconds in a quarter (2:30 arcade quarters)
// ⏱ GAME LENGTH (gamelen.js): an EXHIBITION game may have shorter or longer quarters; every other game is always the standard length.
function qSecs() { return (G && G.qSecs) || QUARTER_SECONDS; }
const NUM_QUARTERS    = 4;
// ⏱️ TWO-MINUTE DRILL (see src/drill.js): the clock it starts on, and how far
// behind you begin. Four points is chosen on purpose — a field goal cannot
// save you, so the drill can only ever be won with a touchdown.
const DRILL_SECONDS = 120;
const DRILL_DEFICIT = 4;
const OT_SECONDS      = 120;   // a sudden-death overtime period (2:00)

// How much game-clock each kind of play burns (in game-seconds).
const TIME_RUN_PLAY   = 32;    // a run / a catch tackled in bounds (clock keeps running)
const TIME_INCOMPLETE = 12;    // an incomplete pass (the clock stops → less time comes off)
const TIME_SCORE_PLAY = 15;    // the play that scored (or a turnover)
const TIME_KICK_PLAY  = 12;    // a field goal / punt / extra point snap
const TIME_KICKOFF    = 8;     // the kickoff + your return

// (The other team's drive used to be a watch-it-happen simulation. Now YOU
//  play defense for real — see the ⭐ PLAY DEFENSE section further down.)

// ---- Quarter breaks, halftime… and the AD BREAK 📺 -------------------------
// When a quarter ends, the game cuts to a TV-style break: the score so far,
// then an ANIMATED commercial — a real little TV spot with moving parts.
// The commercials live in src/ads.js (every sponsor is still 100% made up).
// HALFTIME follows real football rules — see the notes on startBreak() below.
const BREAK_MIN_MS = 1200;      // the break can't be tapped away for this long (so it registers)

// ---- Instant replay — after you score, watch it again in slow motion! -----
// While a play is running we quietly remember where everyone was for the last
// couple of seconds (a "film reel"). When you score a touchdown we play that
// film back slowly, with a spotlight on the ball carrier, before the kick.
const REPLAY_FRAMES     = 150;   // how many recent moments we keep (~2.5 seconds of film)
const REPLAY_PLAY_SPEED = 0.45;  // film speed on playback (< 1 = slow motion)
const REPLAY_MIN        = 25;    // need at least this much film, or skip the replay

// ---- The teams! ----------------------------------------------------------
// Every real NFL team, with its own two colors: a JERSEY color (the body) and
// a HELMET color (the head). We use the real 3-letter codes (SEA, PIT, ...)
// instead of the real logos, because the logos belong to the NFL and this game
// is public. Codes are exactly what real scoreboards and helmets use anyway.
// At the main menu you pick YOUR team; the computer gets a random other one.
const NFL_TEAMS = [
  { abbr: 'SEA', name: 'SEAHAWKS',   jersey: 0x002244, helmet: 0x69BE28 },  // Seattle — navy + action green
  { abbr: 'PIT', name: 'STEELERS',   jersey: 0x101820, helmet: 0xFFB612 },  // Pittsburgh — black + gold
  { abbr: 'BUF', name: 'BILLS',      jersey: 0x00338D, helmet: 0xC60C30 },
  { abbr: 'MIA', name: 'DOLPHINS',   jersey: 0x008E97, helmet: 0xFC4C02 },
  { abbr: 'NE',  name: 'PATRIOTS',   jersey: 0x002244, helmet: 0xC60C30 },
  { abbr: 'NYJ', name: 'JETS',       jersey: 0x125740, helmet: 0xFFFFFF },
  { abbr: 'BAL', name: 'RAVENS',     jersey: 0x241773, helmet: 0x000000 },
  { abbr: 'CIN', name: 'BENGALS',    jersey: 0xFB4F14, helmet: 0x000000 },
  { abbr: 'CLE', name: 'BROWNS',     jersey: 0xFF3C00, helmet: 0x311D00 },
  { abbr: 'HOU', name: 'TEXANS',     jersey: 0x03202F, helmet: 0xA71930 },
  { abbr: 'IND', name: 'COLTS',      jersey: 0x002C5F, helmet: 0xFFFFFF },
  { abbr: 'JAX', name: 'JAGUARS',    jersey: 0x006778, helmet: 0xD7A22A },
  { abbr: 'TEN', name: 'TITANS',     jersey: 0x0C2340, helmet: 0x4B92DB },
  { abbr: 'DEN', name: 'BRONCOS',    jersey: 0xFB4F14, helmet: 0x002244 },
  { abbr: 'KC',  name: 'CHIEFS',     jersey: 0xE31837, helmet: 0xFFB81C },
  { abbr: 'LV',  name: 'RAIDERS',    jersey: 0x000000, helmet: 0xA5ACAF },
  { abbr: 'LAC', name: 'CHARGERS',   jersey: 0x0080C6, helmet: 0xFFC20E },
  { abbr: 'DAL', name: 'COWBOYS',    jersey: 0x041E42, helmet: 0x869397 },
  { abbr: 'NYG', name: 'GIANTS',     jersey: 0x0B2265, helmet: 0xA71930 },
  { abbr: 'PHI', name: 'EAGLES',     jersey: 0x004C54, helmet: 0xA5ACAF },
  { abbr: 'WAS', name: 'COMMANDERS', jersey: 0x5A1414, helmet: 0xFFB612 },
  { abbr: 'CHI', name: 'BEARS',      jersey: 0x0B162A, helmet: 0xC83803 },
  { abbr: 'DET', name: 'LIONS',      jersey: 0x0076B6, helmet: 0xB0B7BC },
  { abbr: 'GB',  name: 'PACKERS',    jersey: 0x203731, helmet: 0xFFB612 },
  { abbr: 'MIN', name: 'VIKINGS',    jersey: 0x4F2683, helmet: 0xFFC62F },
  { abbr: 'ATL', name: 'FALCONS',    jersey: 0xA71930, helmet: 0x000000 },
  { abbr: 'CAR', name: 'PANTHERS',   jersey: 0x0085CA, helmet: 0x101820 },
  { abbr: 'NO',  name: 'SAINTS',     jersey: 0x101820, helmet: 0xD3BC8D },
  { abbr: 'TB',  name: 'BUCCANEERS', jersey: 0xD50A0A, helmet: 0x34302B },
  { abbr: 'ARI', name: 'CARDINALS',  jersey: 0x97233F, helmet: 0x000000 },
  { abbr: 'LAR', name: 'RAMS',       jersey: 0x003594, helmet: 0xFFA300 },
  { abbr: 'SF',  name: '49ERS',      jersey: 0xAA0000, helmet: 0xB3995D },
];

// ============================================================
// ⭐ TEAM RATINGS (v1.9) — every team gets an OFFENSE and a DEFENSE score out
// of 10, so each one is better at a specific thing (Seattle's a defense team,
// New England leans offense, Kansas City is an offense monster, etc). The menu
// shows the stars, and the numbers give the opponent a gentle strength tilt so
// a great team really does play a little tougher.
// ============================================================
const TEAM_RATINGS = {
  SEA: { off: 6,  def: 9 },  PIT: { off: 6,  def: 8 },  BUF: { off: 9,  def: 8 },
  MIA: { off: 8,  def: 6 },  NE:  { off: 8,  def: 6 },  NYJ: { off: 5,  def: 8 },
  BAL: { off: 9,  def: 7 },  CIN: { off: 8,  def: 5 },  CLE: { off: 6,  def: 8 },
  HOU: { off: 7,  def: 7 },  IND: { off: 7,  def: 6 },  JAX: { off: 6,  def: 5 },
  TEN: { off: 6,  def: 7 },  DEN: { off: 6,  def: 8 },  KC:  { off: 10, def: 7 },
  LV:  { off: 7,  def: 5 },  LAC: { off: 8,  def: 6 },  DAL: { off: 8,  def: 7 },
  NYG: { off: 5,  def: 7 },  PHI: { off: 9,  def: 8 },  WAS: { off: 6,  def: 7 },
  CHI: { off: 5,  def: 8 },  DET: { off: 9,  def: 6 },  GB:  { off: 8,  def: 6 },
  MIN: { off: 8,  def: 7 },  ATL: { off: 7,  def: 5 },  CAR: { off: 5,  def: 6 },
  NO:  { off: 7,  def: 6 },  TB:  { off: 7,  def: 8 },  ARI: { off: 6,  def: 5 },
  LAR: { off: 7,  def: 8 },  SF:  { off: 8,  def: 9 },
  MXW: { off: 10, def: 10 },   // 👑 MAXWELL — the boss team, maxed out on purpose
  ALL: { off: 9,  def: 9  },   // 🌟 THE ALL-STARS — the league's best, a notch below Maxwell
};

// 👑 MAXWELL — the BOSS TEAM. Not a normal NFL team and not pickable as YOUR
// team; he only ever shows up as the toughest possible OPPONENT (turn on the
// 👑 button on the menu to challenge him). Gold-and-black villain colors, maxed
// ratings, a superstar free safety, and a whole-team strength buff in beginGame.
const MAXWELL_TEAM = { abbr: 'MXW', name: 'MAXWELL', jersey: 0xFFC637, helmet: 0x0A0A0A, boss: true };

// 🌟 THE ALL-STARS — the opponent for the All-Star Game (src/allstar.js): a
// squad made of the best players in the league. Like Maxwell, it is never one
// of YOUR pickable teams, only ever an opponent. Strong (9/9) but a notch below
// Maxwell, because an All-Star Game is a showcase, not a boss fight.
const ALLSTAR_TEAM = { abbr: 'ALL', name: 'ALL-STARS', jersey: 0xE8B923, helmet: 0x14203a };

// Look up a team's ratings (defaults to a balanced 5/5 for the unlockable
// uniforms, which aren't real NFL teams). overall = the average, out of 10.
function teamRating(team) {
  // 🚚 A renamed team keeps the ratings it always had: rebrand.js leaves a
  // `ratingKey` on the copy holding the ORIGINAL code, because TEAM_RATINGS is
  // keyed by code and a rename would otherwise silently drop your team to a
  // default 5/5 — a real change in how the game plays, from a cosmetic edit.
  const key = team && (team.ratingKey || team.abbr);
  const r = (key && TEAM_RATINGS[key]) || { off: 5, def: 5 };
  const overall = Math.round((r.off + r.def) / 2);
  const specialty = r.off > r.def ? 'OFFENSE' : r.def > r.off ? 'DEFENSE' : 'BALANCED';
  return { off: r.off, def: r.def, overall, specialty };
}

// Draw a 0–10 rating as filled/empty stars for the menu, e.g. ★★★★★★★☆☆☆.
function stars10(n) {
  n = Phaser.Math.Clamp(Math.round(n), 0, 10);
  return '★'.repeat(n) + '☆'.repeat(10 - n);
}

// The CHOOSE-YOUR-TEAM list: every NFL team PLUS any exclusive uniforms
// you've unlocked from the daily rewards (they live in src/shop.js and
// have special:true, so the menu can brag about them).
function allTeams() {
  let list = (window.TDShop) ? NFL_TEAMS.concat(TDShop.unlockedUniforms()) : NFL_TEAMS;
  // 🎽 …plus any custom kits you designed in the Uniform Designer (uniform.js).
  if (window.TDUniform) list = list.concat(TDUniform.customTeams());
  // 🚚 …and if you've RENAMED your team (rebrand.js), swap in your name, code
  // and colours HERE — one place, so the menu, the scoreboard, the schedule,
  // the newspaper, the poster and everything else all see it without knowing
  // this feature exists. It returns a COPY, never a mutated NFL_TEAMS entry.
  if (window.TDRebrand) list = TDRebrand.apply(list);
  return dedupeCodes(list);
}

// ⚠️ TWO TEAMS MUST NEVER SHARE A THREE-LETTER CODE, and until v3.2 they could.
// Found from a real report (Max, 2026-09-13): he had designed a custom kit and
// called it "seahawks", so `abbrFor()` gave it the code SEA — the code the REAL
// Seattle already owns. Nothing crashed; it was quieter than that. The code is
// the game's primary key: `teamByAbbr` does a `.find()`, season.js saves you as
// `you:'SEA'`, the playoff bracket stores codes, and 🚚 rebrand matches on one.
// A `.find()` returns the FIRST hit, so one of the two teams became permanently
// invisible to every lookup in the game while still sitting in the menu list.
//
// The real team always wins its own code. A later entry that collides keeps its
// name and colours and gets a fresh code built from its own name, so a custom
// kit stays yours and stays REACHABLE instead of being shadowed.
function dedupeCodes(list) {
  const seen = Object.create(null);
  return list.map(t => {
    if (!t || !t.abbr) return t;
    if (!seen[t.abbr]) { seen[t.abbr] = 1; return t; }
    const base = String(t.name || 'KIT').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 2) || 'MY';
    let code = (base + '2').slice(0, 3), n = 2;
    while (seen[code]) { n++; code = (base + n).slice(0, 3); }
    seen[code] = 1;
    // ⚠️ ratingKey keeps pointing at whatever it pointed at, so a renamed code
    // never changes how a team actually plays (the v1.97 lesson).
    return Object.assign({}, t, { abbr: code, ratingKey: t.ratingKey || t.abbr });
  });
}

const config = {
  type: Phaser.AUTO,
  width: 540,
  height: 720,
  parent: 'game-container',
  backgroundColor: '#2d7a2d',
  // Scale.FIT = keep the field's shape but shrink/grow it to fill the screen,
  // so it looks right on a computer, an iPad, or a phone. CENTER_BOTH keeps it centered.
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { debug: false } },
  scene: { create, update }
};

// ---- Game state (one object so it's easy to read) ----
const G = {
  scene: null,
  state: 'menu',        // menu | kickoff | presnap | live | pass | dead | fumble | decision | kick | replay | qbreak | gameover
                        //   …plus the PLAY DEFENSE states, all starting with d:
                        //   dpresnap (they line up) | dlive (stop them!) | dpass (their ball
                        //   is in the air) | ddead (between their plays) | dwait (drive over)
  dsnapAt: 0,           // when the red team will snap the ball (they count their own cadence)
  koLive: false,        // during a kickoff: false = ball still in the air, true = run it back!
  difficulty: 'medium', // 'easy' | 'medium' | 'hard' — picked on the team menu
  score: 0,             // YOUR points
  oppScore: 0,          // the COMPUTER team's points
  quarter: 1,           // 1..4 (then overtime); see the game clock below
  clock: QUARTER_SECONDS, // game-clock seconds left in this quarter
  overtime: false,      // true once a tie game goes to sudden-death OT
  gameOver: false,      // true when the final whistle has blown
  cpu: null,            // scratch data + overlay for the computer's simulated drive
  breakResume: null,    // what happens after the quarter-break screen is tapped away
  breakReadyAt: 0,      // the break screen can't be skipped before this time
  breakOverlay: null,   // the break screen's on-screen pieces
  team: null,           // YOUR team (picked at the menu) — an entry from NFL_TEAMS
  oppTeam: null,        // the computer's team (a random other one)
  seasonGame: false,    // 🏆 true while playing a Season game (see beginGame / season.js)
  playoffGame: false,   // 🏆 true while playing a Playoff Tournament game (see beginGame / playoffs.js)
  eventGame: false,     // 🎃 true while playing a themed Season Event game (see events.js)
  menuIndex: 0,         // which team the menu is showing right now
  menu: null,           // the menu's on-screen pieces (preview player, name, code)
  endzoneLabel: null,   // the team-name text painted in your home endzone
  fieldParts: null,     // 🎨 every piece drawField made, so the Field Designer can repaint
  down: 1,
  losYards: 20,         // line of scrimmage, yards from own goal
  firstDownYards: 30,   // yards-from-own-goal needed for a first down
  losY: 0,              // pixel y of the line of scrimmage
  ballCarrier: null,    // the offensive player object holding the ball
  hasPassed: false,     // has a pass been thrown this play?
  snapTime: 0,
  deadUntil: 0,
  next: null,           // where the next play starts, decided when a play ends
  kickKind: 'fg',       // what kind of kick is on screen: 'fg' | 'punt' | 'xp' (extra point)
  // 🙋 PUNT RETURNS (puntreturn.js) — a punt reuses the 'kickoff' state, so
  // these are what tell the two apart.
  lastDriveEnd: null,   // how THEIR drive ended ('punt' means you return it)
  puntPlay: false,      // is the return on screen right now a PUNT return?
  puntFair: false,      // did you wave for the fair catch?
  puntMuffed: false,    // did you drop it? (the ball is live)
  puntSpot: 0,          // the yard line this punt came down on
  pendingXP: false,     // just scored a TD? then the extra-point/2-pt choice comes next
  twoPtTry: false,      // 🏈 a two-point conversion play is live (reach the end zone = +2)
  banner: null,
  comment: null,        // the "announcer" line for quick play-by-play call-outs
  commentTween: null,
  carrierRing: null,    // the bright ring under whoever currently has the ball
  twoPlayer: false,     // false = vs computer, true = a friend controls one defender
  p2Defender: null,     // the single red player Player 2 drives in 2-player mode
  p2Label: null,        // the "P2" tag floating over that defender

  // ---- 🧠 Smart football brains (v1.6): a play-caller for each down ----
  concept: null,        // the offense's play this down (which route each receiver runs)
  lastConcept: -1,      // don't call the exact same concept two downs in a row
  coverage: 'man',      // how the CPU covers this down: 'man' (tight) or 'zone' (soft)
  blitz: false,         // is a linebacker shooting the gap at the QB this down?
  passTarget: null,     // where a thrown ball is headed — defenders break on it

  // ---- v1.8 (in progress): timeouts, formations, and 👑 Maxwell ----
  timeouts: 3,          // YOUR timeouts left this half (3 per half, like real football)
  clockStopped: false,  // a called timeout stops the clock for the very next play
  formation: 0,         // which offensive FORMATION you're lined up in (index into FORMATIONS)
  dformation: -1,       // 🧩 which RED (CPU) offense formation is on the field (index into RED_FORMATIONS; -1 = none yet)
  maxwell: false,       // 👑 menu toggle: do you WANT to face the Maxwell boss team? (saved)
  bossGame: false,      // 👑 is THIS game actually against Maxwell? (drives the boss AI + buff)
  rivalGame: false,     // 😈 is THIS game a grudge match against your Rival Nemesis? (see nemesis.js)
  starLabel: null,      // the floating "MAXWELL 👑" nametag over the superstar defender

  // ---- v1.20: 🎩 the once-a-game TRICK PLAY (flea flicker) ----
  trickAvailable: true, // 🎩 can you still call your one trick play this game?
  trickArmed: false,    // you tapped 🎩 pre-snap — the coming snap is the trick
  trickActive: false,   // the trick is running RIGHT NOW (defense is fooled)
  trickBiteUntil: 0,    // time until which the defense "bites" on the fake (ms)
  fakeKick: false,      // 🎭 this 4th-down snap is a FAKE punt / field goal (special.js)

  // ---- v1.9: team-rating strength tilt (all default to 1 = neutral) ----
  myOff: 1, myDef: 1,   // YOUR team's offense/defense multipliers (from teamRating)
  oppOff: 1, oppDef: 1, // the opponent's offense/defense multipliers

  // ---- v1.9: turnovers & control ----
  turnoverSpotCpu: null, // where a turnover puts the ball for a NEW CPU drive (their yards)
  turnoverSpotYou: null, // where a turnover puts the ball for a NEW drive of yours (your yards)
  myDefender: null,      // the defender YOU control right now (closest to the ball, on defense)
  pickSix: false,        // true while you're running back an interception

  // ---- v1.7: smart routes for the CPU OFFENSE (when you play defense) ----
  redConcept: null,     // the CPU offense's play this down (which route each red receiver runs)
  lastRedConcept: -1,   // don't call the CPU's exact concept two downs in a row
  dcoverage: 'man',     // how YOUR AI teammates cover this down: 'man' (tight) or 'zone' (soft)
  dpassTarget: null,    // where the CPU's throw is headed — your defenders break on it

  // ---- Swipe dash / juke (touch) ----
  dashVX: 0, dashVY: 0, // the velocity of an active dash/cut
  dashUntil: 0,         // the dash/cut overrides the D-pad until this time
  dashReadyAt: 0,       // can't dash again until this time (cooldown)
  boostUntil: 0,        // 🔋 CATCH ENERGY (a shop upgrade): extra speed until this time

  // ---- Instant replay ----
  replay: [],           // the "film reel": recent frames of where everyone was
  replayPending: false, // just scored — show the replay before the extra point
  replayIdx: 0,         // which film frame we're showing right now (a float, for slo-mo)
  replayHoldUntil: 0,   // freeze on the last frame until this time, then finish
  replayBars: null,     // the cinematic black bars (top & bottom of the screen)
  replayText: null,     // the blinking "📺 INSTANT REPLAY" title
  replayHint: null,     // the little "tap to skip" hint
  replayRing: null,     // the glowing spotlight under the ball carrier
  replayTitle: null,    // 🎥 the headline for THIS replay (null = "📺 INSTANT REPLAY")
  replayThen: null,     // 🎥 what to do after the film (a defensive-stop replay sets this)
};

let offense = [];  // 7 blue players (objects, see makePlayer)
let defense = [];  // 7 red players
let ball;          // the football sprite
let ballFollow = true;
let shadowGfx;     // soft ground shadows under every player + the ball (the "3D pop")
let routeGfx;      // the colored "route lines" drawn behind each receiver
let referee;       // the striped official (flavor only, no physics)
let keys;          // keyboard

// ---- Touch controls (the on-screen buttons for iPad) ----
// The four arrows are "held": true while your finger is on them.
// The action buttons are "taps": we set the flag, then use it up once
// (just like pressing a key one time). See setupTouchButtons() below.
const touch = {
  left: false, right: false, up: false, down: false,   // held arrows
  snap: false, one: false, two: false, three: false, hand: false, pitch: false, throwaway: false, dive: false, pump: false, slide: false  // one-shot taps
};

// Player 2's arrows (the defense player in 2-player mode)
const touch2 = { left: false, right: false, up: false, down: false };

window.game = new Phaser.Game(config);

// ============================================================
// CREATE — build the field, the 14 players, the ball, the HUD
// ============================================================
function create() {
  G.scene = this;
  drawField(this);

  // Build starter uniforms so the players have something to wear. The real
  // colors get painted on when you pick your team at the menu (see renderMenu).
  makeChibiTexture(this, 'blue', NFL_TEAMS[0].jersey, NFL_TEAMS[0].helmet);
  makeChibiTexture(this, 'red',  NFL_TEAMS[1].jersey, NFL_TEAMS[1].helmet);
  makeBallTexture(this);
  makeRefTexture(this);

  // --- Offense: QB, RB, 2 receivers (1/2), 3 linemen ---
  // The RB is pass target #3 AND can take a handoff (press H).
  offense = [
    makePlayer(this, 'blue', 'QB', { num: 0 }),
    makePlayer(this, 'blue', 'RB', { num: 3, route: 'swing' }),
    makePlayer(this, 'blue', 'WR', { num: 1, route: 'slant' }),
    makePlayer(this, 'blue', 'WR', { num: 2, route: 'streak' }),
    makePlayer(this, 'blue', 'OL', {}),
    makePlayer(this, 'blue', 'OL', {}),
    makePlayer(this, 'blue', 'OL', {}),
  ];

  // --- Defense: 2 linemen, 2 linebackers, 3 defensive backs ---
  defense = [
    makePlayer(this, 'red', 'DL', {}),
    makePlayer(this, 'red', 'DL', {}),
    makePlayer(this, 'red', 'LB', {}),
    makePlayer(this, 'red', 'LB', {}),
    makePlayer(this, 'red', 'DB', { cover: 1 }), // covers WR #1
    makePlayer(this, 'red', 'DB', { cover: 2 }), // covers WR #2
    makePlayer(this, 'red', 'DB', { cover: 3 }), // covers WR #3
  ];

  // Drawn CHIBI_SS× bigger, shown at the same size — crisp, not blocky.
  ball = this.physics.add.sprite(0, 0, 'ball').setDepth(6).setScale(1 / CHIBI_SS);

  // Soft ground shadows: a dark oval painted under every player + the ball,
  // one frame at a time (see drawShadows). It's what makes the little figures
  // look like they're STANDING ON the grass instead of pasted flat on it — the
  // single biggest trick for a 3D feel. Sits just above the field, under everyone.
  shadowGfx = this.add.graphics().setDepth(2);

  // The colored route lines drawn behind the receivers (under the players).
  routeGfx = this.add.graphics().setDepth(3);

  // A bright ring that sits under WHOEVER has the ball, so you always know
  // which player to drive (especially right after a catch or a handoff).
  G.carrierRing = this.add.graphics().setDepth(4).setVisible(false);
  G.carrierRing.lineStyle(4, 0x2ee6ff, 0.95);
  G.carrierRing.strokeCircle(0, 0, 20);
  G.carrierRing.fillStyle(0x2ee6ff, 0.14);
  G.carrierRing.fillCircle(0, 0, 20);

  // 🔄 A softer orange ring under the man you could PITCH to (pitch.js).
  G.pitchRing = this.add.graphics().setDepth(4).setVisible(false);
  G.pitchRing.lineStyle(3, 0xffa94d, 0.95);
  G.pitchRing.strokeCircle(0, 0, 17);
  G.pitchRing.fillStyle(0xffa94d, 0.12);
  G.pitchRing.fillCircle(0, 0, 17);

  // 📏 THE CHAINS (chains.js): the blue line of scrimmage and the yellow line to gain,
  // painted on the grass under the players. The field never had either.
  if (window.TDChains) TDChains.attach(this);
  if (window.TDThrowAway) TDThrowAway.attach(this);   // 🧤 the two pocket lines

  // A little "announcer" line that pops quick play-by-play call-outs.
  // The announcer's call-outs sit ON the field, so they need their own dark
  // plate behind them — white words straight over grass and yard numbers were
  // genuinely hard to read (the "Here comes the kick…" tooltip has always had
  // a plate, which is why that one reads cleanly).
  G.comment = this.add.text(270, 235, '', {
    fontFamily: 'Arial Black, Arial', fontSize: '26px',
    color: '#ffffff', stroke: '#0a1a3a', strokeThickness: 6,
    backgroundColor: 'rgba(10,16,32,0.82)', padding: { x: 14, y: 7 }
  }).setOrigin(0.5).setScrollFactor(0).setDepth(26).setVisible(false);

  // The referee — a plain sprite (no physics body), so he's on the field
  // for realism but never blocks, tackles, or gets in the way.
  referee = this.add.sprite(0, 0, 'ref').setDepth(4).setScale(1 / CHIBI_SS);

  // Keyboard: arrows to move, SPACE to snap, 1/2/3 to pass
  keys = this.input.keyboard.addKeys({
    up: 'UP', down: 'DOWN', left: 'LEFT', right: 'RIGHT',
    snap: 'SPACE', one: 'ONE', two: 'TWO', three: 'THREE', hand: 'H', pitch: 'P', throwaway: 'T', dive: 'F', pump: 'X', slide: 'C', move: 'E',   // ⌨️ Max's keys: F dive, C slide, E break-the-tackle (hurdle/juke). The pump fake moved F -> X to make room.
    // Player 2 uses W A S D to drive the defender (handy for testing on a computer)
    w: 'W', a: 'A', s: 'S', d: 'D'
  });

  // Touch: hook the on-screen buttons up so taps work just like keys
  setupTouchButtons();

  // Player 2 drives a linebacker (defense[2]); float a "P2" tag over him
  G.p2Defender = defense[2];
  G.p2Label = this.add.text(0, 0, 'P2', {
    fontFamily: 'Arial Black, Arial', fontSize: '12px',
    color: '#ffe066', stroke: '#000', strokeThickness: 4
  }).setOrigin(0.5).setDepth(8).setVisible(false);

  // The "YOU" tag that floats over YOUR defender when you play defense.
  G.youLabel = this.add.text(0, 0, 'YOU', {
    fontFamily: 'Arial Black, Arial', fontSize: '12px',
    color: '#2ee6ff', stroke: '#000', strokeThickness: 4
  }).setOrigin(0.5).setDepth(8).setVisible(false);

  // 👑 The gold "MAXWELL" tag that floats over the superstar defender, when he's on.
  G.starLabel = this.add.text(0, 0, 'MAXWELL 👑', {
    fontFamily: 'Arial Black, Arial', fontSize: '11px',
    color: '#ffd60a', stroke: '#000', strokeThickness: 4
  }).setOrigin(0.5).setDepth(8).setVisible(false);

  // Camera & world
  this.physics.world.setBounds(0, 0, FIELD_WIDTH, FIELD_LENGTH);
  this.cameras.main.setBounds(0, 0, FIELD_WIDTH, FIELD_LENGTH);

  buildHUD(this);

  // Put the field in your saved view (3D tilt or flat 2D). It's suppressed on the
  // team menu by the CSS, so it "clicks in" the moment the first drive starts.
  applyView(currentView());

  // Show the CHOOSE YOUR TEAM menu first. When you tap PLAY (startGameWithTeam)
  // it paints your colors on and kicks off the first drive at your own 20.
  buildTeamMenu(this);
  enterMenu();

  // Remember the 👑 Maxwell toggle. (The old wall-of-text HOW TO card is gone —
  // a brand-new player now gets the step-by-step TDTour, kicked off by enterMenu.)
  loadMaxwell();

  // Debug handle — lets you peek at the game from the browser console.
  // Try typing  __td.G.score  or  __td.G.state  in DevTools.
  // ⚠️ It is also the BRIDGE the add-on files drive the field through, so a
  // helper they call has to be listed here. 🧑‍🤝‍🧑 personnel.js stands a
  // substitute somewhere new with `place` and walks the tight end to his block
  // with `steer`; both used to be main.js-only and both threw when called.
  window.__td = { G, offense, defense, keys, touch, touch2, snap, place, steer, NUM_QUARTERS, QUARTER_SECONDS, throwTo, handOff, endPlay, setupPlay, toggleTwoPlayer, controlBallCarrier, controlP2Defender, fumble, resolveFumbleScramble, chooseFourthDown, startKick, startExtraPoint, onKickDone, pitch, pitchTarget, resolvePitch, dropThePitch, throwAway, throwAwayState, dive, diveState, pumpFake, pumpState, startOnsideScramble, showFourthDownChoice, showPATChoice, choosePAT, startTwoPointTry, resolveTwoPoint, inFieldGoalRange, fieldGoalDistance, NFL_TEAMS, enterMenu, menuNav, startGameWithTeam, startKickoff, endKickoffReturn, controlReturner, updateKickoffCoverage, canPass, passToNearest, canvasTapToWorld, recordReplayFrame, callPlay, PLAYBOOK, callTimeout, cycleFormation, toggleMaxwell, callTrick, updateTrickBtn, FORMATIONS, layoutSkill, RED_FORMATIONS, pickRedFormation, startReplay, updateReplay, endReplay, resolvePass, canHandOff, setDifficulty, diff, updateRouteTrails, drawRoutePreview, sayComment, presnapFoul, sneak, sneakAvailable, skipReplay, isRunning, applySwipeRun, dashVelocity, advanceClock, tickPeriodAtBoundary, startCpuDrive, setupDefensePlay, redSnap, redThrow, redPlayEnd, defenseNextPlay, updateDefensePlay, callRedPlay, redRouteVelocity, updateRedTeam, updateBlueTeammates, startPickSix, takeYourBall, catchAndRun, pickMyDefender, controlYourDefender, teamRating, stars10, resolveRedPass, cpuDriveEnd, finishCpuDrive, endGame, returnToMenuFromGameOver, startNextPlay, startBreak, endBreak, DefenseSim };
}

// ============================================================
// UPDATE — the heartbeat, ~60x per second
// ============================================================
function update(time, delta) {
  // Repaint the ground shadows first thing, every frame, so they follow the
  // players no matter what the game is doing (many states below "return" early).
  drawShadows();

  // MAIN MENU: pick your team. On a computer, ← → flip teams and SPACE starts;
  // on the iPad the on-screen ◀ ▶ PLAY buttons do the same (see setupTouchButtons).
  if (G.state === 'menu') {
    if (time >= (G.menuFitAt || 0)) { G.menuFitAt = time + 300; fitTeamMenu(); }   // the bars above can change at any moment (RESUME, streak, rotate)
    if (Phaser.Input.Keyboard.JustDown(keys.left))       menuNav(-1);
    else if (Phaser.Input.Keyboard.JustDown(keys.right)) menuNav(1);
    else if (Phaser.Input.Keyboard.JustDown(keys.snap))  startGameWithTeam();
    return;
  }

  // QUARTER BREAK / HALFTIME: the whole game waits for a tap (or SPACE).
  if (G.state === 'qbreak') {
    freezeEveryone();
    if (consume('snap') || Phaser.Input.Keyboard.JustDown(keys.snap)) endBreak();
    return;
  }

  // GAME OVER: the final screen is up. Tap / SPACE goes back to the team menu.
  if (G.state === 'gameover') {
    if (Phaser.Input.Keyboard.JustDown(keys.snap)) returnToMenuFromGameOver();
    return;
  }

  // Keep the "who has the ball" ring glued under the ball carrier while a play
  // is live (hidden during dead time, kicks, replays — the replay has its own ring).
  if (G.carrierRing) {
    const showRing = (G.state === 'live' || G.state === 'pass'
                   || G.state === 'dlive' || G.state === 'dpass'
                   || G.state === 'loose'
                   || (G.state === 'kickoff' && G.koLive));
    G.carrierRing.setVisible(showRing);
    if (showRing && G.ballCarrier) G.carrierRing.setPosition(G.ballCarrier.s.x, G.ballCarrier.s.y);
  }

  // ⭐ PLAY DEFENSE — the other team has the ball and runs REAL plays at you.
  if (G.state === 'dpresnap') {                 // they're lining up…
    freezeEveryone();
    if (window.TDTour && TDTour.active()) G.dsnapAt = time + 1100;   // hold the snap during the tutorial
    else if (time >= G.dsnapAt) redSnap(time);
    updateBall(); updateHUD();
    return;
  }
  if (G.state === 'dlive' || G.state === 'dpass') { updateDefensePlay(time); return; }
  if (G.state === 'ddead') {                    // between their plays
    freezeEveryone();
    if (time >= G.deadUntil) defenseNextPlay();
    updateBall(); updateHUD();
    return;
  }
  if (G.state === 'dwait') { freezeEveryone(); return; }   // their drive just ended
  if (G.state === 'dsim') {                                 // 🛡 1-player tap-to-progress defense
    freezeEveryone();
    if (Phaser.Input.Keyboard.JustDown(keys.snap) || Phaser.Input.Keyboard.JustDown(keys.one)) DefenseSim.tap();
    return;
  }

  if (G.state === 'dead') {
    freezeEveryone();
    if (time >= G.deadUntil) {
      if (G.replayPending) { G.replayPending = false; startReplay(); }  // watch the score again!
      else if (G.pendingXP) showPATChoice();     // just scored? kick the point or go for 2
      else startNextPlay();
    }
    updateBall();
    return;
  }

  // INSTANT REPLAY: play back the film of the touchdown in slow motion.
  if (G.state === 'replay') { updateReplay(); return; }

  // KICKING: the kick mini-game is drawn on top of the field. Let it run;
  // it calls back to onKickDone() when the kick is finished.
  if (G.state === 'kick') {
    freezeEveryone();
    KickGame.update(delta);
    return;
  }

  // 4TH DOWN CHOICE: pick to play the down, or kick (field goal / punt).
  if (G.state === 'decision') {
    freezeEveryone();
    if (Phaser.Input.Keyboard.JustDown(keys.one)) chooseFourthDown('play');
    else if (Phaser.Input.Keyboard.JustDown(keys.two)) chooseFourthDown('kick');
    updateBall();
    updateHUD();
    return;
  }

  // AFTER A TOUCHDOWN: kick the extra point (+1), or go for two (+2).
  if (G.state === 'patdecision') {
    freezeEveryone();
    if (Phaser.Input.Keyboard.JustDown(keys.one)) choosePAT('kick');
    else if (Phaser.Input.Keyboard.JustDown(keys.two)) choosePAT('two');
    updateBall();
    updateHUD();
    return;
  }

  // 🙏 THE HAIL MARY: the play is a film of tweens (hailMary()); nothing here steers anybody, and the panel at the
  // end is jumpball.js's. The watchdog in hailMary() guarantees it finishes.
  if (G.state === 'hail') {
    freezeEveryone();
    updateHUD();
    return;
  }

  // 🙌 JUMP BALL: everybody holds still over the ball while you time the leap (jumpball.js has its own panel and
  // finishes the play — the panel can never hang, it settles itself after a moment).
  if (G.state === 'jump') {
    freezeEveryone();
    updateHUD();
    return;
  }

  // FUMBLE suspense: everyone's frozen while the loose ball bounces and we
  // wait for the ball to land, then 'loose' takes over (the fumble scramble).
  if (G.state === 'fumble') {
    freezeEveryone();
    return;
  }

  if (G.state === 'presnap') {
    freezeEveryone();
    // ⏳ THE PLAY CLOCK (playclock.js) — the second clock on the scoreboard.
    //
    // ⚠️ THE HIKE IS READ FIRST, AND THAT ORDER IS THE WHOLE RULE. Both things
    // want the same frame: the clock wants to expire on it, and you want to
    // snap on it. Ticking first meant that pressing HIKE on the exact frame
    // the clock ran out got you a DELAY OF GAME anyway — you beat the clock and
    // were penalised for it. Reading the tap first hands every tie to the
    // player, which is both the kind thing and the correct call: a snap that
    // got away before zero is a legal snap.
    //
    // So: if you hiked, the clock never gets asked. If you didn't, it counts
    // down, and reaching zero calls DELAY OF GAME through presnapFoul (which
    // leaves G.state === 'dead', so nothing below this branch can run on it).
    if (consume('snap') || Phaser.Input.Keyboard.JustDown(keys.snap)) {
      // One question before the ball moves: did your line jump? A FALSE START
      // means this snap never happens at all.
      if (!(window.TDPlayClock && TDPlayClock.judgeSnap())) snap(time);
    } else if (window.TDPlayClock) {
      TDPlayClock.tick(time);
    }
    updateBall();
    updateHUD();
    return;
  }

  // KICKOFF RETURN: catch the kick, then run it back through the coverage team.
  // 🏃 A LOOSE BALL after a muffed punt — a real race, not a dice roll.
  if (G.state === 'loose') {
    updateLooseBall(time);
    updateBall(); updateHUD();
    return;
  }

  if (G.state === 'kickoff') {
    if (!G.koLive) { freezeEveryone(); updateHUD(); return; }  // ball still in the air
    controlReturner();          // you drive the returner with arrows / the D-pad
    updateKickoffCoverage();    // the coverage team chases you
    if (window.TDWedge) TDWedge.update(defense, G.ballCarrier.s, G.scene.time.now);   // 🏁 your blockers hold the V and take men
    updateBall();
    recordReplayFrame();        // remember this moment, in case it's a return TD
    if (checkTouchdown()) return;   // took it all the way = return TD!
    if (checkReturnOutOfBounds(delta)) return;   // 📍 a return can step out too
    checkKickoffTackle();
    updateHUD();
    return;
  }

  // state is 'live' or 'pass'
  const elapsed = (time - G.snapTime) / 1000;

  // 🌟 SUPERSTAR MODE (superstar.js) — you are ONE player, not the team. While
  // somebody else is holding the ball you drive your star and the quarterback
  // runs himself; the moment YOU have it, everything is the normal game again.
  // ⚠️ You can steer him during 'pass' too — that is the catch, and it is the
  // whole point of the mode. With the flag off, this is the one line it was.
  const starMode = !!(window.TDStar && TDStar.on());
  const meStar = starMode ? TDStar.player() : null;
  if (G.state === 'live') {
    if (starMode && G.ballCarrier !== meStar) { controlStar(); TDStar.qbThink(elapsed); }
    else controlBallCarrier();
  } else if (G.state === 'pass' && starMode && G.ballCarrier !== meStar) {
    controlStar();
  }
  updateReceivers(elapsed);
  updateLine();
  updateDefense(elapsed);
  updateBall();
  recordReplayFrame();        // remember this moment, in case the play ends in a TD
  updateRouteTrails();        // draw the colored route line trailing each receiver

  if (G.state === 'live') {
    if (checkTouchdown()) return;
    if (checkOutOfBounds(delta)) return;
    checkTackle();
  }
  updateHUD();
}

// 📍 OUT OF BOUNDS (boundary.js) — the man YOU are steering keeps pushing into the white
// line and steps out: the play ends right there. ⚠️ Only the human-driven carrier: the
// AI's runners drift back to the middle on their own, and in 🌟 Superstar mode a teammate
// holding the ball is not yours to steer.
// 📍 …and so can a KICKOFF, PUNT or INTERCEPTION return (they run through controlReturner, not the scrimmage code).
function checkReturnOutOfBounds(delta) {
  if (!window.TDBounds || !G.ballCarrier || !G.koLive) return false;
  const dash = dashVelocity();
  const dir = dash ? Math.sign(dash.vx)
            : (keys.left.isDown || touch.left) ? -1 : (keys.right.isDown || touch.right) ? 1 : 0;
  if (!TDBounds.push(G.ballCarrier.s.x, dir, delta || 16, FIELD_WIDTH)) return false;
  G.oobEnd = true;
  sayComment(pick(['Steps out of bounds!', 'Out at the sideline!', 'Forced out!']));
  endKickoffReturn();
  return true;
}

function checkOutOfBounds(delta) {
  if (!window.TDBounds || G.twoPtTry || !G.ballCarrier) return false;
  if (window.TDStar && TDStar.on() && G.ballCarrier !== TDStar.player()) return false;
  const dash = dashVelocity();
  const dir = dash ? Math.sign(dash.vx)
            : (keys.left.isDown || touch.left) ? -1 : (keys.right.isDown || touch.right) ? 1 : 0;
  if (!TDBounds.push(G.ballCarrier.s.x, dir, delta || 16, FIELD_WIDTH)) return false;
  G.oobEnd = true;
  sayComment(pick(['Steps out of bounds!', 'Out at the sideline!', 'Forced out!']));
  endPlay('tackle', 'OUT OF BOUNDS');
  return true;
}

// ============================================================
// THE SNAP — hand the ball to the QB, everyone goes live
// ============================================================
function snap(time) {
  G.state = 'live';
  if (window.TDClock) TDClock.hide();   // ⏱️ the ball is gone: no spiking it now
  if (window.TDHail) TDHail.hide();     // 🙏 …and no prayer either
  if (window.TDPlayClock) TDPlayClock.stop();   // ⏳ …and nothing left to be late for
  G.snapTime = time;
  G.hasPassed = false;
  G.pitchLoose = false;       // 🔄 no leftover dropped-pitch scramble
  G.fumbleLoose = false;      // 🏈 …or fumble scramble
  G.groundingPenalty = false; // 🧤 …or a grounding call
  G.bShoulder = false; G.pumped = false; G.fakeBiteUntil = 0; G.fakeLockUntil = 0; G.fakeStripUntil = 0;   // 🧢 one pump fake a play, fresh every snap
  G.onsideLoose = false;      // ⚡ …or onside scramble
  G.replay = [];              // start a fresh film reel for this play
  G.dashUntil = 0;            // no leftover dash from the last play
  G.oobEnd = false; if (window.TDBounds) TDBounds.reset();   // 📍 nobody has stepped out yet
  G.lobArmed = false; G.lobThrow = false;                    // 🏹 a fresh play: no lob called, none in the air
  G.hotMan = null; G.hotSpot = null;                         // 🪁 …and nobody has gone hot yet
  G.jetBurstUntil = 0;                                       // ✈️ …and no leftover jet burst
  if (window.TDStunt) TDStunt.snapped();                     // 🌀 start the clock the stunt's lanes run on
  if (window.TDDraw) TDDraw.snapped();                       // 🎭 start the clock the draw is read against
  if (window.TDScreen) TDScreen.snapped();                   // 🧱 …and send the screen's escorts out if it was called
  if (window.TDPA) TDPA.snapped();                           // 🎣 …and start the play-action fake if it was called
  if (window.TDBoot) TDBoot.snapped();                       // 🌀 …and the bootleg's roll-out if that was called
  G.stiffUsed = false;        // 💪 you can break ONE tackle per play with STIFF ARM
  if (window.TDPancake) TDPancake.newPlay();               // 🧱 one pancake a play
  G.gangSaid = false;         // 🛡 …and the gang-tackle line is said once a play at most
  G.spikeFakeUntil = 0;                                      // 🎭 nobody has been fooled this snap
  G.jukeUsed = false; G.jukeBad = false; G.jukeStun = null; G.jukeTripUntil = 0;   // 🪄 one juke a play, fresh every snap
  G.stiffUntil = 0;           // (and get a brief free run right after you break it)
  G.ballCarrier = offense[0]; // QB
  if (window.TDPersonnel) TDPersonnel.snapped();  // 🧑‍🤝‍🧑 whoever is out there has really played now
  // 🌟 SUPERSTAR MODE: the camera belongs to YOU, not to the man with the ball.
  const starNow = (window.TDStar && TDStar.on()) ? TDStar.player() : null;
  if (starNow) TDStar.snap();
  G.scene.cameras.main.startFollow((starNow || G.ballCarrier).s, true, 0.12, 0.12);

  // 🎩 If you armed the trick play, THIS snap is the flea flicker: the defense
  // "bites" on the fake run for a beat (see updateDefense), springing a receiver
  // open deep. It's a one-per-game special, so we spend it here.
  if (G.trickArmed) {
    G.trickArmed = false;
    G.trickAvailable = false;
    G.trickActive = true;
    G.trickBiteUntil = time + TRICK_BITE_MS;
    sayComment('🎩 The defense BITES on the fake!');
  } else if (G.fakeKick) {
    // 🎭 FAKE PUNT / FIELD GOAL — they charged in to block a kick that never
    // came, so they're caught out of position a beat LONGER than a trick play.
    G.trickActive = true;
    G.trickBiteUntil = time + FAKE_BITE_MS;
    sayComment('🎭 IT\'S A FAKE!  Nobody\'s home!');
  } else {
    G.trickActive = false;
  }
  updateTrickBtn();
  if (window.TDCalls) TDCalls.afterSnap();   // 📋 a special call (wildcat, jet sweep, option) changes who has the ball RIGHT NOW

  // Read out what the defense is doing — a blitz is always called (fair
  // warning!), and the coverage is called out some of the time so you learn it.
  if (G.blitz) sayComment(pick(['BLITZ!!', "They're coming!", 'Pressure!']));
  else if (Math.random() < 0.5) sayComment(pick(['Hut, hut!', 'Here we go!', 'The snap!']));
  // 🗣️ …and the coverage call-out is skipped when the 🗣️ button is already
  // showing you the same thing — it was the duplicate half of the stuck-bar bug.
  else if (!(window.TDAudible && TDAudible.showing()) && Math.random() < 0.55)
    sayComment(G.coverage === 'zone'
             ? pick(['Zone coverage!', "They're in zone!"])
             : pick(['Man to man!', 'Press coverage!']));
}

// How fast YOUR player runs right now: the base speed, times the 👟 SPEED
// CLEATS from the shop, times a short 🔋 CATCH ENERGY burst after a clean
// catch (both live in src/shop.js — without them this is just PLAYER_SPEED).
function runSpeed() {
  let s = PLAYER_SPEED;
  if (window.TDShop) {
    s *= TDShop.speedMult();
    if (G.scene.time.now < G.boostUntil) s *= TDShop.ENERGY_MULT;
  }
  // ⭐ …times the ⭐ TRAIT of the man ACTUALLY CARRYING IT (src/traits.js).
  // Every other bonus here is team-wide; this one is deliberately not — a
  // 🚀 Speedster is fast when HE has the ball and nobody else is.
  if (window.TDTraits) s *= TDTraits.speedFor(offense.indexOf(G.ballCarrier));
  // 🔥 …and times whether this man is HOT right now (src/hothand.js). Like the
  // trait above it is deliberately about the man carrying it and nobody else,
  // and it is exactly 1 for anybody who has not earned it.
  if (window.TDHot) s *= TDHot.speedMult(offense.indexOf(G.ballCarrier));
  // 😮‍💨 …and times how much gas he has left (src/gastank.js). This is the only
  // one that can only ever make you SLOWER, and it is deliberately gentle: a
  // completely empty tank costs 6%, which trims your 11px cushion over a
  // chasing defender without erasing it. A full tank returns exactly 1.
  if (window.TDGas) s *= TDGas.speedMult();
  if (G.jukeTripUntil && G.scene.time.now < G.jukeTripUntil) s *= TDJuke.TRIP_KEEPS;   // 🪄 a failed juke: he stumbles
  if (window.TDJet) s *= TDJet.burst(G.scene.time.now, G.jetBurstUntil);   // ✈️ the jet man's burst after the exchange
  return s;
}

// ---- Move the player you control ----
// 🌟 SUPERSTAR MODE: drive your star receiver while somebody else has the ball.
// Deliberately the same movement code as controlBallCarrier below (minus the
// throwing, which is not yours to do) so the man handles identically whether he
// is running a route or running after a catch.
function controlStar() {
  const star = (window.TDStar && TDStar.player()) || null;
  if (!star) return;
  const p = star.s;
  // ⚠️ HE HAS TO BE ABLE TO GET OPEN, AND BY DEFAULT HE COULDN'T. An AI receiver
  // gets a "work open" nudge in updateReceivers — a shove away from whoever is
  // crowding him, worth 0.28 of a receiver's speed. Your star does not run that
  // code any more (you are running him), so out of the box he was the ONLY
  // receiver on the field with no way to shake a defender: measured separation
  // stayed at 12px through a full route and every throw was contested. He is
  // the superstar, so he gets the edge back as raw speed instead.
  const spd = runSpeed() * (window.TDStar && TDStar.speedEdge ? TDStar.speedEdge() : 1);
  let vx = 0, vy = 0;
  if (keys.left.isDown || touch.left) vx = -spd;
  else if (keys.right.isDown || touch.right) vx = spd;
  if (keys.up.isDown || touch.up) vy = -spd;
  else if (keys.down.isDown || touch.down) vy = spd;
  if (vx && vy) { vx *= 0.707; vy *= 0.707; }
  // Don't let him run off the field or into the back of the endzone.
  if ((p.x < 12 && vx < 0) || (p.x > FIELD_WIDTH - 12 && vx > 0)) vx = 0;
  if (p.y <= ENDZONE + 8 && vy < 0) vy = 0;
  p.setVelocity(vx, vy);
  if (vx || vy) p.setRotation(Math.atan2(vy, vx) + Math.PI / 2);
}

function controlBallCarrier() {
  const p = G.ballCarrier.s;
  // 💪 SECOND EFFORT (churn.js): wrapped up, the runner stands and drives; SPACE/HIKE is the whole input
  if (window.TDChurn && TDChurn.pending()) {
    p.setVelocity(0, 0);
    if (consume('snap') || Phaser.Input.Keyboard.JustDown(keys.snap) || consume('move') || Phaser.Input.Keyboard.JustDown(keys.move)) TDChurn.tap();   // SPACE or E drives the legs
    return;
  }
  // 🌀 THE BOOTLEG (bootleg.js): for the first half-second the quarterback rolls out on his own, away from the back
  if (G.bootleg && G.ballCarrier === offense[0] && G.scene.time.now < G.bootUntil) {
    p.setVelocity(G.bootDir * TDBoot.ROLL_V, -TDBoot.ROLL_V * 0.12);
    p.setRotation(Math.atan2(-0.12, G.bootDir) + Math.PI / 2);
    return;
  }
  const dash = dashVelocity();
  if (dash) {
    // A swipe dash/cut is driving him — it overrides the D-pad for its moment.
    p.setVelocity(dash.vx, dash.vy);
    p.setRotation(Math.atan2(dash.vy, dash.vx) + Math.PI / 2);
  } else {
    const spd = runSpeed();
    let vx = 0, vy = 0;
    // Move if EITHER the arrow key OR the on-screen arrow button is held
    if (keys.left.isDown || touch.left) vx = -spd;
    else if (keys.right.isDown || touch.right) vx = spd;
    if (keys.up.isDown || touch.up) vy = -spd;
    else if (keys.down.isDown || touch.down) vy = spd;
    if (vx && vy) { vx *= 0.707; vy *= 0.707; }
    p.setVelocity(vx, vy);
    if (vx || vy) p.setRotation(Math.atan2(vy, vx) + Math.PI / 2);
  }

  // Passing / handoff: whoever has the ball, behind the line, one forward
  // pass per play (canPass) — so the RB can throw after a handoff too!
  // You can also just TAP a receiver — see the canvas listener in setupTouchButtons.
  if (canPass()) {
    if (consume('one')   || Phaser.Input.Keyboard.JustDown(keys.one))   throwTo(1);
    else if (consume('two')   || Phaser.Input.Keyboard.JustDown(keys.two))   throwTo(2);
    else if (consume('three') || Phaser.Input.Keyboard.JustDown(keys.three)) throwTo(3);
    else if (consume('hand')  || Phaser.Input.Keyboard.JustDown(keys.hand))  { if (window.TDReverse && TDReverse.ready()) TDReverse.exchange(); else handOff(); }   // 🔁 …the second tap of a reverse gives it back
  }
  // 🔄 A pitch is a lateral, so it works in the open field too — not only behind
  // the line like a pass. (Read after the pass block so a tap is never both.)
  if (actionPressed('pitch', keys.pitch)) { if (pitchTarget()) pitch(); else keyHint('pitch'); }
  // 🧤 …and a quarterback under pressure can put it in the stands (throwaway.js).
  if (actionPressed('throwaway', keys.throwaway)) { const st = throwAwayState(); if (st && st.available) throwAway(); else keyHint('throwaway'); }
  // 🤸 …and a runner a stretch short of the line can dive for it (dive.js).
  if (actionPressed('dive', keys.dive)) { const st = diveState(); if (st && st.available) dive(); else keyHint('dive'); }
  // 🧢 …and a quarterback with a covered receiver can pump-fake first.
  if (actionPressed('pump', keys.pump)) { if (pumpState()) pumpFake(); else keyHint('pump'); }
  // 🛝 …and a quarterback who has scrambled across the line can go down feet first (slide.js).
  if (actionPressed('slide', keys.slide)) { const st = slideState(); if (st && st.available) slideDown(); else keyHint('slide'); }
  // ⌨️ SPACE (or the big HIKE button) is the runner's "move" once the ball is snapped: a man dead ahead
  // gets hurdled, otherwise a man closing from the side gets juked. No tiny button to chase.
  // ⌨️ E = the runner's BREAK-THE-TACKLE key: the same move SPACE makes after the snap (hurdle a man dead ahead, otherwise juke one closing from the
  // side), on its own key so it is not tied to the big HIKE button. It never does the hook-and-lateral pitch (that stays on SPACE).
  if (actionPressed('move', keys.move)) { if (hurdleState()) hurdle(); else if (jukeState()) juke(); else keyHint('move'); }   // ('move' = E or a controller's B button)
  if (consume('snap') || Phaser.Input.Keyboard.JustDown(keys.snap)) { if (window.TDHookLat && TDHookLat.ready()) pitch(); else if (hurdleState()) hurdle(); else if (jukeState()) juke(); }
}

// ⌨️🎮 one action press from either source (an on-screen / controller flag, or the key). ⚠️ BOTH are always read, so neither can linger and fire on a later frame.
function actionPressed(flag, key) { const a = consume(flag), b = Phaser.Input.Keyboard.JustDown(key); return a || b; }
// a press that cannot act right now says why (keyhint.js); words only, no rule changes
function keyHint(name) { if (window.TDKeyHint && G.state === 'live') TDKeyHint.show(name); }

// Player 2 drives their defender with WASD keys or the top D-pad.
// Tackles/sacks/pass break-ups still happen automatically on contact.
function controlP2Defender(d) {
  let vx = 0, vy = 0;
  if (keys.a.isDown || touch2.left) vx = -PLAYER_SPEED;
  else if (keys.d.isDown || touch2.right) vx = PLAYER_SPEED;
  if (keys.w.isDown || touch2.up) vy = -PLAYER_SPEED;
  else if (keys.s.isDown || touch2.down) vy = PLAYER_SPEED;
  if (vx && vy) { vx *= 0.707; vy *= 0.707; }
  d.s.setVelocity(vx, vy);
  if (vx || vy) d.s.setRotation(Math.atan2(vy, vx) + Math.PI / 2);
}

// Can the QB actually hand off right now? He must have the ball, not have
// thrown, AND be close enough to the running back (you can't hand off from
// across the field). Shared by the HAND button and the H key.
function canHandOff() {
  if (G.state !== 'live' || G.ballCarrier !== offense[0] || G.hasPassed) return false;
  // 🛡 PASS PROTECTION — you cannot hand the ball to a man who is currently
  // blocking a linebacker for you. On 🛡 MAX PROTECT the back is a blocker, and
  // that is the real price of the scheme: a longer pocket, but no run to him.
  if (window.TDProtect && TDProtect.blocking(offense[1])) return false;
  // 🧑‍🤝‍🧑 …and in 🙌 3 WIDE there is no running back at all — the man in his
  // spot is a receiver split out wide. Nobody to hand it to (personnel.js).
  if (G.jetOn) return Phaser.Math.Distance.Between(offense[0].s.x, offense[0].s.y, offense[3].s.x, offense[3].s.y) <= HANDOFF_DIST;   // ✈️ the hand-off goes to the man coming across
  if (window.TDPersonnel && !TDPersonnel.hasBack()) return false;
  return Phaser.Math.Distance.Between(
    offense[0].s.x, offense[0].s.y, offense[1].s.x, offense[1].s.y) <= HANDOFF_DIST;
}

// Hand the ball to the running back — now you control him. This is NOT a
// pass, so the RB can still throw one (the halfback pass!) while he's
// behind the line — that's why we don't touch G.hasPassed here.
function handOff() {
  if (!canHandOff()) return;          // too far away? no handoff.
  // 📊 SELF-SCOUTING — that is a RUN on your card. Counted AFTER the guard on
  // purpose: a hand-off the game refused was never a play call.
  if (window.TDSelf) TDSelf.call('run', null, G.formation);
  const rb = G.jetOn ? offense[3] : offense[1];
  G.ballCarrier = rb;
  G.scene.cameras.main.startFollow(rb.s, true, 0.12, 0.12);
  if (G.jetOn && window.TDJet) { G.jetBurstUntil = G.scene.time.now + TDJet.BURST_MS; sayComment('✈️ JET SWEEP! He takes it at full speed!'); }   // ✈️ he takes it at speed
  else sayComment(pick(['Handoff!', 'He gives it off!', 'Hands it off!']));
  if (window.TDReverse) TDReverse.handoff();   // 🔁 the first exchange of a reverse (the read is timed from here)
  if (window.TDDraw) TDDraw.handoff();   // 🎭 a LATE hand-off on a called draw catches the rush going the wrong way
}

// ============================================================
// 🧤 THROW IT AWAY (throwaway.js has the rule; the throw lives here)
// ------------------------------------------------------------
// A quarterback with a rusher on him and nobody open puts it in the stands. From
// OUTSIDE the pocket that is just an incompletion (you lose the down, not the yards);
// from INSIDE it is intentional grounding — loss of down AND ten yards. The button
// only exists while a rusher is within ~70px and you are still behind the line.
// ============================================================
function throwAwayState() {
  if (!window.TDThrowAway || G.state !== 'live' || G.hasPassed || G.cpu) return null;
  if (window.TDStar && TDStar.on()) return null;              // 🌟 you are one receiver there, not the quarterback
  const qb = offense[0];
  if (G.ballCarrier !== qb) return null;                      // he has handed it off / thrown it
  return TDThrowAway.status({ x: qb.s.x, y: qb.s.y }, G.losY, defense.map(d => ({ x: d.s.x, y: d.s.y })));
}
function throwAway() {
  const st = throwAwayState(); if (!st || !st.available) return;
  const qb = offense[0].s;
  G.state = 'pass';                  // the ball is in the air: nobody can be tackled this instant
  G.hasPassed = true;                // …and it was a throw — a second forward pass is not on
  G.groundingPenalty = !!st.grounding;
  ballFollow = false;
  const toLeft = qb.x < FIELD_WIDTH / 2;                       // toward the NEARER sideline
  ball.setPosition(qb.x, qb.y);
  sayComment(st.grounding ? pick(['He just throws it away…', 'Nobody there — he fires it away!'])
                          : pick(['Out of the pocket — throws it away!', 'Lives to play another down!', 'Smart — he throws it out of bounds!']));
  G.scene.tweens.add({
    targets: ball, x: toLeft ? -26 : FIELD_WIDTH + 26, y: qb.y - 36, duration: 380, ease: 'Sine.Out',
    onComplete: () => endPlay('incomplete', st.grounding ? 'INTENTIONAL GROUNDING!' : 'THROWN AWAY'),
  });
}

// ============================================================
// 🛝 THE QB SLIDE (slide.js has the rule; the slide lives here)
// ------------------------------------------------------------
// Scrambled past the line with a tackler closing: go down feet first. No fumble roll
// (a tackle is 12%), but the play ends where he is, and GIVE_PX of the spot is handed back.
// ============================================================
function slideState() {
  if (!window.TDSlide || G.state !== 'live' || G.hasPassed || G.cpu || G.twoPtTry) return null;
  if (window.TDStar && TDStar.on()) return null;              // 🌟 you are one receiver there, not the quarterback
  const qb = offense[0];
  if (G.ballCarrier !== qb) return null;                      // he has handed it off
  return TDSlide.status({ x: qb.s.x, y: qb.s.y }, G.losY, defense.map(d => ({ x: d.s.x, y: d.s.y })));
}
function slideDown() {
  const st = slideState(); if (!st || !st.available) return;
  const qb = offense[0].s;
  qb.y = Math.min(qb.y + TDSlide.GIVE_PX, G.losY - 1);        // hand the spot back, never behind the line
  sayComment(pick(['Slides! Lives to play another down.', 'Smart slide — keeps the ball.', 'Gives himself up!']));
  endPlay('tackle', 'QB SLIDES');
}

// ============================================================
// 🧢 THE PUMP FAKE
// ------------------------------------------------------------
// The corner is glued to your receiver. Pretend to throw, he flinches, and now your
// receiver has a step — the oldest trick in football, for one tap. The coverage (the
// DBs and linebackers, never the pass rush) loses speed for 450ms: to 45% on the first
// fake of a drive, 70% on the second, and not at all on the third.
// ⚠️ IT IS NOT THE 🎩 FLEA FLICKER'S BITE. That one sends the coverage BACKWARD toward
// the line of scrimmage, and borrowing it here opened receivers by nine yards; the pump
// fake only SLOWS them, and keeps their normal target.
// ⚠️ THE POCKET IS ONLY ABOUT ONE SECOND. Measured, not guessed: a quarterback who stands
// still is sacked 967ms after the snap, every snap (the rush is slowed by the line, then
// walks through it). The first cut had a 560ms "arm is cocked" lockout, which meant the
// fake could only be tapped in the first half-second — before the receivers had even
// broken — and anybody who tapped it later was just sacked. So the lockout is 300ms, and
// the button simply is not there once a rusher is within 4.4 yards: a fake you cannot
// finish is not a choice, it is a trap.
// ⚠️ IT STILL HAS THREE PRICES, OR IT IS A FREE WAY TO GET EVERYBODY OPEN: (1) for 300ms
// after the fake you cannot throw (the arm is cocked) and the rush keeps coming at full
// speed; (2) a quarterback who is hit while he still has the ball out in front of him
// (the next 600ms) fumbles twice as often; (3) the defense learns: the second fake of a
// drive fools them less, the third not at all. And it is ONE fake a play.
// What it buys (8 plays, rushers parked so only the coverage is measured): the share of
// receivers within 2.5 yards of a defender drops from ~60% to ~30% for about half a second,
// and a contested catch (inside 1.5 yards) roughly halves. A step, not a gift.
// ============================================================
const PUMP_BITE_MS = 450, PUMP_LOCK_MS = 300;
const PUMP_SLOW = [0.45, 0.70, 1.0];     // how much speed the coverage keeps: the 1st fake of a drive, the 2nd, the 3rd (they have seen it)
const PUMP_STRIP = 2, PUMP_STRIP_MS = 600;   // a quarterback hit within 600ms of the fake is still holding the ball out: twice the fumbles
const PUMP_ROOM = 44;                    // px — a rusher closer than this and there is no room to sell it (the button hides)
// 🏹 BULLET OR LOB: is the 🏹 button up (a throw is possible), and what does a tap do?
function lobState() {
  return !!(window.TDLob && G.state === 'live' && !G.cpu && !G.hasPassed && canPass() && G.ballCarrier === offense[0]
    && !(window.TDStar && TDStar.on()));
}
function toggleLob() { if (lobState()) G.lobArmed = !G.lobArmed; }

// 🪄 THE JUKE (juke.js has the table; the move lives here)
function jukeState() {
  if (!window.TDJuke || G.state !== 'live' || G.cpu || G.jukeUsed || !G.ballCarrier || (G.ballCarrier === offense[0] && canPass())) return null;   // (a quarterback still dropping back is a passer, not a runner)
  if (window.TDStar && TDStar.on() && G.ballCarrier !== TDStar.player()) return null;
  const c = G.ballCarrier.s; let best = null, bd = Infinity;
  for (const d of defense) { const dd = Phaser.Math.Distance.Between(d.s.x, d.s.y, c.x, c.y); if (dd < bd && d.s.y <= c.y + 10) { bd = dd; best = d; } }
  return (best && bd >= TDJuke.MIN_PX && bd <= TDJuke.MAX_PX) ? { def: best, d: bd } : null;
}
function juke() {
  const st = jukeState(); if (!st) return;
  const now = G.scene.time.now, c = G.ballCarrier.s;
  G.jukeUsed = true;
  const win = Math.random() < TDJuke.chance(st.d, G.jukeUses || 0);
  G.jukeUses = (G.jukeUses || 0) + 1;
  if (win) {
    G.jukeStun = { def: st.def, until: now + TDJuke.STUN_MS };
    c.x = Phaser.Math.Clamp(c.x + (c.x >= st.def.s.x ? 1 : -1) * TDJuke.SLIDE_PX, 16, FIELD_WIDTH - 16);
    G.stiffUntil = Math.max(G.stiffUntil, now + TDJuke.FREE_MS);
    sayComment(pick(['💨 JUKED HIM OUT OF HIS SHOES!', 'Ankle-breaker!', 'He went right by him!']));
    showBanner('🪄 JUKE!', false); if (window.TDSound) TDSound.sting('coin');
  } else {
    G.jukeTripUntil = now + TDJuke.TRIP_MS; G.jukeBad = true;
    sayComment(pick(['He read it!', 'The juke did not fool him…', 'Slipped on the cut!']));
    showBanner('✋ HE READ IT', false);
  }
}

// 🦘 THE HURDLE (hurdle.js has the table; the move lives here). Same flag as the juke: ONE move a play.
function hurdleState() {
  if (!window.TDHurdle || G.state !== 'live' || G.cpu || G.jukeUsed || !G.ballCarrier || (G.ballCarrier === offense[0] && canPass())) return null;
  if (window.TDStar && TDStar.on() && G.ballCarrier !== TDStar.player()) return null;
  const c = G.ballCarrier.s; let best = null, bd = Infinity;
  for (const d of defense) {
    if (!TDHurdle.inFront(d.s.x - c.x, c.y - d.s.y)) continue;   // only a man standing dead ahead
    const dd = Phaser.Math.Distance.Between(d.s.x, d.s.y, c.x, c.y); if (dd < bd) { bd = dd; best = d; }
  }
  return (best && bd >= TDHurdle.MIN_PX && bd <= TDHurdle.MAX_PX) ? { def: best, d: bd } : null;
}
function hurdle() {
  const st = hurdleState(); if (!st) return;
  const now = G.scene.time.now, c = G.ballCarrier.s;
  G.jukeUsed = true;
  const win = Math.random() < TDHurdle.chance(st.d, G.hurdleUses || 0);
  G.hurdleUses = (G.hurdleUses || 0) + 1;
  if (win) {
    G.jukeStun = { def: st.def, until: now + TDHurdle.STUN_MS };
    c.y = Math.max(8, c.y - TDHurdle.HOP_PX);
    G.stiffUntil = Math.max(G.stiffUntil, now + TDHurdle.FREE_MS);
    sayComment(pick(['🦘 HE JUMPED RIGHT OVER HIM!', 'Hurdled the tackler!', 'Up and over!']));
    showBanner('🦘 HURDLE!', false); if (window.TDSound) TDSound.sting('coin');
  } else {
    G.jukeTripUntil = now + TDHurdle.TRIP_MS; G.jukeBad = TDHurdle.FUMBLE_X;
    sayComment(pick(['He left his feet for nothing!', 'The hurdle came up short…', 'Clipped in the air!']));
    showBanner('😬 CAUGHT IN THE AIR', false);
  }
}

function pumpState() {
  if (G.state !== 'live' || G.cpu || G.pumped || G.trickActive || !canPass()) return false;
  if (window.TDStar && TDStar.on()) return false;
  if (G.ballCarrier !== offense[0]) return false;
  const q = offense[0].s;
  for (const d of defense) if (Phaser.Math.Distance.Between(d.s.x, d.s.y, q.x, q.y) < PUMP_ROOM) return false;   // the rush is on you
  return true;
}
function pumpFake() {
  if (!pumpState()) return;
  const now = G.scene.time.now, s = offense[0].s;
  const n = Math.min(G.pumpUses || 0, PUMP_SLOW.length - 1);
  G.pumpUses = (G.pumpUses || 0) + 1;
  G.pumped = true;
  G.fakeBiteSlow = PUMP_SLOW[n];
  G.fakeBiteUntil = now + PUMP_BITE_MS;
  G.fakeLockUntil = now + PUMP_LOCK_MS;
  G.fakeStripUntil = now + PUMP_STRIP_MS;
  sayComment(n >= PUMP_SLOW.length - 1 ? 'They have seen that one — nobody bites.'
           : pick(['Pump fake!', 'He pumps it — the corner jumps!', 'Looks off the defender…']));
  if (window.TDSound) TDSound.sting('coin');
  // a quick wind-up so you can SEE the fake: the passer stretches, then settles, with a "FAKE!" over him
  const sx = s.scaleX, sy = s.scaleY;
  G.scene.tweens.add({ targets: s, scaleX: sx * 1.18, scaleY: sy * 0.9, duration: 130, yoyo: true, ease: 'Sine.Out' });
  const tag = G.scene.add.text(s.x, s.y - 34, 'FAKE!', { fontFamily: 'Arial Black, Arial', fontSize: '15px', color: '#9fd8ff',
    stroke: '#000', strokeThickness: 4 }).setOrigin(0.5).setDepth(27);
  G.scene.tweens.add({ targets: tag, y: tag.y - 22, alpha: 0, duration: 650, ease: 'Cubic.Out', onComplete: () => tag.destroy() });
}

// ============================================================
// 🤸 DIVE FOR THE MARKER (dive.js has the rule; the lunge lives here)
// ------------------------------------------------------------
// A runner a stretch short of the line to gain (or the goal line) with a tackler closing
// can launch ~1.8 yards up the field. The play is over where he lands: past the line it is
// a first down or a touchdown, short of it he is down short. ⚠️ A diver is easier to strip
// (18% against 12%) — that is what keeps it from being free yards.
// ============================================================
function diveState() {
  if (!window.TDDive || G.state !== 'live' || G.cpu || !G.ballCarrier || canPass()) return null;
  const c = G.ballCarrier.s;
  const fdY = (G.firstDownYards < 100) ? yardsToY(G.firstDownYards) : null;
  return TDDive.status({ x: c.x, y: c.y }, fdY, ENDZONE, defense.map(d => ({ x: d.s.x, y: d.s.y })));
}
function dive() {
  const st = diveState(); if (!st || !st.available) return;
  const s = G.ballCarrier.s;
  G.state = 'pass';                    // in the air: nobody can be tackled this instant
  s.setVelocity(0, 0);
  sayComment(st.kind === 'goal' ? pick(['He dives for the goal line!', 'Lays out for the pylon!', 'Stretches for the end zone!'])
                                : pick(['He dives for the marker!', 'Stretches out for it!', 'Lays out for the first down!']));
  const sx = s.scaleX, sy = s.scaleY;
  G.scene.tweens.add({
    targets: s, y: s.y - TDDive.DIVE_PX, scaleX: sx * 1.2, scaleY: sy * 0.72, duration: 240, ease: 'Cubic.Out',
    onComplete: () => {
      G.scene.time.delayedCall(700, () => s.setScale(sx, sy));     // he gets back up
      if (checkTouchdown()) return;                               // the ball broke the plane
      const grip = window.TDShop ? TDShop.gripFactor() : 0;
      if (Math.random() < TDDive.stripChance(grip, wxFumble())) fumble();   // a diver is easier to strip
      else endPlay('tackle');
    },
  });
}

// ============================================================
// 🔄 THE PITCH (pitch.js has the brain; the ball in flight lives here)
// ------------------------------------------------------------
// The carrier flips it sideways/backwards to the nearest man who is level with
// him or behind. It travels fast and short. If the man handles it he is a fresh
// runner (with a short burst — the defense just chased the wrong guy). If he
// does not, it is a LIVE BALL: the same scramble a muffed punt uses (`'loose'`),
// won by whoever reaches it first. ⚠️ A pitch is a LATERAL — it never sets
// G.hasPassed, so a forward pass is still legal afterwards.
// ============================================================
const PITCH_SPEED = 560;       // px/s — a quick flip, not a throw
const PITCH_BURST_MS = 650;    // the new runner's burst of speed
function pitchTarget() {
  if (!window.TDPitch || G.state !== 'live' || !G.ballCarrier) return null;
  if (window.TDStar && TDStar.on()) return null;       // 🌟 you are one man there, not the team
  const c = G.ballCarrier;
  if (c.role === 'OL') return null;
  // Only once he has crossed the line: this is "out of room at the edge", and it
  // keeps the button (and the ring) off the screen on every ordinary dropback.
  if (c.s.y > G.losY - 4) return null;
  const cands = [];
  offense.forEach((o, i) => {
    if (o === c || o.role === 'OL') return;
    if (window.TDProtect && TDProtect.blocking(o)) return;   // he is busy blocking
    cands.push({ i, x: o.s.x, y: o.s.y });
  });
  const t = TDPitch.pick({ x: c.s.x, y: c.s.y }, cands);
  return t ? Object.assign({ o: offense[t.i] }, t) : null;
}
function pitch() {
  const t = pitchTarget(); if (!t) return;
  const c = G.ballCarrier.s, rec = t.o;
  G.state = 'pass';            // the ball is in the air: nobody can be tackled this instant
  ballFollow = false;
  G.passTarget = { x: rec.s.x, y: rec.s.y };   // the defense breaks on the new man
  sayComment(pick(['Pitch!', 'He pitches it out!', 'Option! Pitch!', 'Flips it back!']));
  ball.setPosition(c.x, c.y);
  const flight = Math.max(140, t.dist / PITCH_SPEED * 1000);
  const vx = rec.s.body ? rec.s.body.velocity.x : 0, vy = rec.s.body ? rec.s.body.velocity.y : 0;
  G.scene.cameras.main.startFollow(ball, true, 0.2, 0.2);
  G.scene.tweens.add({
    targets: ball,
    x: Phaser.Math.Clamp(rec.s.x + vx * flight / 1000, 10, FIELD_WIDTH - 10),
    y: rec.s.y + vy * flight / 1000,
    duration: flight, ease: 'Sine.Out',
    onComplete: () => resolvePitch(rec, t.dist, { x: c.x, y: c.y }),
  });
}
function resolvePitch(rec, dist, from) {
  const pitcher = G.ballCarrier;   // 🪃 who threw it (read before the carrier changes)
  G.passTarget = null;
  if (G.state !== 'pass') return;
  let nd = Infinity;
  for (const d of defense) nd = Math.min(nd, Phaser.Math.Distance.Between(d.s.x, d.s.y, rec.s.x, rec.s.y));
  const p = TDPitch.dropChance({
    defDist: nd, dist,
    sure: window.TDTraits ? TDTraits.catchFor(offense.indexOf(rec)) : 0,
    wx: wxFumble(),
  });
  if (Math.random() < p) { dropThePitch(rec, from); return; }
  // Clean. He is the runner now, and the men chasing the old carrier overran.
  G.ballCarrier = rec;
  G.state = 'live';
  ballFollow = true;
  G.boostUntil = G.scene.time.now + PITCH_BURST_MS;
  G.scene.cameras.main.startFollow(rec.s, true, 0.12, 0.12);
  sayComment(pick(['Got it!', 'Clean pitch!', 'He takes it!']));
  if (window.TDHookLat) TDHookLat.pitched(pitcher, rec);   // 🪃 a clean lateral off a hook catch overruns the chasers
}
// The pitch hits the turf: it keeps going the way it was thrown, PAST him (never
// at his feet — v4.9's lesson: a ball that lands inside RECOVER_DIST is
// recovered on frame one and the "scramble" never happens).
function dropThePitch(rec, from) {
  freezeEveryone();
  G.state = 'fumble';
  G.pitchLoose = true; G.fumbleLoose = false;
  G.ballCarrier = rec;         // YOUR man — you chase it with the D-pad
  showBanner('PITCH DROPPED!!!', true);
  sayComment(pick(['The pitch is loose!', 'Nobody has it!', 'He dropped the pitch!']));
  if (window.TDSound) TDSound.sting('stuff');
  ballFollow = false;
  const heading = Math.atan2(rec.s.y - from.y, rec.s.x - from.x);
  const ang = heading + Phaser.Math.DegToRad(Phaser.Math.Between(-40, 40));
  const far = Phaser.Math.Between(MUFF_MIN, MUFF_MAX);
  const bx = Phaser.Math.Clamp(rec.s.x + Math.cos(ang) * far, 12, FIELD_WIDTH - 12);
  const by = Math.max(ENDZONE + 10, rec.s.y + Math.sin(ang) * far);
  G.scene.tweens.add({ targets: ball, x: bx, y: by, duration: 420, ease: 'Bounce.Out' });
  G.scene.time.delayedCall(460, () => {
    if (G.state !== 'fumble' || !G.pitchLoose) return;
    G.state = 'loose';
    G.looseUntil = G.scene.time.now + LOOSE_MS;
    G.looseChasers = nearestDefenders(ball.x, ball.y, LOOSE_CHASERS);
    showBanner('GET IT!!!', true);
  });
}
// The scramble is over. (Called from resolveMuff — `'loose'` is shared.)
function resolvePitchScramble(byYou) {
  G.looseChasers = null; G.pitchLoose = false;
  freezeEveryone();
  if (byYou) {
    G.state = 'live';
    ballFollow = true;
    G.scene.cameras.main.startFollow(G.ballCarrier.s, true, 0.12, 0.12);
    showBanner('YOU GOT IT BACK!', false);
    sayComment('Falls on it! Still our ball!');
  } else {
    G.turnoverSpotCpu = Phaser.Math.Clamp(Math.round(100 - yardsFromOwnGoal(ball.y)), 1, 99);
    endPlay('interception', 'THEY JUMPED ON IT!');
  }
}

// ============================================================
// PASSING — throw to the receiver wearing that number
// ============================================================
function throwTo(num) {
  if (G.scene.time.now < G.fakeLockUntil) return;   // 🧢 mid pump-fake: the arm is still cocked, you cannot throw yet
  const wr = offense.find(o => (o.role === 'WR' || o.role === 'RB') && o.num === num);
  if (!wr || wr === G.ballCarrier) return;   // can't throw the ball to yourself!

  // 📊 SELF-SCOUTING — a PASS, and WHO you threw it to. Same rule as the run:
  // only once the throw is really happening.
  if (window.TDSelf) TDSelf.call('pass', num, G.formation);

  G.hasPassed = true;
  G.state = 'pass';
  ballFollow = false;

  // Lead the receiver: aim where they'll BE when the ball arrives.
  // The throw leaves from whoever is CARRYING the ball — usually the QB,
  // but on a halfback pass it's the RB doing the throwing.
  const thrower = G.ballCarrier.s;
  const dist = Phaser.Math.Distance.Between(thrower.x, thrower.y, wr.s.x, wr.s.y);
  // 🏹 BULLET OR LOB (lob.js): an armed 🏹 LOB makes THIS throw slow and high (the ordinary throw is the bullet)
  const lob = !!(window.TDLob && G.lobArmed);
  G.lobArmed = false; G.lobThrow = lob;
  const flight = dist / (lob ? TDLob.SPEED : BALL_SPEED);
  let targetX = Phaser.Math.Clamp(wr.s.x + wr.s.body.velocity.x * flight, 10, FIELD_WIDTH - 10);
  let targetY = wr.s.y + wr.s.body.velocity.y * flight;

  // 🎲 Sometimes the QB slips and throws a bad one — it sails off into open
  // space, where anyone nearby (a defender OR another receiver) can grab it.
  const onRun = !!(G.bootleg && window.TDBoot && TDBoot.onTheRun(thrower.body.speed));   // 🌀 a throw on the move is less accurate
  if (Math.random() < BAD_THROW_CHANCE * (lob ? TDLob.BAD : 1) * (onRun ? TDBoot.ON_RUN : 1)) {
    targetX = Phaser.Math.Clamp(targetX + Phaser.Math.Between(-95, 95), 10, FIELD_WIDTH - 10);
    targetY = targetY + Phaser.Math.Between(-80, 80);
    sayComment(pick(['Bad throw!', 'Off the mark!', 'That one sailed!', 'Wobbly pass!']));
  }
  G.passTarget = { x: targetX, y: targetY };   // 🧠 defenders break on this spot

  ball.setPosition(thrower.x, thrower.y);
  G.scene.cameras.main.startFollow(ball, true, 0.12, 0.12);

  G.scene.tweens.add({
    targets: ball,
    x: targetX, y: targetY,
    duration: Math.max(lob ? TDLob.MIN_MS : 220, flight * 1000),
    ease: 'Sine.Out',
    onComplete: () => resolvePass(wr, targetX, targetY)
  });
  if (lob) {                                          // 🏹 …and the lob is HIGH: the ball swells as it climbs, then shrinks back
    const bs = ball.scaleX;
    G.scene.tweens.add({ targets: ball, scaleX: bs * 1.7, scaleY: bs * 1.7, duration: Math.max(TDLob.MIN_MS, flight * 1000) / 2, yoyo: true, ease: 'Sine.Out' });
    sayComment(pick(['He lofts it!', 'High, soft lob…', 'Over the top!']));
  }
}

// A weather-flavored "incomplete" call, so the conditions really come through.
function wxIncompleteMsg() {
  const w = window.TDWeather ? TDWeather.current() : 'clear';
  if (w === 'wind')     return pick(['THE WIND GOT IT!', 'BLOWN OFF COURSE!', 'INCOMPLETE — WINDY!']);
  if (w === 'night')    return pick(['LOST IT IN THE LIGHTS!', 'INCOMPLETE!']);
  if (w === 'blizzard') return pick(['SNOW-BLIND — INCOMPLETE!', 'LOST IN THE STORM!']);
  if (w === 'snow')     return pick(['COLD HANDS — INCOMPLETE!', 'INCOMPLETE!']);
  if (w === 'hot')      return pick(['SWEATY HANDS — INCOMPLETE!', 'INCOMPLETE!']);
  if (w === 'rain')     return pick(['SLIPPED AWAY — INCOMPLETE!', 'INCOMPLETE!']);
  return 'INCOMPLETE';
}

// The OLD contested-ball roll, unchanged: Maxwell contests from a hair farther and picks it off a lot more often,
// 🎯 Cannon Arm makes picks rarer; otherwise the defender knocks it away. It is now what a FAILED jump ball falls back
// to (and what happens when the moment cannot run), so a covered throw can never be worse than it used to be.
function contestedRoll(wy, starThere) {
  let intChance = starThere ? Math.min(0.75, INT_CHANCE + 0.25) : INT_CHANCE;
  if (window.TDShop && TDShop.armAccuracy) intChance *= (1 - TDShop.armAccuracy());   // 🎯 Cannon Arm: fewer picks
  if (G.bShoulder && window.TDBackShoulder) intChance *= TDBackShoulder.INT_KEEP;   // 🎚 back-shoulder: fewer picks
  if (Math.random() < intChance) {
    G.turnoverSpotCpu = Phaser.Math.Clamp(Math.round(100 - yardsFromOwnGoal(wy)), 1, 99);
    endPlay('interception');
  } else endPlay('incomplete', 'BROKEN UP!');
}

// 🙌 JUMP BALL — the whole field holds still over the two of them while you time the leap (jumpball.js owns the
// panel and the numbers). Win it and he has the ball (the normal catch: you control him, the defender is right there);
// lose it and the old contested roll decides what happened. Returns false when the moment cannot run.
const JUMP_STAR_MULT = 0.8;     // Maxwell contests harder: his odds are 80% of anyone else's
function jumpBall(wr, wx, wy, starThere) {
  if (!window.TDJump) return false;
  if (window.TDStar && TDStar.on()) return false;       // 🌟 Superstar mode has its own catch rules
  // everything that already makes a receiver catch more now also counts on a covered ball (it never got this far before)
  const idx = offense.indexOf(wr);
  const gl = window.TDShop ? TDShop.gloveBoost() : { catchBonus: 0 };
  const trCatch = window.TDTraits ? TDTraits.catchFor(idx) : 0;
  const hotCatch = window.TDHot ? TDHot.catchAdd(idx) : 0;
  let wxCatch = window.TDWeather ? TDWeather.catchMult() : 1;
  if (window.TDShop && TDShop.weatherResist) wxCatch += (1 - wxCatch) * TDShop.weatherResist();
  const started = TDJump.begin({
    bonus: gl.catchBonus + trCatch + hotCatch,
    mult: wxCatch * (starThere ? JUMP_STAR_MULT : 1),
  }, (won) => {
    if (G.state !== 'jump') return;                     // something else settled it (a new game, say)
    if (won) {
      if (window.TDSound) TDSound.sting('coin');
      showBanner('WENT UP AND GOT IT!', true);
      catchAndRun(wr, wx, wy + (G.bShoulder && window.TDBackShoulder ? TDBackShoulder.BACK_PX : 0), pick(['HE WENT UP AND GOT IT!', 'WHAT A CATCH!', 'Came down with it!']));
    } else contestedRoll(wy, starThere);
  });
  if (!started) return false;                           // nowhere to draw it: the caller rolls the old way
  G.state = 'jump';
  freezeEveryone();
  ballFollow = false;                                   // the ball hangs where it is, over the two of them
  sayComment(pick(['Contested! They both go up!', 'Jump ball!', "It's up for grabs!"]));
  return true;
}

// ============================================================
// 🐢 THE QB SNEAK (Round 19, pick ①) — sneak.js has the table and the button; the play lives here
// ------------------------------------------------------------
// Within 2½ yards of the marker (or the goal line) the quarterback goes under centre, takes the snap and pushes. The pile moves
// by sneak.js's table; a move puts the ball AT the marker (or in the end zone), a stop leaves it where it was, and 3% of the time
// the ball comes out in the pile (the normal fumble scramble). It runs as a short film in 'pass' state, so nobody can be tackled
// mid-lunge, and it always finishes through endPlay().
// ============================================================
function sneakTogo() { return TDSneak.togo(G.losYards, G.firstDownYards); }
function sneakAvailable() {
  return !!(window.TDSneak && G.state === 'presnap' && !G.cpu && !G.twoPtTry && TDSneak.available(G.losYards, G.firstDownYards)
    && !(window.TDStar && TDStar.on()));
}
function sneak() {
  if (!sneakAvailable()) return;
  const d = sneakTogo();
  const adj = G.difficulty === 'easy' ? 0.08 : G.difficulty === 'hard' ? -0.08 : 0;
  const win = Math.random() < TDSneak.chance(d, adj);
  const strip = Math.random() < TDSneak.FUMBLE;
  const qb = offense[0];
  place(qb, 266, G.losY + 22);                         // under centre
  qb.startX = qb.s.x; qb.startY = qb.s.y;
  hideFourthDownChoice();
  if (window.TDSneak) TDSneak.paint(false);
  snap(G.scene.time.now);                              // the real snap (clock, play clock, scouting book…)
  G.state = 'pass';                                    // nobody is tackled mid-lunge
  G.hasPassed = true;                                  // it is a hand-to-hand play: no forward pass after it
  sayComment(pick(['QB sneak!', 'He sneaks it!', 'Quarterback sneak — here comes the pile!']));
  showBanner('🐢 QB SNEAK!', false);
  const goalCloser = G.firstDownYards >= 100;           // the end zone is the nearer line: a made sneak is a touchdown
  const targetY = win ? (goalCloser ? ENDZONE - 4 : yardsToY(G.firstDownYards) - 3) : G.losY - 2;
  G.scene.tweens.add({
    targets: qb.s, y: targetY, duration: 520, ease: 'Cubic.Out',
    onComplete: () => {
      qb.s.setVelocity(0, 0);
      if (strip) { fumble(); return; }
      if (checkTouchdown()) return;
      endPlay('tackle', win ? 'THE PILE MOVES!' : 'STOPPED AT THE LINE!');
    },
  });
}

// ============================================================
// 🙏 THE HAIL MARY (Round 16, pick ⑧) — hailmary.js has the rules, the button and the odds; the FILM lives here
// ------------------------------------------------------------
// On the last snap of a half (or of a game you are losing by a score or less) a 🙏 button appears. Tap it and the
// real snap happens (the clock, the play clock, the self-scouting book — everything a snap does), and then the play is a
// short film of tweens, because a Hail Mary is not a play you steer: the quarterback drops back, both receivers and the
// back run for the same spot in the end zone, the five men in coverage collapse on it, the line holds the rush for just
// long enough, and the ball goes up and hangs there. When it comes down it is 🙌 JUMP BALL's moment (TDJump) with much
// longer odds of its own: catch it and it is a TOUCHDOWN; miss and it is knocked down (75%) or picked off for a
// touchback (25%). Everything ends through `endPlay`, so the clock, the half, the game, the extra point and the drive
// chart all behave exactly as they do after any other play.
// ⚠️ IT CANNOT HANG: the film is a chain of tweens and timers, and a watchdog finishes the play (incomplete) if
// anything in it ever fails to arrive. ⚠️ AND IT IS ONLY EVER THE LAST SNAP, so even a perfect thumb gets one prayer.
// ============================================================
const HAIL_DROP_MS = 900, HAIL_HOLD_MS = 350;      // the quarterback drops back, then sets his feet
let hailSeq = 0;                                   // each film gets an id, so a timer left over from an EARLIER film can never end a later one
function hailCtx() {
  return { down: G.down, quarter: G.quarter, quarters: NUM_QUARTERS, clock: G.clock, my: G.score, opp: G.oppScore,
           spot: Math.round(G.losYards), overtime: G.overtime, stopped: G.clockStopped, twoPt: G.twoPtTry };
}
// Show or hide the 🙏 button for THIS snap. Called wherever the line of scrimmage is settled and the snap is yours to take.
function updateHailBtn() {
  if (!window.TDHail) return;
  const ok = G.state === 'presnap' && !G.cpu && !G.gameOver && !(window.TDStar && TDStar.on());
  TDHail.update(ok ? hailCtx() : null);
}
function hailMary(play) {
  if (G.state !== 'presnap' || !play) return;
  const tw = G.scene.tweens;
  snap(G.scene.time.now);                   // the real snap …
  G.state = 'hail';                         // … and then the film takes over
  G.hasPassed = true;                       // it is a forward pass
  const land = { x: FIELD_WIDTH / 2 + Phaser.Math.Between(-24, 24), y: ENDZONE - 26 };   // a few yards deep in the end zone
  const id = ++hailSeq;
  G.hail = { id: id, play: play, factor: play.factor, land: land, ballScale: ball.scaleX };
  showBanner('HAIL MARY!!!', true);
  sayComment(pick(['HAIL MARY!', 'Everybody go deep!', 'One last heave!', 'Here comes the prayer…']));
  if (window.TDSound) TDSound.sting('stuff');
  const qb = offense[0].s;
  // the quarterback drops back, and everybody who can run runs for the same spot
  tw.add({ targets: qb, y: qb.y + 34, duration: HAIL_DROP_MS, ease: 'Sine.Out' });
  const runners = [offense[1], offense[2], offense[3]];                 // two receivers and the back
  const runSpots = [[-24, 4], [24, 0], [0, 22]];
  runners.forEach((o, i) => tw.add({ targets: o.s, x: land.x + runSpots[i][0], y: land.y + runSpots[i][1], duration: 1500 + i * 60, ease: 'Sine.InOut' }));
  // the five men in coverage collapse on it
  const ring = [[-14, -6], [16, -8], [-6, 14], [10, 12], [0, -16]];
  [defense[2], defense[3], defense[4], defense[5], defense[6]].forEach((d, i) =>
    tw.add({ targets: d.s, x: land.x + ring[i][0], y: land.y + ring[i][1], duration: 1450 + i * 50, ease: 'Sine.InOut' }));
  // the line holds the two rushers just long enough for the throw
  [defense[0], defense[1]].forEach((d, i) =>
    tw.add({ targets: d.s, x: qb.x + (i ? 24 : -24), y: qb.y + 24, duration: HAIL_DROP_MS + 200, ease: 'Sine.Out' }));
  G.scene.time.delayedCall(HAIL_DROP_MS + HAIL_HOLD_MS, () => { if (G.hail && G.hail.id === id) hailThrow(); });
  // ⚠️ THE FILM CAN NEVER HANG: if anything above fails to arrive, this finishes the play (and only THIS film's play).
  G.scene.time.delayedCall(13000, () => { if (G.state === 'hail' && G.hail && G.hail.id === id) { if (window.TDJump) TDJump.cancel(); hailResolve(false, offense[1]); } });
}
function hailThrow() {
  if (G.state !== 'hail' || !G.hail) return;
  const qb = offense[0].s, land = G.hail.land;
  ball.setPosition(qb.x, qb.y - 6);
  ballFollow = false;
  G.scene.cameras.main.startFollow(ball, true, 0.1, 0.1);
  const flight = Phaser.Math.Clamp(Phaser.Math.Distance.Between(qb.x, qb.y, land.x, land.y) / 380 * 1000, 1500, 2600);   // a long, long time in the air
  sayComment(pick(['It is in the air…', 'Way up there…', 'Up it goes!']));
  G.scene.tweens.add({ targets: ball, x: land.x, y: land.y - 4, duration: flight, ease: 'Sine.InOut', onComplete: hailArrive });
  // height: the ball grows as it climbs and shrinks as it comes down
  G.scene.tweens.add({ targets: ball, scale: G.hail.ballScale * 2.3, duration: flight / 2, yoyo: true, ease: 'Sine.Out' });
}
function hailArrive() {
  if (G.state !== 'hail' || !G.hail) return;
  ball.setScale(G.hail.ballScale);
  // the receiver who goes up for it is whichever of the three has the best hands (WR1 on a tie)
  const idxOf = o => offense.indexOf(o);
  const hands = o => (window.TDTraits ? TDTraits.catchFor(idxOf(o)) : 0) + (window.TDHot ? TDHot.catchAdd(idxOf(o)) : 0);
  let wr = offense[1];
  for (const o of [offense[2], offense[3]]) if (hands(o) > hands(wr)) wr = o;
  const gl = window.TDShop ? TDShop.gloveBoost() : { catchBonus: 0 };
  let wxCatch = window.TDWeather ? TDWeather.catchMult() : 1;
  if (window.TDShop && TDShop.weatherResist) wxCatch += (1 - wxCatch) * TDShop.weatherResist();
  const factor = G.hail.factor;
  const perk = gl.catchBonus + hands(wr);
  const id = G.hail.id;
  const shown = window.TDJump && TDJump.begin({
    title: '🙏 HAIL MARY!', sub: 'It is coming down in the pile — tap as it gets to his hands!', winText: '🙏 PRAYERS ANSWERED!!!',
    low: true,                                                     // the pile is up in the end zone: keep the panel off it
    success: TDHail.SUCCESS,
    // gloves, Sure Hands and a hot hand count, at a third of their strength: it is a prayer. They widen the green zone and scale the
    // odds up a little — NOT added to every grade (an additive bonus doubled an ordinary thumb's chance at full gear).
    bonus: 0,
    zoneBonus: perk * TDHail.PERK_SHARE,
    mult: factor * wxCatch * (1 + Math.max(0, perk) * 0.8),       // how far away you are, the weather, and the hands
  }, won => { if (G.hail && G.hail.id === id) hailResolve(won, wr); });
  if (!shown) hailResolve(Math.random() < 0.1 * factor, wr);        // nowhere to draw the moment: one flat roll, same ballpark
}
function hailResolve(won, wr) {
  if (G.state !== 'hail') return;
  G.hail = null;
  if (won) {
    G.ballCarrier = wr; ballFollow = true;
    ball.setPosition(wr.s.x, wr.s.y - 6);
    G.scene.cameras.main.startFollow(wr.s, true, 0.12, 0.12);
    if (window.TDSound) TDSound.sting('coin');
    endPlay('touchdown');                                          // he is standing in the end zone with it
  } else if (Math.random() < TDHail.PICK_OF_MISS) {
    G.turnoverSpotCpu = 20;                                         // a touchback: their ball at their own 20
    endPlay('interception', 'PICKED OFF IN THE END ZONE!');
  } else {
    endPlay('incomplete', 'KNOCKED DOWN!');
  }
}
// A new game (or the menu) while a film is running: stop everything it started.
function hailCancel() {
  const tw = G.scene && G.scene.tweens;
  if (tw) { offense.forEach(o => tw.killTweensOf(o.s)); defense.forEach(d => tw.killTweensOf(d.s)); if (ball) { tw.killTweensOf(ball); if (G.hail) ball.setScale(G.hail.ballScale); } }
  G.hail = null;
  if (window.TDHail) TDHail.hide();
}

function resolvePass(wr, x, y) {
  G.passTarget = null;   // the ball has arrived — stop the break-on-the-ball chase
  // 🧲 a throw off a fresh rub can draw the flag (pickplay.js): the ten-yard loss and the lost down, like intentional grounding
  if (window.TDPick && TDPick.flag(G.scene.time.now)) { G.groundingPenalty = true; endPlay('incomplete', '🟨 OFFENSIVE PICK — 10 YARDS'); return; }
  // Where the receiver ACTUALLY is when the ball arrives (he kept running).
  const wx = wr.s.x, wy = wr.s.y;

  // If the ball landed nowhere near the intended receiver, it was a BAD THROW
  // into open space — now it's a scramble. Whoever is closest to where it comes
  // down can make a play on it (a defender picks it, or another receiver grabs it).
  if (Phaser.Math.Distance.Between(x, y, wx, wy) > OVERTHROW_DIST) {
    let nd = Infinity, ndef = null;
    for (const d of defense) {
      const dd = Phaser.Math.Distance.Between(d.s.x, d.s.y, x, y);
      if (dd < nd) { nd = dd; ndef = d; }
    }
    if (nd < LOOSE_BALL_DIST) {   // a defender jumps the bad throw = INTERCEPTION
      G.turnoverSpotCpu = Phaser.Math.Clamp(Math.round(100 - yardsFromOwnGoal(y)), 1, 99);
      endPlay('interception', 'PICKED OFF!');
      return;
    }
    let nw = Infinity, nwr = null;   // one of YOUR receivers might adjust and haul it in
    for (const o of offense) {
      if (o.role !== 'WR' && o.role !== 'RB') continue;
      const dd = Phaser.Math.Distance.Between(o.s.x, o.s.y, x, y);
      if (dd < nw) { nw = dd; nwr = o; }
    }
    if (nwr && nw < LOOSE_BALL_DIST) { catchAndRun(nwr, x, y, pick(['Caught it anyway!', 'What a grab!'])); return; }
    endPlay('incomplete', 'OVERTHROWN!');
    return;
  }

  // Who is closest to the RECEIVER when the ball arrives?
  let nearestDef = Infinity, nearestD = null;
  for (const d of defense) {
    if (G.lobThrow && window.TDLob && !TDLob.canContest(d.role)) continue;   // 🏹 a lob is over the linebackers' heads
    const dd = Phaser.Math.Distance.Between(d.s.x, d.s.y, wx, wy);
    if (dd < nearestDef) { nearestDef = dd; nearestD = d; }
  }
  const starThere = G.bossGame && nearestD === defense[6];   // 👑 is it Maxwell in coverage?

  // A defender is right there — a CONTESTED ball. 🙌 JUMP BALL (jumpball.js): it used to be a roll (an
  // interception or a knock-away, never a catch); now you play the moment and winning it is a catch.
  // If the moment cannot run (no module, Superstar mode) the old roll below happens exactly as it always did.
  if (nearestDef < (starThere ? CATCH_CONTEST + 6 : CATCH_CONTEST)) {
    G.bShoulder = !!(window.TDBackShoulder && TDBackShoulder.applies(wy, nearestD));   // 🎚 the defender is on his hip: back-shoulder
    if (jumpBall(wr, wx, wy, starThere)) return;
    contestedRoll(wy, starThere);
    return;
  }

  // Wide open — but receivers aren't perfect. They can miss it...
  // (🧤 STICKY GLOVES from the shop tilt both chances your way.)
  const gl = window.TDShop ? TDShop.gloveBoost() : { catchBonus: 0, dropCut: 0 };
  let wxCatch = window.TDWeather ? TDWeather.catchMult() : 1;     // 🌦 night/wind/snow/hot/blizzard make catches harder…
  if (window.TDShop && TDShop.weatherResist) wxCatch += (1 - wxCatch) * TDShop.weatherResist();   // 🧥 …All-Weather Gear shrugs it off
  // ⭐ …plus the ⭐ TRAIT of the receiver this ball was thrown to — 🧲 Sure
  // Hands only helps the man being targeted (src/traits.js).
  const trCatch = window.TDTraits ? TDTraits.catchFor(offense.indexOf(wr)) : 0;
  // 🔥 …and whether THIS man is having a day (hothand.js). Exactly 0 for anybody
  // who is not hot, so most catches in most games are the old sum unchanged.
  const hotCatch = window.TDHot ? TDHot.catchAdd(offense.indexOf(wr)) : 0;
  if (Math.random() > (CATCH_CHANCE + gl.catchBonus + trCatch + hotCatch) * wxCatch) {
    if (window.TDHot) TDHot.targeted(offense.indexOf(wr), false);   // thrown at him, never arrived
    endPlay('incomplete', wxIncompleteMsg());
    return;
  }
  // ...or catch it and drop it. 🦶 TOE-TAP (toetap.js): near the sideline that roll becomes a moment you play.
  if (toeTap(wr, wx, wy, gl.dropCut)) return;
  if (Math.random() < DROP_CHANCE - gl.dropCut)  { endPlay('incomplete', 'DROPPED IT!'); return; }

  // Clean catch! You now control this receiver.
  catchAndRun(wr, wx, wy, nearestDef > 120 ? pick(['WIDE OPEN!', 'ALL ALONE!', 'Nobody there!'])
                                           : pick(['Nice grab!', 'Caught it!', 'Reception!', 'What a catch!']));
}

// 🦶 THE TOE-TAP CATCH — an open catch within ~3.5 yards of the sideline holds the field still while you
// time his feet (toetap.js owns the numbers). It REPLACES the 12% drop roll; if the moment cannot run, that roll happens.
function toeTap(wr, wx, wy, dropCut) {
  if (!window.TDToe || !TDToe.near(wx, FIELD_WIDTH)) return false;
  if (window.TDStar && TDStar.on()) return false;          // 🌟 Superstar mode has its own catch rules
  const started = TDToe.begin(dropCut, (won) => {
    if (G.state !== 'jump') return;                        // something else settled it (a new game, say)
    if (won) {
      if (window.TDSound) TDSound.sting('coin');
      catchAndRun(wr, wx, wy, pick(['Both feet down!', 'Toe-tap catch!', 'Tip-toed the sideline!']));
    } else {
      sayComment(pick(['One foot out!', 'Just out of bounds!', 'So close — his toe hit the line!']));
      endPlay('incomplete', 'ONE FOOT OUT!');
    }
  });
  if (!started) return false;
  G.state = 'jump';
  freezeEveryone();
  ballFollow = false;
  sayComment(pick(['Along the sideline…', 'Can he get both feet in?', 'Toe-tap territory!']));
  return true;
}

// Put the ball in a receiver's hands and hand YOU the controls — shared by a
// clean catch and an "caught the bad throw in open space" grab.
function catchAndRun(wr, x, y, msg) {
  ball.setPosition(x, y);
  G.ballCarrier = wr;
  G.state = 'live';
  if (window.TDChallenge) TDChallenge.bump('catch');   // 📋 daily challenge: a completed catch
  if (window.TDGameStats) TDGameStats.noteCatch(offense.indexOf(wr));   // ⭐ stat book: he caught it
  ballFollow = true;
  G.scene.cameras.main.startFollow(wr.s, true, 0.12, 0.12);
  // 🔋 CATCH ENERGY (shop): a clean catch fires a burst of speed!
  const boostMs = window.TDShop ? TDShop.energyMs() : 0;
  if (boostMs) { G.boostUntil = G.scene.time.now + boostMs; sayComment(pick(['🔋 CATCH ENERGY!', '🔋 Boost ON!'])); }
  else {
    // 🌟 a nicknamed receiver gets called by name on the catch
    const nick = window.TDNick && TDNick.shout(offense.indexOf(wr), 'catch');
    sayComment(nick || msg);
  }
}

// ============================================================
// TAP-TO-PASS + SCRAMBLE — tap a receiver to throw, on the run
// ------------------------------------------------------------
// While the QB has the ball behind the line, a tap on the field throws to the
// receiver nearest your finger — you don't have to remember 1/2/3. You can do
// it ON THE RUN: scramble around to dodge the rush, then tap the open guy (or
// cross the line and run it yourself).
// ============================================================

// Can the ball carrier throw right now? REAL football rules: ANYONE holding
// the ball may throw a forward pass, as long as (1) he's still behind the line
// of scrimmage and (2) nobody has thrown a forward pass yet this play. That
// unlocks the famous HALFBACK PASS trick play: hand off to the RB, and while
// he's still behind the line he can pull up and throw deep! (Linemen are the
// one exception — they're not eligible, same as on TV.)
// Shared by the tap AND the number buttons/keys.
function canPass() {
  const c = G.ballCarrier;
  return G.state === 'live'
    && c && c.role !== 'OL'
    && !G.hasPassed
    && c.s.y >= G.losY - 2;   // still behind the line of scrimmage
}

// Turn a screen tap (client x/y) into a spot on the field (world x/y). The
// field is drawn at 540x720 then scaled to fit the screen, so we undo that
// scaling and add the camera's scroll to get the real field position.
function canvasTapToWorld(e) {
  const cam = G.scene.cameras.main;
  const canvas = G.scene.sys.game.canvas;
  // offsetX/offsetY are where you tapped INSIDE the canvas, in the canvas's own
  // coordinate space. The browser works those out AFTER undoing any CSS transform
  // — including our 3D tilt — so a tap lands on the right receiver whether the
  // field is flat (2D) or leaning back (3D). (The old code used the on-screen
  // bounding box, which the tilt would have skewed.) If a browser somehow doesn't
  // give us offsets, fall back to the bounding-box math.
  let fx, fy;
  if (typeof e.offsetX === 'number' && canvas.offsetWidth) {
    fx = e.offsetX / canvas.offsetWidth  * 540;   // 540 = game width
    fy = e.offsetY / canvas.offsetHeight * 720;   // 720 = game height
  } else {
    const rect = canvas.getBoundingClientRect();
    fx = (e.clientX - rect.left) / rect.width  * 540;
    fy = (e.clientY - rect.top)  / rect.height * 720;
  }
  return { x: fx / cam.zoom + cam.scrollX, y: fy / cam.zoom + cam.scrollY };
}

// Throw to whichever eligible receiver is closest to the tapped spot.
function passToNearest(worldX, worldY) {
  let best = null, bestD = Infinity;
  for (const o of offense) {
    if (o.role !== 'WR' && o.role !== 'RB') continue;
    if (o === G.ballCarrier) continue;   // the thrower isn't a target
    const d = Phaser.Math.Distance.Between(worldX, worldY, o.s.x, o.s.y);
    if (d < bestD) { bestD = d; best = o; }
  }
  if (best) throwTo(best.num);
}

// ============================================================
// SWIPE DASH / CUT — swipe the field while running for a burst or a quick cut
// ------------------------------------------------------------
// You're "running the ball" when a play is live and you can no longer pass (past
// the line, after a catch, on a handoff), or during a kickoff return. A long
// swipe = a speed burst (dash); a short swipe = a quick change of direction.
// The D-pad keeps working; swiping only kicks in while running, so it never
// clashes with tap-to-pass (which only fires while you CAN pass).
// ============================================================
function isRunning() {
  return (G.state === 'live' && !canPass()) || G.state === 'loose' || (G.state === 'kickoff' && G.koLive);
}

// Turn a finished swipe into a dash (long) or a quick cut (short). dx/dy are the
// screen drag; the field is drawn upright so screen direction = field direction.
function applySwipeRun(dx, dy, frac) {
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;              // unit direction
  const now = G.scene.time.now;
  // ⚡ TURBO DASH from the shop makes the burst faster, longer, and
  // quicker to recharge (all zeros until you buy it — see src/shop.js).
  const up = window.TDShop ? TDShop.dashBoost() : { speed: 0, time: 0, cooldown: 0 };
  if (frac >= SWIPE_LONG_FRAC && now >= G.dashReadyAt) {
    const spd = DASH_SPEED + up.speed;
    const time = DASH_TIME + up.time;
    G.dashVX = ux * spd; G.dashVY = uy * spd;                 // long swipe = DASH
    G.dashUntil = now + time;
    G.dashReadyAt = now + time + (DASH_COOLDOWN - up.cooldown);  // then a short cooldown
    sayComment(pick(['DASH!', 'He hits the gas!', 'Burst of speed!']));
  } else {
    G.dashVX = ux * runSpeed(); G.dashVY = uy * runSpeed();   // short swipe = a quick cut
    G.dashUntil = now + JUKE_TIME;
  }
}

// While a dash/cut is active it drives the ball carrier instead of the D-pad.
function dashVelocity() {
  return (G.scene.time.now < G.dashUntil) ? { vx: G.dashVX, vy: G.dashVY } : null;
}

// ============================================================
// RECEIVERS — run their routes after the snap
// ============================================================
// ============================================================
// 🧠 SMART FOOTBALL BRAINS (v1.6) — the play-caller
// ------------------------------------------------------------
// Instead of running the SAME three routes every down, each play we pull a
// "concept" out of this little playbook: a short option, a medium option and a
// deep option that work together (just like a real offense). Then the defense
// decides how to cover it — tight MAN (beat your guy) or a soft ZONE (find the
// open window) — and might send a blitz. Higher difficulty = more zone, more
// blitz, and defenders that break harder on the ball.
// ============================================================
const PLAYBOOK = [
  { name: 'Slants',    wr1: 'slant',  wr2: 'slant',  rb: 'swing' },
  { name: 'Verticals', wr1: 'streak', wr2: 'streak', rb: 'wheel' },
  { name: 'Smash',     wr1: 'curl',   wr2: 'corner', rb: 'flat'  },
  { name: 'Mesh',      wr1: 'drag',   wr2: 'drag',   rb: 'swing' },
  { name: 'Out & up',  wr1: 'out',    wr2: 'corner', rb: 'flat'  },
  { name: 'Dig-post',  wr1: 'in',     wr2: 'post',   rb: 'swing' },
  { name: 'Flood',     wr1: 'curl',   wr2: 'out',    rb: 'wheel' },
  { name: 'Classic',   wr1: 'slant',  wr2: 'streak', rb: 'swing' },
];

// Call the next play: give each receiver a route, and let the defense pick its
// coverage + whether to blitz. Runs once per down, in setupPlay.
function callPlay() {
  // 📖 CUSTOM PLAYBOOK (playbook.js): any plays YOU designed and switched on get
  // mixed in with the built-in ones, so your own concepts really do get called
  // in real games. Without that file this is just PLAYBOOK, exactly as before.
  const book = (window.TDBook && TDBook.book(PLAYBOOK)) || PLAYBOOK;
  let i = Phaser.Math.Between(0, book.length - 1);
  if (i === G.lastConcept) i = (i + 1) % book.length;       // never repeat back-to-back
  G.lastConcept = i;
  const c = book[i];
  G.concept = c;
  offense[2].route = c.wr1;   // WR #1 (lines up left)
  offense[3].route = c.wr2;   // WR #2 (lines up right)
  offense[1].route = c.rb;    // RB (#3)

  // The defense reads its plan for the down. Easy = mostly tight man, no blitz.
  // Hard = more zone and more pressure.
  const d = G.difficulty;
  const zoneOdds  = d === 'easy' ? 0.15 : d === 'hard' ? 0.55 : 0.42;
  const blitzOdds = d === 'easy' ? 0.0  : d === 'hard' ? 0.30 : 0.15;
  // 📊 SELF-SCOUTING (selfscout.js) — and here is where the card stops being a
  // card. Run the ball over and over and they crowd the line; throw it every
  // down and they drop off and cover instead. ⚠️ Capped at ±0.12 inside
  // selfscout.js, needs 12 plays before it reads anything at all, and only
  // your last 20 calls count — so mixing it up really does shake them off.
  // Without the module this is exactly the pair of lines it always was.
  // ⚠️ AND IT MUST NEVER INVENT A BLITZ ON EASY. `blitzOdds` is 0 on easy on
  // purpose — "easy = mostly tight man, no blitz" is a promise made to a new
  // player, and a feature that quietly starts sending linebackers at them
  // because they ran the ball a lot would break it. If this difficulty says
  // there is no pressure, self-scouting does not get a vote; it still shows up
  // in COVERAGE (the cushion below), which on easy is nearly always man.
  const selfBlitz = (blitzOdds > 0 && window.TDSelf) ? TDSelf.blitzShift() : 0;
  // 🙌 …and the same rule again for WHO you have on the field: an empty backfield
  // means no run to respect and nobody to pick up a blitzer, so they send one
  // more often (personnel.js). Behind the same `blitzOdds > 0` gate, so EASY
  // still promises no pressure however you line up.
  const packBlitz = (blitzOdds > 0 && window.TDPersonnel) ? TDPersonnel.blitzShift() : 0;
  G.coverage = Math.random() < zoneOdds ? 'zone' : 'man';
  G.blitz    = Math.random() < Phaser.Math.Clamp(blitzOdds + selfBlitz + packBlitz, 0, 0.6);
  if (window.TDStunt) TDStunt.newPlay(G.blitz || G.difficulty === 'easy');   // 🌀 one pass play in five the two inside rushers twist (never on a blitz, never on easy)
  G.passTarget = null;
}

// -1 = this receiver lined up on the LEFT, +1 = on the RIGHT. We read his
// SNAP spot (startX), not where he is now, so a crossing route doesn't flip
// direction when it passes midfield.
function sideOf(o) {
  const x = (o.startX != null) ? o.startX : o.s.x;
  return x < FIELD_WIDTH / 2 ? -1 : 1;
}

// The velocity for a receiver's route this frame, given how far he's run
// (depth) and which side he started on. "IN" points toward the middle, "OUT"
// toward his own sideline — so one route definition mirrors left and right.
function routeVelocity(o, depth, side) {
  const S = WR_SPEED, IN = -side, OUT = side;
  switch (o.route) {
    case 'slant':    return depth < 52  ? { vx: 0, vy: -S } : { vx: IN  * S * 0.70, vy: -S * 0.62 };
    case 'out':      return depth < 96  ? { vx: 0, vy: -S } : { vx: OUT * S * 0.78, vy: -S * 0.32 };
    case 'in':       return depth < 104 ? { vx: 0, vy: -S } : { vx: IN  * S * 0.78, vy: -S * 0.30 };
    case 'corner':   return depth < 92  ? { vx: 0, vy: -S } : { vx: OUT * S * 0.55, vy: -S * 0.78 };
    case 'post':     return depth < 92  ? { vx: 0, vy: -S } : { vx: IN  * S * 0.55, vy: -S * 0.78 };
    case 'curl':     return depth < 118 ? { vx: 0, vy: -S } : { vx: IN  * S * 0.18, vy:  S * 0.42 };
    case 'comeback': return depth < 150 ? { vx: 0, vy: -S } : { vx: OUT * S * 0.28, vy:  S * 0.36 };
    case 'drag':     return { vx: IN * S * 0.90, vy: -S * 0.22 };                    // shallow cross
    case 'wheel':    return depth < 26  ? { vx: S * 0.90, vy: -S * 0.16 } : { vx: S * 0.14, vy: -S * 0.95 };
    case 'flat':     return { vx: S * 0.82, vy: -S * 0.16 };                         // RB checkdown
    case 'hold':     return { vx: 0, vy: 0 };                                        // 🎭 the DRAW: the back stays home
    case 'hot': {    const dx = G.hotSpot.x - o.s.x, dy = G.hotSpot.y - o.s.y, dd = Math.hypot(dx, dy);   // 🪁 HOT ROUTE: cut to the hole and stop
                     return dd < 8 ? { vx: 0, vy: 0 } : { vx: dx / dd * S * 1.05, vy: dy / dd * S * 1.05 }; }
    case 'sketch':   return TDSketch.vel(o, S);                                      // ✏️ the route YOU drew
    case 'dbl':      return TDDouble.vel(o, depth, side, S);                         // 🔀 DOUBLE MOVE: stem, jab out, then go
    case 'jet':      return Math.abs(o.s.x - o.startX) < 230 ? { vx: -G.jetSide * S, vy: 0 } : { vx: 0, vy: -S };   // ✈️ the JET sweep: across behind the quarterback, then upfield
    case 'trail': {  const w = offense[2].s, tx = w.x, ty = w.y + TDHookLat.TRAIL_BEHIND, dx = tx - o.s.x, dy = ty - o.s.y, dd = Math.hypot(dx, dy);   // 🪃 the back runs up a few steps behind the hook man
                     return dd < 6 ? { vx: 0, vy: -S * 0.5 } : { vx: dx / dd * S * 0.97, vy: dy / dd * S * 0.97 }; }
    case 'rev':      return Math.abs(o.s.x - o.startX) < TDReverse.SPAN ? { vx: -G.revSide * S * TDReverse.SPEED, vy: 0 } : { vx: 0, vy: -S };   // 🔁 the REVERSE: across behind the back, then upfield as a decoy
    case 'screen':   return Math.abs(o.s.x - o.startX) < 84 ? { vx: OUT * S * 0.85, vy: 0 } : { vx: 0, vy: 0 };   // 🧱 the SCREEN: out to the flat, then wait
    case 'swing':    return depth < 20  ? { vx: S * 0.85, vy: -S * 0.20 } : { vx: S * 0.25, vy: -S * 0.90 };
    default:         return { vx: 0, vy: -S };                                        // 'streak'
  }
}

function updateReceivers(elapsed) {
  const starMan = (window.TDStar && TDStar.on()) ? TDStar.player() : null;
  for (const o of offense) {
    if (o.role !== 'WR' && o.role !== 'RB' && !(G.wildcat && o === offense[0])) continue;   // 🐺 …except a wildcat's quarterback, who runs a decoy route
    if (o === G.ballCarrier) continue; // once caught / handed the ball, the player drives
    if (o === starMan) continue;       // 🌟 in Superstar Mode YOU run this man's route
    // 🛡 a back who stayed in to block is not running a route at all.
    if (window.TDProtect && TDProtect.blocking(o)) continue;
    // 🧱 …and on a HEAVY run the tight end forgets his route and goes to lead
    // block for the runner instead. He drives himself, so we're done with him.
    if (window.TDPersonnel && TDPersonnel.leadBlock(o)) continue;

    const depth = o.startY - o.s.y; // yards upfield since the snap
    const side = sideOf(o);
    let { vx, vy } = routeVelocity(o, depth, side);
    // 🛡 🏃 FIVE OUT gets everybody off the line quicker; the others are ×1.
    if (window.TDProtect) { const rm = TDProtect.routeMult(); vx *= rm; vy *= rm; }
    // 🧑‍🤝‍🧑 A SUBSTITUTE RUNS LIKE HIMSELF, not like the man whose spot he took:
    // 'wr' = a slot receiver (in 🙌 3 WIDE, so he works open below like the other
    // two), 'te' = a big tight end, a step slower and no shaking free. null (the
    // default, every snap of ⚖️ REGULAR) leaves both of those exactly as they were.
    const runsLike = window.TDPersonnel ? TDPersonnel.runsLike(o) : null;
    if (runsLike === 'te') { const ts = TDPersonnel.teSpeed(); vx *= ts; vy *= ts; }

    // 🧠 WORK OPEN — if a defender is crowding him, the receiver slides toward
    // the open grass (away from that defender) to shake free. Just a nudge, so
    // the route still looks like a route. WRs only, and only past the stem.
    const worksOpen = runsLike ? runsLike === 'wr' : o.role === 'WR';
    if (worksOpen && depth > 44) {
      let nearX = null, nd = Infinity;
      for (const d of defense) {
        const dd = Phaser.Math.Distance.Between(o.s.x, o.s.y, d.s.x, d.s.y);
        if (dd < nd) { nd = dd; nearX = d.s.x; }
      }
      if (nearX != null && nd < 40) vx += (o.s.x < nearX ? -1 : 1) * WR_SPEED * 0.28;
    }

    // Don't run off the field or into the endzone wall
    if (o.s.x < 12 && vx < 0) vx = 0;
    if (o.s.x > FIELD_WIDTH - 12 && vx > 0) vx = 0;
    if (o.s.y <= ENDZONE + 8) vy = 0;

    o.s.setVelocity(vx * G.myOff, vy * G.myOff);   // ⭐ your team's offense rating
    if (vx || vy) o.s.setRotation(Math.atan2(vy, vx) + Math.PI / 2);
  }
}

// ============================================================
// ROUTE LINES — a colored trail showing where each receiver runs
// ------------------------------------------------------------
// Every frame we drop a breadcrumb at each receiver's feet and draw the whole
// trail as a line in his own color, so you can see the routes develop and pick
// who to throw to. Reset each play (in setupPlay) and cleared when a play ends.
// ============================================================
function updateRouteTrails() {
  if (!routeGfx) return;
  routeGfx.clear();
  for (const o of offense) {
    if (o.role !== 'WR' && o.role !== 'RB') continue;
    o.trail.push({ x: o.s.x, y: o.s.y });
    if (o.trail.length > 140) o.trail.shift();     // keep the line a sensible length
    if (o.trail.length < 2) continue;
    routeGfx.lineStyle(4, routeColor(o), 0.7);
    routeGfx.beginPath();
    routeGfx.moveTo(o.trail[0].x, o.trail[0].y);
    for (let i = 1; i < o.trail.length; i++) routeGfx.lineTo(o.trail[i].x, o.trail[i].y);
    routeGfx.strokePath();
  }
}

// Each receiver gets his own line color (RB yellow, WR #1 orange, WR #2 pink).
function routeColor(o) {
  const cb = document.body.classList.contains('cb');          // 🎨 color-blind colors (colorblind.js): yellow / sky blue / orange
  if (o.role === 'RB') return cb ? 0xf0e442 : 0xffe066;
  return o.num === 1 ? (cb ? 0x56b4e9 : 0xffa23a) : (cb ? 0xe69f00 : 0xff6ea5);
}

// Before the snap, draw each receiver's PLANNED route as a colored line (with a
// dot at the end) so you can see where everyone's going and pick who to throw
// to. Once the ball is snapped, updateRouteTrails takes over with the real path.
function drawRoutePreview() {
  if (!routeGfx) return;
  routeGfx.clear();
  for (const o of offense) {
    if (o.role !== 'WR' && o.role !== 'RB') continue;
    const pts = routePath(o);
    routeGfx.lineStyle(4, routeColor(o), 0.55);
    routeGfx.beginPath();
    routeGfx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) routeGfx.lineTo(pts[i].x, pts[i].y);
    routeGfx.strokePath();
    routeGfx.fillStyle(routeColor(o), 0.75);
    routeGfx.fillCircle(pts[pts.length - 1].x, pts[pts.length - 1].y, 5);   // the target spot
  }
  if (window.TDLook) TDLook.draw(routeGfx, offense);   // 👁 the eye over the receiver you are staring at
  if (window.TDMismatch) TDMismatch.draw(routeGfx, offense, defense);   // 👀 the yellow arrow over the most open man
  if (window.TDStunt) TDStunt.drawTell(routeGfx, defense);   // 🌀 the stunt's crossing lines (75% of stunts, 8% of plain plays)
}

// A simple sketch of where each route goes, from the receiver's pre-snap spot,
// so you can read the play and pick who to throw to before the snap.
function routePath(o) {
  const sx = o.s.x, sy = o.s.y, top = ENDZONE + 20;
  const side = sideOf(o), IN = -side, OUT = side;
  const clampX = x => Phaser.Math.Clamp(x, 12, FIELD_WIDTH - 12);
  const up = d => Math.max(top, sy - d);
  switch (o.route) {
    case 'slant':    return [{ x: sx, y: sy }, { x: sx, y: up(60)  }, { x: clampX(sx + IN  * 130), y: up(150) }];
    case 'out':      return [{ x: sx, y: sy }, { x: sx, y: up(100) }, { x: clampX(sx + OUT * 95),  y: up(135) }];
    case 'in':       return [{ x: sx, y: sy }, { x: sx, y: up(108) }, { x: clampX(sx + IN  * 150), y: up(150) }];
    case 'corner':   return [{ x: sx, y: sy }, { x: sx, y: up(95)  }, { x: clampX(sx + OUT * 110), y: up(230) }];
    case 'post':     return [{ x: sx, y: sy }, { x: sx, y: up(95)  }, { x: clampX(sx + IN  * 120), y: up(235) }];
    case 'curl':     return [{ x: sx, y: sy }, { x: sx, y: up(125) }, { x: clampX(sx + IN  * 20),  y: up(95)  }];
    case 'comeback': return [{ x: sx, y: sy }, { x: sx, y: up(160) }, { x: clampX(sx + OUT * 35),  y: up(120) }];
    case 'drag':     return [{ x: sx, y: sy }, { x: clampX(sx + IN * 180), y: up(45) }];
    case 'wheel':    return [{ x: sx, y: sy }, { x: clampX(sx + 90), y: up(20) }, { x: clampX(sx + 120), y: up(230) }];
    case 'flat':     return [{ x: sx, y: sy }, { x: clampX(sx + 95), y: up(18) }];
    case 'hold':     return [{ x: sx, y: sy }, { x: sx, y: sy }];                    // 🎭 the DRAW: he is not going anywhere
    case 'hot':      return [{ x: sx, y: sy }, { x: G.hotSpot.x, y: G.hotSpot.y }];   // 🪁 HOT ROUTE: to the hole
    case 'jet':      return [{ x: sx, y: sy }, { x: clampX(sx - G.jetSide * 230), y: sy }];   // ✈️ the JET sweep: across the formation
    case 'sketch':   return TDSketch.path(o, clampX);                                // ✏️ the line you drew
    case 'dbl':      return TDDouble.path(o, side, up, clampX);                       // 🔀 stem, jab, go
    case 'trail':    return [{ x: sx, y: sy }, { x: clampX(offense[2].s.x), y: up(110) }];   // 🪃 up the field behind the hook man
    case 'rev':      return [{ x: sx, y: sy }, { x: clampX(sx - G.revSide * TDReverse.SPAN), y: sy }];   // 🔁 the REVERSE: across behind the back
    case 'screen':   return [{ x: sx, y: sy }, { x: clampX(sx + OUT * 84), y: sy }];  // 🧱 the SCREEN: out to the flat and wait
    case 'swing': {  const ox = clampX(sx + 90);
                     return [{ x: sx, y: sy }, { x: ox, y: up(20) }, { x: clampX(ox + 35), y: up(210) }]; }
    default:         return [{ x: sx, y: sy }, { x: sx, y: up(300) }];   // 'streak' = straight up
  }
}

// ============================================================
// OFFENSIVE LINE — actively block the rushers to protect the QB
// ------------------------------------------------------------
// Each lineman slides in FRONT of a rusher (between him and the QB)
// and mirrors him. A rusher near a blocker gets slowed (nearBlocker),
// so a real pocket forms instead of the line standing still.
// ============================================================
function updateLine() {
  const qb = offense[0].s;
  if (window.TDScreen) TDScreen.update();   // 🧱 the screen's two escorts run their own route
  const rushers = defense.filter(d => d.role === 'DL');
  // 🛡 PASS PROTECTION (protect.js) — on MAX PROTECT the running back stays in,
  // so the line is four men instead of three. ⚖️ BALANCED adds nobody, which is
  // exactly what this line did before the file existed.
  const linemen = offense.filter(o =>
    (o.role === 'OL' || (window.TDProtect && TDProtect.blocking(o))) && o !== G.ballCarrier
    && !(window.TDScreen && TDScreen.escorting(o)));          // 🧱 …and a screen's escorts let their men go
  const claimed = new Set();

  for (const ol of linemen) {
    let best = null, bestD = Infinity;     // nearest rusher overall
    let free = null, freeD = Infinity;     // nearest UNclaimed rusher
    for (const r of rushers) {
      const dd = Phaser.Math.Distance.Between(ol.s.x, ol.s.y, r.s.x, r.s.y);
      if (dd < bestD) { bestD = dd; best = r; }
      if (!claimed.has(r) && dd < freeD) { freeD = dd; free = r; }
    }
    const target = free || best;           // double-team if everyone's claimed
    if (!target) { ol.s.setVelocity(0, 0); continue; }
    if (free) claimed.add(free);

    // Aim for a spot just goal-side of the rusher, on his path to the QB
    const a = Math.atan2(qb.y - target.s.y, qb.x - target.s.x);
    steer(ol.s, target.s.x + Math.cos(a) * 14, target.s.y + Math.sin(a) * 14, OL_SPEED);
  }
}

// ============================================================
// DEFENSE — rush the QB, cover receivers, chase the ball
// ============================================================
// 🛡 PASS PROTECTION — how much the chosen scheme bends the pocket.
// ⚠️ THIS MULTIPLIES `rushSlow`, WHICH IS THE SPEED A BLOCKED RUSHER KEEPS —
// so SMALLER is a STRONGER pocket. 🛡 max protect returns 0.72, 🏃 five out
// returns 1.32, and ⚖️ balanced (the default) returns exactly 1.
function ppRush() {
  let m = window.TDProtect ? TDProtect.rushSlowMult() : 1;
  // 🔇 …and a SILENT COUNT line moves when it SEES the ball rather than when it
  // hears the call, so it is a beat late and that beat belongs to the rush.
  // This is the entire cost of going silent (src/silent.js).
  if (window.TDSilent) m *= TDSilent.rushMult();
  return m;
}

function updateDefense(elapsed) {
  const carrier = G.ballCarrier.s;
  const qbHasBall = G.ballCarrier === offense[0] && !G.hasPassed;
  const boost = diff().defBoost * G.oppDef      // HARD mode + ⭐ the opponent's defense rating
              * (window.TDPowerup ? TDPowerup.defSlow() : 1)    // ❄️ …× a Freeze Defense power-up (1 = none)
              * (window.TDHouse ? TDHouse.defSlow() : 1)        // 🐌 …× the Slow Defense house rule (1 = off)
              // 📌 …× angry, if you gave them bulletin-board material at the last
              // press conference. Only 4% — it should make a game feel spicier,
              // never decide it. 1 = nothing said (see src/press.js).
              * (window.TDPress && TDPress.bulletin() ? 1.04 : 1);

  if (window.TDPick) TDPick.tick(offense, defense, G.scene.time.now);   // 🧲 did the two crossing receivers just meet?
  for (const d of defense) {
    // In 2-player mode, one defender is driven by Player 2's fingers (or WASD),
    // so we skip the computer's brain for him.
    if (G.twoPlayer && d === G.p2Defender) {
      controlP2Defender(d);
      continue;
    }

    let tx, ty, speed = DEF_SPEED * boost;
    const isStar = G.bossGame && d === defense[6];   // 👑 the superstar free safety

    // 🎩 FLEA FLICKER — for a beat after the snap the coverage (DBs + LBs) BITES
    // on the fake, creeping up toward the line and slowing way down, so your deep
    // receivers get a big head start. The pass rush (DL) isn't fooled, so you
    // still have to get the deep shot off before it gets home.
    if (G.trickActive && qbHasBall && d.role !== 'DL'
        && G.scene.time.now < G.trickBiteUntil) {
      steer(d.s, d.s.x, G.losY - 6, DEF_SPEED * boost * 0.32);
      continue;
    }

    if (!qbHasBall && G.state !== 'pass') {
      // Someone caught it (or is running it) — everyone hunts the ball, but at the
      // slower PURSUE_SPEED so a good runner can actually break away. (Maxwell,
      // the ballhawk, closes a touch faster than the rest.)
      tx = carrier.x; ty = carrier.y; speed = PURSUE_SPEED * boost * (isStar ? 1.12 : 1);
      if (G.jukeStun && d === G.jukeStun.def && G.scene.time.now < G.jukeStun.until) speed *= 0.08;   // 🪄 juked out of his shoes
      if (G.hlUntil && d.role !== 'DL') speed *= TDHookLat.slow(G.scene.time.now, G.hlUntil);        // 🪃 chasing the hook man, and the ball just went the other way
      if (G.wildcat && G.scene.time.now < G.wildHoldUntil) speed *= 0.08;   // 🐺 the defense is guessing which man has it
      // 🧱 …unless the tight end has him sealed off on a HEAVY run, in which case
      // he keeps exactly what a blocked pass rusher keeps — one rule for both
      // kinds of block, so the pocket and the run lane bend the same way.
      if (window.TDPersonnel && TDPersonnel.sealed(d)) speed *= diff().rushSlow;
      // 🎭 THE DRAW (draw.js): for a beat the men who were rushing the passer are caught going the wrong way
      if (G.drawBite && G.scene.time.now < G.drawUntil) {
        if (d.role === 'DL' || (G.blitz && d === defense[2])) speed *= G.drawBite.rush;
        else if (d.role === 'LB') speed *= G.drawBite.lb;
      }
    } else if (isStar) {
      // 👑 MAXWELL roams the deep middle as a center-field robber: he hovers over
      // the top of your deepest receiver and reads the throw, ignoring man/zone.
      const deep = nearestThreatInBand(0, FIELD_WIDTH);
      tx = deep ? (deep.s.x + FIELD_WIDTH / 2) / 2 : FIELD_WIDTH / 2;
      ty = Math.min((deep ? deep.s.y : G.losY) - 28, G.losY - 118);
      speed = DEF_SPEED * boost * 1.06;
    } else if (d.role === 'DL') {
      // Linemen rush the quarterback...
      tx = offense[0].s.x; ty = offense[0].s.y;
      // ...unless an offensive lineman is blocking them. How slowed depends on
      // difficulty (easy = a strong pocket, hard = rushers push through faster).
      // 🌀 THE STUNT (stunt.js): two men cross — one crashes and takes the blockers, the other loops round into a free lane
      const st = (window.TDStunt && qbHasBall) ? TDStunt.laneNow(d) : null;
      if (st) {
        if (st.tx != null) { tx = st.tx; ty = st.ty; }
        speed = DEF_SPEED * boost * st.mult * (st.free ? 1 : 1);
        if (!st.free && nearBlocker(d)) speed = DEF_SPEED * boost * diff().rushSlow * ppRush() * pkMult(d) * st.mult;
        else if (st.free) speed = DEF_SPEED * boost * st.mult * ppRush();
      } else if (nearBlocker(d)) speed = DEF_SPEED * boost * diff().rushSlow * ppRush() * pkMult(d);
    } else if (d.role === 'LB') {
      if (G.blitz && d === defense[2]) {
        // 🔥 BLITZ — this linebacker shoots the gap and chases the QB (and gets
        // slowed if a lineman picks him up, same as the down linemen).
        tx = offense[0].s.x; ty = offense[0].s.y;
        if (nearBlocker(d)) speed = DEF_SPEED * boost * diff().rushSlow * ppRush() * pkMult(d);
      } else if (G.coverage === 'zone') {
        // Zone: sit in the short middle and jump the nearest crosser.
        const th = nearestThreatInBand(175, 358);
        tx = th ? th.s.x : (d === defense[2] ? 210 : 322);
        ty = G.losY - 55;
        speed = DEF_SPEED * boost * 0.85;
      } else {
        // Man/spy: shadow the QB in a short zone so the pocket holds; pursue
        // once the ball is thrown or handed off.
        tx = offense[0].s.x; ty = G.losY - 45;
        speed = DEF_SPEED * boost * 0.8;
      }
    } else { // DB
      if (G.coverage === 'zone') {
        // Zone: guard a deep third; slide toward the most dangerous receiver in
        // it (the one who's run the farthest upfield), else sit at your landmark.
        const z = dbZone(d);
        const th = nearestThreatInBand(z.lo, z.hi);
        tx = th ? th.s.x : z.homeX;
        ty = Math.min((th ? th.s.y : G.losY) - 26, G.losY - 92);
      } else {
        // Man: stay glued to your receiver, on the goal side (just above him).
        // 📊 SELF-SCOUTING: if you keep going back to the same man, HIS defender
        // plays him tighter — the cushion shrinks from 24px toward 17px. The
        // other two open up to pay for it, which is the way out of the read.
        const wr = offense.find(o => (o.role === 'WR' || o.role === 'RB') && o.num === d.cover);
        const cush = window.TDSelf ? TDSelf.cushion(d.cover) : 24;
        if (wr) { tx = wr.s.x; ty = wr.s.y - cush; }
        else { tx = carrier.x; ty = carrier.y; }
      }
    }

    // 🧠 BREAK ON THE BALL — the instant a pass is in the air, any defender
    // near where it's headed drives hard to that spot to knock it down or pick
    // it. A wide-open throw still sails in; a covered one gets contested.
    if (G.state === 'pass' && G.passTarget && d.role !== 'DL') {
      const toBall = Phaser.Math.Distance.Between(d.s.x, d.s.y, G.passTarget.x, G.passTarget.y);
      // Maxwell has a superstar's range — he breaks on the ball from much farther.
      const reach = (isStar ? 230 : G.difficulty === 'easy' ? 118 : G.difficulty === 'hard' ? 165 : 145) * (G.lobThrow && d.role === 'DB' && window.TDLob ? TDLob.REACH : 1);   // 🏹 the backs get to a hanging lob from further
      if (toBall < reach) {
        tx = G.passTarget.x; ty = G.passTarget.y;
        speed = DEF_SPEED * boost * (isStar ? 1.22 : G.difficulty === 'easy' ? 1.0 : 1.12);
      }
    }

    // 🧢 THE PUMP FAKE: the coverage (never the rush) flinches. It keeps its normal target and
    // just loses speed for a beat — NOT the flea flicker's bite, which sends them BACKWARD toward
    // the line and opened receivers by nine yards when it was first tried here.
    if (qbHasBall && d.role !== 'DL' && G.scene.time.now < G.fakeBiteUntil) speed *= G.fakeBiteSlow;

    // 🌀 THE BOOTLEG (bootleg.js): the down linemen bit on the fake, so for a beat they chase at half speed
    if (qbHasBall && d.role === 'DL' && G.bootleg && G.scene.time.now < G.bootDlUntil) speed *= TDBoot.DL_KEEPS;

    // 🎯 THE READ OPTION (option.js): the key defender chooses a target (the back or the quarterback) and REALLY chases it,
    // whoever then has the ball — after leaning toward one for the first third of a second (the tell)
    if (window.TDOption && G.optOn) { const o = TDOption.target(d); if (o) { tx = o.x; ty = o.y; speed = DEF_SPEED * boost * o.slow; } else speed *= TDOption.others(d); }

    // 🎣 PLAY ACTION (playaction.js): for a beat the LINEBACKERS step up toward the line to stop the run, instead of dropping into their zones
    if (qbHasBall && d.role === 'LB' && G.paStrength && G.scene.time.now < G.paUntil) {
      const s = G.paStrength;
      ty = ty * (1 - s) + (G.losY - 6) * s;
      speed *= (1 - 0.5 * s);
    }

    // 🎭 THE FAKE SPIKE (clockplay.js): the whole defense bit on the spike — for a beat they are standing there
    if (G.spikeFakeUntil && G.scene.time.now < G.spikeFakeUntil) speed *= TDClock.FAKE_KEEPS;

    // 🧱 THE SCREEN (screen.js): a defender one of the two escorts has a hand on keeps only a blocked rusher's speed
    if (window.TDScreen && TDScreen.sealed(d)) speed *= diff().rushSlow;

    // 👁 THE LOOK-OFF (lookoff.js): for a beat every back and linebacker drifts toward the receiver the quarterback is staring at
    if (window.TDLook && G.lookUntil && d.role !== 'DL' && qbHasBall) { const lt = TDLook.target(tx, ty, offense[2].s, G.scene.time.now, G.lookUntil); tx = lt.x; ty = lt.y; }

    // 🧲 THE PICK PLAY (pickplay.js): the man the crossing receivers ran into is screened for a beat
    if (window.TDPick) speed *= TDPick.slow(d, G.scene.time.now);

    // 🔀 THE DOUBLE MOVE (doublemove.js): the corner and anybody near the jabbing receiver bite on the first break
    if (G.dblUntil && d.role !== 'DL') speed *= TDDouble.slow(G.scene.time.now, G.dblUntil, Phaser.Math.Distance.Between(d.s.x, d.s.y, offense[2].s.x, offense[2].s.y));

    steer(d.s, tx, ty, speed);
  }
}

// The receiver (of yours) most threatening a zone: whoever is inside the x-band
// [loX..hiX] and has run the farthest upfield (smallest y). null = nobody there.
function nearestThreatInBand(loX, hiX) {
  let best = null, bestY = Infinity;
  for (const o of offense) {
    if (o.role !== 'WR' && o.role !== 'RB') continue;
    if (o === G.ballCarrier) continue;
    if (o.s.x < loX || o.s.x > hiX) continue;
    if (o.s.y < bestY) { bestY = o.s.y; best = o; }
  }
  return best;
}

// Which deep third a zone defender patrols — matched to who he'd cover in man
// (DB #1 = left, DB #2 = right, DB #3 = the middle).
function dbZone(d) {
  if (d.cover === 1) return { lo: 0,   hi: 205,         homeX: 120 };
  if (d.cover === 2) return { lo: 328, hi: FIELD_WIDTH, homeX: FIELD_WIDTH - 120 };
  return               { lo: 150, hi: 383,         homeX: FIELD_WIDTH / 2 };
}

// 🧱 PANCAKE (pancake.js): a rusher a lineman has flattened moves at 35% of his blocked speed for 0.7s (×1 otherwise, and ×1 with the module absent)
function pkMult(d) { return window.TDPancake ? TDPancake.mult(d, G.scene.time.now) : 1; }
function nearBlocker(d) {
  const hit = nearBlockerRaw(d);
  if (window.TDPancake) TDPancake.tick(d, hit, G.scene.time.now);   // 🧱 a block held long enough flattens him
  return hit;
}
function nearBlockerRaw(d) {
  for (const o of offense) {
    // 🛡 …and a back who stayed in to block counts as a blocker, or he would
    // slide in front of a rusher and slow nobody down.
    if (o.role !== 'OL' && !(window.TDProtect && TDProtect.blocking(o))) continue;
    if (Phaser.Math.Distance.Between(o.s.x, o.s.y, d.s.x, d.s.y) < BLOCK_DIST) return true;
  }
  return false;
}

// ============================================================
// TACKLES, TOUCHDOWNS, END OF PLAY
// ============================================================
function checkTackle() {
  if (window.TDChurn && TDChurn.pending()) return;     // 💪 the second-effort moment is open: the play has not ended yet
  const c = G.ballCarrier.s;
  // 💪 STIFF ARM: right after you shrug a guy off, you get a brief free run so
  // the same defender can't instantly re-tackle you.
  if (G.scene.time.now < G.stiffUntil) return;
  for (const d of defense) {
    if (Phaser.Math.Distance.Between(d.s.x, d.s.y, c.x, c.y) < TACKLE_DIST) {
      // 💪 STIFF ARM (shop): a chance to break the FIRST tackle of the play —
      // shove this tackler back and keep on running.
      // ⭐ a 🛡 BRUISER carrying it takes the BETTER of his trait and the gear.
      const trStiff = window.TDTraits ? TDTraits.stiffFor(offense.indexOf(G.ballCarrier)) : 0;
      // 🛡 GANG TACKLE (Round 27, pick ⑦): you can shrug off ONE man, not a pile. With a SECOND defender within 2.4 tackle-lengths at the
      // contact, the stiff arm gets no roll at all (so it uses neither its chance nor its one-per-play use). With no gear or trait the
      // stiff arm never rolled anyway, so for those players nothing here changes.
      const gangNear = window.TDGang ? TDGang.count(defense, c, TACKLE_DIST) : 1;
      const gang = window.TDGang ? TDGang.isGang(gangNear) : false;
      if (gang && !G.stiffUsed && window.TDShop && Math.max(TDShop.stiffChance(), trStiff) > 0 && !G.gangSaid) {
        G.gangSaid = true;
        sayComment('🛡 GANG TACKLE! Nobody shakes that pile.');
      }
      if (!gang && !G.stiffUsed && window.TDShop &&
          Math.random() < Math.max(TDShop.stiffChance(), trStiff)) {
        G.stiffUsed = true;
        G.stiffUntil = G.scene.time.now + 500;      // ~half a second of free running
        const ang = Math.atan2(d.s.y - c.y, d.s.x - c.x);
        d.s.x += Math.cos(ang) * 28;                // knock him off you (past tackle range)
        d.s.y += Math.sin(ang) * 28;
        if (window.TDSound) TDSound.sting('td');
        if (window.TDAchieve) TDAchieve.brokeTackle();   // 🏅 Truck Stick badge
        sayComment(pick(['💪 STIFF ARM!', 'Shrugs him off!', 'Breaks the tackle!']));
        return;
      }
      // A hard tackle sometimes knocks the ball loose = FUMBLE! 🔒 IRON GRIP
      // (shop) makes that much rarer.
      const grip = window.TDShop ? TDShop.gripFactor() : 0;
      // 🧢 …and a quarterback caught holding the ball out right after a pump fake coughs it up twice as often
      const pumpRisk = (G.ballCarrier === offense[0] && G.scene.time.now < G.fakeStripUntil) ? PUMP_STRIP : 1;
      if (Math.random() < FUMBLE_CHANCE * (1 - grip) * wxFumble() * pumpRisk * (G.jukeBad ? (G.jukeBad > 1 ? G.jukeBad : TDJuke.FUMBLE_X) : 1) * (window.TDStripSack ? TDStripSack.mult(G.scene.time.now - G.snapTime, G.ballCarrier === offense[0]) : 1)) fumble();   // 🪄 a read juke leaves the ball loose (🦘 a missed hurdle stores its own, bigger number)
      else {
        // 🧱 HEAVY — the whistle hasn't gone yet. Eight big bodies are all
        // leaning the same way, so the pile falls forward another yard and a
        // half (personnel.js decides whether this was really a pile at all).
        // ⚠️ AFTER the fumble roll and BEFORE the spot is marked: the extra
        // step is part of the tackle, so from the 2 it can still be six points.
        if (window.TDPersonnel && TDPersonnel.pushPile() && checkTouchdown()) return;
        // 💪 SECOND EFFORT (churn.js): once a quarter, wrapped up on a short run, 0.4s to drive your legs. It runs AFTER the fumble roll above.
        if (window.TDChurn && TDChurn.start({ gain: yardsFromOwnGoal(G.ballCarrier.s.y) - G.losYards, isQB: G.ballCarrier === offense[0], twoPlayer: !!G.twoPlayer, quarter: G.quarter }, function (yds) {
          if (yds > 0) {
            G.ballCarrier.s.y -= yds * PX_PER_YARD;
            sayComment('💪 SECOND EFFORT! +' + yds + (yds === 1 ? ' yard' : ' yards') + ' more!');
            if (checkTouchdown()) return;
          }
          endPlay('tackle');
        })) return;
        endPlay('tackle');
      }
      return;
    }
  }
}

// 🌦 Weather makes the ball slippery — more fumbles in rain/snow (1.0 = normal
// in clear/night). Both fumble checks below multiply their odds by this.
function wxFumble() { return window.TDWeather ? TDWeather.fumbleMult() : 1; }

// ============================================================
// 🏈 THE FUMBLE SCRAMBLE (Round 16, pick ⑥)
// ------------------------------------------------------------
// The ball pops loose. This used to be: freeze everybody for a second, then
// `Math.random() < 0.5` — your team recovers half the time, whatever you did, while you
// stood there. It was the same thing Max caught on the muffed punt and on the onside
// kick (v4.8–v4.20 each fixed one), and the last place the ball was on the grass and
// nobody could move. Now it is the same live race, in the middle of a play:
//   · the ball squirts AWAY from the man who hit him (44–80px, up to 90° either side),
//     inside the field — never into an end zone, so no recovery can be a safety or a
//     touchdown by accident;
//   · for a beat the DEFENDERS are still in the pile (0.62 / 0.50 / 0.42s by difficulty);
//   · you drive the man who fumbled it with the D-pad, and your two nearest teammates
//     pile in a beat later on their own (0.58s) — so a player who never moves still gets
//     it back now and then (a real team dives on it: most of the time right behind the
//     line, almost never twelve yards downfield), and one who goes straight for it wins;
//   · first man within RECOVER_DIST falls on it. Yours: the play ends right there
//     (a loss, a gain, a first down — wherever the ball is). Theirs: it is their ball there.
// ⚠️ IT IS NEUTRAL FOR AN AVERAGE PLAYER AND THAT IS ON PURPOSE. Turnovers are 12% of
// tackles × the old 50% = 6% a play; a recovery that a good player wins 90% of the time
// would have made the whole offense far easier. MEDIUM at a ~0.5s reaction wins about
// half — the old coin flip — and the numbers on either side are what the skill is worth.
// ⚠️ NO NEW FUMBLE SOURCES: FUMBLE_CHANCE, the dive strip and the pump-fake risk still
// decide WHETHER the ball comes out; this only changes who gets it.
// ============================================================
function fumble() {
  freezeEveryone();
  G.state = 'fumble';          // a special pause so the next play doesn't start yet
  G.fumbleLoose = true;        // 🏈 …and the recovery is a race (updateLooseBall), not a coin flip
  G.pitchLoose = false; G.onsideLoose = false; G.puntMuffed = false;   // ('loose' is shared: resolveMuff reads these)
  showBanner('FUMBLE!!!', true);
  sayComment(pick(['FUMBLE! The ball is loose!', 'It is out! Fall on it!', 'He coughs it up!']));
  if (window.TDSound) TDSound.sting('stuff');

  // The ball pops out AWAY from the man who made the hit.
  ballFollow = false;
  const c = G.ballCarrier.s;
  let hit = null, hd = Infinity;
  for (const d of defense) {
    const dd = Phaser.Math.Distance.Between(d.s.x, d.s.y, c.x, c.y);
    if (dd < hd) { hd = dd; hit = d; }
  }
  const away = hit ? Math.atan2(c.y - hit.s.y, c.x - hit.s.x) : Math.PI / 2;
  const ang = away + Phaser.Math.DegToRad(Phaser.Math.Between(-FUMBLE_SWING, FUMBLE_SWING));
  const far = Phaser.Math.Between(FUMBLE_MIN, FUMBLE_MAX);
  const bx = Phaser.Math.Clamp(c.x + Math.cos(ang) * far, 12, FIELD_WIDTH - 12);
  const by = Phaser.Math.Clamp(c.y + Math.sin(ang) * far, ENDZONE + 10, FIELD_LENGTH - ENDZONE - 10);   // on the field, both ends
  G.scene.tweens.add({ targets: ball, x: bx, y: by, duration: 480, ease: 'Bounce.Out' });

  // Let the bounce land, then everybody goes.
  G.scene.time.delayedCall(520, () => {
    if (G.state !== 'fumble' || !G.fumbleLoose) return;   // something else settled it
    startFumbleScramble();
  });
}

function startFumbleScramble() {
  const now = G.scene.time.now;
  G.state = 'loose';
  G.looseUntil = now + LOOSE_MS;
  G.looseChasers = nearestDefenders(ball.x, ball.y, LOOSE_CHASERS);
  // a friend driving the red team gets to chase too (the muff scramble leaves him frozen if he is not one of the three)
  if (G.twoPlayer && G.p2Defender && G.looseChasers.indexOf(G.p2Defender) === -1) G.looseChasers.push(G.p2Defender);
  G.looseReactAt = now + (FUMBLE_REACT[G.difficulty] || FUMBLE_REACT.medium);
  // your two nearest teammates (anybody but the man you are driving) pile in a beat after the whistle-less chaos starts
  G.looseMates = offense
    .filter(o => o !== G.ballCarrier)
    .map(o => ({ o: o, d: Phaser.Math.Distance.Between(o.s.x, o.s.y, ball.x, ball.y) }))
    .sort((a, b) => a.d - b.d).slice(0, 2).map(e => e.o);
  G.looseMateAt = now + FUMBLE_MATE_MS;
  showBanner('FALL ON IT!!!', true);
}

// The scramble is over (called from resolveMuff — 'loose' is shared). `byYou` is who actually got there.
function resolveFumbleScramble(byYou) {
  G.fumbleLoose = false; G.looseChasers = null; G.looseMates = null;
  freezeEveryone();
  if (byYou) {
    // Your team has it: the play is over RIGHT WHERE THE BALL IS (the man who fumbled it stands there for the spot and the stat book,
    // even when it was a teammate who fell on it).
    G.ballCarrier.s.setPosition(ball.x, ball.y);
    sayComment(pick(['Falls on it!', 'He gets it back!', 'Still our ball!']));
    endPlay('tackle', 'YOU RECOVERED IT!');
  } else {
    // The defense recovers — turnover! Their new drive starts right here.
    G.turnoverSpotCpu = Phaser.Math.Clamp(Math.round(100 - yardsFromOwnGoal(ball.y)), 1, 99);
    endPlay('interception', 'FUMBLE LOST!');
  }
}

function checkTouchdown() {
  if (G.ballCarrier.s.y <= ENDZONE) {
    endPlay('touchdown');
    return true;
  }
  return false;
}

// Decide what the next play is, show a banner, and pause briefly.
function endPlay(result, customMsg) {
  freezeEveryone();
  const wasPickSix = G.pickSix;     // 🏅 grab this before we clear it (for the Pick Six badge)
  G.pickSix = false;                // a pick-six return that reached the endzone is done
  G.pickRet = false;                // 🏃 …(and so is a one-player one)
  if (routeGfx) routeGfx.clear();   // the route lines vanish when the play ends

  // 🏈 TWO-POINT TRY? This snap isn't a normal down — reaching the end zone is
  // worth +2, and ANY other ending (tackle, incomplete, pick, lost fumble) means
  // no good. Either way the try is over, so settle it and hand off the ball.
  if (G.twoPtTry) { resolveTwoPoint(result); return; }

  // ⭐ Stat book: log who had the ball and how far they got (gamestats.js turns
  // this into catches / carries / yards, and picks the Player of the Game).
  const statGain = result === 'touchdown' ? 100 - G.losYards
      : result === 'incomplete' ? 0
      : Phaser.Math.Clamp(yardsFromOwnGoal(G.ballCarrier.s.y), 0, 99) - G.losYards;
  if (window.TDGameStats) TDGameStats.play(result, offense.indexOf(G.ballCarrier), statGain);
  // 🔥 THE HOT HAND (hothand.js) — the same event, asked a different question:
  // not "what are his numbers" but "is this man having a day?". It sits here so
  // that what counts as a good play is decided in exactly one place.
  if (window.TDHot) TDHot.play(result, offense.indexOf(G.ballCarrier), statGain);

  let msg, next, big = false;
  let spot = null;      // 🚩 where the ball was spotted (the Coach's Challenge reads this)

  // 🛑 SAFETY — you got tackled with the ball in your OWN end zone. That's 2
  // points for the other team, and you free-kick the ball back to them (so
  // they get the next possession — you'll be playing defense).
  if (result === 'tackle' && yardsFromOwnGoal(G.ballCarrier.s.y) <= 0) {
    G.oppScore += 2;
    if (window.TDSound) TDSound.sting('lose');
    sayComment(pick(['SAFETY!', 'Tackled in the end zone!', 'Two points, the other way!']));
    advanceClock(TIME_SCORE_PLAY);
    G.next = { los: 20, down: 1, fd: 30, fresh: true };   // free kick → they receive
    G.kickFrom = 20;                                       // 🏈 …and YOU take it, from your own 20 (fieldpos.js)
    if (window.TDDrives) TDDrives.yourPlay({ result: 'tackle', spot: 0, losYards: G.losYards, next: { fresh: true }, msg: 'SAFETY', when: driveWhen() });
    G.state = 'dead';
    G.deadUntil = G.scene.time.now + 1800;
    updateHUD();
    showBanner('SAFETY!  ' + (G.oppTeam ? G.oppTeam.abbr : 'DEF') + ' +2', true);
    return;
  }

  if (result === 'touchdown') {
    G.score += 6;
    msg = 'TOUCHDOWN!  +6';
    big = true;
    if (window.TDSound) TDSound.sting('td');   // 🎺 the touchdown fanfare!
    if (window.TDShop)  TDShop.earn(10);       // 🪙 touchdowns pay 10 coins
    if (window.TDProgress) TDProgress.addXP(12);  // 📈 …and 12 XP toward your team's next level
    if (window.TDChallenge) TDChallenge.bump('td');   // 📋 daily challenge progress
    if (window.TDAchieve) TDAchieve.td({ yds: 100 - G.losYards, pickSix: wasPickSix, trick: G.trickActive });   // 🏅 long-bomb / hat-trick / pick-six / trickster badges
    if (window.TDRecords) TDRecords.td(100 - G.losYards);   // 📖 longest-TD / most-TDs-in-a-game records
    if (window.TDFilm) TDFilm.capture({ yds: 100 - G.losYards, opp: G.oppTeam ? G.oppTeam.abbr : '', q: G.quarter, pickSix: wasPickSix, trick: G.trickActive, frames: G.replay });   // 🎬 save this TD's route to the Film Room
    if (window.TDCeleb) TDCeleb.play();   // 🕺 your player's touchdown celebration!
    if (window.TDMascot) TDMascot.cheer('td');   // 🐯 your mascot goes wild on the sideline
    // 🎉 the screen kicks, flashes gold and throws confetti where you crossed
    if (window.TDJuice && G.ballCarrier) TDJuice.touchdown(G.scene, G.ballCarrier.s.x, G.ballCarrier.s.y);
    // 🌟 the announcer calls the scorer by his nickname, if he's earned one
    if (window.TDNick) { const n = TDNick.shout(offense.indexOf(G.ballCarrier), 'td'); if (n) sayComment(n); }
    G.pendingXP = true;   // after the TD banner, kick the extra point (worth +1)
    G.replayPending = G.replay.length >= REPLAY_MIN;   // enough film? show the replay first
    next = { los: 20, down: 1, fd: 30, fresh: true };
  } else if (result === 'interception') {
    // The other team caught it! It's THEIR ball now — and that means you're
    // about to PLAY DEFENSE (fresh:true hands the drive to them).
    msg = customMsg || 'INTERCEPTED!';
    big = true;
    next = { los: 20, down: 1, fd: 30, fresh: true };
  } else {
    // 🧤 INTENTIONAL GROUNDING (throwaway.js): the ball was thrown away from INSIDE the pocket, so the
    // play is dead where it was snapped MINUS TEN yards and the down is lost — never into your own end zone.
    spot = (result === 'incomplete')
      ? (G.groundingPenalty ? Math.max(1, G.losYards - 10) : G.losYards)
      : Phaser.Math.Clamp(yardsFromOwnGoal(G.ballCarrier.s.y), 0, 99);
    G.groundingPenalty = false;

    // Announcer call-outs for how the run/tackle ended.
    if (result === 'tackle') {
      const gain = spot - G.losYards;
      // 💥 THE HIT (bighit.js) — a crunch you can hear, a camera kick and a
      // spray of turf, all scaled to how hard the tackle actually was.
      // ⚠️ THIS USED TO FIRE ONLY ON `gain <= 1`, which meant a defender could
      // run you down after a twelve-yard gain and the game said nothing at
      // all — the best-looking plays were the quietest. bighit.js grades every
      // tackle instead (hardest at BOTH ends: a sack, or a chase-down at full
      // speed; quietest in the ordinary middle).
      // Without the module this is exactly the line it always was.
      if (G.ballCarrier) {
        if (window.TDHit) {
          TDHit.tackle(G.scene, G.ballCarrier.s.x, G.ballCarrier.s.y, {
            gain: gain, sack: (G.ballCarrier === offense[0] && gain < 0),
          });
        } else if (window.TDJuice && gain <= 1) {
          TDJuice.bigHit(G.scene, G.ballCarrier.s.x, G.ballCarrier.s.y);
        }
      }
      if (G.ballCarrier === offense[0] && gain < 0) sayComment(pick(['SACKED!', 'Got him!', 'Down he goes!']));
      else if (gain >= 15) {
        // 🌟 If this guy has a nickname, the announcer uses it instead.
        const nick = window.TDNick && TDNick.shout(offense.indexOf(G.ballCarrier), 'run');
        sayComment(nick || pick(['WHAT A RUN!', "He's rolling!", 'Big gain!', 'Huge play!']));
      }
      else if (Math.random() < 0.35) sayComment(pick(['Big hit!', 'Tackled!', 'Wrapped up!']));
    }

    if (spot >= G.firstDownYards) {
      msg = 'FIRST DOWN!';
      next = { los: spot, down: 1, fd: Math.min(spot + 10, 100) };
    } else {
      const nd = G.down + 1;
      if (nd > 4) {
        msg = 'TURNOVER ON DOWNS';
        next = { los: 20, down: 1, fd: 30, fresh: true };
        // 🏈 …and they take it WHERE YOU WERE STOPPED. This never set a spot, so a failed
        // 4th down on your own 30 handed them the ball at THEIR 25 (and, with the kickoff
        // below, would have handed them a kickoff). Their yards = 100 − yours.
        G.turnoverSpotCpu = Phaser.Math.Clamp(Math.round(100 - spot), 1, 99);
      } else {
        msg = customMsg || (result === 'incomplete' ? 'INCOMPLETE' : 'TACKLE');
        next = { los: spot, down: nd, fd: G.firstDownYards };
      }
    }
  }

  // Run some game-clock off for this play (an incomplete stops the clock, so
  // less time comes off; a score/turnover is a quick whistle).
  // ⏰ HURRY-UP (hurry.js) turns 32 seconds into 16 — those 32 are the play
  // PLUS the huddle, and the no-huddle is the huddle being skipped. ⚠️ Only
  // this branch: an incomplete already stopped the clock, so there is no
  // huddle left in its 12 seconds to skip.
  // 📍 …and a runner who stepped out stops it too, but only where the real rule does (the last 2:00 of a half, overtime)
  const oobStop = result === 'tackle' && G.oobEnd && TDBounds.stopsClock(G.quarter, NUM_QUARTERS, G.clock, G.overtime);
  advanceClock(result === 'incomplete' || oobStop ? TIME_INCOMPLETE
             : (result === 'touchdown' || result === 'interception') ? TIME_SCORE_PLAY
             : (window.TDHurry ? TDHurry.runSecs(TIME_RUN_PLAY) : TIME_RUN_PLAY));

  G.next = next;
  // 📋 THE DRIVE CHART: one more play of your drive — and the end of it if the ball changed hands.
  if (window.TDDrives) TDDrives.yourPlay({ result: result, spot: spot, losYards: G.losYards, next: next, msg: msg, when: driveWhen() });
  G.state = 'dead';
  // …and going fast has to LOOK fast, or the mode is a number you're told
  // about rather than something you can feel.
  G.deadUntil = G.scene.time.now + (window.TDHurry ? TDHurry.deadMs(1600) : 1600);
  // 📏 BRING OUT THE CHAINS (chains.js). A ball stopped within 27 inches of the line to
  // gain is MEASURED: a beat of suspense, then the verdict in inches. ⚠️ The verdict is
  // the game's own rule (`next` above was decided from the same `spot`) — this only
  // makes you wait for it. Not in the no-huddle, and never over the top of a penalty
  // or a challenge that is about to park the game.
  const chain = (window.TDChains && result === 'tackle' && !(window.TDHurry && TDHurry.isOn()))
    ? TDChains.measure(spot, G.firstDownYards) : null;
  let chainOk = true;       // false the moment a PENALTY has the game: never shout a verdict over a wiped play
  if (chain) {
    G.deadUntil += TDChains.HOLD_MS;
    TDChains.hold(G.ballCarrier ? G.ballCarrier.s.y : yardsToY(spot), chain.inches + ' IN.');
    showBanner('📏 CHAINS OUT…', false);
    if (window.TDSound) TDSound.sting('stuff');
    G.scene.time.delayedCall(TDChains.HOLD_MS - 200, () => {
      if (!chainOk || G.state !== 'dead') return;      // a penalty took the play, or the game moved on
      showBanner(chain.line1 + '\n' + chain.line2 + (msg === 'TURNOVER ON DOWNS' ? '\nTURNOVER ON DOWNS' : ''), true);
      if (window.TDSound) TDSound.sting(chain.made ? 'td' : 'stuff');
    });
  } else showBanner(msg, big);

  // 🚩 COACH'S CHALLENGE — was the referee right about that one? flag.js decides
  // whether this call is close enough to be worth a flag, and if it is we park
  // the dead-ball timer while you choose. This is exactly the shape the ⚡ onside
  // kick already uses a few hundred lines up: hold the clock, ask, then let the
  // game roll on with whatever came back.
  //
  // Note it needs a timeout to throw, which is also why the ⏱️ Two-Minute Drill
  // (no timeouts at all) can never offer one — that falls out on its own.
  const call = {
    result: result, spot: spot, next: next, down: G.down,
    los: G.losYards, fd: G.firstDownYards, timeouts: G.timeouts,
  };

  // 🔥 MOMENTUM (momentum.js) — which way the game is swinging. ⚠️ It is handed
  // what HAPPENED, never the scoreboard's verdict on it: the whole point of
  // that file is that momentum is earned on the field, because a meter that
  // read the score would just make whoever is ahead better and turn every game
  // into a blowout (the warning printed on Max's chart for this pick).
  if (window.TDMomentum) TDMomentum.play({
    result: result, spot: spot, los: G.losYards, next: next, down: G.down,
    sack: (result === 'tackle' && G.ballCarrier === offense[0] && spot < G.losYards),
    my: G.score, opp: G.oppScore,
  });

  // 🟨 PENALTIES (penalty.js) — the REFEREE's yellow flag, asked FIRST.
  //
  // ⚠️ THE ORDER OF THESE TWO BLOCKS IS LOAD-BEARING. Both features park the
  // game with `G.deadUntil = MAX_SAFE_INTEGER` and both replace `G.next`, so
  // if they ever fired on the same play you would get two panels on top of
  // each other, two callbacks racing for the same variable, and a dead-ball
  // timer only one of them would release — a game frozen solid. The `return`
  // below is what makes that impossible.
  //
  // It is also just correct football: you do not argue the spot on a play that
  // a penalty has already wiped off the board.
  if (window.TDPenalty && TDPenalty.offered(call)) {
    chainOk = false;                            // 📏 the play was wiped off the board — nothing to measure
    G.deadUntil = Number.MAX_SAFE_INTEGER;     // hold here until you answer
    TDPenalty.ask(ruling => {
      if (ruling && ruling.next) G.next = ruling.next;
      G.deadUntil = G.scene.time.now + 1000;   // let the game breathe, then play on
    });
    return;
  }

  if (window.TDFlag && TDFlag.offered(call)) {
    G.deadUntil = Number.MAX_SAFE_INTEGER;     // hold here until you answer
    const askChallenge = () => TDFlag.ask(verdict => {
      if (verdict && verdict.next) G.next = verdict.next;
      if (verdict && verdict.costTimeout && G.timeouts > 0) { G.timeouts--; updateTimeoutBtn(); }
      G.deadUntil = G.scene.time.now + 1000;   // let the game breathe, then play on
    });
    // 📏 …but if the chains came out first, let them finish: the verdict ("SHORT BY 5
    // INCHES") is the thing you are being asked to challenge, so it goes first.
    if (chain) G.scene.time.delayedCall(TDChains.HOLD_MS + 600, askChallenge); else askChallenge();
  }
}

// ============================================================
// 4TH DOWN — go for it, or kick (field goal / punt)
// ------------------------------------------------------------
// When it's 4th down we pause and show two buttons. Button ① plays the
// down like normal. Button ② is a FIELD GOAL when you're close enough,
// or a PUNT when you're too far. The kick itself is the KickGame screen.
// ============================================================
function showFourthDownChoice() {
  const panel  = document.getElementById('fourth-down');
  const goBtn   = document.getElementById('btn-go');
  const kickBtn = document.getElementById('btn-kick');
  if (goBtn)   goBtn.textContent = '① PLAY 4TH DOWN';
  if (kickBtn) {
    kickBtn.textContent = inFieldGoalRange()
      ? '② FIELD GOAL · ' + Math.round(fieldGoalDistance()) + ' yd'
      : '② PUNT';
  }
  // 🐢 THE QB SNEAK (sneak.js): on the panel only when the last yard is all that is left
  const sn4 = document.getElementById('btn-sneak4');
  if (sn4) sn4.style.display = (window.TDSneak && TDSneak.available(G.losYards, G.firstDownYards)) ? '' : 'none';
  // 🛑 INTENTIONAL SAFETY (safety.js): only on the rare 4th down where giving up 2 is the smart call
  const sfBtn = document.getElementById('btn-safety');
  if (sfBtn) sfBtn.style.display = (window.TDSafety && TDSafety.offered({
    spot: Math.round(G.losYards), quarter: G.quarter, numQuarters: NUM_QUARTERS, clock: G.clock, my: G.score, opp: G.oppScore })) ? '' : 'none';
  // 🎭 SPECIAL TEAMS TRICKS: the fake shows up while you've still got one left.
  const fakeBtn = document.getElementById('btn-fake');
  if (fakeBtn) {
    const can = window.TDSpecial && TDSpecial.canFake();
    fakeBtn.style.display = can ? '' : 'none';
    if (can) fakeBtn.textContent = TDSpecial.fakeLabel(inFieldGoalRange()) +
      ' · ' + TDSpecial.fakesRemaining() + ' left';
  }
  // 🧮 FOURTH-DOWN HELPER (fourth.js) — the coach's read on this exact spot.
  // Everything it thinks with is already known right here, so this is the one
  // place that has to hand it over. It highlights a button; it never presses
  // one. Without the module the panel is exactly what it always was.
  if (window.TDFourth) TDFourth.show({
    togo:    Math.max(0, Math.round(G.firstDownYards - G.losYards)),
    spot:    Math.round(G.losYards),
    fgDist:  Math.round(fieldGoalDistance()),
    inRange: inFieldGoalRange(),
    quarter: G.quarter,
    clock:   G.clock,
    my:      G.score,
    opp:     G.oppScore,
    last:    G.quarter >= NUM_QUARTERS,
  });
  if (panel) panel.style.display = 'flex';
}

// ⚠️ Shut every "at the line" overlay. Called whenever the ball changes hands.
// Any future pre-snap panel belongs on this list — the rule is that a choice you
// make before a snap must never still be on screen after the possession ends.
function closePreSnapPanels() {
  try { if (window.TDAudible && TDAudible.close) TDAudible.close(); } catch (e) {}
  try { if (window.TDPowerup && TDPowerup.close) TDPowerup.close(); } catch (e) {}
  hideFourthDownChoice();
}

function hideFourthDownChoice() {
  const panel = document.getElementById('fourth-down');
  if (panel) panel.style.display = 'none';
  if (window.TDFourth) TDFourth.clear();     // 🧮 drop the recommendation with it
}

// The player picked an option ('play' or 'kick').
function chooseFourthDown(which) {
  if (G.state !== 'decision') return;   // ignore stray taps
  hideFourthDownChoice();
  if (which === 'play') { G.state = 'presnap'; updateHailBtn(); return; }   // 🙏 going for it on the last snap: now the prayer is on the table
  // 🎭 FAKE PUNT / FAKE FIELD GOAL: it's a normal down, but the defense is about
  // to sell out for the block — the snap (below) hands them the fake.
  if (which === 'fake') {
    if (!(window.TDSpecial && TDSpecial.canFake())) { G.state = 'presnap'; return; }
    TDSpecial.useFake();
    G.fakeKick = true;
    G.state = 'presnap';
    sayComment(pick(['🎭 Lining up to kick…', '🎭 Kick team out there…', '🎭 Sending out the kick team…']));
    return;
  }
  if (which === 'safety') { takeIntentionalSafety(); return; }   // 🛑
  startKick(inFieldGoalRange() ? 'fg' : 'punt');
}

// 🛑 INTENTIONAL SAFETY (safety.js): the SAME ending as being tackled in your own end zone (see endPlay's safety branch): +2 to them, a free
// kick from your own 20 that gives them the ball. Re-checks the offer, so a stray tap can never give away points when it was not a smart call.
function takeIntentionalSafety() {
  if (!(window.TDSafety && TDSafety.offered({ spot: Math.round(G.losYards), quarter: G.quarter, numQuarters: NUM_QUARTERS, clock: G.clock, my: G.score, opp: G.oppScore }))) { G.state = 'presnap'; return; }
  G.oppScore += 2;
  if (window.TDSound) TDSound.sting('lose');
  sayComment('🛑 You take the safety on purpose. Two points to burn the clock.');
  advanceClock(TIME_SCORE_PLAY);
  G.next = { los: 20, down: 1, fd: 30, fresh: true };   // free kick → they receive
  G.kickFrom = 20;
  if (window.TDDrives) TDDrives.yourPlay({ result: 'tackle', spot: 0, losYards: G.losYards, next: { fresh: true }, msg: 'SAFETY (on purpose)', when: driveWhen() });
  G.state = 'dead';
  G.deadUntil = G.scene.time.now + 1800;
  updateHUD();
  showBanner('SAFETY!  ' + (G.oppTeam ? G.oppTeam.abbr : 'DEF') + ' +2', true);
}

// Hand off to the KickGame screen (drawn on top of the field).
function startKick(mode) {
  G.state = 'kick';
  G.kickKind = mode;   // 'fg' or 'punt' — an extra point comes through startExtraPoint()
  G.kickDist = fieldGoalDistance();   // 🏅 remember how far, for the Long Range badge
  document.body.classList.add('kicking');   // hide the football buttons
  G.scene.cameras.main.stopFollow();
  KickGame.enter(G.scene, {
    mode,
    distance: fieldGoalDistance(),
    losYards: G.losYards,           // 🦶 the punt's power bar marks where the goal line is
    rushMs: diff().kickRush,        // 🏃 how long before the rusher can block it
    onDone: onKickDone,
  });
}

// After a touchdown: a short, easy extra-point kick worth +1. It's just a
// field goal from a fixed close spot — same KickGame, so nothing new to learn.
function startExtraPoint() {
  G.pendingXP = false;
  G.state = 'kick';
  G.kickKind = 'xp';
  document.body.classList.add('kicking');   // hide the football buttons
  G.scene.cameras.main.stopFollow();
  KickGame.enter(G.scene, {
    mode: 'fg',
    distance: diff().xpDist,   // farther on higher difficulty
    points: 1,            // a made extra point is worth 1, not 3
    rushMs: diff().kickRush,   // 🏃 the rush can block an extra point too
    onDone: onKickDone,
  });
}

// The kick finished — score it, then start a fresh drive.
function onKickDone(result) {
  document.body.classList.remove('kicking');  // bring the football buttons back
  if (window.TDKicker) TDKicker.record(result, G.kickKind, G.kickDist);   // 🦵 his record + growth
  if (window.TDDrives) TDDrives.yourKick(G.kickKind === 'xp' ? 'xp' : result.mode === 'punt' ? 'punt' : 'fg', !!result.made, result.outcome === 'blocked');   // 📋 how the drive ended
  let msg;
  if (result.outcome === 'blocked') {
    // 🏃 The rusher got home — the kicker was tackled and the ball is lost.
    // (KickGame already played the "bum bum bum" the moment it happened.)
    msg = (G.kickKind === 'xp') ? '🚫 BLOCKED — NO POINT!'
        : (result.mode === 'punt') ? '🚫 PUNT BLOCKED — LOST IT!'
        : '🚫 KICK BLOCKED — LOST IT!';
  } else if (G.kickKind === 'xp' && result.made) {
    G.score += 1;
    msg = 'EXTRA POINT!  +1';
    if (window.TDSound) TDSound.sting('td');
    if (window.TDShop)  TDShop.earn(2);        // 🪙 extra points pay 2 coins
    if (window.TDProgress) TDProgress.addXP(3);   // 📈 +3 XP
  } else if (G.kickKind === 'xp') {
    msg = (result.outcome === 'short') ? 'NO GOOD — SHORT!' : 'NO GOOD — WIDE!';
  } else if (result.mode === 'fg' && result.made) {
    G.score += 3;
    msg = 'FIELD GOAL!  +3';
    if (window.TDSound) TDSound.sting('td');
    if (window.TDShop)  TDShop.earn(5);        // 🪙 field goals pay 5 coins
    if (window.TDProgress) TDProgress.addXP(6);   // 📈 +6 XP
    if (window.TDChallenge) TDChallenge.bump('fg');   // 📋 daily challenge progress
    if (window.TDAchieve) TDAchieve.fg(G.kickDist);   // 🏅 Long Range badge if it was a long one
    if (window.TDRecords) TDRecords.fg(G.kickDist);   // 📖 Longest FG record
    if (window.TDGameStats) TDGameStats.noteFG(G.kickDist);   // ⭐ stat book: a made field goal
  } else if (result.mode === 'fg') {
    msg = (result.outcome === 'short') ? 'NO GOOD — SHORT!' : 'NO GOOD — WIDE!';
  } else {
    msg = 'PUNT — ' + result.puntYards + ' YDS';
  }
  // 🦶 PUNTS THAT MATTER (fieldpos.js). The kick decides where THEY start: a punt
  // lands `puntYards` past the line (touchback / fair catch / a return), a blocked
  // kick is theirs where it was kicked, a missed field goal is theirs where it was
  // taken but never inside their 20. Before v4.24 every one of these handed them
  // the ball at their own 25, so a 20-yard shank and a 70-yard bomb were the same
  // punt. ⚠️ Not the extra point — that is followed by a kickoff, not a spot.
  if (window.TDFieldPos && G.kickKind !== 'xp') {
    let fp = null;
    if (result.outcome === 'blocked')       fp = TDFieldPos.afterBlock(G.losYards);
    else if (result.mode === 'punt')        fp = TDFieldPos.afterPunt(G.losYards, result.puntYards);
    else if (result.mode === 'fg' && !result.made) fp = TDFieldPos.afterMiss(G.losYards);
    if (fp) {
      G.turnoverSpotCpu = fp.spot;
      if (result.mode === 'punt' && result.outcome !== 'blocked') {
        msg += '\n' + (fp.kind === 'touchback' ? 'TOUCHBACK' : fp.kind === 'fair' ? 'FAIR CATCH' : fp.kind === 'downed' ? 'DOWNED · NO RETURN' : 'RETURNED ' + fp.ret) +
               ' · THEIR ' + fp.spot;
      }
    }
  }
  // A kick (or missed kick) ends your possession — the ball goes to the OTHER
  // team next (startNextPlay sees fresh:true and runs their drive). Run a little
  // clock off for the kick play — EXCEPT an extra point: in real football the
  // try after a touchdown is UNTIMED, so it never burns clock (a TD as time
  // expires still gets its extra point, just like on TV).
  if (G.kickKind !== 'xp') advanceClock(TIME_KICK_PLAY);
  G.next = { los: 20, down: 1, fd: 30, fresh: true };
  G.state = 'dead';
  G.deadUntil = G.scene.time.now + 1600;
  showBanner(msg, true);

  // ⚡ ONSIDE KICK — you just SCORED, so instead of handing the ball straight
  // over you may gamble on stealing it right back. We park the dead-ball timer
  // while the panel is up, then let the game roll on with whatever you chose.
  const justScored = (G.kickKind === 'xp' && result.made) || (result.mode === 'fg' && result.made);
  if (justScored && window.TDSpecial &&
      TDSpecial.onsideOffered(G.score, G.oppScore, G.quarter, { clock: G.clock, quarters: NUM_QUARTERS, overtime: G.overtime })) {
    G.deadUntil = Number.MAX_SAFE_INTEGER;      // hold here until you answer
    TDSpecial.askOnside(choice => {
      if (choice === 'onside' && offense && offense[0]) {
        // ⚡ THE ONSIDE SCRAMBLE (v4.20): the ball is genuinely loose and YOU go
        // get it. The dead-ball timer stays parked until it is settled.
        startOnsideScramble();
        return;
      }
      if (choice === 'onside') {
        if (TDSpecial.rollOnside()) {           // 🎉 you got it back!
          G.next = { los: TDSpecial.winSpot(), down: 1, fd: Math.min(TDSpecial.winSpot() + 10, 100) };
          if (window.TDSound) TDSound.sting('td');
          TDSpecial.onsideFlash(true);
        } else {                                 // they fell on it near midfield
          G.turnoverSpotCpu = TDSpecial.loseSpot();
          TDSpecial.onsideFlash(false);
        }
      }
      G.deadUntil = G.scene.time.now + 900;      // let the game breathe, then play on
    });
  }
}

// ============================================================
// ⚡ THE ONSIDE SCRAMBLE
// ------------------------------------------------------------
// This used to be `Math.random() < 0.22` while everybody stood still — the muffed
// punt all over again, and v4.8/v4.9 had to be spent turning THAT into a real race.
// Now the squib is kicked, lands ~12 yards out, and SQUIRTS in a random direction
// (any of the 360°: sometimes toward their hands team, sometimes back at yours,
// which is what a real onside bounce is). Then it is the 'loose' scramble: you
// drive your man with the D-pad, their three nearest men run at the ball, first
// there falls on it. The geometry is fixed by a 6000-trial simulation:
//   • a player who goes straight for it wins ≈ 31%  (the real rate is ~1 in 4)
//   • a player who stands still wins ≈ 0.5%         (v4.9's rule: never a free win)
// ⚠️ THE NUMBERS BELOW ARE THAT SIMULATION — change them together or not at all.
// ============================================================
const ONSIDE_MY_BACK = 90;     // px — your man starts this far behind where it lands
const ONSIDE_UP_X = 45, ONSIDE_UP_Y = 30;   // their up men, relative to the landing
const ONSIDE_REACT_MS = 350;   // their hands team needs a beat to read the bounce
const ONSIDE_SQ_MIN = 30, ONSIDE_SQ_MAX = 70;   // how far it squirts after landing
function startOnsideScramble() {
  freezeEveryone();
  G.state = 'fumble';          // frozen while the kick is in the air
  G.onsideLoose = true; G.pitchLoose = false; G.puntMuffed = false; G.fumbleLoose = false;
  document.body.classList.remove('kicking');
  // Only your hands man is on the field of yours (the kickoff's trick: hide the rest).
  for (let i = 1; i < offense.length; i++) {
    offense[i].s.setVisible(false); if (offense[i].label) offense[i].label.setVisible(false);
  }
  if (offense[0].label) offense[0].label.setVisible(false);
  if (referee) referee.setVisible(false);
  for (const d of defense) if (d.label) d.label.setVisible(false);

  const kx = FIELD_WIDTH / 2, ky = yardsToY(35);               // the tee, your own 35
  const lx = Phaser.Math.Clamp(kx + Phaser.Math.Between(-60, 60), 80, FIELD_WIDTH - 80);
  const ly = ky - Phaser.Math.Between(110, 130);               // 11–13 yards out
  const ang = Math.random() * Math.PI * 2;                     // ANY direction
  const far = Phaser.Math.Between(ONSIDE_SQ_MIN, ONSIDE_SQ_MAX);
  const fx = Phaser.Math.Clamp(lx + Math.cos(ang) * far, 20, FIELD_WIDTH - 20);
  const fy = Math.max(ENDZONE + 30, ly + Math.sin(ang) * far);

  place(offense[0], lx + Phaser.Math.Between(-25, 25), ly + ONSIDE_MY_BACK);
  offense[0].s.setVisible(true);
  G.ballCarrier = offense[0];
  // Their three up men wait where it will land; the other four are deeper.
  const up = [[-ONSIDE_UP_X, -ONSIDE_UP_Y], [0, -ONSIDE_UP_Y - 15], [ONSIDE_UP_X, -ONSIDE_UP_Y]];
  for (let i = 0; i < defense.length; i++) {
    const o = i < 3 ? up[i] : [(i - 4.5) * 80, -140 - (i % 2) * 40];
    place(defense[i], Phaser.Math.Clamp(lx + o[0] + Phaser.Math.Between(-15, 15), 20, FIELD_WIDTH - 20),
                      ly + o[1] + Phaser.Math.Between(-12, 12));
    defense[i].s.setVisible(true);
  }
  ballFollow = false;
  ball.setPosition(kx, ky).setVisible(true);
  G.scene.cameras.main.startFollow(offense[0].s, true, 0.12, 0.12);
  showBanner('ONSIDE KICK!', true);
  sayComment(pick(['Onside kick!', "Here it comes — it's an onside kick!", 'Surprise onside!']));
  if (window.TDSound) TDSound.sting('stuff');
  G.scene.tweens.add({ targets: ball, x: lx, y: ly, duration: 520, ease: 'Sine.Out' });
  G.scene.tweens.add({ targets: ball, x: fx, y: fy, duration: 520, delay: 520, ease: 'Bounce.Out' });
  G.scene.time.delayedCall(1100, () => {
    if (G.state !== 'fumble' || !G.onsideLoose) return;
    G.state = 'loose';
    G.looseUntil = G.scene.time.now + LOOSE_MS;
    G.looseReactAt = G.scene.time.now + ONSIDE_REACT_MS;
    G.looseChasers = nearestDefenders(ball.x, ball.y, LOOSE_CHASERS);
    showBanner('GO GET IT!!!', true);
  });
}
// The scramble is over: it sets where the NEXT possession starts, exactly the
// way the old coin flip did — only now it is where the ball really ended up.
function resolveOnside(byYou) {
  const theirs = G.cpuOnside; G.cpuOnside = false;     // 🙌 THEY kicked this one (handsteam.js)
  G.onsideLoose = false; G.looseChasers = null;
  freezeEveryone();
  if (theirs) advanceClock(TIME_KICKOFF);              // …a kickoff takes a few seconds (yours was charged with your kick)
  const y = Phaser.Math.Clamp(Math.round(yardsFromOwnGoal(ball.y)), 1, 99);
  if (byYou) {
    G.next = { los: y, down: 1, fd: Math.min(y + 10, 100) };
    if (window.TDSound) TDSound.sting('td');
  } else {
    G.next = { los: 20, down: 1, fd: 30, fresh: true };
    G.turnoverSpotCpu = Phaser.Math.Clamp(100 - y, 1, 99);
  }
  if (window.TDSpecial) TDSpecial.onsideFlash(byYou, theirs);
  G.state = 'dead';
  G.deadUntil = G.scene.time.now + 1100;
}

// ============================================================
// 🙌 THE HANDS TEAM (handsteam.js) — THE COMPUTER'S ONSIDE KICK, with you on the receiving end
// ------------------------------------------------------------
// The mirror of startOnsideScramble(): the same 'loose' race (`G.onsideLoose` makes resolveMuff() call resolveOnside()), only now
// THEY kick it and your hands man is the one racing their three nearest men to the ball. ⚠️ `takeYourBall()` asks `handsContext()`
// instead of starting a kickoff, so it is only ever after THEIR score, in the last period, while they are still a score behind.
// ============================================================
function handsContext() {
  return { quarter: G.quarter, quarters: NUM_QUARTERS, clock: G.clock, my: G.oppScore, opp: G.score, overtime: G.overtime };
}
function startCpuOnside() {
  const L = TDHands.layout(yardsToY(65));              // the tee is THEIR own 35 = 65 yards from MY goal, and the ball comes down toward it
  freezeEveryone();
  G.state = 'fumble';                                  // frozen while the kick is in the air
  G.onsideLoose = true; G.cpuOnside = true; G.pitchLoose = false; G.puntMuffed = false; G.fumbleLoose = false;
  document.body.classList.remove('kicking');
  // Only your hands man is on the field of yours (the kickoff's trick: hide the rest).
  for (let i = 1; i < offense.length; i++) {
    offense[i].s.setVisible(false); if (offense[i].label) offense[i].label.setVisible(false);
  }
  if (offense[0].label) offense[0].label.setVisible(false);
  if (referee) referee.setVisible(false);
  for (const d of defense) if (d.label) d.label.setVisible(false);
  place(offense[0], L.mine.x, L.mine.y);
  offense[0].s.setVisible(true);
  G.ballCarrier = offense[0];
  for (let i = 0; i < defense.length; i++) { place(defense[i], L.line[i].x, L.line[i].y); defense[i].s.setVisible(true); }
  ballFollow = false;
  ball.setPosition(L.tee.x, L.tee.y).setVisible(true);
  G.scene.cameras.main.startFollow(offense[0].s, true, 0.12, 0.12);
  showBanner('ONSIDE KICK!', true);
  sayComment(pick(['They are kicking it onside!', 'Onside kick — here it comes!', 'Surprise! An onside kick!']));
  if (window.TDSound) TDSound.sting('stuff');
  G.scene.tweens.add({ targets: ball, x: L.land.x, y: L.land.y, duration: 520, ease: 'Sine.Out' });
  G.scene.tweens.add({ targets: ball, x: L.rest.x, y: L.rest.y, duration: 520, delay: 520, ease: 'Bounce.Out' });
  G.scene.time.delayedCall(1100, () => {
    if (G.state !== 'fumble' || !G.onsideLoose || !G.cpuOnside) return;      // the game moved on
    G.state = 'loose';
    G.looseUntil = G.scene.time.now + LOOSE_MS;
    G.looseReactAt = G.scene.time.now + TDHands.REACT_MS;
    G.looseChasers = nearestDefenders(ball.x, ball.y, LOOSE_CHASERS);
    showBanner('GO GET IT!!!', true);
  });
  updateHUD();
}

// ============================================================
// 🏈 THE TRY — after a touchdown: kick the extra point (+1) or go for TWO (+2)
// ------------------------------------------------------------
// Real football gives you a choice after every TD: the safe 1-point kick, or a
// gutsy play from close range worth 2. We pause and show two buttons; ① kicks
// (the same easy KickGame), ② snaps ONE play from the 2-yard line — reach the
// end zone and it's +2, come up short and it's nothing.
// ============================================================
function showPATChoice() {
  G.pendingXP = false;                 // the choice replaces the old auto-kick
  G.celebBig = false; updateCelebBtn(); // 🕺 GO BIG is OFF each time
  G.twoPtTry = false;
  G.state = 'patdecision';
  // 🎯 THE TWO-POINT CHART (twopoint.js) — what a real coach's card says about
  // THIS score, and why. Advice only: it highlights a button, never presses
  // one. ⚠️ The score already includes the touchdown by the time we get here,
  // which is exactly the number the chart is keyed on.
  if (window.TDTwo) TDTwo.show({ diff: G.score - G.oppScore, quarter: G.quarter,
    clock: G.clock, quarters: NUM_QUARTERS });
  const panel = document.getElementById('pat-choice');
  if (panel) panel.style.display = 'flex';
}

// The player (or the ① / ② keys) picked how to take the try.
function choosePAT(which) {
  if (G.state !== 'patdecision') return;   // ignore stray taps
  const panel = document.getElementById('pat-choice');
  if (panel) panel.style.display = 'none';
  if (window.TDTwo) TDTwo.clear();   // 🎯 wipe the chart's advice with the panel
  // 🕺 EXCESSIVE CELEBRATION (celebbig.js): a BIG one fires up the crowd… and one time in eight the officials flag it
  if (G.celebBig && window.TDCelebBig) {
    G.celebBig = false;
    if (window.TDShop) TDShop.earn(TDCelebBig.COINS);
    if (window.TDProgress) TDProgress.addXP(TDCelebBig.XP);
    if (window.TDMomentum && TDMomentum.bump) TDMomentum.bump(TDCelebBig.MOMENTUM);
    if (TDCelebBig.flagged(Math.random())) { G.kickFrom = 20; G.celebFlagged = true; }     // 🟨 …kick off from the 20, not the 35
    else sayComment(pick(['The crowd goes WILD!', 'What a celebration!', 'The stadium is shaking!']));
  }
  if (which === 'kick') startExtraPoint();
  else                  startTwoPointTry();
}

// 🕺 the ③ GO BIG row on the touchdown panel (celebbig.js)
function updateCelebBtn() {
  const b = document.getElementById('btn-celeb'); if (!b) return;
  b.style.display = window.TDCelebBig ? '' : 'none';
  b.classList.toggle('on', !!G.celebBig);
  b.textContent = G.celebBig ? '③ 🕺 GO BIG: ON · 12% FLAG' : '③ 🕺 GO BIG? · +15 🪙 · 12% FLAG';
}

// GO FOR 2: line up one real play from the 2-yard line. No downs, no clock —
// score a touchdown here and it counts 2; anything else and the try fails.
function startTwoPointTry() {
  G.twoPtTry = true;
  document.body.classList.remove('kicking');   // make sure the football buttons are back
  sayComment(pick(['Going for TWO!', 'No kick — they want two!', 'Gutsy call — going for it!']));
  // los 98 = the 2-yard line; fd 100 so it can never be a "first down", only a score.
  setupPlay({ los: 98, down: 1, fd: 100 });
}

// Settle a two-point try (called from endPlay when G.twoPtTry is on).
function resolveTwoPoint(result) {
  G.twoPtTry = false;
  let msg;
  if (result === 'touchdown') {
    G.score += 2;
    msg = 'TWO-POINT CONVERSION!  +2';
    if (window.TDDrives) TDDrives.addPts('you', 2);   // 📋 the try rides on the touchdown drive
    if (window.TDSound) TDSound.sting('td');
    if (window.TDShop)  TDShop.earn(4);           // a 2-pt play pays a touch more than a kick
    if (window.TDProgress) TDProgress.addXP(5);   // 📈 +5 XP
    // 🎉 A gutsy two-pointer deserves a party — a burst of confetti + a floating
    // shout (reuses the shop's celebrate; it respects "reduce motion" on its own).
    if (window.TDShop && TDShop.celebrate) TDShop.celebrate(null, '🎉', 'TWO POINTS!  +2');
    if (window.TDAchieve) TDAchieve.twoPoint();   // 🏅 Two & Through badge
  } else {
    // 🥁 The defense stuffed your two-point try — a dramatic "bum bum bum".
    if (window.TDSound) TDSound.sting('stuff');
    msg = (result === 'interception') ? 'PICKED OFF — NO GOOD!'
        : (result === 'incomplete')   ? 'INCOMPLETE — NO GOOD!'
        :                               'STUFFED — NO GOOD!';
  }
  // The try is untimed (no clock comes off), then the ball goes to the other
  // team on a kickoff — exactly like after an extra point.
  G.next = { los: 20, down: 1, fd: 30, fresh: true };
  G.state = 'dead';
  G.deadUntil = G.scene.time.now + 1600;
  updateHUD();
  showBanner(msg, true);
}

// ============================================================
// THE GAME CLOCK — 4 quarters, then a winner
// ============================================================
// Take some game-clock off the current quarter. We DON'T end the quarter here
// mid-flow; the dead-ball boundary handlers (startNextPlay + the CPU drive)
// notice the clock hit 0 and roll it over cleanly.
function advanceClock(sec) {
  if (G.gameOver) return;
  if (G.clockStopped) { G.clockStopped = false; return; }   // ⏱ a timeout froze the clock this play
  G.clock = Math.max(0, G.clock - sec);
}

// ⏱ Call a timeout — it stops the game clock for the very next play (so it
// doesn't burn any time). You get 3 per half, just like real football.
function callTimeout() {
  // Works whenever the ball's in play (your drive OR while you're on defense) —
  // that's when stopping the clock actually matters late in a game.
  const canCall = ['presnap', 'live', 'dead', 'dpresnap', 'dlive', 'ddead'].includes(G.state);
  if (!canCall || G.timeouts <= 0 || G.gameOver || G.clockStopped) return;
  G.timeouts--;
  G.clockStopped = true;
  updateHailBtn();   // 🙏 a stopped clock means this snap is NOT the last one
  sayComment('Timeout! The clock stops.');
  showBanner('⏱ TIMEOUT  ·  ' + G.timeouts + ' left', false);
  // ⏳ …and it buys you a brand-new play clock, which is the REAL reason coaches
  // burn one at the line. Called here rather than inside playclock.js so the
  // rule lives where the timeout is spent (playclock.js ignores it unless a
  // clock is actually running, so calling it mid-play is harmless).
  if (window.TDPlayClock) TDPlayClock.reset();
  // 😮‍💨 …and your team gets its breath back, which is the OTHER real reason a
  // coach burns one (src/gastank.js). Same argument as the play clock above:
  // the rule lives where the timeout is spent.
  if (window.TDGas) TDGas.timeout();
  updateTimeoutBtn();
}

// Keep the on-screen TIMEOUT button showing how many you have left (and gray
// it out when you're out, or when it isn't your clock to stop).
function updateTimeoutBtn() {
  const b = document.getElementById('btn-timeout');
  if (!b) return;
  b.innerHTML = '⏱<small>' + G.timeouts + '</small>';
  b.classList.toggle('off', G.timeouts <= 0);
}

// ⏱️ SPIKE IT / KNEEL IT (clockplay.js) — a play whose whole point is the clock.
// clockplay.js decided WHICH play and what it costs; this just performs it.
// Both are ordinary dead-ball endings, so everything downstream (the quarter
// roll-over, the 4th-down panel, the CPU getting the ball) already works — this
// sets G.next exactly the way endPlay does and lets the machinery take over.
//
// ⚠️ IT DOES NOT GO THROUGH endPlay. A spike is not an incomplete pass and a
// kneel is not a tackle: there is no ball carrier to measure, no receiver stat
// to log, nothing for the Coach's Challenge to review and nobody to celebrate.
// Routing it through endPlay would have quietly filed a fake catch in the box
// score and offered you a flag on a play the referee never had to judge.
function runClockPlay(play) {
  if (!play || G.state !== 'presnap' || G.gameOver) return;

  // ⚠️ A KNEEL LOSES A YARD — BUT NEVER INTO YOUR OWN END ZONE. Backing over
  // your own goal line is a SAFETY, two points for them, and "I pressed the
  // win-the-game button and lost 2 points" is the worst surprise this game
  // could hand a nine-year-old. Real teams don't kneel on their own 1 either.
  const spot = Math.max(1, Math.min(99, G.losYards + (play.yards || 0)));

  const nd = G.down + 1;   // a clock play always costs you the down
  G.next = (nd > 4)
    ? { los: 20, down: 1, fd: 30, fresh: true }              // (can't happen: 4th down is never offered)
    : { los: spot, down: nd, fd: G.firstDownYards };

  // The clock. A spike stops it: 6 seconds instead of the 32 an ordinary play
  // burns. A kneel feeds it: 42, MORE than a normal play, because the offence
  // stands there and runs the play clock down first.
  advanceClock(play.secs);

  if (play.kind === 'kneel') {
    sayComment(pick(['Takes a knee!', 'Victory formation!', 'He kneels it down.']));
    showBanner('🧎 KNEEL  ·  CLOCK RUNNING', false);
  } else {
    sayComment(pick(['Spikes it! Clock stopped.', 'He throws it down — clock stops!', 'Spiked!']));
    showBanner('🏈 SPIKE  ·  CLOCK STOPPED', false);
  }

  freezeEveryone();
  if (window.TDPlayClock) TDPlayClock.stop();   // ⏳ the down is over — no clock to beat
  G.state = 'dead';
  G.deadUntil = G.scene.time.now + 1100;   // a shorter beat than a real play: nothing happened
  updateHUD();
}

// 🎭 THE FAKE SPIKE (clockplay.js, Round 20 pick ⑦): line up to spike, then SNAP it and throw. A real play, a real gamble.
function fakeSpike() {
  if (!window.TDClock || !TDClock.fakeOffered() || G.state !== 'presnap' || G.gameOver) return;
  const bought = Math.random() < TDClock.fakeBuy(G.fakeUses || 0);
  G.fakeUses = (G.fakeUses || 0) + 1;
  TDClock.hide();
  const fb = document.getElementById('btn-fakespike'); if (fb) fb.style.display = 'none';
  snap(G.scene.time.now);
  if (bought) {
    G.spikeFakeUntil = G.scene.time.now + TDClock.FAKE_MS;
    sayComment('🎭 FAKE SPIKE! Nobody is covering anybody!'); showBanner('🎭 FAKE SPIKE!', false);
  } else sayComment('🎭 They saw it coming — it is a live play!');
}

// ⏳ A FOUL BEFORE THE SNAP (playclock.js) — DELAY OF GAME or a FALSE START.
// playclock.js has already worked out which one it is and exactly where the
// ball ends up (five yards back, half the distance honoured, same down); this
// just performs it, the same way runClockPlay performs a spike.
//
// ⚠️ IT DOES NOT TOUCH THE GAME CLOCK. Nothing was played — no huddle, no
// snap, no tackle — so there is no time to charge anyone for. That also means
// `startNextPlay` will find G.clock unchanged and roll nothing over, which is
// why this can safely hand the ball straight back to the ordinary dead-ball
// machinery instead of needing a path of its own.
//
// ⚠️ AND THE DOWN DOES NOT ADVANCE. Both of these fouls replay the down, which
// is the real rule and also the reason this penalty can never take the ball
// away from you however many times it happens.
function presnapFoul(foul) {
  if (!foul || G.gameOver) return;
  sayComment(foul.shout);
  showBanner('🟨 ' + foul.name + '  ·  ' + (foul.good ? '+' : '-') + foul.yards, false);   // 🗣 foul.good = a flag on THEM (hardcount.js)
  if (window.TDSound) TDSound.sting(foul.good ? 'coin' : 'lose');
  freezeEveryone();
  G.next = foul.next;
  G.state = 'dead';
  G.deadUntil = G.scene.time.now + 1700;   // long enough to read the flag
  updateHUD();
}

// Called at a dead-ball boundary AFTER the clock's been charged. Rolls into
// the next quarter and reports what kind of stop is due:
//   'continue' — clock still running (or overtime just began), play on
//   'qbreak'   — a quarter just ended (Q1 or Q3) → show the break screen
//   'halftime' — the 2nd quarter ended → show the HALFTIME screen
//   'gameover' — time's up and someone is ahead → final whistle
function tickPeriodAtBoundary() {
  // 🕑 THE TWO-MINUTE WARNING (twomin.js): at 2:00 of the 2nd and 4th quarters the clock STOPS AT 2:00 (a play that carried it
  // past gives the seconds back), both teams catch their breath and the play clock resets. Once a half. Not a timeout.
  if (window.TDTwoMin && !G.drillGame && TDTwoMin.due(G.quarter, NUM_QUARTERS, G.clock, G.overtime, G.twoMinDone)) {
    (G.twoMinDone = G.twoMinDone || {})[G.quarter] = true;
    G.clock = TDTwoMin.AT;
    G.clockStopped = false;
    showBanner('🕑 TWO-MINUTE WARNING', true);
    sayComment(pick(['Two-minute warning!', 'The clock stops at two minutes.', 'Two minutes left — time to catch a breath.']));
    if (window.TDGas && TDGas.timeout) TDGas.timeout();
    if (window.TDPlayClock) TDPlayClock.reset();
    if (window.TDSound) TDSound.sting('coin');
  }
  if (G.clock > 0) return 'continue';
  // ⏱️ TWO-MINUTE DRILL: there is no next quarter and no overtime. When this
  // clock hits zero the drill is over, however the score happens to look.
  if (G.drillGame) return 'gameover';
  // Time expired in this period.
  if (!G.overtime && G.quarter < NUM_QUARTERS) {         // Q1→Q2→Q3→Q4
    G.quarter++;
    G.clock = qSecs();
    if (G.quarter === 3) { G.timeouts = 3; updateTimeoutBtn(); }   // ⏱ fresh timeouts each half
    return (G.quarter === 3) ? 'halftime' : 'qbreak';    // Q2 just ended = halftime
  }
  // End of the 4th quarter (or an overtime period).
  if (G.score !== G.oppScore) return 'gameover';         // somebody's ahead → final
  // Still tied → (keep playing) overtime: both teams get the ball unless somebody scores a touchdown first.
  if (!G.overtime && window.TDOT) TDOT.start();          // 🔀 a fresh overtime (not the next 2:00 period of one)
  G.overtime = true;
  G.clock = OT_SECONDS;
  showBanner('OVERTIME!', true);
  sayComment('Next score wins!');
  return 'continue';
}

function quarterLabel() { return G.overtime ? 'OT' : 'Q' + G.quarter; }

// 🔀 BOTH TEAMS GET THE BALL (overtime.js) — is an overtime game over? With the module missing it is the old rule:
// any lead ends it. The "they get a drive" line is said the first time somebody leads but the game goes on.
function otDecided() {
  if (!G.overtime || G.score === G.oppScore) return false;
  if (!window.TDOT) return true;
  const margin = G.score - G.oppScore;
  if (TDOT.decided(margin)) return true;
  const line = TDOT.note(margin);
  if (line) { sayComment(line); showBanner('OVERTIME — THEY GET A DRIVE', false); }
  return false;
}
function formatClock(sec) {
  sec = Math.max(0, Math.round(sec));
  const m = Math.floor(sec / 60), s = sec % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}

// ============================================================
// ⭐ PLAY DEFENSE! — the other team runs REAL plays… and YOU stop them
// ------------------------------------------------------------
// When your possession ends, the other team gets the ball — and instead of
// watching a little bar march down a chart, YOU PLAY DEFENSE. The red team
// lines up and runs actual plays: handoffs, drop-backs, passes to receivers
// running routes. You control ONE defender (the one wearing the YOU tag)
// with the same arrows / D-pad as always, while your AI teammates rush the
// passer and cover the receivers. Get close to the ball carrier and the
// tackle is automatic — same rule the defense has always used on you.
//
// Stop them for 4 downs, break up a pass, pick one off, or pop the ball
// loose, and the ball is YOURS. Let them march and they WILL score.
//
// Their field position lives in G.cpu.spot as "THEIR yards from THEIR own
// goal". Their own goal is the TOP of the screen, so they drive DOWN
// toward your endzone at the bottom — the mirror image of your drives.
// ============================================================
const RED_PASS_CHANCE = 0.55;   // how often they call a pass play (else they run)
const RED_CATCH = 0.82;         // their receivers are good…
const RED_INT = 0.35;           // …but throw into YOUR coverage and you can pick it off!
const RED_FUMBLE = 0.08;        // a big tackle can still pop the ball loose

// Yard math for the red team (the mirror of yardsToY / yardsFromOwnGoal).
function redYardsToY(yds) { return ENDZONE + yds * PX_PER_YARD; }
function redYardsFromGoal(y) { return (y - ENDZONE) / PX_PER_YARD; }

// Their drive begins: fresh sticks at their own 25, then line up the first play.
function startCpuDrive() {
  // A safety net: if somehow there's no opponent, just kick off to the player.
  if (!G.oppTeam) { startKickoff(); return; }
  // ⚠️ THE BALL HAS CHANGED HANDS, SO EVERY PRE-SNAP PANEL OF YOURS IS OVER.
  // Found from a real report (Max, 2026-09-13): "you can't even pick which
  // defense you want to call." The 🛡 call buttons were fine — something was
  // sitting ON them. Both the 🗣️ audible panel and the ⚡ power picker are
  // full-screen overlays at z-index 79, the 🛡 panel sits at 40, and the only
  // thing that ever closed the audible panel was `TDAudible.sync()`, which runs
  // from `updateTrickBtn()` — i.e. only when a play is SET UP or SNAPPED. A
  // possession change is neither. So a panel still open when your drive ended
  // stayed open, invisible in the sense that nobody thinks to look for it, and
  // swallowed every tap meant for the defensive calls underneath.
  // Closing them here is the fix at the right level: it is not about those two
  // features, it is that YOUR pre-snap choices cannot outlive your possession.
  closePreSnapPanels();
  // 🧑‍🤝‍🧑 …and for the same reason, your PERSONNEL is over too: those men were
  // sent on for a drive that has ended. It also puts their name tags back, so
  // your safety isn't standing there wearing a "TE" while you play defense.
  if (window.TDPersonnel) TDPersonnel.newDrive();
  // 🏈 YOU KICK OFF (fieldpos.js). Every route that reaches here with NO spot set is a
  // kickoff: after your touchdown + try, your field goal, a failed two-pointer, a
  // safety (a free kick), a deferred opening kick, the second half. Turnovers, punts,
  // misses and blocks all set a spot, so they skip this. Not in 2-player (the live
  // red offence), and the kick hands its result back through the same door.
  if (G.turnoverSpotCpu == null && window.TDFieldPos && !G.twoPlayer && !G.drillGame) { startKickoffKick(); return; }
  // After a turnover, they take over right where it happened; otherwise a normal
  // possession starts at their own 25.
  const spot = (G.turnoverSpotCpu != null) ? G.turnoverSpotCpu : 25;
  G.turnoverSpotCpu = null;
  G.cpu = { spot, down: 1, togo: 10, play: null, goFor: false };
  if (window.TDDrives) TDDrives.beginOpp(spot, driveWhen());   // 📋 their drive starts here
  G.pumpUses = 0; G.wildUses = 0; G.jukeUses = 0; G.fakeUses = 0; G.hurdleUses = 0;                              // 🧢 a new possession: the defense forgets your pump fakes (🐺 …and your wildcats)
  // 🛡 1-player: the new tap-to-progress mini-map. 2-player keeps LIVE defense so
  // Player 2 gets to run the red offense on their possession.
  if (!G.twoPlayer) { DefenseSim.start(); return; }
  showBanner(G.oppTeam.abbr + ' BALL — PLAY DEFENSE!', true);
  sayComment('Tackle the ball carrier!');
  setupDefensePlay();
}

// ============================================================
// 🏈 YOU KICK OFF (Round 15, pick ⑧)
// ------------------------------------------------------------
// When THEY score you field a kickoff and run it back. When YOU score, the other
// team simply started at its own 25 — nobody kicked anything. Now you take the tee:
// the same one-tap boot as a punt, on a longer scale, and the kick decides where they
// start (fieldpos.js `afterKickoff`): a booming one is a touchback or a knee, a short
// one is run back toward midfield. A safety is a FREE KICK from your own 20.
// ============================================================
function startKickoffKick() {
  const from = G.kickFrom || TDFieldPos.KICKOFF_FROM;
  if (G.celebFlagged) { G.celebFlagged = false; showBanner('🟨 EXCESSIVE CELEBRATION  ·  KICK FROM THE 20', false); sayComment('Flag! Excessive celebration — fifteen yards.'); }
  G.kickFrom = null;
  G.state = 'kick';
  G.kickKind = 'kickoff';
  document.body.classList.add('kicking');            // hide the football buttons
  G.scene.cameras.main.stopFollow();
  KickGame.enter(G.scene, {
    mode: 'kickoff',
    label: from === TDFieldPos.FREE_KICK_FROM ? 'FREE KICK' : 'KICKOFF',
    losYards: from,                                  // the power bar marks the goal line from here
    onDone: result => onKickoffKickDone(result, from),
  });
}
function onKickoffKickDone(result, from) {
  document.body.classList.remove('kicking');
  const r = TDFieldPos.afterKickoff(from, result.puntYards, undefined, result.zone);   // 🎯 where you aimed it matters
  G.turnoverSpotCpu = r.spot;                         // …the door a turnover already uses
  G.state = 'dwait';                                  // hold everything while the banner lands
  showBanner((from === TDFieldPos.FREE_KICK_FROM ? 'FREE KICK' : 'KICKOFF') + ' — ' + result.puntYards + ' YDS\n' +
             (r.kind === 'touchback' ? 'TOUCHBACK' : r.kind === 'oob' ? 'OUT OF BOUNDS' : 'RETURNED ' + r.ret) + ' · THEIR ' + r.spot, true);
  G.scene.time.delayedCall(1700, startCpuDrive);      // now there IS a spot, so this goes straight to their drive
}

// 🧩 RED (CPU) OFFENSE FORMATIONS (v1.17) — the red team used to line up the exact
// same way every single snap. Now it comes out in different looks, just like YOUR
// team can. These mirror your FORMATIONS into the red half of the field: their WRs
// sit just above the line (placed at L - 14) and their RB a little deeper (L - rby).
// Each look also LEANS run-or-pass (the `pass` chance), so a sharp defender can learn
// to READ it — I-FORM smells like a run, TRIPS/SPREAD lean pass. (Their linemen don't
// move; real offensive linemen stay put no matter the formation.)
const RED_FORMATIONS = [
  { name: 'SPREAD',  wr1: 55,  wr2: 478, rbx: 266, rby: 84,  pass: 0.62 },  // two wide, RB behind the QB
  { name: 'TRIPS R', wr1: 360, wr2: 470, rbx: 150, rby: 66,  pass: 0.70 },  // both WRs stacked right, RB left
  { name: 'TRIPS L', wr1: 63,  wr2: 173, rbx: 416, rby: 66,  pass: 0.70 },  // both WRs stacked left, RB right
  { name: 'I-FORM',  wr1: 150, wr2: 383, rbx: 266, rby: 112, pass: 0.34 },  // tight, RB deep — a run look
];

// Pick the red team's next formation — never the same one twice in a row (just like
// the playbook avoids back-to-back concepts). Remembers it in G.dformation.
function pickRedFormation() {
  // 📋 SCOUTING REPORT (scout.js) — WHICH FAMILY of looks they show is this
  // opponent's real run/pass tendency, the same number the pre-kickoff card
  // told you. A throwing team comes out spread; a running team lines up in
  // I-FORM and pounds it. With scout.js missing we fall straight back to the
  // old even shuffle, so flag-off behaviour is byte-identical.
  const lean = (window.TDScout && TDScout.passLean) ? TDScout.passLean(G.oppTeam) : null;
  if (lean != null) {
    if (Math.random() < lean) {
      // A throwing look. Three to choose from, so we can still keep the old
      // "never the same one twice in a row" rule inside the family.
      const opts = [0, 1, 2].filter(n => n !== G.dformation);
      const i = opts[Phaser.Math.Between(0, opts.length - 1)];
      G.dformation = i;
      return RED_FORMATIONS[i];
    }
    // I-FORM is the only run look there is, so a run-first team is ALLOWED to
    // show it twice in a row — that is what pounding the ball looks like.
    G.dformation = 3;
    return RED_FORMATIONS[3];
  }
  let i = Phaser.Math.Between(0, RED_FORMATIONS.length - 1);
  if (i === G.dformation) i = (i + 1) % RED_FORMATIONS.length;
  G.dformation = i;
  return RED_FORMATIONS[i];
}

// Line up one red play: their offense faces DOWN the field, your defense
// meets them, and the snap comes by itself a moment later.
function setupDefensePlay() {
  const L = redYardsToY(G.cpu.spot);        // their line of scrimmage, in pixels
  G.losY = L;                               // (sack math + the carrier ring use this)
  G.hasPassed = false;
  document.body.classList.remove('kicking');
  document.body.classList.add('returning'); // defense = run-only controls (no pass buttons)

  for (const o of offense) { o.s.setVisible(true); o.trail = []; if (o.label) o.label.setVisible(false); }
  for (const d of defense) { d.s.setVisible(true); if (d.label) d.label.setVisible(false); }
  if (referee) referee.setVisible(true);
  if (routeGfx) routeGfx.clear();

  // The RED offense lines up in this play's FORMATION (🧩 v1.17) — an upside-down
  // mirror of the same look system your team uses. Pick it, place their skill guys,
  // and remember each one's snap spot so his route mirrors off the side he lined up on.
  const rf = pickRedFormation();
  place(defense[0], 266, L - 60);         // their QB (always under center)
  place(defense[1], rf.rbx, L - rf.rby);  // their RB — spot depends on the formation
  place(defense[2], rf.wr1, L - 14);      // their WR #1
  place(defense[3], rf.wr2, L - 14);      // their WR #2
  place(defense[4], 226, L - 16);         // their line (stays put — linemen don't shift)
  place(defense[5], 266, L - 16);
  place(defense[6], 306, L - 16);
  defense[1].startY = defense[1].s.y; defense[1].startX = defense[1].s.x;   // their RB
  defense[2].startY = defense[2].s.y; defense[2].startX = defense[2].s.x;   // their WR #1
  defense[3].startY = defense[3].s.y; defense[3].startX = defense[3].s.x;   // their WR #2

  // YOUR defense lines up to MATCH their look — the cover men travel with their
  // receivers (a hair inside, giving up the sideline not the middle), so a TRIPS
  // set really does overload one side of your defense the way it should.
  const inside = x => x + (x < 266 ? 6 : -6);
  const rbGuardX = rf.rbx === 266 ? 226 : (rf.rbx < 266 ? rf.rbx + 40 : rf.rbx - 40);
  place(offense[0], 266, L + 46);              // YOU (the YOU tag floats over you) — middle linebacker
  place(offense[4], 246, L + 16);              // your rushers, on their line
  place(offense[5], 286, L + 16);
  place(offense[6], 326, L + 46);              // an AI linebacker beside you
  place(offense[2], inside(rf.wr1), L + 28);   // covering their WR #1
  place(offense[3], inside(rf.wr2), L + 28);   // covering their WR #2
  place(offense[1], rbGuardX,       L + 40);   // watching their RB out of the backfield

  referee.setPosition(410, L - 90);

  G.ballCarrier = defense[0];       // their QB starts with it
  G.myDefender = offense[0];        // you start on your middle linebacker
  ballFollow = true;
  G.cpu.play = null;
  G.state = 'dpresnap';
  G.dsnapAt = G.scene.time.now + 1100;   // they snap it on their own count
  G.scene.cameras.main.startFollow(defense[0].s, true, 0.12, 0.12);
  updateBall();
  updateHUD();
  sayComment('🔴 They come out in ' + rf.name + '!');   // 🧩 read the look before the snap!
  if (window.TDTour) TDTour.maybeStart('defense');   // 🎓 first-time-on-defense tour
}

// They snap it! Secretly pick their play — a run or a pass. You'll find out
// the same way a real defense does: by watching what they do.
function redSnap(time) {
  G.snapTime = time;
  // 🧩 The formation leans the call (v1.17): I-FORM smells run, TRIPS/SPREAD lean
  // pass. Falls back to the plain RED_PASS_CHANCE if there's no formation somehow.
  const rf = RED_FORMATIONS[G.dformation];
  const passChance = (rf && rf.pass != null) ? rf.pass : RED_PASS_CHANCE;
  // 🎮 In 2-player mode Player 2 RUNS the red offense (he has no throw button), so
  // the red team always keeps it on the ground; otherwise the CPU mixes run & pass.
  G.cpu.play = {
    type: G.twoPlayer ? 'run' : (Math.random() < passChance ? 'pass' : 'run'),
    handed: false, thrown: false,
    throwAt: 0.8 + Math.random() * 0.8,   // pass plays let it fly at a random moment
  };
  callRedPlay();                          // 🧠 pick their route concept + your coverage
  G.state = 'dlive';
  G.replay = [];
  sayComment(pick(['Here they come!', 'The snap…', 'Stop them!']));
}

// Control auto-switches to whichever of YOUR defenders is closest to the ball,
// so you're always driving the guy in the best spot to make the play — with a
// little "stickiness" so it doesn't flip every single frame. (On an interception
// you become the guy who caught it — that's set straight away in startPickSix.)
function pickMyDefender() {
  if (!G.myDefender) G.myDefender = offense[0];
  const bx = ball.x, by = ball.y;
  let best = G.myDefender;
  let bestD = Phaser.Math.Distance.Between(best.s.x, best.s.y, bx, by);
  for (const o of offense) {
    const dd = Phaser.Math.Distance.Between(o.s.x, o.s.y, bx, by);
    if (dd < bestD - 22) { bestD = dd; best = o; }   // only switch if clearly closer
  }
  G.myDefender = best;
}

// YOU drive your defender — arrows or the D-pad, tackle on contact. Control
// auto-switches to the nearest defender ONLY on a LIVE RUN (a red ballcarrier who
// ISN'T their QB is running it). While their QB is in the pocket you keep your own
// man, and on an interception you're switched straight to the guy who picked it
// off (that happens in startPickSix).
function controlYourDefender() {
  if (G.state === 'dlive' && G.ballCarrier && G.ballCarrier !== defense[0]) pickMyDefender();
  if (!G.myDefender) G.myDefender = offense[0];
  const p = G.myDefender.s;
  const spd = runSpeed();   // cleats help you chase, too
  let vx = 0, vy = 0;
  if (keys.left.isDown || touch.left) vx = -spd;
  else if (keys.right.isDown || touch.right) vx = spd;
  if (keys.up.isDown || touch.up) vy = -spd;
  else if (keys.down.isDown || touch.down) vy = spd;
  if (vx && vy) { vx *= 0.707; vy *= 0.707; }
  p.setVelocity(vx, vy);
  if (vx || vy) p.setRotation(Math.atan2(vy, vx) + Math.PI / 2);
}

// The heartbeat of a defensive play (runs every frame during dlive/dpass).
function updateDefensePlay(time) {
  const elapsed = (time - G.snapTime) / 1000;
  controlYourDefender();
  updateRedTeam(elapsed);
  updateBlueTeammates();
  updateBall();
  recordReplayFrame();        // 🎥 film the defensive play too, for a big-stop replay
  updateHUD();
  if (G.state !== 'dlive') return;   // ball in the air (or the play just ended)
  if (redCheckTouchdown()) return;
  redCheckTackle();
}

// ---- 🧠 Smart routes for the CPU offense (v1.7) ----------------------------
// The red team runs the SAME playbook your offense does, and your AI teammates
// cover it with a man/zone mix — so playing defense is a real read now, not the
// same slant-and-streak every down.
function callRedPlay() {
  let i = Phaser.Math.Between(0, PLAYBOOK.length - 1);
  if (i === G.lastRedConcept) i = (i + 1) % PLAYBOOK.length;   // no back-to-back repeats
  G.lastRedConcept = i;
  const c = PLAYBOOK[i];
  G.redConcept = c;
  defense[2].route = c.wr1;   // their left WR
  defense[3].route = c.wr2;   // their right WR
  defense[1].route = c.rb;    // their RB
  // Your AI teammates read their coverage for the down (man tight / zone soft).
  const d = G.difficulty;
  const zoneOdds = d === 'easy' ? 0.25 : d === 'hard' ? 0.5 : 0.4;
  G.dcoverage = Math.random() < zoneOdds ? 'zone' : 'man';
  G.dpassTarget = null;
}

// The red team attacks DOWN the screen, so their routes are your offense's
// routes with the up/down flipped — same left/right breaks, opposite depth.
function redRouteVelocity(wr, depth, side) {
  const v = routeVelocity(wr, depth, side);
  return { vx: v.vx, vy: -v.vy };
}

// The red receiver (defense[1/2/3]) most threatening a blue zone: inside the
// x-band and farthest DOWNFIELD (largest y). null = nobody there.
function nearestRedThreatInBand(loX, hiX) {
  let best = null, bestY = -Infinity;
  for (const wr of [defense[1], defense[2], defense[3]]) {
    if (wr === G.ballCarrier) continue;
    if (wr.s.x < loX || wr.s.x > hiX) continue;
    if (wr.s.y > bestY) { bestY = wr.s.y; best = wr; }
  }
  return best;
}

// Which third a zone cover-defender of YOURS patrols (mirror of dbZone).
function blueZone(o) {
  if (o === offense[2]) return { lo: 0,   hi: 205,         homeX: 120 };
  if (o === offense[3]) return { lo: 328, hi: FIELD_WIDTH, homeX: FIELD_WIDTH - 120 };
  return               { lo: 150, hi: 383,         homeX: FIELD_WIDTH / 2 };   // offense[1], middle
}

// ---- The red team's brain --------------------------------------------------
function updateRedTeam(elapsed) {
  const play = G.cpu.play;
  const qb = defense[0], rb = defense[1];
  const carrier = G.ballCarrier;

  updateRedLine();   // their line blocks your rushers

  // Their receivers run REAL routes now — the same playbook your offense uses,
  // just flipped so "downfield" for them is DOWN the screen. (They run routes on
  // run plays too — real teams fake you out like that.) The RB only runs his
  // route on a pass; on a run he's coming back for the handoff (handled below).
  const runners = play.type === 'pass' ? [defense[1], defense[2], defense[3]] : [defense[2], defense[3]];
  for (const wr of runners) {
    if (wr === carrier) continue;
    const depth = wr.s.y - wr.startY;
    let { vx, vy } = redRouteVelocity(wr, depth, sideOf(wr));
    // Work open: a crowded receiver slides toward the open grass (WRs only).
    if (wr !== defense[1] && depth > 44) {
      let nearX = null, nd = Infinity;
      for (const o of offense) {
        const dd = Phaser.Math.Distance.Between(wr.s.x, wr.s.y, o.s.x, o.s.y);
        if (dd < nd) { nd = dd; nearX = o.s.x; }
      }
      if (nearX != null && nd < 40) vx += (wr.s.x < nearX ? -1 : 1) * WR_SPEED * 0.28;
    }
    if (wr.s.x < 12 && vx < 0) vx = 0;
    if (wr.s.x > FIELD_WIDTH - 12 && vx > 0) vx = 0;
    if (wr.s.y >= FIELD_LENGTH - ENDZONE - 8) vy = 0;   // don't run into their endzone wall
    wr.s.setVelocity(vx * G.oppOff, vy * G.oppOff);      // ⭐ the opponent's offense rating
    if (vx || vy) wr.s.setRotation(Math.atan2(vy, vx) + Math.PI / 2);
  }

  // 🎮 TWO-PLAYER: on the red team's drive, PLAYER 2 runs the red offense himself.
  // He drives the ball-carrier with the top D-pad / WASD (the receivers above are
  // his decoys); there's no AI drop-back, handoff, or pass, and Player 1 plays
  // defense against him as usual. (controlP2Defender just drives a player with P2's
  // inputs, so we reuse it here for the runner.)
  if (G.twoPlayer) {
    controlP2Defender(carrier);
    return;
  }

  // Their RB on a RUN play comes back to the QB for the handoff.
  if (rb !== carrier && play.type === 'run' && !play.handed) {
    steer(rb.s, qb.s.x, qb.s.y + 2, WR_SPEED);
  }

  // Their QB: a run play hands it off; a pass play drops back, then throws —
  // EARLY and wildly if you're bearing down on him (a hurried throw!).
  if (carrier === qb) {
    if (play.type === 'run') {
      qb.s.setVelocity(0, 0);
      if (!play.handed &&
          (Phaser.Math.Distance.Between(rb.s.x, rb.s.y, qb.s.x, qb.s.y) < 22 || elapsed > 1.3)) {
        play.handed = true;
        G.ballCarrier = rb;
        G.scene.cameras.main.startFollow(rb.s, true, 0.12, 0.12);
        sayComment(pick(['They hand it off!', 'Handoff!']));
      }
    } else {
      steer(qb.s, 266, redYardsToY(G.cpu.spot) - 105, 120);   // drop back into the pocket
      const pressured = elapsed > 0.5 && nearestBlueTo(qb) < 40;
      if (elapsed >= play.throwAt || pressured) redThrow(pressured);
    }
    return;
  }

  // A red runner has it (their RB, or a receiver after a catch): he weaves
  // downfield, juking away from the nearest tackler — usually YOU.
  const c = carrier.s;
  let near = null, nd = Infinity;
  for (const o of offense) {
    const dd = Phaser.Math.Distance.Between(o.s.x, o.s.y, c.x, c.y);
    if (dd < nd) { nd = dd; near = o; }
  }
  let tx = c.x + (266 - c.x) * 0.12;                        // drift off the sideline
  if (near && nd < 95) tx = c.x + (c.x - near.s.x) * 1.7;   // juke away from the tackler
  steer(c, Phaser.Math.Clamp(tx, 24, FIELD_WIDTH - 24), c.y + 140, diff().redSpeed * G.oppOff);   // ⭐ opp offense
}

// Their linemen block whoever is rushing their QB — and YOU count as a
// rusher, so charge in and you'll feel them lean on you (mirror of updateLine).
function updateRedLine() {
  const qb = defense[0].s;
  const rushers = [offense[0], offense[4], offense[5]];
  const linemen = [defense[4], defense[5], defense[6]].filter(d => d !== G.ballCarrier);
  const claimed = new Set();

  for (const ol of linemen) {
    let best = null, bestD = Infinity;
    let free = null, freeD = Infinity;
    for (const r of rushers) {
      const dd = Phaser.Math.Distance.Between(ol.s.x, ol.s.y, r.s.x, r.s.y);
      if (dd < bestD) { bestD = dd; best = r; }
      if (!claimed.has(r) && dd < freeD) { freeD = dd; free = r; }
    }
    const target = free || best;
    if (!target) { ol.s.setVelocity(0, 0); continue; }
    if (free) claimed.add(free);
    const a = Math.atan2(qb.y - target.s.y, qb.x - target.s.x);
    steer(ol.s, target.s.x + Math.cos(a) * 14, target.s.y + Math.sin(a) * 14, OL_SPEED * 0.95);
  }
}

// Is a red lineman leaning on this blue rusher? (Slows him — their pocket.)
function redNearBlocker(blue) {
  for (const d of [defense[4], defense[5], defense[6]]) {
    if (d === G.ballCarrier) continue;
    if (Phaser.Math.Distance.Between(d.s.x, d.s.y, blue.s.x, blue.s.y) < BLOCK_DIST) return true;
  }
  return false;
}

// How close is the NEAREST of your players to this red player?
function nearestBlueTo(p) {
  let nd = Infinity;
  for (const o of offense) {
    nd = Math.min(nd, Phaser.Math.Distance.Between(o.s.x, o.s.y, p.s.x, p.s.y));
  }
  return nd;
}

// ---- Your AI teammates -----------------------------------------------------
// Two rush the passer, three cover their receivers, one spies beside you.
// The moment the ball is RUNNING (handoff or a catch), everyone swarms it.
function updateBlueTeammates() {
  const carrier = G.ballCarrier;
  const qbHasIt = carrier === defense[0] && !G.hasPassed;

  for (const o of offense) {
    if (o === (G.myDefender || offense[0])) continue;   // that's YOU — you drive yourself
    let tx, ty, speed = DEF_SPEED;

    // Which red receiver does this teammate cover in man? (null = a rusher/spy.)
    const assign = o === offense[2] ? defense[2]
                 : o === offense[3] ? defense[3]
                 : o === offense[1] ? defense[1] : null;

    if (!qbHasIt && G.state !== 'dpass') {
      // Someone's running the ball — your teammates chase, but on purpose a
      // step slow: THEY rally, but YOU are the closer. Stand around and the
      // red team will march right down the field. Hunt, and you're the hero.
      tx = carrier.s.x; ty = carrier.s.y; speed = PURSUE_SPEED * 0.8;
    } else if (o === offense[4] || o === offense[5]) {
      tx = defense[0].s.x; ty = defense[0].s.y;             // rush their QB…
      if (redNearBlocker(o)) speed = DEF_SPEED * 0.4;       // …through their blockers
    } else if (assign && G.dcoverage === 'zone') {
      // Zone: drop to your third and slide toward the deepest red threat in it
      // (goal-side, for red, is BELOW — larger y).
      const z = blueZone(o);
      const th = nearestRedThreatInBand(z.lo, z.hi);
      tx = th ? th.s.x : z.homeX;
      ty = Math.max((th ? th.s.y : G.losY) + 26, G.losY + 92);
    } else if (assign) {
      tx = assign.s.x; ty = assign.s.y + 24;               // man: cover goal-side (below him)
    } else {
      tx = carrier.s.x; ty = carrier.s.y + 55; speed = DEF_SPEED * 0.85;   // the AI linebacker spies
    }

    // 🧠 BREAK ON THE BALL — when their pass is in the air, your nearby
    // teammates rally to where it's headed to swat it or pick it (not the
    // rushers, and not you — you drive yourself).
    if (G.state === 'dpass' && G.dpassTarget && o !== offense[4] && o !== offense[5]) {
      const toBall = Phaser.Math.Distance.Between(o.s.x, o.s.y, G.dpassTarget.x, G.dpassTarget.y);
      if (toBall < 135) { tx = G.dpassTarget.x; ty = G.dpassTarget.y; speed = DEF_SPEED * 1.08; }
    }

    steer(o.s, tx, ty, speed * G.myDef);   // ⭐ your team's defense rating
  }
}

// ---- Their pass ------------------------------------------------------------
function redThrow(hurried) {
  const play = G.cpu.play;
  if (play.thrown) return;
  play.thrown = true;
  G.hasPassed = true;

  // They throw to whoever is most OPEN (farthest from all your defenders).
  // A HURRIED throw (you got in his face!) grabs anyone — and wobbles.
  const targets = [defense[1], defense[2], defense[3]];
  let best = targets[0], bestGap = -1;
  for (const t of targets) {
    const gap = nearestBlueTo(t);
    if (gap > bestGap) { bestGap = gap; best = t; }
  }
  if (hurried) { best = pick(targets); sayComment('HURRIED THROW!'); }
  else sayComment(pick(['They let it fly!', 'Downfield…', 'The throw…']));

  G.state = 'dpass';
  ballFollow = false;
  const from = defense[0].s;
  const dist = Phaser.Math.Distance.Between(from.x, from.y, best.s.x, best.s.y);
  const flight = dist / BALL_SPEED;
  // Their QB slips sometimes too — a bad throw sails wide, right into your reach.
  const bad = !hurried && Math.random() < BAD_THROW_CHANCE;
  const wob = bad ? 95 : (hurried ? 40 : 0);
  if (bad) sayComment(pick(['Bad throw!', 'Off the mark!', 'That one sailed!']));
  const tX = Phaser.Math.Clamp(best.s.x + best.s.body.velocity.x * flight
             + Phaser.Math.Between(-wob, wob), 10, FIELD_WIDTH - 10);
  const tY = best.s.y + best.s.body.velocity.y * flight + (bad ? Phaser.Math.Between(-80, 80) : 0);
  G.dpassTarget = { x: tX, y: tY };   // 🧠 your defenders break on this spot
  ball.setPosition(from.x, from.y);
  G.scene.cameras.main.startFollow(ball, true, 0.12, 0.12);
  G.scene.tweens.add({
    targets: ball, x: tX, y: tY,
    duration: Math.max(220, flight * 1000), ease: 'Sine.Out',
    onComplete: () => resolveRedPass(best, tX, tY)
  });
}

// The ball comes down — YOUR coverage decides what happens.
function resolveRedPass(wr, x, y) {
  if (G.state !== 'dpass') return;   // the drive ended some other way — let it drop
  G.dpassTarget = null;              // the ball has arrived — stop the break-on-the-ball chase
  const wx = wr.s.x, wy = wr.s.y;

  if (Phaser.Math.Distance.Between(x, y, wx, wy) > OVERTHROW_DIST) {
    // A bad throw into open space — anybody nearby can grab it.
    let nb = Infinity, jumper = null;   // nearest of YOUR defenders to the landing
    for (const o of offense) {
      const dd = Phaser.Math.Distance.Between(o.s.x, o.s.y, x, y);
      if (dd < nb) { nb = dd; jumper = o; }
    }
    if (nb < LOOSE_BALL_DIST) { startPickSix(jumper, x, y); return; }   // you jump it = PICK SIX!
    let nr = Infinity, rwr = null;      // nearest RED receiver to the landing
    for (const rr of [defense[1], defense[2], defense[3]]) {
      const dd = Phaser.Math.Distance.Between(rr.s.x, rr.s.y, x, y);
      if (dd < nr) { nr = dd; rwr = rr; }
    }
    if (rwr && nr < LOOSE_BALL_DIST) {  // a red receiver adjusts and hauls it in — tackle him!
      ball.setPosition(x, y);
      G.ballCarrier = rwr; G.state = 'dlive'; ballFollow = true;
      G.scene.cameras.main.startFollow(rwr.s, true, 0.12, 0.12);
      sayComment(pick(['They caught it anyway!', 'Complete — get him!']));
      return;
    }
    redPlayEnd('incomplete', 'OVERTHROWN!');
    return;
  }

  // Whoever of YOURS is closest when it arrives can make a play on it.
  let nd = Infinity, picker = null;
  for (const o of offense) {
    const dd = Phaser.Math.Distance.Between(o.s.x, o.s.y, wx, wy);
    if (dd < nd) { nd = dd; picker = o; }
  }
  if (nd < CATCH_CONTEST + 2) {
    if (Math.random() < RED_INT) {
      // 🏈 YOU picked it off — take control of that defender and RUN IT BACK!
      startPickSix(picker, wx, wy);
    } else {
      redPlayEnd('incomplete', 'YOU BROKE IT UP!');
    }
    return;
  }

  const wxRed = window.TDWeather ? TDWeather.catchMult() : 1;   // 🌦 weather hits the CPU's receivers too
  if (Math.random() > RED_CATCH * wxRed) { redPlayEnd('incomplete', 'INCOMPLETE'); return; }

  // They caught it — now it's a foot race. TACKLE HIM!
  ball.setPosition(wx, wy);
  G.ballCarrier = wr;
  G.state = 'dlive';
  ballFollow = true;
  G.scene.cameras.main.startFollow(wr.s, true, 0.12, 0.12);
  sayComment(pick(['Caught it — TACKLE HIM!', 'Complete — get him!']));
}

// 🏈 PICK SIX! You intercepted a pass — take control of that defender and run it
// back toward THEIR endzone. We reuse the whole kickoff-return system: you drive
// the ball carrier, the red team chases you, a tackle spots your new drive right
// there (see endKickoffReturn), and reaching the endzone is a defensive TD.
function startPickSix(picker, x, y) {
  if (window.TDSound) TDSound.sting('td');
  if (window.TDShop)  TDShop.earn(3);        // 🪙 takeaways pay 3 coins
  if (window.TDProgress) TDProgress.addXP(8);   // 📈 a takeaway is worth 8 XP
  if (window.TDChallenge) TDChallenge.bump('takeaway');   // 📋 daily challenge progress
  if (window.TDGameStats) TDGameStats.noteTakeaway();     // ⭐ stat book: your defense got one
  G.cpu = null;                              // their drive is over
  G.dpassTarget = null;
  G.ballCarrier = picker;
  G.myDefender = picker;                     // you instantly become the interceptor
  ball.setPosition(x, y).setVisible(true);
  ballFollow = true;
  for (const o of offense) if (o !== picker) o.s.setVelocity(0, 0);   // teammates hold up
  G.koLive = true;
  G.pickSix = true;
  G.state = 'kickoff';                        // ← the shared run-it-back machinery
  G.scene.cameras.main.startFollow(picker.s, true, 0.12, 0.12);
  showBanner('INTERCEPTED!  RUN IT BACK!', true);
  sayComment(pick(['Pick! Take it to the house!', 'INTERCEPTED — go, go, go!', 'It’s a PICK!']));
}

// ---- Tackles, touchdowns, and the end of a red play ------------------------
function redCheckTouchdown() {
  if (G.ballCarrier.s.y >= FIELD_LENGTH - ENDZONE) {
    cpuDriveEnd('touchdown');
    return true;
  }
  return false;
}

function redCheckTackle() {
  const c = G.ballCarrier.s;
  for (const o of offense) {
    if (Phaser.Math.Distance.Between(o.s.x, o.s.y, c.x, c.y) < TACKLE_DIST) {
      if (Math.random() < RED_FUMBLE * wxFumble()) {
        if (window.TDSound) TDSound.sting('td');
        // You recover their fumble — YOUR drive starts right at this spot.
        G.turnoverSpotYou = Phaser.Math.Clamp(Math.round(100 - redYardsFromGoal(c.y)), 1, 99);
        cpuDriveEnd('turnover', 'FUMBLE — YOUR BALL!');
      } else {
        redPlayEnd('tackle', null, o === offense[0]);   // did YOU make the stop?
      }
      return;
    }
  }
}

// A red play is over — move their sticks and set up what's next.
function redPlayEnd(result, customMsg, byYou) {
  freezeEveryone();
  if (routeGfx) routeGfx.clear();
  advanceClock(result === 'incomplete' ? TIME_INCOMPLETE : TIME_RUN_PLAY);

  let spot = G.cpu.spot;
  if (result !== 'incomplete') {
    // 🛑 SAFETY (your way) — you dropped their ball carrier in THEIR own end
    // zone. 2 points for YOU, and they free-kick it back to you.
    if (result === 'tackle' && redYardsFromGoal(G.ballCarrier.s.y) <= 0) {
      cpuDriveEnd('safety', 'SAFETY!  YOU +2');
      return;
    }
    spot = Phaser.Math.Clamp(Math.round(redYardsFromGoal(G.ballCarrier.s.y)), 1, 99);
  }
  const gain = spot - G.cpu.spot;

  let msg;
  if (result === 'incomplete') {
    msg = customMsg || 'INCOMPLETE';
  } else if (G.ballCarrier === defense[0] && gain < 0) {
    msg = 'SACKED!';                                   // you got to their QB!
  } else {
    msg = customMsg || (gain >= 1 ? 'THEY GAIN ' + gain : 'STUFFED — NO GAIN!');
  }
  if (byYou) sayComment(pick(['YOU made the stop!', 'What a tackle!', 'Big hit!']));

  // 🟨 The down as it stood BEFORE this play counted — penalty.js needs it,
  // because "the penalty wipes out the play" means rebuilding the down from
  // where it started, not patching up where it finished.
  const pre = { spot: G.cpu.spot, togo: G.cpu.togo, down: G.cpu.down };

  G.cpu.spot = spot;
  G.cpu.togo -= gain;
  if (G.cpu.spot >= 100) { cpuDriveEnd('touchdown'); return; }   // (safety net)

  // Downs count on EVERY play, complete or not — just like yours.
  if (G.cpu.togo <= 0) { G.cpu.down = 1; G.cpu.togo = 10; msg = 'THEIR FIRST DOWN'; }
  else G.cpu.down++;

  // 🟨 PENALTIES ON THEIR DRIVE (penalty.js). No panel and no question here —
  // you don't coach their offense, so there is nothing to accept or decline.
  // It still has to HAPPEN, though: a referee who only ever flagged one team
  // is a bug you would feel long before you could prove it.
  //
  // ⚠️ Note this runs BEFORE the turnover-on-downs check below, which is the
  // whole reason `turnover` is passed in: holding on their guard after they
  // failed on 4th down is a flag YOU would decline, so penalty.js declines it
  // for you and the ball stays yours.
  if (window.TDPenalty) {
    const flag = TDPenalty.cpuPlay({
      spot: pre.spot, togo: pre.togo, down: pre.down,
      turnover: G.cpu.down > 4,
      them: G.oppTeam ? G.oppTeam.abbr : 'THEM',
    });
    if (flag) {
      G.cpu.spot = flag.spot; G.cpu.down = flag.down; G.cpu.togo = flag.togo;
      msg = flag.msg;
    }
  }

  if (G.cpu.down > 4) {
    if (window.TDSound) TDSound.sting('td');
    cpuDriveEnd('turnover', 'STOPPED ON DOWNS — YOUR BALL!');
    return;
  }

  // What normally happens after a stop: hold a beat on the "STUFFED!" banner,
  // then line up their next down.
  const finishStop = () => {
    G.state = 'ddead';
    G.deadUntil = G.scene.time.now + 1500;
    showBanner(msg, false);
  };

  // 🎥 A BIG defensive stop earns an instant replay! If you dropped them for no
  //    gain (or a loss, or a straight-up sack) and we filmed enough of it, roll the
  //    slow-mo first — THEN show the banner and set up their next play. (Tune the
  //    `gain <= 0` line if you want replays to be rarer or more common.)
  const bigStop = result === 'tackle' && gain <= 0 && G.replay.length >= REPLAY_MIN;
  if (bigStop) {
    const sack = G.ballCarrier === defense[0] && gain < 0;
    G.replayTitle = sack ? '🎥  BIG SACK!' : (gain < 0 ? '🎥  TACKLE FOR LOSS!' : '🎥  BIG STOP!');
    G.replayThen  = finishStop;
    startReplay();
  } else {
    finishStop();
  }
}

// Between red plays: settle the clock/quarter (same boundaries as your
// drives), let them make their 4th-down choice, then line up the next play.
function defenseNextPlay() {
  if (otDecided()) { endGame(); return; }
  const t = tickPeriodAtBoundary();
  if (t === 'gameover') { endGame(); return; }
  if (t === 'halftime') { startBreak('half', secondHalfKick()); return; }  // 🪙 whoever did NOT get the opening kick
  if (t === 'qbreak')   { startBreak('q', setupDefensePlay); return; }  // the drive carries across Q1/Q3

  // 4th down: they usually kick — a field goal in range, a punt if not.
  // But short yardage past midfield? They just might GO FOR IT. Be ready.
  if (G.cpu.down === 4) {
    const fgDist = (100 - G.cpu.spot) + 17;
    if (fgDist <= FG_MAX_DIST && Math.random() < 0.85) { cpuDriveEnd('fieldgoal'); return; }
    if (!(G.cpu.togo <= 2 && G.cpu.spot > 40 && Math.random() < 0.5)) { cpuDriveEnd('punt'); return; }
    sayComment("They're GOING FOR IT!");
  }
  setupDefensePlay();
}

// 🧊 What icing.js needs to know to say something true about this kick.
function iceContext() {
  return { lead: G.score - G.oppScore, quarter: G.quarter, clock: G.clock,
           quarters: NUM_QUARTERS, timeouts: G.timeouts };
}
// 🧎 THEY KNEEL IT OUT (kneel.js) — what the rule needs to know about this snap. `my` is YOU, `opp` is the team with the ball.
function kneelContext() {
  return { down: G.cpu ? G.cpu.down : 1, quarter: G.quarter, quarters: NUM_QUARTERS, clock: G.clock,
           my: G.score, opp: G.oppScore, overtime: G.overtime, stopped: G.clockStopped,
           timeouts: G.timeouts, ending: !!G.dsimEnding };
}

// Their drive is OVER — tally it up, show the banner, then hand the ball back.
// (Their touchdown counts 7 — the try after is automatic for the computer.)
function cpuDriveEnd(kind, customMsg) {
  if (!G.cpu) return;
  // 🚫 BLOCK THE KICK (blockkick.js). If you SENT EVERYBODY at their field goal or
  // punt, the roll happens here — before icing rolls the kick itself:
  //   a FLAG  = 15 yards and an automatic first down, and the drive is NOT over, so
  //             this returns and the drive goes back on the map;
  //   a BLOCK = the kick is dead and it is YOUR ball where it was kicked from; it
  //             goes through the turnover branch below, so it pays like one.
  if ((kind === 'fieldgoal' || kind === 'punt') && window.TDBlockKick) {
    const rush = TDBlockKick.resolve(kind);
    if (rush && rush.result === 'flag') {
      if (window.TDIce) TDIce.clear();
      if (window.TDSound) TDSound.sting('stuff');
      DefenseSim.resume(rush.flagYards, '🚩 <b>ROUGHING THE ' + (kind === 'punt' ? 'PUNTER' : 'KICKER') +
        '!</b> You ran into him — 15 yards and an automatic first down.');
      return;
    }
    if (rush && rush.result === 'block') {
      if (window.TDIce) TDIce.clear();
      // The ball is loose behind the line: the holder stands ~7 yards back for a
      // field goal, the punter a little deeper. (Their yards -> yours: 100 - x.)
      G.turnoverSpotYou = Phaser.Math.Clamp(Math.round(100 - (G.cpu.spot - (kind === 'punt' ? 8 : 7))), 1, 99);
      customMsg = kind === 'punt' ? 'PUNT BLOCKED — YOUR BALL!' : 'KICK BLOCKED — YOUR BALL!';
      kind = 'turnover';
      if (window.TDCeleb && TDCeleb.splash) TDCeleb.splash('block');            // 🕺 the defense dances
      if (window.TDGameStats && TDGameStats.noteBlock) TDGameStats.noteBlock();  // 📊 …and a man gets the credit
    }
  }
  // 🧊 THE FIELD GOAL IS NOT AUTOMATIC ANY MORE (icing.js). It used to be: every
  // kick the computer attempted, from any distance, was three points — which
  // made it the only kick in the game that could not miss (their extra points
  // have always been 94%). Now it is rolled on distance, and if you spent a
  // timeout icing him it is six points harder.
  if (kind === 'fieldgoal' && window.TDIce) {
    if (!TDIce.waiting()) TDIce.begin((100 - G.cpu.spot) + 17);
    const shot = TDIce.resolve();
    if (!shot.made) {
      kind = 'fgmiss';
      customMsg = 'NO GOOD!  ' + shot.dist + ' YARDS' + (shot.iced ? ' — YOU ICED HIM! 🧊' : '');
      // A missed kick is spotted where it was taken, so you take over there
      // rather than fielding a kickoff.
      G.turnoverSpotYou = Phaser.Math.Clamp(Math.round(100 - G.cpu.spot), 1, 99);
    }
  }
  if (window.TDIce) TDIce.clear();
  // 🔥 MOMENTUM — how their drive ended is one of the biggest swings in the
  // game. A takeaway does not nudge the meter, it lurches it.
  if (window.TDMomentum) TDMomentum.theirDrive(kind);
  // 🙋 PUNT RETURNS — remember HOW this drive ended. Until now every ending
  // handed you a kickoff, so a punt and an opening kickoff were the same event.
  // They are not, and `takeYourBall` is the one place that can tell them apart.
  G.lastDriveEnd = kind;
  freezeEveryone();
  G.state = 'dwait';                 // hold everything while the banner lands
  const abbr = G.oppTeam.abbr;
  let msg, pts = 0, big = false, goalLine = false;
  if (kind === 'touchdown')      { big = true; pts = 6;   // the touchdown itself is 6
                                   if (window.TDSound) TDSound.sting('lose');
                                   // Then the CPU takes its try — usually a kick, sometimes bold.
                                   if (Math.random() < 0.25) {                 // 🏈 go for two!
                                     // 🛑 …and now YOU play it (goalline.js): the flat 45% below is what the moment REPLACES
                                     if (window.TDGoalLine && TDGoalLine.ready()) goalLine = true;
                                     else if (Math.random() < 0.45) { pts += 2; msg = abbr + ' 2-POINT CONVERSION!  +8'; }
                                     else                      {             msg = abbr + ' NO GOOD ON 2  +6'; }
                                   } else {                                    // kick the extra point
                                     if (Math.random() < 0.94) { pts += 1; msg = abbr + ' TOUCHDOWN  +7'; }
                                     else                      {             msg = abbr + ' TD — XP NO GOOD  +6'; }
                                   } }
  else if (kind === 'fieldgoal') { pts = 3; big = true; msg = abbr + ' FIELD GOAL  +3'; }
  else if (kind === 'fgmiss')    { big = true; msg = customMsg || 'NO GOOD — YOUR BALL!';
                                   if (window.TDSound) TDSound.sting('td');
                                   // 🧊 A miss is a stop you earned — but it is not a takeaway,
                                   // so it pays nothing. Getting the ball at the kick spot IS
                                   // the reward, and it is a better one than a kickoff.
                                   sayComment(pick(['It sails wide!', 'NO GOOD!', 'He missed it!'])); }
  else if (kind === 'punt')      { msg = abbr + ' PUNTS IT AWAY'; }
  else if (kind === 'safety')    { big = true; msg = customMsg || 'SAFETY!  YOU +2';
                                   G.score += 2;                          // 🛑 the 2 points are YOURS
                                   if (window.TDSound) TDSound.sting('td');
                                   if (window.TDShop) TDShop.earn(3);
                                   if (window.TDProgress) TDProgress.addXP(8); }   // 🪙📈 a takeaway-ish reward
  else                           { big = true; msg = customMsg || 'TURNOVER — YOUR BALL!';
                                   if (window.TDShop) TDShop.earn(3);
                                   if (window.TDProgress) TDProgress.addXP(8);
                                   if (window.TDChallenge) TDChallenge.bump('takeaway');
                                   if (window.TDGameStats) TDGameStats.noteTakeaway(); }  // 🪙📈📋⭐ takeaway

  // The tail of every drive: put the points on the board, write the drive down, show the line, hand the ball back.
  const finish = () => {
    G.oppScore += pts;
    if (window.TDDrives) TDDrives.endOpp(kind, customMsg || msg, pts);   // 📋 how their drive ended
    updateHUD();
    if (window.TDAchieve) TDAchieve.oppScored(G.oppScore - G.score);   // 🏅 track the biggest hole (for the Comeback badge)
    showBanner(msg, big);
    G.scene.time.delayedCall(1700, finishCpuDrive);
  };
  // 🛑 STOP THE TWO-POINT TRY: they are going for it, the field holds still, and your timing decides whether it works. Until it is
  // decided nothing is on the board but the six they just scored; `finish` runs from the moment's own callback (which cannot hang —
  // the panel settles itself after about a second and a half).
  if (goalLine) {
    showBanner(abbr + ' GO FOR TWO!', true);
    sayComment(pick(['They are going for two!', 'No kick — they go for it!', 'A two-point try!']));
    G.scene.time.delayedCall(1100, () => {
      const drawn = TDGoalLine.begin(stopped => {
        if (stopped) {
          msg = abbr + ' TRY STOPPED!  +6';
          if (window.TDSound) TDSound.sting('td');
          if (window.TDCeleb && TDCeleb.splash) TDCeleb.splash('stop');           // 🕺 the defense dances
        } else { pts += 2; msg = abbr + ' 2-POINT CONVERSION!  +8'; }
        finish();
      });
      if (!drawn) {                                                               // nowhere to draw it: the old coin, exactly as it was
        if (Math.random() < 0.45) { pts += 2; msg = abbr + ' 2-POINT CONVERSION!  +8'; } else msg = abbr + ' NO GOOD ON 2  +6';
        finish();
      }
    });
    return;
  }
  finish();
}

// Ball back to you: settle the clock/quarter at this possession boundary, then
// take over. After a TURNOVER you start right at the spot; otherwise you field
// a kickoff (unless the game is over, or it's time for a break).
function finishCpuDrive() {
  G.cpu = null;
  document.body.classList.remove('returning');
  if (G.overtime && window.TDOT) TDOT.driveEnded('cpu');             // 🔀 their possession is over
  if (otDecided()) { endGame(); return; }  // sudden death (🔀 overtime.js: after both have had the ball, or on a touchdown)
  const t = tickPeriodAtBoundary();
  if (t === 'gameover') { endGame(); return; }
  if (t === 'halftime') { G.turnoverSpotYou = null; G.pickCaught = false; startBreak('half', secondHalfKick()); return; }  // 🪙 see secondHalfKick
  if (t === 'qbreak')   { startBreak('q', takeYourBall); return; }
  takeYourBall();
}

// Start YOUR possession: right at the turnover spot if you just got one,
// otherwise field a kickoff.
function takeYourBall() {
  // 🧑‍🤝‍🧑 A new drive comes out in its base package — your substitutions were
  // for the drive that just ended, not for this one (personnel.js).
  if (window.TDPersonnel) TDPersonnel.newDrive();
  // 🏃 AN INTERCEPTION IS A RETURN (pickreturn.js): the pick was caught in the field of play, so the field comes back and YOU run it.
  if (G.turnoverSpotYou != null && G.pickCaught && !G.twoPlayer && window.TDPickRet && TDPickRet.ready()) {
    const s = G.turnoverSpotYou; G.turnoverSpotYou = null; G.pickCaught = false;
    startPickReturn(s);
    return;
  }
  G.pickCaught = false;
  if (G.turnoverSpotYou != null) {
    const s = G.turnoverSpotYou; G.turnoverSpotYou = null;
    document.body.classList.remove('returning');
    setupPlay({ los: s, down: 1, fd: Math.min(s + 10, 100) });
  } else if (G.lastDriveEnd === 'punt' && window.TDPunt) {
    // 🙋 THEY PUNTED — so this is a PUNT RETURN, with a fair catch on offer and
    // a muff to be afraid of. Without puntreturn.js this falls through to the
    // kickoff it always was.
    startPuntReturn();
  } else if (!G.twoPlayer && window.TDHands && (G.lastDriveEnd === 'touchdown' || G.lastDriveEnd === 'fieldgoal') && TDHands.advise(handsContext())) {
    // 🙌 THE HANDS TEAM (handsteam.js): they just scored and are STILL a score behind, late — they do not kick it deep, they kick it onside.
    startCpuOnside();
  } else {
    startKickoff();
  }
}

// ============================================================
// 🛡 DEFENSE (1-player): watch the opponent's drive, tap to advance
// ------------------------------------------------------------
// Chasing a ball carrier is gone for single-player. Now defense is a quick,
// tap-through play-by-play on a SMALL FIELD MAP: each tap runs one of the
// opponent's plays (a run or a pass, decided by difficulty, YOUR defense
// rating and the weather), and the drive ends on a score, a punt, a turnover,
// or a stop on downs — then the ball comes back to you. It reuses the same
// cpuDriveEnd()/finishCpuDrive() that the old live defense used, so scoring &
// possession are unchanged. (2-player keeps LIVE defense — see startCpuDrive —
// so Player 2 still gets to run the red offense on their turn.)
// ============================================================
const DefenseSim = (function () {
  const $id = id => document.getElementById(id);
  const panel = show => { const el = $id('defense-sim'); if (el) el.style.display = show ? 'flex' : 'none'; };
  const ordinal = n => (n === 1 ? '1ST' : n === 2 ? '2ND' : n === 3 ? '3RD' : n === 4 ? '4TH' : n + 'TH');

  // Show this drive's field map + down & distance from G.cpu. `line` = the
  // play-by-play sentence to show (HTML ok); omit to keep the current one.
  function render(line) {
    if (!G.cpu) return;
    const spot = Math.max(0, Math.min(100, G.cpu.spot));
    const bx = 5 + spot * 0.90;
    const fx = 5 + Math.min(100, G.cpu.spot + Math.max(0, G.cpu.togo)) * 0.90;
    const ball = $id('dsim-ball'); if (ball) ball.style.left = bx + '%';
    const fd = $id('dsim-fd'); if (fd) fd.style.left = fx + '%';
    const dd = $id('dsim-down'); if (dd) dd.textContent = ordinal(G.cpu.down) + ' & ' + (G.cpu.togo <= 0 ? 'GOAL' : G.cpu.togo);
    const tg = $id('dsim-togoal'); if (tg) tg.textContent = (100 - G.cpu.spot) + ' yds to the end zone';
    if (line != null) { const l = $id('dsim-log'); if (l) l.innerHTML = line; }
    const tap = $id('dsim-tap'); if (tap) tap.textContent = 'TAP TO CONTINUE ▶';
    // 🛡️ …and let defcall.js have the last word on that label, and on whether
    // the three call buttons belong on screen right now. Without it the panel
    // reads exactly as it always did.
    if (window.TDDefense) TDDefense.refresh();
    // 🧠 READ THE FORMATION (formation.js) — how THEY lined up for this snap. Hidden
    // when the drive is ending, and on 4th down until they decide to go for it (the
    // next tap there is a kick or a punt, not a play to read).
    if (window.TDFormation) TDFormation.refresh({
      ending: !!G.dsimEnding || (G.cpu.down === 4 && !G.cpu.goFor), down: G.cpu.down, togo: G.cpu.togo });
    // 📣 THE TWELFTH MAN (twelfth.js) — the timing bar above the call buttons.
    // ⚠️ AFTER endDrive has set `dsimEnding`, like the call buttons: a finished
    // drive must not still be offering to raise the roof.
    if (window.TDTwelfth) TDTwelfth.refresh({ ending: !!G.dsimEnding });
    // 🧊 …and icing.js gets the same last word about the kick row, which is
    // empty on every play except the one where they line up a field goal.
    if (window.TDIce) TDIce.refresh(iceContext());
    // ⏱ …and kneel.js gets the row under that: the TIMEOUT that answers a team running out the clock.
    if (window.TDKneel) TDKneel.refresh(kneelContext());
    // 🚫 …and blockkick.js gets the row under it: send everybody at THIS kick.
    // ⚠️ After endDrive has set `dsimEnding` and `dsimPending`, like the rows above.
    if (window.TDBlockKick) TDBlockKick.refresh(Object.assign(
      { ending: !!G.dsimEnding, kind: G.dsimPending && G.dsimPending.kind }, iceContext()));
  }

  // Begin the opponent's drive (G.cpu is already set by startCpuDrive).
  function start() {
    G.state = 'dsim';
    G.dsimEnding = false; G.dsimPending = null;
    G.dsimTip = null; if (window.TDTipped) TDTipped.cancel();   // 🙌 no tipped ball left over from the last drive
    if (G.dsimPile) { G.dsimPile = null; if (window.TDJump) TDJump.cancel(); }   // 🙌 …or a loose one
    if (G.dsimHail) { G.dsimHail = null; if (window.TDKnock) TDKnock.cancel(); }  // 🙏 …or a Hail Mary in the air
    if (window.TDKneel) TDKneel.clear();                        // ⏱ …or a timeout row
    document.body.classList.remove('kicking');
    document.body.classList.add('returning');
    const abbr = G.oppTeam ? G.oppTeam.abbr : 'CPU';
    const t = $id('dsim-team'); if (t) t.textContent = abbr;
    const ez = $id('dsim-ez-l'); if (ez) ez.textContent = abbr;
    panel(true);
    if (window.TDDefense) TDDefense.show();   // 🛡️ fresh call buttons for this drive
    render(pick(['They have the ball — call your defense! ▶', 'Their ball. What are we playing? ▶']));
    updateHUD();
  }

  // Decide ONE play's outcome from difficulty, YOUR defense rating & the weather.
  function play(tw, fm) {
    const dDef = window.TDDraft ? TDDraft.teamOverall().def : 65;
    const dStop = Math.min(1, Math.max(0, (dDef - 60) / 39));                 // 0..1: your defense strength
    // 📣 …times the HOME CROWD (crowd.js): the same noise number beginGame folds
    // into G.oppOff, so the live game and this sim can never disagree about how
    // loud it is. ×1 when the stands are empty or this file is missing.
    const crowd = (window.TDCrowd && TDCrowd.cpuPowMult) ? TDCrowd.cpuPowMult() : 1;
    // 🔥 …and MOMENTUM, the other live tilt on their offense. Capped at 4%,
    // under the crowd's 6%, and zero inside the meter's dead band — so most of
    // most games this is exactly 1 and nothing here changes at all.
    const mo = (window.TDMomentum && TDMomentum.cpuPowMult) ? TDMomentum.cpuPowMult() : 1;
    const cpuPow = ({ easy: 0.82, medium: 1.0, hard: 1.18 }[G.difficulty] || 1.0) * (1 - 0.30 * dStop) * crowd * mo
      * (tw ? tw.pow : 1);   // 📣 …and the roar YOU raised for this one snap (twelfth.js; ×1 without one)
    const wxCatch  = window.TDWeather ? TDWeather.catchMult()  : 1;
    const wxFumble = window.TDWeather ? TDWeather.fumbleMult() : 1;
    const hawk = (window.TDShop && TDShop.hawkBoost) ? TDShop.hawkBoost() : 0;  // 🖐 Ball Hawk: more takeaways
    const r = Math.random();
    // 📋 HOW OFTEN THEY THROW IT is this opponent's real tendency (scout.js) —
    // the very number the pre-kickoff Scouting Report showed you, so the card
    // is telling the truth. It was a flat 0.56 for every team in the league
    // before, and that is still exactly what you get with scout.js missing.
    // ⏱ THE COMPUTER HURRIES UP (Round 21, pick ④): trailing late in a half, they stop playing like it is the first quarter — more throws, hurried ones.
    // 🏳 …and a team that is behind with seconds left stops the clock
    if (cpuSpike()) return { r: 'inc', y: 0, side: 'pass', tag: 'spike', secs: CPU_SPIKE_SECS, t: pick(['They <b>spike it</b> to stop the clock.', 'Quick snap — <b>spiked</b>! The clock stops.', '<b>Spike!</b> They are saving time.']) };
    const hurry = cpuHurry();
    const passShare = Math.min(0.9, ((window.TDScout && TDScout.passLean) ? TDScout.passLean(G.oppTeam) : 0.56) + (hurry ? HURRY_PASS_ADD : 0));
    // 🛡️ THE DEFENSE YOU CALLED (defcall.js) — 🔥 blitz, 👤 man or 🛡 zone. It
    // does not add a second simulation: every one of these folds into the five
    // numbers this function was already rolling against. With no call made, or
    // with defcall.js missing, `D` is all-neutral and the play resolves with
    // exactly the numbers it had before v2.6.
    const D = (window.TDDefense && TDDefense.mods()) ||
              { sack: 0, stuff: 0, incomplete: 0, intAdd: 0, fumbleAdd: 0, bigPass: 0, bigRun: 0, passGain: 1, runGain: 1 };

    // 🧠 …the play they RUN is the one their formation was drawn for (formation.js):
    // still this team's real tendency, nudged by the down — only now you got to see
    // it coming. Without that file it is the roll it always was.
    if (fm ? fm.intent === 'pass' : Math.random() < passShare) {              // ---- PASS ----
      // 🙌 THE TIPPED BALL (tipped.js). The interception roll used to be the whole story;
      // now it starts a tipped ball you get to PLAY, and so does a share of the
      // incompletions. The two outcomes are built up front (`win` = the pick it was
      // before, `lose` = it hits the turf) and DefenseSim.tap() lets you decide which.
      // ⚠️ It REPLACES the roll, it does not add one — see tipped.js for the numbers.
      const winRes  = () => ({ r: 'int', y: 0, side: 'pass', t: pick(['<b>INTERCEPTED!</b> Your ball!', '<b>PICKED OFF!</b> You got it!']) });
      const loseRes = () => ({ r: 'inc', y: 0, side: 'pass', tag: 'tip', t: pick(['<b>Tipped</b> — and it hits the turf.', '<b>Tipped</b> — it slips through your hands.', '<b>Tipped</b> — so close!']) });
      const tip = from => window.TDTipped
        ? { r: 'tip', y: 0, side: 'pass', hawk, win: winRes(), lose: loseRes() }
        : (from === 'int' ? winRes() : { r: 'inc', y: 0, side: 'pass', t: pick(['Incomplete pass.', 'Pass broken up!', 'Overthrown — incomplete.']) });
      // 🏃 …and an interception is a RETURN now (pickreturn.js), which makes each one worth more, so there are fewer of them: the base
      // roll and the share of incompletions that are tipped both go through PICK_SCALE (×1 without the file). Ball Hawk gear and the
      // defense you called still add on top, unscaled.
      const ps = window.TDPickRet ? TDPickRet.pickScale() : 1;
      if (r < (0.045 + dStop * 0.03) * TAKEAWAY_SCALE * ps + hawk + D.intAdd) return tip('int');
      const inc = Math.min(0.72, (0.34 + (1 - wxCatch) * 0.6 + dStop * 0.10) / Math.max(0.6, cpuPow) + D.incomplete + (tw ? tw.incomplete : 0) + (hurry ? HURRY_INC_ADD : 0));
      if (Math.random() < inc) {
        if (window.TDTipped && Math.random() < TDTipped.TIP_OF_INC * ps) return tip('inc');
        return { r: 'inc', y: 0, side: 'pass', t: pick(['Incomplete pass.', 'Pass broken up!', 'Overthrown — incomplete.']) };
      }
      // 🏊 THE SWIM MOVE (swim.js): the sack is no longer one roll — you get past your man or you do not. It REPLACES the sack roll (the
      // moment comes up 1.74× as often so an ordinary thumb's sack rate is unchanged); a lost moment is the completion this play would have been.
      // 🕵 THE SCRAMBLE (defcall.js, Round 21 pick ②): on 3rd/4th and 6+ the quarterback sometimes pulls it down and runs. A SPY shuts it.
      if (G.cpu && G.cpu.down >= 3 && G.cpu.togo >= 6 && Math.random() < (G.scrambleP != null ? G.scrambleP : SCRAMBLE_P)) {   // (G.scrambleP: a tests-only knob)
        if (D.spy) return { r: 'gain', y: Phaser.Math.Between(0, 2), side: 'pass', tag: 'spied', t: '<b>The spy has him!</b> Scramble stopped for ' + 'a short gain.' };
        const sy = Math.round(Phaser.Math.Between(7, 18) * cpuPow);
        return { r: 'gain', y: sy, side: 'pass', tag: 'scramble', t: 'Quarterback <b>scrambles</b> for <b>' + sy + '</b>!' };
      }
      const longDown = !!(G.cpu && G.cpu.down >= 3 && G.cpu.togo >= 6);        // 🕵 the downs a quarterback runs: their ordinary passes are a little less sure there, to pay for the scramble
      const sackP = 0.10 + dStop * 0.10 + D.sack;
      const swim = !!(window.TDSwim && TDSwim.ready());
      const completion = () => {
        let y = Math.round(Phaser.Math.Between(4, 16) * cpuPow * D.passGain * (longDown ? (G.longFix != null ? G.longFix : LONG_FIX) : 1) * (hurry ? HURRY_YARDS : 1));
        if (Math.random() < 0.08 + D.bigPass) y += Phaser.Math.Between(10, 26);
        return { r: 'gain', y, side: 'pass', t: 'Pass complete for <b>' + y + '</b>.' };
      };
      if (Math.random() < (swim ? Math.min(0.9, sackP * TDSwim.FREQ) : sackP)) {
        const y = -Phaser.Math.Between(3, 8);
        const sack = { r: 'gain', y, tag: 'sack', side: 'pass', t: '<b>SACK!</b> ' + y + ' yards.' };
        if (!swim) return sack;
        // 💪 a share of rushes are BULL RUSHES (swim.js): harder to land, but the throw he makes after one is hurried even if you miss
        const bull = Math.random() < TDSwim.BULL.share;
        const lose = completion();
        if (bull) { lose.y = Math.max(1, Math.round(lose.y * TDSwim.BULL.hurry)); lose.t = 'Hurried by the <b>bull rush</b> — complete for <b>' + lose.y + '</b>.'; }
        return { r: 'pile', kind: 'swim', bull, y: 0, side: 'pass', hawk: 0, win: sack, lose };
      }
      return completion();
    }
    // ---- RUN ----
    // The ordinary run — what this function hands back when nothing fumbles. It is a function because a fumble they FALL ON is this
    // very run too (see below).
    const ordinaryRun = (allowChase) => {
      if (Math.random() < 0.18 + dStop * 0.15 + D.stuff) { const y = Phaser.Math.Between(-3, 1); return { r: 'gain', y, side: 'run', t: y < 0 ? ('Tackled for a loss (' + y + ').') : (y === 0 ? 'Stuffed — no gain!' : 'Run for ' + y + '.') }; }
      let y = Math.round(Phaser.Math.Between(1, 8) * cpuPow * D.runGain * (hurry ? HURRY_YARDS : 1));
      // 💥 THE SHOESTRING TACKLE (chase.js): a BREAKAWAY is no longer a number — you chase him down, or you do not. It REPLACES the breakaway
      // (they are 1.52× as common to keep an ordinary thumb's yards unchanged); a miss is exactly the old breakaway, a hit keeps 35% of the extra yards.
      const chase = allowChase !== false && !!(window.TDChase && TDChase.ready());
      if (Math.random() < (0.08 + D.bigRun) * (chase ? TDChase.FREQ : 1)) {
        const extra = Phaser.Math.Between(10, 30);
        if (!chase) { y += extra; }
        else {
          const gone = y + extra;
          return { r: 'pile', kind: 'chase', y: 0, side: 'run', hawk: 0,
                   win: { r: 'gain', y: TDChase.savedYards(y, extra), side: 'run', tag: 'chased', t: '<b>Shoestring tackle!</b> Run for <b>' + TDChase.savedYards(y, extra) + '</b> yards.' },
                   lose: { r: 'gain', y: gone, side: 'run', t: 'Run for <b>' + gone + '</b> yards.' } };
        }
      }
      return { r: 'gain', y, side: 'run', t: 'Run for <b>' + y + '</b> yards.' };
    };
    // 🙌 FALL ON IT (fallon.js). A fumble used to be YOUR ball every time. Now it is a loose ball and you play it, exactly like
    // the tipped ball: the two outcomes are built up front (`win` = the recovery it always was, `lose` = they fall on it and the play
    // is the run it was) and DefenseSim.tap() lets you decide. ⚠️ It must not change how often you take the ball away, so the
    // chance of a fumble is multiplied by 1 / (an ordinary thumb's recovery) — everything that fed it (Ball Hawk, the defense you
    // called, the weather) goes through the same factor, so it is worth what it was. ⚠️ AND A FAILED RECOVERY IS THE NORMAL RUN, not
    // a 0-yard play: the extra fumbles it took to keep takeaways level were runs before, and a dead down costs a drive far more than
    // its yards (measured: scoring fell 2.7% with a dead down, and matches the old game exactly with the run). With fallon.js missing
    // nothing changes at all.
    const fumP = ((0.03 + dStop * 0.02) * TAKEAWAY_SCALE + hawk * 0.5 + D.fumbleAdd) * wxFumble;
    const loose = !!(window.TDFallOn && TDFallOn.ready());
    const strip = loose && !!(window.TDStrip && TDStrip.ready());          // ✋ STRIP THE BALL (strip.js): the moment in FRONT of the fumble
    if (r < (loose ? fumP * TDFallOn.FREQ * (strip ? TDStrip.FREQ : 1) : fumP)) {
      const got = () => ({ r: 'fum', y: 0, side: 'run', t: loose ? pick(['<b>FUMBLE!</b> You fell on it!', '<b>FUMBLE!</b> You recovered it!', '<b>FUMBLE!</b> Your ball!']) : '<b>FUMBLE!</b> You recovered it!' });
      if (!loose) return got();
      const run = ordinaryRun(false);          // (a lost recovery is a plain run: never a breakaway moment inside a fumble moment)
      const inner = { r: 'pile', y: 0, side: 'run', hawk, win: got(),
               lose: { r: 'gain', y: run.y, side: 'run', tag: 'fumlost', t: pick(['<b>FUMBLE</b> — but they fall on it.', '<b>FUMBLE</b> — it bounces right back to them.', '<b>FUMBLE</b> — and they pounce on it.']) + ' ' + run.t } };
      if (!strip) return inner;
      // ✋ …and with strip.js you have to RIP it out first: a win is the loose ball above, a miss is the ordinary run (never a dead down)
      return { r: 'pile', kind: 'strip', y: 0, side: 'run', hawk, win: inner,
               lose: { r: 'gain', y: run.y, side: 'run', t: pick(['He clawed at it — but the runner hung on.', 'You got a hand on the ball… he held it tight.', 'Close! He had it covered up.']) + ' ' + run.t } };
    }
    return ordinaryRun();
  }

  // Apply a play to the drive: move the ball, update downs, end it if it's over.
  function apply(p) {
    if (window.TDHalfAdj && (p.side === 'run' || p.side === 'pass')) TDHalfAdj.noted(p.side, p.r === 'gain' ? p.y : 0);   // 🗣 what they did this half, for the halftime panel
    // 🛡️ Put the defense you called on the front of the play-by-play line, and
    // use the call up: one call, one play, choose again next down. Covers both
    // the normal line AND a drive-ending one, because both read p.t.
    if (window.TDDefense) p.t = TDDefense.consume() + p.t;
    G.cpuClockRunning = (p.r === 'gain' && p.tag !== 'spike');    // 🏳 a completed play or a run keeps the clock moving: the only time a spike helps them
    // ⏱ …a team in a hurry skips the huddle: a play that keeps the clock running costs half (an incomplete already stops it)
    const hurriedSecs = (p.secs == null && p.r !== 'inc' && cpuHurry()) ? Math.round(TIME_RUN_PLAY * HURRY_CLOCK) : null;
    advanceClock(p.secs != null ? p.secs : hurriedSecs != null ? hurriedSecs : (p.r === 'inc' ? TIME_INCOMPLETE : TIME_RUN_PLAY));   // 🧎 a kneel brings its own number
    // 📊 THE DEFENSIVE BOX SCORE (gamestats.js): write down WHO made this play.
    // ⚠️ BEFORE the branches below, because every one of them can end the drive
    // and the takeaway on a drive-ending play has to find its man already credited.
    // (A kneel is nobody's tackle.)
    if (window.TDGameStats && TDGameStats.noteDefense && p.tag !== 'kneel' && p.tag !== 'spike' && !(p.tag === 'hail' && p.r === 'gain')) TDGameStats.noteDefense(p);   // (a spike is nobody's pass breakup either)   // (a kneel is nobody's tackle; neither is a Hail Mary caught in the end zone)
    if (p.r === 'int' || p.r === 'fum') {
      if (window.TDDrives) TDDrives.play('opp', G.cpu.spot);
      splash(p.r);
      const where = takeawaySpot(p.r, p);                       // 📍 the ball is where it was taken, not on a kickoff
      // 🏃 A pick caught in the field of play is run back (pickreturn.js): takeYourBall() starts the return instead of your drive.
      G.pickCaught = p.r === 'int' && !G.turnoverTouchback && !!(window.TDPickRet && TDPickRet.ready());
      endDrive('turnover', p.r === 'int' ? (G.pickCaught ? 'INTERCEPTED — RUN IT BACK!' : 'INTERCEPTED — YOUR BALL!') : 'FUMBLE — YOUR BALL!', p.t + where);
      return;
    }
    G.cpu.spot = Math.max(1, Math.min(100, G.cpu.spot + p.y));
    if (window.TDDrives) TDDrives.play('opp', G.cpu.spot);      // 📋 one more play of their drive
    if (G.cpu.spot >= 100) { endDrive('touchdown', null, '<b>TOUCHDOWN ' + (G.oppTeam ? G.oppTeam.abbr : '') + '!</b>'); return; }
    G.cpu.togo -= p.y;
    let extra = '';
    if (G.cpu.togo <= 0) { G.cpu.down = 1; G.cpu.togo = 10; G.cpu.goFor = false; extra = ' <b>1st down.</b>'; }
    else G.cpu.down++;
    if (G.cpu.down > 4) { if (window.TDSound) TDSound.sting('td'); splash('stop'); endDrive('turnover', 'STOPPED ON DOWNS — YOUR BALL!', p.t + takeawaySpot('downs', p)); return; }
    // 🕺 A sack that ALSO ended the drive is celebrated once, as the stop above.
    if (p.tag === 'sack') splash('sack');
    render(p.t + extra);
  }

  // 🕺 SACK DANCE (celebration.js): the defense gets the move you picked for
  // touchdowns. One call, one caption; a missing file is simply no dance.
  function splash(kind) { if (window.TDCeleb && TDCeleb.splash) TDCeleb.splash(kind); }

  // 📍 TAKEAWAYS AT THE SPOT (Round 17, pick ②). An interception, a fumble recovery or a stop on downs used to hand you
  // a KICKOFF — your returner, eight yards from your own goal line — whatever part of the field it happened in: a pick at
  // their 30 was worth a return from your own 8. (`cpuDriveEnd` set a spot for a blocked kick, a missed field goal and a
  // safety, but never for a turnover, so `takeYourBall()` fell through to `startKickoff()`.) Now the ball is where it was
  // taken, exactly as it already was after a block or a miss.
  //   · a stop on downs / a fumble: right where the play started (their yard line = `G.cpu.spot`)
  //   · an interception: the pass was caught DOWNFIELD, INT_DEPTH yards past where they were
  //   · caught in YOUR end zone: a touchback, your ball at your own 20
  // (The live RETURN of an interception is pick ⑦; until then it is spotted where it was caught.)
  // ⚠️ AND THEY HAD TO GET RARER, OR THE FIX IS A BUFF. Spotting takeaways at the real spot moves your average start after one
  // from your own ~28 to your own ~47 — about +1.1 expected points a takeaway — and a takeaway happened on 23 of every 100 of
  // their drives (the real number is nearer 11). Measured over 12,000 drives against all 32 opponents with this very panel code
  // and the tipped ball's two numbers decided on the spot (expected points of a drive ≈ 0.058 per yard from your own 20): your
  // margin per CPU drive went from −0.11 to +0.15 — about +2.2 points a game for nothing. Scaling the BASE interception and
  // fumble rolls by 0.5 puts it back to −0.11 (takeaways 15 per 100 drives, their scoring up from 0.91 to 1.10 points a drive):
  //     scale   takeaways/100   their pts/drive   your margin/drive
  //     old        22.6             0.905             −0.111   (a takeaway was a kickoff from your own 8)
  //     1.0        22.2             0.906             +0.149
  //     0.8        19.1             0.987             +0.030
  //     0.65       17.9             1.033             −0.028
  //     0.5        15.4             1.095             −0.112   ← this one
  // (An early run WITHOUT the tipped ball said 0.6: the picks that come out of tipped incompletions are not scaled, so the real
  // game needs a harder cut.) Ball Hawk gear and your defensive calls still add on top, unscaled, so they are worth what they were.
  const TAKEAWAY_SCALE = 0.5;
  // ⏱ THE COMPUTER HURRIES UP: when THEY trail late in a half (Q2 or the last quarter, 2:00 or less, not overtime) they run a two-minute offense.
  // The lever is the huddle, exactly as 🏃 hurry.js treats yours: a play that keeps the clock running costs HURRY_CLOCK of 32 seconds. The price
  // is real: their throws are hurried (HURRY_INC_ADD more incompletions), everything gains HURRY_YARDS as much, and they throw HURRY_PASS_ADD
  // more often. ⚠️ TRADES YARDS FOR TIME, it is not free time: tuned so the chance they reach field-goal range inside ninety seconds is a real
  // but modest threat (DEVLOG v4.75).
  const HURRY_CLOCK = 0.5, HURRY_YARDS = 0.88, HURRY_INC_ADD = 0.05, HURRY_PASS_ADD = 0.12;
  // 🏳 THE COMPUTER SPIKES IT (Round 21, pick ⑤): behind, under 30 seconds, the last play kept the clock running, a down to spare: they spike it —
  // 6 seconds, no yards, the down is gone. It is exactly clockplay.js's SPIKE rule for YOU, applied to them, and it only happens when it is right.
  // ⚠️ IT COSTS THEM A DOWN AND SAVES ONLY 6–10 SECONDS in this engine's clock (every play costs 12 or more), so it is neutral at best — measured
  // in DEVLOG v4.76. It is here because a team that is behind with 20 seconds left and does NOT spike looks wrong, not because it is a weapon.
  const CPU_SPIKE_WINDOW = 22, CPU_SPIKE_SECS = 6;   // (22, not 30: a wider window made the spike HURT them — see DEVLOG v4.76)
  function cpuSpike() {
    if (G.noCpuSpike || G.gameOver || G.overtime || !G.cpu || !G.cpuClockRunning || G.clockStopped) return false;
    if (G.quarter !== 2 && G.quarter !== NUM_QUARTERS) return false;
    if (!(G.clock > CPU_SPIKE_SECS && G.clock <= CPU_SPIKE_WINDOW)) return false;
    if (!(G.oppScore < G.score)) return false;                    // they are behind
    return G.cpu.down >= 1 && G.cpu.down <= 3;                    // a down to spare (never on 4th)
  }
  function cpuHurry() {
    if (G.gameOver || G.overtime || !G.cpu) return false;
    if (G.quarter !== 2 && G.quarter !== NUM_QUARTERS) return false;
    if (!(G.clock > 0 && G.clock <= 120)) return false;
    return G.oppScore < G.score;                                   // they are behind
  }
  const LONG_FIX = 0.85;                                 // 🕵 the ordinary-pass yards factor on those downs that pays for the scramble (tuned below)
  const SCRAMBLE_P = 0.20;                               // 🕵 the share of 3rd/4th-and-6+ pass plays that become a quarterback scramble (tuned in DEVLOG v4.73)
  const INT_DEPTH_MIN = 4, INT_DEPTH_MAX = 22;          // yards downfield the pass was caught (mean 13)
  const TAKEAWAY_TOUCHBACK = 20;                         // a pick in your own end zone starts you here
  // "on your own 38" / "at midfield" / "on their 41" — from YOUR side of the ball
  function yourLine(mine) { return mine === 50 ? 'at midfield' : mine < 50 ? 'on your own ' + mine : 'on their ' + (100 - mine); }
  function takeawaySpot(kind, p) {
    // 🙏 a Hail Mary that comes down in YOUR hands came down in your end zone: a touchback, wherever they heaved it from
    if (p && p.tag === 'hail' && kind === 'int') { G.turnoverTouchback = true; G.turnoverSpotYou = TAKEAWAY_TOUCHBACK; return ' <b>Touchback</b> — your ball at your own ' + TAKEAWAY_TOUCHBACK + '.'; }
    let at = G.cpu.spot;                                          // their yards from THEIR goal: the line the play started on
    if (kind === 'int') at += Phaser.Math.Between(INT_DEPTH_MIN, INT_DEPTH_MAX);
    let mine = Math.round(100 - at);                              // …which is this many yards from YOUR goal
    let touchback = false;
    if (mine <= 0) { mine = TAKEAWAY_TOUCHBACK; touchback = true; }
    G.turnoverSpotYou = Phaser.Math.Clamp(mine, 1, 99);
    G.turnoverTouchback = touchback;                              // 🏃 a pick in your own end zone is not run back
    if (touchback) return ' <b>Touchback</b> — your ball at your own ' + TAKEAWAY_TOUCHBACK + '.';
    // 🏃 a pick caught in the field of play is run back (pickreturn.js)
    if (kind === 'int' && window.TDPickRet && TDPickRet.ready()) return ' <b>Caught ' + yourLine(G.turnoverSpotYou) + ' — run it back!</b>';
    return ' <b>Your ball ' + yourLine(G.turnoverSpotYou) + '.</b>';
  }

  // The drive is over — show the final line, then the NEXT tap hands off (via
  // cpuDriveEnd, exactly like the old live defense did).
  function endDrive(kind, msg, line) {
    // ⚠️ SET THE FLAG BEFORE RENDERING. The repaint asks whether this drive has
    // ended — 🛡️ defcall.js hides the call buttons and puts "TAP TO CONTINUE"
    // back when it has — and rendering first meant the panel drew the answer to
    // the previous question: a finished drive still offering you a blitz.
    // Nothing else in render() reads this flag.
    G.dsimEnding = true;
    G.dsimPending = { kind, msg };
    render(line);
  }

  // One tap advances everything.
  function tap() {
    if (G.state !== 'dsim') return;
    // 🙌 A tipped ball is live: every tap (and SPACE) is the GRAB, not a new play.
    if (G.dsimTip) { if (window.TDTipped) TDTipped.press(); return; }
    // 🙌 …and so does a loose ball (fallon.js): the moment's own overlay is on top of this panel, so a tap normally never gets
    // here — but SPACE reaches the game by another road, and it must press the moment, never start the next play.
    // (If nothing is actually live — something cancelled the moment — the flag is stale: clear it and carry on, never strand the panel.)
    if (G.dsimPile) { if (window.TDJump && TDJump.active()) { TDJump.press(); return; } G.dsimPile = null; }
    // 🙏 …and so does a Hail Mary in the air (knockdown.js): the beat before the moment swallows every tap, the moment itself takes them.
    // (A flag older than the whole thing can possibly take is stale — clear it and carry on, never strand the panel.)
    if (G.dsimHail) {
      if (window.TDJump && TDJump.active()) { TDJump.press(); return; }
      if (performance.now() - G.dsimHail.t0 < HAIL_STALE_MS) return;
      G.dsimHail = null;
    }
    // A drive just ended? This tap hands the ball back.
    if (G.dsimEnding) {
      const pk = G.dsimPending; G.dsimEnding = false; G.dsimPending = null;
      panel(false);
      if (pk) cpuDriveEnd(pk.kind, pk.msg);
      return;
    }
    // Settle the quarter/half clock at this play boundary (like defenseNextPlay).
    const t = tickPeriodAtBoundary();
    if (t === 'gameover') { panel(false); endGame(); return; }
    if (t === 'halftime') { panel(false); startBreak('half', secondHalfKick()); return; }  // 🪙 see secondHalfKick
    if (t === 'qbreak')   { panel(false); startBreak('q', () => { if (G.cpu) { G.state = 'dsim'; panel(true); render(); } }); return; }
    // 4th down: they decide — usually kick (FG in range / punt), sometimes go for it.
    if (G.cpu.down === 4 && !G.cpu.goFor) {
      const fgDist = (100 - G.cpu.spot) + 17;
      if (fgDist <= FG_MAX_DIST && Math.random() < 0.85) {
        // 🧊 Tell icing.js a kick is on the way BEFORE the panel repaints, so
        // the ❄️ ICE HIM row is there on the same frame the unit trots out —
        // you get the whole "tap to continue" beat to decide (src/icing.js).
        if (window.TDIce) TDIce.begin(fgDist);
        endDrive('fieldgoal', null, '4th down — they send out the <b>field-goal</b> unit…');
        return;
      }
      if (!(G.cpu.togo <= 2 && G.cpu.spot > 40 && Math.random() < 0.5)) { endDrive('punt', null, '4th down — they <b>punt</b> it away…'); return; }
      G.cpu.goFor = true;                                   // GO FOR IT → run the 4th-down play now
      render("4th down — they're <b>GOING FOR IT!</b>");
      return;
    }
    // 🧎 THEY KNEEL IT OUT (kneel.js): ahead in the last period with a clock the kneels they have left can run out →
    // victory formation. The roar and the formation read belong to a snap nobody takes, so they are spent here.
    const kneel = window.TDKneel ? TDKneel.advise(kneelContext()) : null;
    if (kneel) {
      if (window.TDTwelfth) TDTwelfth.take();
      if (window.TDFormation) TDFormation.take();
      if (window.TDSound) TDSound.sting('stuff');
      apply({ r: 'gain', y: -1, side: 'run', tag: 'kneel', secs: kneel.secs,
              t: pick(['🧎 They line up in the <b>victory formation</b> and take a knee.', '🧎 <b>Kneel down.</b> The clock keeps running.', '🧎 They <b>take a knee</b> and bleed the clock.']) });
      return;
    }
    // 📣 THE TWELFTH MAN: the roar you raised belongs to THIS snap only. A loud
    // enough house can make them jump before the ball is even snapped — a
    // FALSE START, −5, same down. ⚠️ It is not `apply()`: no down is used, no
    // clock runs, and the defence you called stays armed for the replay.
    const tw = window.TDTwelfth ? TDTwelfth.take() : null;
    if (tw && Math.random() < tw.falseStart) {
      TDTwelfth.noteFalseStart();
      G.cpu.spot = Math.max(1, G.cpu.spot - 5);
      G.cpu.togo += 5;
      if (window.TDSound) TDSound.sting('stuff');
      render(TDTwelfth.falseStartLine());
      return;
    }
    const fm = window.TDFormation ? TDFormation.take() : null;     // 🧠 this snap's look + what it really was
    // 🙏 KNOCK IT DOWN (knockdown.js): the very last snap of a half, or of a game they are losing by a score or less, from 25+ yards
    // out, is a Hail Mary — and you get the moment. It is the offense's own rule (`TDHail.advise`) asked from their side. ⚠️ AFTER the
    // false-start check (a false start is not a snap) and the formation read (that look belonged to a play they are not running).
    const hail = window.TDKnock ? TDKnock.advise(cpuHailContext()) : null;
    if (hail) { startCpuHail(hail); return; }
    const played = play(tw, fm);
    if (fm && fm.bluff) {                                                  // 🎭 say so when they lied
      const pre = TDFormation.bluffLine(fm);
      if (played.kind === 'strip') { played.win.win.t = pre + played.win.win.t; played.win.lose.t = pre + played.win.lose.t; played.lose.t = pre + played.lose.t; }   // ✋ a strip holds a loose ball inside it
      else if (played.win) { played.win.t = pre + played.win.t; played.lose.t = pre + played.lose.t; }   // a tipped ball or a loose ball: two endings
      else played.t = pre + played.t;
    }
    // 🙌 …and a TIPPED ball is not decided yet: you decide it (tipped.js). If there is
    // nothing to draw it on, it falls back to the pick it would have been.
    if (played.r === 'tip') {
      G.dsimTip = played;
      const drawn = TDTipped.begin(played.hawk, caught => { G.dsimTip = null; apply(caught ? played.win : played.lose); });
      if (!drawn) { G.dsimTip = null; apply(played.win); }
      return;
    }
    // 🙌 …and so is a LOOSE ball (fallon.js): the field holds still and you try to fall on it. `play()` only builds one when the
    // moment can be drawn, and if the panel somehow cannot be, it is the recovery it always was.
    if (played.r === 'pile') {
      // (a function because ✋ STRIP THE BALL chains into 🙌 FALL ON IT: a stripped ball is a pile of its own)
      const runPile = (pl) => {
        G.dsimPile = pl;
        render(pl.kind === 'chase' ? '<b>BREAKAWAY!</b> He is clear — run him down!' : pl.kind === 'swim' ? (pl.bull ? '<b>PASS RUSH!</b> You have your man on his heels — drive him back!' : '<b>PASS RUSH!</b> You beat your man — get to the quarterback!') : pl.kind === 'strip' ? '<b>WRAPPED UP!</b> Reach in and rip the ball out!' : '<b>FUMBLE!</b> The ball is loose…');
        const startMoment = pl.kind === 'chase' ? (cb => TDChase.begin(cb)) : pl.kind === 'swim' ? (cb => TDSwim.begin(cb, pl.bull)) : pl.kind === 'strip' ? (cb => TDStrip.begin(cb)) : (cb => TDFallOn.begin(pl.hawk, cb));   // 💥 the same slot, a different moment
        const drawn = startMoment(got => {
          if (G.dsimPile !== pl || G.state !== 'dsim') return;      // the game moved on (a restart, a quit) while the ball was bouncing
          G.dsimPile = null;
          if (pl.kind === 'strip' && got) { runPile(pl.win); return; }
          apply(got ? pl.win : pl.lose);
        });
        if (!drawn) {
          G.dsimPile = null;
          if (pl.kind === 'strip') { if (Math.random() < TDStrip.ORDINARY) runPile(pl.win); else apply(pl.lose); }
          else apply(pl.kind === 'chase' ? pl.lose : pl.kind === 'swim' ? (Math.random() < (pl.bull ? TDSwim.BULL.ordinary : TDSwim.ORDINARY) ? pl.win : pl.lose) : pl.win);   // (no panel to draw: a fumble is the recovery it was, a breakaway is the breakaway it was)
        }
      };
      runPile(played);
      return;
    }
    apply(played);
  }

  // 🙏 What the Hail Mary rule needs to know, from THEIR side of the ball: `my` is THEM, `opp` is YOU, `spot` is their own-goal yard line.
  const HAIL_STALE_MS = 6000;     // the beat (0.9s) + the flight (1.65s) + the result (0.65s) is about 3.2s; a flag older than 6s is a leftover
  function cpuHailContext() {
    return { down: G.cpu.down, quarter: G.quarter, quarters: NUM_QUARTERS, clock: G.clock, my: G.oppScore, opp: G.score,
             spot: G.cpu.spot, overtime: G.overtime, stopped: G.clockStopped, twoPt: false };
  }
  // They heave it. The panel says so, a beat later the moment drops in, and whatever you did finishes the play through `apply()` —
  // so the box score, the drive chart, the defense you called and every ending (their touchdown and try, the half, the final whistle)
  // are exactly the ones an ordinary play uses.
  function startCpuHail(h) {
    G.dsimHail = { t0: performance.now() };
    const lastPeriod = G.quarter >= NUM_QUARTERS;
    const call = () => (window.TDDefense && TDDefense.armed ? TDDefense.armed() : null);   // read when the panel appears: the label and the effect always agree
    const hawk = (window.TDShop && TDShop.hawkBoost) ? TDShop.hawkBoost() : 0;
    render(TDKnock.line(G.clock, lastPeriod));
    TDKnock.begin({ dist: h.dist, call, hawk }, won => {
      if (!G.dsimHail || G.state !== 'dsim') return;      // the game moved on (a restart, a quit) while the ball was in the air
      G.dsimHail = null;
      const end = TDKnock.ending(won, h.dist, lastPeriod);
      if (end.r === 'inc') { if (window.TDSound) TDSound.sting('td'); splash('knock'); }   // you knocked it down: the fanfare and your move
      apply(end);
    });
  }

  function wire() {
    const el = $id('defense-sim');
    if (el) el.addEventListener('pointerdown', e => { e.preventDefault(); tap(); });
  }

  // 🚩 A penalty took the drive's ENDING back (blockkick.js: you ran into the
  // kicker). `endDrive` had queued the kick as the end of the drive and the next
  // tap was about to resolve it, so this puts the drive back on the map: +yards
  // and a fresh set of downs, and the panel comes back up.
  function resume(yards, line) {
    G.state = 'dsim';
    G.dsimEnding = false; G.dsimPending = null;
    G.cpu.spot = Math.min(99, G.cpu.spot + yards);
    G.cpu.down = 1; G.cpu.togo = Math.min(10, 100 - G.cpu.spot); G.cpu.goFor = false;
    panel(true);
    render(line);
  }

  return { start, tap, wire, resume, _play: play, cpuHurry, cpuSpike };   // (_play: tests only — the headless sims call the real play() in a loop)
})();

// ============================================================
// QUARTER BREAKS & HALFTIME — the score, a breather… and an AD 📺
// ------------------------------------------------------------
// A little TV-style break between quarters: the score so far, a word from our
// sponsors (all sponsors are 100% imaginary and extremely silly), and "tap to
// continue". Halftime adds a note about who gets the ball next (the team that
// didn't get the opening kickoff). The break can't be tapped away for the first BREAK_MIN_MS, so a
// stray tap doesn't blow right through it.
// ============================================================
function startBreak(kind, resume) {
  G.state = 'qbreak';
  // 😮‍💨 The end of a quarter is a rest, and it has to be said HERE. gastank.js
  // ticks from `updateHUD`, and `updateHUD` does not run while a break screen is
  // up — a "if we're in qbreak, refill" check inside that file measured ZERO
  // ticks and would have sat there looking like it worked (src/gastank.js).
  if (window.TDGas) TDGas.timeout();
  G.breakResume = resume;
  G.breakReadyAt = G.scene.time.now + BREAK_MIN_MS;
  G.breakKind = kind;
  if (window.TDDrives) {                          // 📋 the half closes whatever drive is open; either break can read the chart
    if (kind === 'half') TDDrives.closeAll('END OF HALF');
    TDDrives.showBreakButton();
  }
  freezeEveryone();
  G.scene.cameras.main.stopFollow();
  if (routeGfx) routeGfx.clear();
  if (G.banner) { G.banner.destroy(); G.banner = null; }
  document.body.classList.add('kicking');       // hide the football buttons
  buildBreakOverlay(kind);
  // 🎉 Halftime Show: at the half, a quick tap-to-the-beat mini-game plays on
  // top of the break screen. When it's done it tucks away and you tap to start
  // the 2nd half as usual — the break/ad flow underneath is untouched.
  if (kind === 'half' && window.TDHalftime) TDHalftime.start();
  if (kind === 'half' && window.TDWeather && TDWeather.forecast) TDWeather.toast(TDWeather.forecast());   // 🌦 a front may be moving in: warn first
}

// Tap / SPACE ends the break and the game picks up where it left off.
function endBreak() {
  if (G.state !== 'qbreak') return;
  if (G.scene.time.now < G.breakReadyAt) return;   // too soon — let the break land
  if (G.breakKind === 'half' && window.TDHalfAdj && TDHalfAdj.gate(() => endBreak())) return;   // 🗣 the halftime adjustment panel holds the second half until you choose
  // 🏁 MERCY RULE (mercy.js): lead by 35+ going into the 3rd or 4th quarter and you may end it here. KEEP asks endBreak again (it only asks once).
  if (window.TDMercy && TDMercy.gate(() => endBreak(), () => { if (window.TDDrives) TDDrives.hideBreakButton(); destroyBreakOverlay(); G.breakResume = null; endGame(); })) return;
  if (window.TDDrives) TDDrives.hideBreakButton();
  destroyBreakOverlay();
  const resume = G.breakResume;
  G.breakResume = null;
  if (G.breakKind === 'half' && window.TDWeather && TDWeather.turn) { const wt = TDWeather.turn(); if (wt) sayComment(wt); }   // 🌦 …and then it arrives
  if (resume) resume(); else startKickoff();
}

function buildBreakOverlay(kind) {
  const s = G.scene, O = {};
  // Small helper: centered text pinned to the screen, above everything else.
  const mk = (y, str, size, color, opts = {}) => s.add.text(270, y, str, Object.assign({
    fontFamily: 'Arial Black, Arial', fontSize: size + 'px', color,
    stroke: '#000', strokeThickness: Math.max(3, Math.round(size / 6)), align: 'center'
  }, opts)).setOrigin(0.5).setScrollFactor(0).setDepth(62);

  O.bg = s.add.graphics().setScrollFactor(0).setDepth(60);
  O.bg.fillStyle(0x0a1020, 1); O.bg.fillRect(0, 0, 540, 720);

  O.title = mk(100, kind === 'half' ? '🏈 HALFTIME 🏈'
                                    : 'END OF THE ' + ordinal(G.quarter - 1) + ' QUARTER',
               28, '#ffe066');
  O.score = mk(172, `${G.team.abbr} ${G.score}   —   ${G.oppTeam.abbr} ${G.oppScore}`, 40, '#ffffff');

  // ---- the commercial break — an ANIMATED ad (see src/ads.js) ----
  O.adLabel = mk(232, 'COMMERCIAL BREAK', 13, '#aab4c8');
  if (window.TDAds) O.ad = TDAds.play(s);   // O.ad.destroy() runs at cleanup

  // Halftime: explain who gets the ball to start the second half.
  if (kind === 'half') {
    O.rule = mk(530, 'You took the opening kickoff,\nso the ' +
                     G.oppTeam.name + ' get the ball\nto start the second half.',
                14, '#8fd0ff');
  }

  O.hint = mk(kind === 'half' ? 632 : 560, 'tap to continue', 18, '#ffffff');
  s.tweens.add({ targets: O.hint, alpha: 0.25, duration: 550, yoyo: true, repeat: -1 });
  G.breakOverlay = O;
}

function destroyBreakOverlay() {
  const O = G.breakOverlay; if (!O) return;
  for (const k in O) if (O[k] && O[k].destroy) O[k].destroy();
  G.breakOverlay = null;
}

// ============================================================
// GAME OVER — the final score, and who won
// ============================================================
function endGame() {
  if (G.state === 'gameover') return;   // the whistle only blows once
  G.gameOver = true;
  G.state = 'gameover';
  if (hud.help) hud.help.setText('');   // no leftover "tackle whoever has the ball" on the final screen
  if (window.TDDrives) { TDDrives.closeAll('END OF GAME'); TDDrives.hideBreakButton(); }   // 📋
  // 📈 Finish the swing chart on the REAL result, not on wherever the last snap
  // left the estimate — the line has to end at 100% or 0% or the 📊 box score
  // would show a game that was never quite won (src/winprob.js).
  if (window.TDWin) TDWin.gameEnded(G.score, G.oppScore);
  if (window.TDSound) TDSound.sting(G.score > G.oppScore ? 'win' : 'lose');
  // 🪙 the game check: +25 for a win, +5 for a good try (before the FINAL
  // screen is built, so it can show everything you earned today).
  if (window.TDShop) TDShop.earn(G.score > G.oppScore ? 25 : 5);
  // 🔥 Streak Heater: extend (or snap) your win streak. On a win it pays an
  // escalating bonus into "coins this game" — do it BEFORE the FINAL screen is
  // built so the payday total already includes it — and flies in a fiery banner.
  // ⏱️ A Two-Minute Drill is practice — it never touches your win streak,
  // because failing one is the ordinary result and should cost you nothing.
  // 🎲 …and neither a drill nor a 🎲 house-rules game touches your win streak.
  // 🎲 A game you TOOK OVER from a sim at half time DOES count here — Max's call
  // on 2026-09-13, and he is right: you played it. (`G.simTakeover` still exists
  // so the game knows, it just no longer costs you anything.)
  // 🌟 …and so does a SUPERSTAR game, same date, same reasoning — which is why
  // that mode was made harder at the same time (see src/superstar.js). It stays
  // off the ladder, the coaches and the record book below.
  if (window.TDStreak && !G.drillGame && !G.houseGame && !G.allStarGame) TDStreak.recordResult(G.score > G.oppScore);
  // 📈 Progression XP: winning is worth a lot; a loss still earns some for playing.
  // Then cash in any level-ups (pays a coin bonus, into "coins this game") and
  // remember what to show on the FINAL screen below.
  G.xpEarned = 0; G.leveledTo = 0;
  if (window.TDProgress) {
    TDProgress.addXP(G.score > G.oppScore ? 40 : 15);
    G.xpEarned  = TDProgress.gameXP();
    G.leveledTo = TDProgress.claimLevelUps();   // the new level if we leveled up, else 0
  }
  if (window.TDChallenge) {                       // 📋 daily challenges: you finished a game
    TDChallenge.bump('play');
    if (G.score > G.oppScore) TDChallenge.bump('win');
  }
  if (window.TDDraft && TDDraft.addGrowth) TDDraft.addGrowth(G.score > G.oppScore);  // 🌱 your drafted players grow
  if (G.rivalGame && window.TDNemesis) {          // 😈 grudge match — update the rivalry
    if (G.score > G.oppScore && window.TDShop) TDShop.earn(15);   // beating your rival pays extra
    TDNemesis.recordResult(G.score > G.oppScore);
  }
  // 🏟️ Stadium gate receipts: your fans pay a bonus based on how big you've
  // built your home stadium — done before the FINAL screen so it's in the payday.
  if (window.TDStadium) TDStadium.gameBonus();
  // 🍿 Concession sales: every snack stand you own sold to the crowd all game
  // long — also before the FINAL screen, so it lands in the payday too.
  if (window.TDFood) TDFood.gameBonus();
  // 🐯 Your mascot worked the crowd all game and they tipped for it — before
  // the FINAL screen so the tip lands in the payday, and it reacts to the result.
  if (window.TDMascot) TDMascot.finish(G.score > G.oppScore, G.score);
  // 🏅 Ranked Ladder: a win earns a ⭐ (and maybe a promotion + coin bonus);
  // a loss can cost a division. A rank-change ribbon flies in. Before the FINAL
  // screen so any promotion coins count in this game's payday.
  // ⏱️ …and for the same reason a drill never moves the Ranked Ladder either.
  // 🎲 …and for exactly the same reason a house-rules game never moves it either.
  if (window.TDRanked && !G.drillGame && !G.houseGame && !G.allStarGame && !G.starGame) TDRanked.recordResult(G.score > G.oppScore);
  // 🎓 COACHING STAFF: a win is how your coaches level up. ⚠️ THIS LINE WAS
  // MISSING FROM v1.84 UNTIL v1.99 — staff.js had `gameWon` ready and nothing
  // ever called it, so for fifteen versions the screen promised "they get
  // better every time you win" and no coach ever levelled up once. Same guard
  // list as the streak and the ladder: a drill, a silly game or a showcase
  // doesn't count towards a coach's development either.
  if (window.TDStaff && TDStaff.gameWon && !G.drillGame && !G.houseGame && !G.allStarGame && !G.starGame) {
    TDStaff.gameWon(G.score > G.oppScore);
  }
  // ⏱️ TWO-MINUTE DRILL: record the attempt and pay it out — before the FINAL
  // screen so the coins land in the payday like everything else.
  if (G.drillGame && window.TDDrill) TDDrill.finish(G.score, G.oppScore, G.clock);
  // 🎃 Season Event payday — before the FINAL screen so it lands in the payday.
  // 🎲 …but a silly game never ticks an event off your collection.
  if (G.eventGame && window.TDEvents && !G.houseGame) TDEvents.finish(G.score > G.oppScore);
  // ⭐ PLAYER OF THE GAME: crown this game's star and pay their bonus — before
  // the FINAL screen, so the coins land in the payday. The spotlight card rolls
  // out a beat later, on top of the final score.
  if (window.TDGameStats) TDGameStats.finish({
    my: G.score, opp: G.oppScore,
    myAbbr: G.team ? G.team.abbr : 'YOU', oppAbbr: G.oppTeam ? G.oppTeam.abbr : 'OPP',
    myName: G.team ? G.team.name : 'Your team', oppName: G.oppTeam ? G.oppTeam.name : 'Them'
  });
  freezeEveryone();
  G.cpu = null;
  document.body.classList.add('kicking');   // hide the football buttons
  G.scene.cameras.main.stopFollow();
  buildGameOverOverlay();

  // Tell the tracker a game FINISHED — after your second finished game it
  // pops the friendly "Would you like to do a review?" (see src/stats.js).
  if (window.TDStats) TDStats.recordGameEnd();

  // 🏆 In a SEASON game, tell the season how it went — this records the result,
  // auto-plays the other teams' games, and moves the schedule/playoffs along.
  // We do it LAST, so the FINAL screen above still shows just THIS game's coins.
  if (G.seasonGame && window.TDSeason) {
    TDSeason.reportResult(G.score, G.oppScore);
    // 📚 DYNASTY: if that game ENDED the season, turn the page to the next year
    // (writes the history book, ages the roster, retires the old-timers).
    if (window.TDDynasty) TDDynasty.check();
  }

  // 🏆 In a PLAYOFF TOURNAMENT game, report the score to the bracket — it advances
  // you (or knocks you out) and auto-plays everyone else's games. Like the season
  // line above, done here so the FINAL screen still shows just THIS game's coins.
  if (G.playoffGame && window.TDPlayoffs) TDPlayoffs.reportResult(G.score, G.oppScore);

  // 🏅 Achievement badges: the "whole game" ones (shutout / blowout / comeback)
  // plus a refresh of the milestone badges (a win may have leveled you up or
  // won a title). Runs last so any fresh title is already counted.
  if (window.TDAchieve) TDAchieve.gameOver({ won: G.score > G.oppScore, my: G.score, opp: G.oppScore });

  // 📖 Record Book: check the "whole game" bests (most points, biggest win) and
  // flash a "NEW RECORD!" ribbon for anything you beat this game.
  if (window.TDRecords) TDRecords.gameOver({ my: G.score, opp: G.oppScore, won: G.score > G.oppScore });

  // 🎟️ Reward Road: finishing a game earns road points (a win earns more) —
  // they push you toward the next free reward tier.
  if (window.TDRoad) TDRoad.addPoints(G.score > G.oppScore);

  // 🃏 Card Packs: tick the free-pack meter — every few games earns a pack.
  if (window.TDCards && TDCards.gameDone()) {
    if (window.TDShop && TDShop.celebrate) TDShop.celebrate(null, '🃏', 'CARD PACK EARNED!');
  }

  // 🎲 HOUSE RULES: put the toys away — and note WHERE this line is. It must be
  // the LAST thing endGame does, because everything above asks "was this a silly
  // game?" before it counts anything. The first version cleared the flag up next
  // to freezeEveryone(), which is BEFORE TDRecords.gameOver() runs — so a
  // 42-point romp with a giant ball quietly set a real personal best anyway.
  // If you add anything to endGame that counts, put it ABOVE this line.
  if (window.TDHouse) TDHouse.endGame();
}

function buildGameOverOverlay() {
  const s = G.scene;
  const O = {};
  O.bg = s.add.graphics().setScrollFactor(0).setDepth(50);
  O.bg.fillStyle(0x06080f, 1); O.bg.fillRect(0, 0, 540, 720);   // solid — a clean FINAL screen

  const youWon  = G.score > G.oppScore;
  const headline = youWon ? 'YOU WIN!' : 'YOU LOSE';
  O.head = s.add.text(270, 170, 'FINAL', {
    fontFamily: 'Arial Black, Arial', fontSize: '30px', color: '#aab4c8',
    stroke: '#000', strokeThickness: 5 }).setOrigin(0.5).setScrollFactor(0).setDepth(52);

  O.score = s.add.text(270, 300,
    `${G.team.abbr} ${G.score}\n${G.oppTeam.abbr} ${G.oppScore}`, {
    fontFamily: 'Arial Black, Arial', fontSize: '64px', color: '#ffffff',
    stroke: '#000', strokeThickness: 8, align: 'center', lineSpacing: 10
  }).setOrigin(0.5).setScrollFactor(0).setDepth(52);

  O.result = s.add.text(270, 450, headline, {
    fontFamily: 'Arial Black, Arial', fontSize: '48px',
    color: youWon ? '#ffe066' : '#ff8a8a', stroke: '#000', strokeThickness: 7
  }).setOrigin(0.5).setScrollFactor(0).setDepth(52).setScale(0);
  s.tweens.add({ targets: O.result, scale: 1, duration: 450, ease: 'Back.Out' });

  O.winner = s.add.text(270, 512,
    (youWon ? G.team.name : G.oppTeam.name) + ' WIN!', {
    fontFamily: 'Arial Black, Arial', fontSize: '22px', color: '#ffffff',
    stroke: '#000', strokeThickness: 4 }).setOrigin(0.5).setScrollFactor(0).setDepth(52);

  // 🪙 Payday! Show the coins this game earned (spend them in the shop).
  if (window.TDShop && TDShop.gameEarnings() > 0) {
    O.coins = s.add.text(270, 548, '🪙 +' + TDShop.gameEarnings() + ' COINS EARNED', {
      fontFamily: 'Arial Black, Arial', fontSize: '20px', color: '#ffe066',
      stroke: '#000', strokeThickness: 4 }).setOrigin(0.5).setScrollFactor(0).setDepth(52);
  }

  // 📈 XP earned this game — it feeds your team's level.
  if (G.xpEarned > 0) {
    O.xp = s.add.text(270, 574, '⭐ +' + G.xpEarned + ' XP', {
      fontFamily: 'Arial Black, Arial', fontSize: '18px', color: '#9be86a',
      stroke: '#000', strokeThickness: 4 }).setOrigin(0.5).setScrollFactor(0).setDepth(52);
  }

  // 🎉 LEVEL UP! A big pulsing line + a burst of stars — your team just got better.
  if (G.leveledTo) {
    O.levelup = s.add.text(270, 602,
      'LEVEL UP!  Lv ' + G.leveledTo + (window.TDProgress ? ' — ' + TDProgress.title() : ''), {
      fontFamily: 'Arial Black, Arial', fontSize: '20px', color: '#7bd88f',
      stroke: '#000', strokeThickness: 5 }).setOrigin(0.5).setScrollFactor(0).setDepth(52).setScale(0);
    s.tweens.add({ targets: O.levelup, scale: 1, duration: 480, ease: 'Back.Out' });
    if (window.TDShop && TDShop.celebrate) TDShop.celebrate(null, '⭐', 'LEVEL ' + G.leveledTo + '!');
  }

  O.again = s.add.text(270, G.leveledTo ? 646 : 622,
    G.seasonGame ? 'tap for your season →' : G.playoffGame ? 'tap for the bracket →' : 'tap to play again', {
    fontFamily: 'Arial Black, Arial', fontSize: '18px', color: '#8fd0ff',
    stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setScrollFactor(0).setDepth(52);
  s.tweens.add({ targets: O.again, alpha: 0.3, duration: 600, yoyo: true, repeat: -1 });

  G.gameOverOverlay = O;
}

function returnToMenuFromGameOver() {
  const O = G.gameOverOverlay;
  if (O) { for (const k in O) if (O[k] && O[k].destroy) O[k].destroy(); G.gameOverOverlay = null; }
  document.body.classList.remove('kicking', 'returning', 'two-player');
  const wasSeason = G.seasonGame;
  const wasPlayoff = G.playoffGame;
  const wasDrill = G.drillGame;
  G.seasonGame = false;
  G.playoffGame = false;
  G.drillGame = false;
  // 🎃 the event is over — drop its theme and repaint YOUR field back.
  if (G.eventGame) {
    G.eventGame = false;
    if (window.TDEvents) TDEvents.clear();
    repaintField();
  }
  enterMenu();
  // 🏆 A season game drops you back on the SEASON screen (with updated standings,
  // your next game, or the championship trophy) — not the plain team menu.
  if (wasSeason && window.TDSeason) TDSeason.open();
  // 🏆 A playoff game drops you back on the BRACKET screen (advanced / knocked out /
  // champion), the same way — see playoffs.js.
  else if (wasPlayoff && window.TDPlayoffs) TDPlayoffs.open();
  // ⏱️ …and a Two-Minute Drill drops you back on the drill screen, where your
  // record is waiting and you can go straight into another attempt.
  else if (wasDrill && window.TDDrill) TDDrill.open();
}

// ---- small color helpers (for the opponent's on-screen colors) ----
function hexColor(n) { return '#' + (n & 0xffffff).toString(16).padStart(6, '0'); }
// Lighten a color a touch so dark team colors still read on the dark overlay.
function brighten(n) {
  let r = (n >> 16) & 0xff, g = (n >> 8) & 0xff, b = n & 0xff;
  r = Math.min(255, Math.round(r + (255 - r) * 0.45));
  g = Math.min(255, Math.round(g + (255 - g) * 0.45));
  b = Math.min(255, Math.round(b + (255 - b) * 0.45));
  return (r << 16) | (g << 8) | b;
}

// ============================================================
// CHOOSE YOUR TEAM — the main menu you see first
// ------------------------------------------------------------
// A big preview player wears the team you're looking at. Flip through the
// teams with ◀ ▶ (or the arrow keys), then tap PLAY to start. The computer
// gets a random OTHER team. It's drawn on the game canvas; the ◀ ▶ PLAY
// buttons are real on-screen buttons (see index.html) so taps never miss.
// ============================================================
function buildTeamMenu(scene) {
  const M = {};
  const mid = 270;

  // A solid dark cover so the football field is fully hidden behind the menu.
  M.bg = scene.add.graphics().setScrollFactor(0).setDepth(90);
  M.bg.fillStyle(0x0a1020, 1); M.bg.fillRect(0, 0, 540, 720);

  M.title = scene.add.text(mid, 56, 'CHOOSE YOUR TEAM',
    { fontFamily: 'Arial Black, Arial', fontSize: '25px', color: '#ffe066',
      stroke: '#000', strokeThickness: 5 }).setOrigin(0.5).setScrollFactor(0).setDepth(94);

  // 📱 On WIDE screens (iPad/desktop) the game canvas fills the width, so this
  // centered title reaches left into the fixed top-left status bars (challenges /
  // trophy / Reward Road). There's no vertical room to drop it below them (the
  // huge team code sits right underneath), so instead we shrink the title just
  // enough that its left edge clears the bars. On phones the bars are compacted
  // up out of the way (see the max-width media query in index.html), so the
  // title is left full-size there. Re-runs on resize/rotate so it always fits.
  const fitTitle = () => {
    const vw = window.innerWidth || 540;
    const barsRightWorld = 232 * 540 / vw;     // bars end ~226px; FIT-by-width ⇒ canvasW ≈ vw
    const maxHalf = 270 - barsRightWorld;       // the title is centered on x = 270
    const halfW = M.title.width / 2;            // .width is the UNscaled text width
    M.title.setScale((vw >= 700 && halfW > maxHalf) ? Math.max(0.62, maxHalf / halfW) : 1);
  };
  fitTitle();
  scene.scale.on('resize', fitTitle);

  // The huge 3-letter team code (SEA, PIT, ...).
  M.abbr = scene.add.text(mid, 120, '', { fontFamily: 'Arial Black, Arial',
    fontSize: '64px', color: '#ffffff', stroke: '#000', strokeThickness: 8 })
    .setOrigin(0.5).setScrollFactor(0).setDepth(94);

  // Two little color bars = a peek at the uniform (jersey color + helmet color).
  M.swatch = scene.add.graphics().setScrollFactor(0).setDepth(93);

  // The preview player, wearing the team you're looking at (texture 'blue').
  // Same on-screen size as before (4.5× the old art), but now drawn from the
  // big CHIBI_SS texture — so the hero of the front screen is finally crisp.
  M.preview = scene.add.sprite(mid, 300, 'blue').setScale(4.5 / CHIBI_SS)
    .setScrollFactor(0).setDepth(94);

  // 🧾 A tidy info CARD that groups the team's name + ratings so they read as ONE
  // clear block (before, the three lines were crammed together and overlapped).
  // It's the same for every team, so we draw it once, behind the words (depth 92:
  // above the dark background, below the text at depth 94).
  M.card = scene.add.graphics().setScrollFactor(0).setDepth(92);
  M.card.fillStyle(0x152238, 0.96); M.card.fillRoundedRect(66, 384, 408, 152, 16);
  M.card.lineStyle(2, 0xffffff, 0.16); M.card.strokeRoundedRect(66, 384, 408, 152, 16);

  // The team's name, across the top of the card.
  M.name = scene.add.text(mid, 408, '', { fontFamily: 'Arial Black, Arial',
    fontSize: '34px', color: '#ffffff', stroke: '#000', strokeThickness: 5 })
    .setOrigin(0.5).setScrollFactor(0).setDepth(94);

  // The headline line: the team's OVERALL rating + what it's best at (or, for an
  // unlocked uniform, its "exclusive" brag). Sits just under the team name.
  M.note = scene.add.text(mid, 450, '', {
    fontFamily: 'Arial Black, Arial', fontSize: '15px', color: '#ffd60a', align: 'center',
    stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setScrollFactor(0).setDepth(94);

  // ⭐ Offense / defense star bars — BIGGER now (17px, roomy line spacing) so nobody
  // has to squint. The number sits right before the stars: "OFFENSE  6/10  ★★★★★★☆☆☆☆".
  M.ratingBars = scene.add.text(mid, 500, '', { fontFamily: 'Arial, sans-serif',
    fontSize: '17px', color: '#ffffff', align: 'center', lineSpacing: 6,
    stroke: '#000', strokeThickness: 3 }).setOrigin(0.5).setScrollFactor(0).setDepth(94);

  // 📱 Everything except the dark cover rides in ONE holder, so a short screen can shrink the whole picture to fit between the real buttons.
  M.holder = scene.add.container(0, 0, [M.card, M.swatch, M.title, M.abbr, M.preview, M.name, M.note, M.ratingBars])
    .setScrollFactor(0).setDepth(94);

  G.menu = M;
  setMenuVisible(false);
}

// 📱 SHORT SCREENS: the picture is drawn on the canvas but the bars and buttons are real page buttons, so on a short phone they landed on
// top of each other (RESUME over the team code, DIFFICULTY over the ratings card). This measures the free space between them and shrinks and
// slides the picture into it. When it already fits (a tall phone, most computers) nothing changes.
const MENU_ART = { top: 38, bottom: 536 };   // how far down the picture reaches, in canvas units
function fitTeamMenu() {
  const M = G.menu; if (!M || !M.holder) return;
  const c = G.scene.game.canvas.getBoundingClientRect(); if (!c.width) return;
  const k = c.width / 540, vh = window.innerHeight, tall = MENU_ART.bottom - MENU_ART.top;
  // the part of the picture the TOP bars can hit: the heading and team code. (On wide screens the heading shrinks itself, so only the code.)
  const wide = (window.innerWidth || 540) >= 700, left = c.left + (wide ? 180 : 100) * k, right = c.left + (wide ? 360 : 440) * k;
  let top = Math.max(0, c.top), bottom = Math.min(vh, c.bottom);
  for (const el of document.querySelectorAll('#menu-meta, #xp-bar, #chal-bar, #trophy-bar, #road-bar, #tm-resume-go, #tm-resume-x, #streak-flame')) {
    const r = el.getBoundingClientRect();
    if (r.width && r.height && r.right > left && r.left < right && r.top < vh / 2) top = Math.max(top, r.bottom + 4);
  }
  for (const el of document.querySelectorAll('#tm-diff, #tm-play')) {
    const r = el.getBoundingClientRect(); if (r.height) bottom = Math.min(bottom, r.top - 4);
  }
  let s = 1, y = 0;
  if (c.top + MENU_ART.top * k < top || c.top + MENU_ART.bottom * k > bottom) {
    s = Math.max(0.4, Math.min(1, (bottom - top) / (tall * k)));
    const newTop = Math.max(top, Math.min(c.top + MENU_ART.top * k, bottom - tall * k * s));   // move it only as far as it must
    y = (newTop - c.top) / k - MENU_ART.top * s;
  }
  M.holder.setScale(s).setPosition(270 - 270 * s, y);
}

// Show or hide all the menu pieces at once.
function setMenuVisible(v) {
  const M = G.menu; if (!M) return;
  for (const o of [M.bg, M.title, M.abbr, M.swatch, M.card, M.preview, M.name, M.note, M.ratingBars]) o.setVisible(v);
}

// Open the menu (start it on the Seahawks — team #0).
function enterMenu() {
  G.state = 'menu';
  if (window.TDSound) TDSound.setMode('menu');   // 🎵 the chill menu tune
  document.body.classList.add('menu');   // hide the football buttons, show ◀ ▶ PLAY
  G.menuIndex = 0;
  setMenuVisible(true);
  renderMenu();
  syncDiffButtons();   // highlight the current difficulty
  if (window.TDShop)  TDShop.onMenu();           // 🪙 coin count + a daily gift if one's ready
  if (window.TDProgress) TDProgress.onMenu();    // 📈 refresh the team level + XP bar
  if (window.TDChallenge) TDChallenge.onMenu();  // 📋 refresh the daily-challenges bar
  if (window.TDTrophy) TDTrophy.onMenu();        // 🏆 refresh the trophy-case bar
  if (window.TDAchieve) TDAchieve.onMenu();      // 🏅 check for any newly-earned achievement badges
  if (window.TDStreak) TDStreak.onMenu();        // 🔥 show/hide the win-streak flame pill
  if (window.TDResume) TDResume.onMenu();        // 💾 offer ▶ RESUME if a game was saved
  if (window.TDRoad) TDRoad.onMenu();            // 🎟️ refresh the Reward Road bar (glows when claimable)
  if (window.TDCards) TDCards.onMenu();          // 🃏 refresh the unopened-packs badge on SHOP
  if (window.TDStadium) TDStadium.onMenu();      // 🏟️ refresh the "can afford an upgrade" badge
  if (window.TDCrowd) TDCrowd.onMenu();          // 📣 refresh the crowd-noise readout
  if (window.TDDraft && TDDraft.onMenu) TDDraft.onMenu();   // 🌱 refresh the TEAM growth badge
  if (window.TDNemesis) { TDNemesis.ensure(); TDNemesis.onMenu(); }   // 😈 pick/refresh your rival
  if (window.TDStats && TDStats.refreshTracker) TDStats.refreshTracker();  // 🌍 side panel
  if (window.TDTour)  TDTour.maybeStart('menu');  // 🎓 first-visit menu tour (waits for popups)
}

// Paint the menu for whichever team you're currently looking at.
function renderMenu() {
  const t = allTeams()[G.menuIndex];
  // Repaint the preview player's uniform, then refresh anything using it.
  makeChibiTexture(G.scene, 'blue', t.jersey, t.helmet);
  G.menu.preview.setTexture('blue');
  for (const o of offense) o.s.setTexture('blue');

  G.menu.abbr.setText(t.abbr);
  G.menu.name.setText(t.name);
  // ⭐ Headline = overall rating + specialty (or the exclusive-uniform brag),
  // then the offense & defense star bars underneath.
  const r = teamRating(t);
  G.menu.note.setText(t.special ? '⭐ EXCLUSIVE UNIFORM!'
                                : 'OVERALL ' + r.overall + '/10  ·  BEST AT ' + r.specialty);
  G.menu.note.setColor(t.special ? '#ffe066' : '#ffd60a');
  G.menu.ratingBars.setText('🏈 OFFENSE  ' + r.off + '/10  ' + stars10(r.off) + '\n'
                          + '🛡 DEFENSE  ' + r.def + '/10  ' + stars10(r.def));

  // Two color bars = a peek at the uniform (jersey on top, helmet under it), tucked
  // just below the big team code.
  const g = G.menu.swatch; g.clear();
  g.fillStyle(t.jersey, 1); g.fillRoundedRect(180, 168, 180, 12, 4);
  g.fillStyle(t.helmet, 1); g.fillRoundedRect(180, 184, 180, 12, 4);
  g.lineStyle(2, 0xffffff, 0.5); g.strokeRoundedRect(180, 168, 180, 28, 4);
}

// Flip to the next/previous team (wraps around the list).
function menuNav(dir) {
  if (G.state !== 'menu') return;
  const n = allTeams().length;
  G.menuIndex = (G.menuIndex + dir + n) % n;
  renderMenu();
}

// Jump the menu straight to one uniform (shop.js calls this the moment you
// claim a new one, so you can try on your prize right away!).
window.TDMenu = {
  showTeam(abbr) {
    const i = allTeams().findIndex(t => t.abbr === abbr);
    if (i >= 0 && G.state === 'menu') { G.menuIndex = i; renderMenu(); }
  },
  // 🎽 The team list can change while you're on the menu (the Uniform Designer
  // can add or delete a custom kit). Clamp the index back into range and repaint
  // so the card never points past the end of the list.
  refresh() {
    const n = allTeams().length;
    if (G.state !== 'menu' || !n) return;
    G.menuIndex = Math.max(0, Math.min(G.menuIndex, n - 1));
    renderMenu();
  }
};

// Pick a difficulty (Easy/Medium/Hard) on the menu; highlight the chosen button.
function setDifficulty(level) {
  if (!DIFFICULTY[level]) return;
  G.difficulty = level;
  syncDiffButtons();
}
function syncDiffButtons() {
  document.querySelectorAll('.diff-btn').forEach(b =>
    b.classList.toggle('sel', b.dataset.diff === G.difficulty));
}

// Tap PLAY (Quick Game): lock in your team and give the computer an opponent,
// then hand off to beginGame() to actually start.
function startGameWithTeam() {
  if (G.state !== 'menu') return;
  const team = allTeams()[G.menuIndex];
  let opp;
  if (G.maxwell) {
    // 👑 BOSS BATTLE — you asked for it: your opponent is MAXWELL, the best team
    // there is (unless you somehow chose Maxwell yourself; then fall back random).
    opp = (team !== MAXWELL_TEAM) ? MAXWELL_TEAM : NFL_TEAMS[Phaser.Math.Between(0, NFL_TEAMS.length - 1)];
  } else {
    // Pick a random OTHER team for the computer (always a real NFL team —
    // your exclusive daily-reward uniforms are yours alone).
    do { opp = NFL_TEAMS[Phaser.Math.Between(0, NFL_TEAMS.length - 1)]; } while (opp === team);
  }
  beginGame(team, opp, false);
}

// 💾 RESUME (resume.js) — pick a saved game up where it left off. beginGame() has already built a fresh game for the two teams; this
// writes the SAVED situation over it (score, quarter, clock, down, spot, timeouts, who won the toss) and sets up the very next snap.
// Everything else (momentum, scouting reads, power-up, challenges, stat book) starts fresh — resume.js says so on the menu button.
let resumeSnap = null;
function applyResume(sn) {
  G.score = sn.score | 0; G.oppScore = sn.oppScore | 0;
  G.quarter = Math.max(1, Math.min(NUM_QUARTERS, sn.quarter | 0));
  G.clock = Math.max(0, Math.min(QUARTER_SECONDS, +sn.clock || 0));
  G.timeouts = Math.max(0, Math.min(3, sn.timeouts | 0));
  G.trickAvailable = !!sn.trick;
  // 🕑 The two-minute warning is a once-a-half event, and a fresh game has given none. Without this, resuming at 1:40 of Q2 would "give" the
  // warning on the very next snap — and that warning clamps the clock BACK UP to 2:00 (found in testing: +20 seconds out of nowhere).
  // Any warning already behind the saved clock has been given.
  G.twoMinDone = {};
  if (window.TDTwoMin) for (let q = 1; q <= G.quarter; q++) if (q < G.quarter || G.clock <= TDTwoMin.AT) G.twoMinDone[q] = true;
  if (window.TDToss && TDToss.restore) TDToss.restore(!!sn.theyOpen);
  updateTimeoutBtn(); updateHUD();
  document.body.classList.remove('kicking');
  setupPlay({ los: sn.los, down: sn.down, fd: sn.fd });
  showBanner('💾 GAME RESUMED  ·  ' + G.score + '–' + G.oppScore, true);
  sayComment('Welcome back. Q' + G.quarter + ', ' + G.down + ' and ' + Math.max(1, Math.round(G.firstDownYards - G.losYards)) + '.');
}

// The shared "start a brand-new game" routine, used by BOTH Quick Game and
// 🏆 Season mode. `team`/`opp` are team objects; `isSeason` is true for a
// season game (so endGame knows to report the final score back to the season).
function beginGame(team, opp, isSeason, isRival, isPlayoff, isDrill, isAllStar) {
  G.team = team;
  G.oppTeam = opp;
  G.seasonGame = !!isSeason;
  G.playoffGame = !!isPlayoff;        // 🏆 is this a Playoff Tournament game? (see playoffs.js)
  // 👕 HOME OR AWAY (homeaway.js) — asked ONCE, here, and stashed. Everything
  // else reads this flag rather than re-deriving it, so the jersey you are
  // wearing and the crowd you are hearing can never disagree. ⚠️ It has to come
  // after the two flags above, because those are what it asks about.
  G.awayGame = !!(window.TDHome && TDHome.decide());
  G.neutralGame = !!(window.TDHome && TDHome.decideNeutral && TDHome.decideNeutral());   // 🏆 the Max Bowl is at a neutral site
  // 🎃 SEASON EVENTS happen all by themselves: if today falls inside an event's
  // week, EVERY game you start is that event — themed field, sky and bonus.
  G.eventGame = !!(window.TDEvents && TDEvents.begin());
  G.bossGame = !!(opp && opp.boss);   // 👑 is this a fight against the Maxwell boss team?
  G.rivalGame = !!isRival;            // 😈 is this a grudge match against your Rival Nemesis?
  G.drillGame = !!isDrill;            // ⏱️ is this a Two-Minute Drill? (see drill.js)
  // 📊 SELF-SCOUTING — a fresh sheet. What you called LAST week is not what
  // this week's defense is watching, and starting a game already "read" would
  // be a punishment you never earned in it. Career totals are kept; only the
  // rolling window is wiped.
  if (window.TDSelf) TDSelf.reset();
  // 🙋 no stale punt state into a fresh game
  G.lastDriveEnd = null; G.puntPlay = false; G.puntFair = false; G.puntMuffed = false;
  if (window.TDPunt) TDPunt.hide();
  G.allStarGame = !!isAllStar;        // 🌟 is this the All-Star Game? (see allstar.js)

  // 🎲 HOUSE RULES — silly football, EXHIBITION GAMES ONLY. A season, playoff,
  // rival, Maxwell or drill game is a real contest, so the toys are switched
  // off for it. G.houseGame is what endGame checks to make sure a silly game
  // never counts towards the ladder, the streak, a personal best or a 🎃 event.
  // ⚠️ A 🎃 EVENT GAME *IS* ALLOWED TO BE SILLY, but it doesn't get collected —
  // see the TDEvents.finish guard in endGame. Blocking events outright was the
  // first attempt and it was worse: events run about twelve weeks a year, so
  // for a quarter of the year Max would flip a switch and nothing would happen.
  // Let the toy always work; just never let it EARN anything.
  const houseAllowed = !isSeason && !isPlayoff && !isRival && !isDrill
                    && !G.bossGame && !G.allStarGame;
  G.houseGame = !!(window.TDHouse && TDHouse.begin(houseAllowed));
  // the two rules you can SEE: an enormous ball, and half-sized defenders
  if (ball) ball.setScale((1 / CHIBI_SS) * (window.TDHouse ? TDHouse.ballScale() : 1));
  for (const d of defense) {
    if (d && d.s) d.s.setScale((1 / CHIBI_SS) * (window.TDHouse ? TDHouse.defScale() : 1));
  }

  // ⭐ Turn each team's OFFENSE/DEFENSE ratings into a gentle speed tilt: a 5 is
  // neutral, a 10 is +7.5%, a 1 is −6%. So a great team really does play tougher,
  // and the team YOU pick plays to its strength — without breaking the balance.
  const mr = teamRating(team), orr = teamRating(opp);
  const tilt = v => 1 + (v - 5) * 0.015;
  G.myOff = tilt(mr.off);  G.myDef = tilt(mr.def);
  G.oppOff = tilt(orr.off); G.oppDef = tilt(orr.def);

  // 👑 BOSS BUFF — Maxwell isn't just maxed ratings; his whole team gets an extra
  // strength bump on BOTH sides of the ball, so he really is the toughest test in
  // the game (on top of his 👑 superstar free safety, driven by G.bossGame).
  if (G.bossGame) { G.oppOff *= 1.10; G.oppDef *= 1.10; }

  // 😈 RIVAL BUFF — your nemesis always brings their A-game, so a grudge match is
  // a real test (a notch below the Maxwell boss). nemesis.js supplies the intro line.
  if (G.rivalGame) {
    G.oppOff *= 1.06; G.oppDef *= 1.06;
    if (window.TDNemesis && TDNemesis.introLine) sayComment(TDNemesis.introLine());
  }

  // 🏆 PLAYOFF BUFF — the deeper into the bracket you go, the tougher the opponent
  // plays: no bump in the Round of 16, growing to +7.5% in THE FINAL. It ramps the
  // tournament toward a real championship test, but stays a notch below the boss.
  if (G.playoffGame && window.TDPlayoffs) {
    const pb = TDPlayoffs.roundBuff();
    G.oppOff *= pb; G.oppDef *= pb;
  }

  // 🎓 DEFENSIVE COORDINATOR (staff.js) — a good DC makes the other team's
  // offense look a step slower. ×1 with nobody hired, and at most −6% at level 5.
  if (window.TDStaff && TDStaff.oppOffMult) G.oppOff *= TDStaff.oppOffMult();
  // ⭐ …and a 🧱 WALL on your defensive line clogs their attack up too.
  if (window.TDTraits && TDTraits.oppOffMult) G.oppOff *= TDTraits.oppOffMult();
  // 📣 HOME CROWD (crowd.js) — your own stadium, finally doing something on the
  // field instead of just selling hot dogs. Loudest with seats built, a win
  // streak going and a real occasion; capped at −6%, the same ceiling a maxed
  // coach gets. Exactly ×1 with a starter stadium and no streak, so a brand-new
  // save plays precisely as it did before. ⚠️ It must be read AFTER the flags
  // above are set (drill / all-star / house), because those empty the stands.
  if (window.TDCrowd && TDCrowd.oppOffMult) G.oppOff *= TDCrowd.oppOffMult();

  // 📈 Player progression: your leveled-up team plays a little stronger — a
  // gentle, CAPPED edge on YOUR offense & defense only (never the opponent's),
  // stacked on top of the ⭐ team ratings above. At level 1 it's exactly 1.0
  // (no change), growing to +10% at the highest levels.
  if (window.TDProgress) {
    const lvlBoost = TDProgress.boost();
    G.myOff *= lvlBoost; G.myDef *= lvlBoost;
  }

  // 🏟 MY TEAM: your drafted/traded roster gives another gentle, CAPPED edge —
  // your offense stars lift YOUR offense, your defense stars lift YOUR defense
  // (never the opponent's). A brand-new 60-overall team is exactly 1.0; a maxed
  // one tops out at +8% per unit. Same "growing edge, not an auto-win" spirit.
  if (window.TDDraft) {
    const rb = TDDraft.boost();
    G.myOff *= rb.off; G.myDef *= rb.def;
  }

  // Fresh scoreboard & game clock for a brand-new game.
  G.score = 0; G.oppScore = 0;
  G.pendingXP = false; G.twoPtTry = false;      // 🏈 no leftover try from a past game
  // ⏱ the quarter length for THIS game: the chosen length for an exhibition only (never season, playoffs, rival, boss, drill or all-star)
  G.qSecs = QUARTER_SECONDS;
  if (window.TDGameLen && !isSeason && !isPlayoff && !isRival && !isDrill && !isAllStar && !(opp && opp.boss)) G.qSecs = TDGameLen.seconds();
  G.quarter = 1; G.clock = qSecs();
  G.overtime = false; G.gameOver = false;
  G.twoMinDone = {};                    // 🕑 no warnings given yet
  if (window.TDDefense && TDDefense.resetScout) TDDefense.resetScout();   // 🧠 a new game: they know nothing about your defense yet
  G.celebBig = false; G.celebFlagged = false;   // 🕺 no big celebration pending
  if (window.TDOT) TDOT.reset();         // 🔀 no overtime possessions yet
  G.boostUntil = 0;                              // no leftover 🔋 energy burst
  G.timeouts = 3; G.clockStopped = false; G.formation = 0;   // ⏱ fresh timeouts, 🧩 back to SPREAD
  G.trickAvailable = true; G.trickArmed = false; G.trickActive = false;   // 🎩 a fresh trick play each game
  G.simTakeover = false;                         // 🎲 a normal game, not a half-simmed one
  G.starGame = false;                            // 🌟 …and not a Superstar game either
                                                 // (simgame.js READS this flag; it keeps no copy)
  G.fakeKick = false;
  if (window.TDTwelfth) TDTwelfth.newGame();     // 📣 no leftover roar from the last game
  if (window.TDFormation) TDFormation.newGame(); // 🧠 …or leftover formation
  G.dsimTip = null; if (window.TDTipped) TDTipped.cancel();   // 🙌 …or a tipped ball hanging in the air
  G.dsimPile = null;                                          // 🙌 …or a loose ball (the TDJump.cancel() below clears its panel)
  G.dsimHail = null; if (window.TDKnock) TDKnock.cancel();    // 🙏 …or a Hail Mary in the air
  G.pickCaught = false; G.pickRet = false; G.pickSpot = null;  // 🏃 …or an interception waiting to be run back
  G.cpuOnside = false;                                         // 🙌 …or their onside kick
  G.kickFrom = null;                                          // 🏈 …or a free kick left over from the last game
  G.pumpUses = 0; G.fakeBiteUntil = 0; G.fakeLockUntil = 0; G.fakeStripUntil = 0;   // 🧢 …or a pump fake
  G.fumbleLoose = false; G.looseMates = null;                 // 🏈 …or a fumble scramble
  if (window.TDJump) TDJump.cancel();                         // 🙌 …or a jump ball
  hailCancel();                                               // 🙏 …or a Hail Mary in the air
  if (window.TDSpecial) TDSpecial.newGame();     // 🏈 two fresh fakes + onside available
  if (window.TDFlag) TDFlag.newGame();          // 🚩 two fresh coach's challenges
  if (window.TDPenalty) TDPenalty.newGame();    // 🟨 fresh flag count + cooldown
  if (window.TDHurry) TDHurry.newGame();        // ⏰ back to the huddle
  if (window.TDMomentum) TDMomentum.newGame();   // 🔥 the meter starts level
  if (window.TDProtect) TDProtect.newGame();     // 🛡 back to ⚖️ balanced protection
  if (window.TDPlayClock) TDPlayClock.newGame(); // ⏳ fresh play clock, fresh flag count
  if (window.TDHard) TDHard.newGame();           // 🗣 …and they have not seen your hard count yet
  if (window.TDSilent) TDSilent.newGame();       // 🔇 back on the call
  if (window.TDPersonnel) TDPersonnel.newGame(); // 🧑‍🤝‍🧑 everyone back to ⚖️ REGULAR
  if (window.TDWin) TDWin.newGame();             // 📈 a fresh 50/50 and an empty swing chart
  if (window.TDGas) TDGas.newGame();
  if (window.TDChurn) TDChurn.newGame();
  if (window.TDMercy) TDMercy.newGame();                  // 🏁 a fresh game asks again                 // 💪 one second effort a quarter, fresh each game             // 😮‍💨 …and a full tank
  if (window.TDHot) TDHot.newGame();             // 🔥 nobody is hot yet
  if (window.TDToss) TDToss.newGame();           // 🪙 a fresh coin toss
  updateTimeoutBtn(); updateFormationBtn();
  if (window.TDShop) TDShop.startGame();         // 🪙 fresh "coins this game" count
  if (window.TDProgress) TDProgress.startGame(); // 📈 fresh "XP this game" + remember our level
  if (window.TDAchieve) TDAchieve.startGame();   // 🏅 fresh per-game counters (hat trick, comeback)
  if (window.TDRecords) TDRecords.startGame();   // 📖 fresh per-game record watching
  if (window.TDPowerup) TDPowerup.newGame();     // ⚡ your one Power-Up Play is ready again
  if (window.TDGameStats) TDGameStats.newGame(); // ⭐ a fresh stat book for this game
  if (window.TDHalfAdj) TDHalfAdj.reset();       // 🗣 …and a fresh halftime read
  if (window.TDInjury) TDInjury.gameStart();     // 🚑 …and the game decides whether somebody gets hurt in it
  if (window.TDDrives) TDDrives.newGame(G.team ? G.team.abbr : 'YOU', G.oppTeam ? G.oppTeam.abbr : 'OPP');   // 📋 …and a blank drive chart

  // Paint both teams onto their players.
  // 👕 …in the road whites if this is an away game (homeaway.js keeps your
  // helmet in your own colours so you never lose track of who you are).
  const myKit = (window.TDHome ? TDHome.kitFor(G.team) : G.team);
  makeChibiTexture(G.scene, 'blue', myKit.jersey, myKit.helmet);
  makeChibiTexture(G.scene, 'red',  G.oppTeam.jersey, G.oppTeam.helmet);
  for (const o of offense) o.s.setTexture('blue');
  for (const d of defense) d.s.setTexture('red');
  if (window.TDThrowback && TDThrowback.on()) sayComment('🏷 THROWBACK DAY! The old kits are out.');
  if (G.neutralGame) sayComment('🏆 THE MAX BOWL — a neutral site. No home crowd for either side.');
  if (window.TDStadium && TDStadium.kickoff) { const c = TDStadium.kickoff(); if (c && c.sellout && c.cap > 8000) sayComment('🎟️ SOLD OUT! ' + c.n.toLocaleString('en-US') + ' fans.'); }   // 🏟 attendance (one line, sellouts only)

  // Tell the kicking screen your colors, so its kicker matches your team —
  // and the OTHER team's colors, so the rusher who tries to block you matches them.
  window.TEAM = { jersey: G.team.jersey, helmet: G.team.helmet };
  window.OPP  = { jersey: G.oppTeam.jersey, helmet: G.oppTeam.helmet };

  // Put your team's name in your home endzone.
  if (G.endzoneLabel) G.endzoneLabel.setText(G.team.name);

  setMenuVisible(false);
  document.body.classList.remove('menu');
  document.body.classList.toggle('two-player', G.twoPlayer);   // 🎮 keep P2's D-pad in sync each game

  // Count this game on the WORLD player tracker (see src/stats.js) —
  // +1 game, and the very first game on a device adds its country flag.
  if (window.TDStats) TDStats.recordGameStart();

  if (window.TDSound) TDSound.setMode('game');   // 🎵 kick the music into gear
  // 🌦 Pick this game's weather (rain / snow / night / clear) and announce it.
  // 🎃 A Season Event brings its own sky (and its own field, repainted below).
  const forcedWx = (G.eventGame && window.TDEvents) ? TDEvents.weatherFor() : null;
  if (window.TDWeather) { const wx = TDWeather.forGame(forcedWx); if (wx) sayComment(wx); }
  // Repaint the field for EVERY game, not just event ones — otherwise last
  // game's holiday decorations (Santa, pumpkins…) would still be sitting there
  // when the event week is over. drawField picks the event theme if one is on,
  // else your Field Designer look, so this always lands on the right field.
  repaintField();
  if (G.eventGame && window.TDEvents) sayComment(TDEvents.label() + ' — special game!');
  if (G.bossGame) sayComment('👑 BOSS BATTLE — it\'s MAXWELL! Can you beat the best?');

  // ⏱️ TWO-MINUTE DRILL — there is no kickoff to return and no quarters left to
  // play. The clock says 2:00, you are four points down, and the ball is on your
  // own 20 on first down. One possession: score a touchdown or the drill is over.
  if (G.drillGame) {
    G.quarter = NUM_QUARTERS;     // the last period, so time running out is final
    G.clock = DRILL_SECONDS;
    G.oppScore = DRILL_DEFICIT;   // four behind — only a touchdown wins this
    G.timeouts = 0;               // and nothing left to stop the clock with
    updateTimeoutBtn();
    document.body.classList.remove('kicking');
    setupPlay({ los: 20, down: 1, fd: 30 });
    showBanner('⏱ TWO-MINUTE DRILL', true);
    sayComment('2:00 to go, four points down. Score or go home!');
    return;
  }
  // 💾 RESUME (resume.js) — a saved game skips the scouting card, the toss and the kickoff: it carries on from its dead ball.
  if (resumeSnap) { const sn = resumeSnap; resumeSnap = null; applyResume(sn); return; }
  // 📋 SCOUTING REPORT (scout.js) — your coaches' card on this opponent, read
  // BEFORE the kickoff. If it puts the card up it returns true and holds the
  // kickoff until you tap 🏈 LET'S PLAY (G.state is still 'menu' here, and
  // update() returns early on 'menu', so nothing runs behind it). With the
  // module missing, or the card switched off, it returns false and we kick off
  // exactly as before.
  // 🪙 THE COIN TOSS (toss.js) chains onto the back of the report: coaches
  // first, then the captains at midfield, then football. ⚠️ `openingPlay` is
  // the ONLY place that decides who starts with the ball — with toss.js absent
  // it is `startKickoff()`, exactly as it always was.
  const openingPlay = () => {
    if (window.TDToss && TDToss.theyReceive()) { startCpuDrive(); return; }
    startKickoff();   // the game opens with a kickoff for you to return
  };
  const afterSpeech = () => {
    if (window.TDToss && TDToss.pregame(openingPlay)) return;   // holds until you call it
    openingPlay();
  };
  const afterScout = () => {
    if (window.TDSpeech && TDSpeech.pregame(afterSpeech)) return;   // 📣 the pre-game speech (speech.js), between the card and the toss
    afterSpeech();
  };
  if (window.TDScout && TDScout.pregame(G.team, G.oppTeam, afterScout)) return;
  afterScout();
}

// 🪙 WHO GETS THE BALL AFTER HALF TIME — the whole mechanical consequence of
// the coin toss, in one function.
//
// ⚠️ ALL FOUR HALFTIME SITES USED TO SAY `startCpuDrive` FLAT OUT, under a
// comment explaining that you had fielded the opening kickoff so they get this
// one. That was true for as long as you ALWAYS fielded the opening kickoff.
// Defer, and it is simply the other way round — so the rule is unchanged, it
// just asks who actually received rather than assuming.
function secondHalfKick() {
  return (window.TDToss && TDToss.youReceiveSecondHalf()) ? startKickoff : startCpuDrive;
}

// ---- Season mode drives the game through here (see src/season.js) ---------
// season.js does all the league bookkeeping in the DOM; when it's time to
// actually PLAY, it calls startSeasonGame, and we report the score back to it
// from endGame(). Kept tiny on purpose — the season never touches Phaser.
window.TDGame = {
  // 🧊 ICE THE KICKER (icing.js) — spend a timeout to make their kicker stand
  // there and think about it. ⚠️ It goes through the REAL `callTimeout`, so it
  // costs exactly what any other timeout costs and gets the same banner; this
  // is not a free button that happens to be labelled "timeout".
  iceKicker: () => {
    if (!window.TDIce || !TDIce.waiting()) return false;
    if (G.timeouts <= 0) return false;
    G.timeouts--;
    G.clockStopped = true;
    TDIce.markIced();
    showBanner('🧊 TIMEOUT — ICING THE KICKER  ·  ' + G.timeouts + ' left', false);
    sayComment(pick(['Timeout! Let him think about it.', 'Icing the kicker!', 'Freeze him!']));
    if (window.TDSound) TDSound.sting('coin');
    updateTimeoutBtn();
    TDIce.refresh(iceContext());
    return true;
  },
  // ⏱ THE TIMEOUT THAT ANSWERS A KNEEL (kneel.js) — the defense could not call one at all while the computer had the
  // ball (the ⏱ button is in a row that is hidden for the whole drive). Same bookkeeping as every other timeout:
  // one comes off, the clock is frozen for the next snap, and the top-row counter is updated.
  defTimeout: () => {
    if (G.state !== 'dsim' || !G.cpu || G.gameOver || G.clockStopped || G.timeouts <= 0) return false;
    G.timeouts--;
    G.clockStopped = true;
    showBanner('⏱ TIMEOUT  ·  ' + G.timeouts + ' left', false);
    sayComment(pick(['Timeout! The clock stops.', 'You stop the clock!']));
    if (window.TDSound) TDSound.sting('coin');
    updateTimeoutBtn();
    const log = document.getElementById('dsim-log');
    if (log) log.innerHTML = '⏱ <b>Timeout.</b> The clock is stopped for the next snap.';
    if (window.TDKneel) TDKneel.refresh(kneelContext());
    return true;
  },
  // find a team (or an earned uniform) by its abbreviation
  teamByAbbr: (abbr) => allTeams().find(t => t.abbr === abbr) || null,
  // the team currently shown on the CHOOSE YOUR TEAM menu
  currentMenuTeamAbbr: () => { const t = allTeams()[G.menuIndex]; return t ? t.abbr : null; },
  // just the real NFL teams (season.js builds the 8-team league from these)
  nflAbbrs: () => NFL_TEAMS.map(t => t.abbr),
  // a team's ⭐ OFFENSE/DEFENSE ratings (📋 scout.js reads these to write the
  // scouting report). Goes through teamRating, so a 🚚 renamed team still
  // reports the ratings it really has.
  teamRating: (team) => teamRating(team),
  // start a season game: your team vs the week's scheduled opponent.
  // 🎲 `resume` (simgame.js) means "you are TAKING OVER a game the computer
  // already played half of": keep the simmed score and start in that quarter.
  // Without it this is exactly the call it has always been.
  // 💾 RESUME (resume.js): the saved teams are looked up by name/abbr, so a snapshot that no longer matches (a deleted custom team) returns false
  // and resume.js falls back to a new game.
  resumeGame(sn) {
    if (G.state !== 'menu' || !G.scene) return false;
    const all = allTeams();
    const idx = all.findIndex(t => t.name === sn.team);
    const opp = NFL_TEAMS.find(t => t.abbr === sn.opp);
    if (idx < 0 || !opp || all[idx] === opp || !DIFFICULTY[sn.diff]) return false;
    G.menuIndex = idx; G.difficulty = sn.diff; syncDiffButtons();
    resumeSnap = sn;
    try { beginGame(all[idx], opp, false); } catch (e) { resumeSnap = null; throw e; }
    return true;
  },
  startSeasonGame(youAbbr, oppAbbr, resume) {
    const team = this.teamByAbbr(youAbbr), opp = this.teamByAbbr(oppAbbr);
    if (!team || !opp || !G.scene) return;
    beginGame(team, opp, true);
    if (!resume) return;
    G.score = Math.max(0, resume.my | 0);
    G.oppScore = Math.max(0, resume.opp | 0);
    G.quarter = Math.max(1, Math.min(NUM_QUARTERS, resume.quarter || 3));
    G.clock = qSecs();
    // ⚠️ THE FLAG THAT KEEPS A HALF-SIMMED GAME HONEST. You only played half of
    // it, so it must not reach your 🔥 streak, your 🏅 ladder, your 🎓 coaches or
    // the 📖 record book — otherwise you could sim your way to 28-0, take over,
    // and bank a "personal best" you never earned. It DOES still count in the
    // season standings, because a win is a win in the table.
    G.simTakeover = true;
    updateHUD();
    showBanner('🎮 YOU TAKE OVER · ' + G.score + '–' + G.oppScore, true);
    sayComment('Second half, and it is yours now!');
  },
  // 🌟 start a SUPERSTAR game: a normal exhibition, except you play as ONE man
  // (see src/superstar.js). The flag is set AFTER beginGame, which clears it.
  startSuperstarGame() {
    if (G.state !== 'menu') return;
    const team = allTeams()[G.menuIndex];
    let opp;
    do { opp = NFL_TEAMS[Phaser.Math.Between(0, NFL_TEAMS.length - 1)]; } while (opp === team);
    if (!team || !G.scene) return;
    beginGame(team, opp, false);
    G.starGame = true;
    showBanner('🌟 SUPERSTAR MODE', true);
    sayComment('You are the star. Get open!');
  },
  // 😈 start a GRUDGE MATCH: your currently-picked team vs your Rival Nemesis
  // (nemesis.js calls this from the CHALLENGE button). If you happen to be playing
  // AS your rival's team, they get a random stand-in so it's still a real game.
  startRivalGame(oppAbbr) {
    if (G.state !== 'menu') return;
    const team = allTeams()[G.menuIndex];
    let opp = this.teamByAbbr(oppAbbr);
    if (opp && team && opp.abbr === team.abbr) {
      do { opp = NFL_TEAMS[Phaser.Math.Between(0, NFL_TEAMS.length - 1)]; } while (opp.abbr === team.abbr);
    }
    if (team && opp && G.scene) beginGame(team, opp, false, true);
  },
  // ⏱️ start a TWO-MINUTE DRILL: your currently-picked team against a random
  // opponent. Returns false if we couldn't start, so drill.js can say so.
  startDrillGame() {
    if (G.state !== 'menu') return false;
    const team = allTeams()[G.menuIndex];
    if (!team || !G.scene) return false;
    let opp = NFL_TEAMS[Phaser.Math.Between(0, NFL_TEAMS.length - 1)];
    let guard = 0;
    while (opp.abbr === team.abbr && guard++ < 20) {
      opp = NFL_TEAMS[Phaser.Math.Between(0, NFL_TEAMS.length - 1)];
    }
    if (opp.abbr === team.abbr) return false;
    beginGame(team, opp, false, false, false, true);
    return true;
  },
  // 🏆 start a PLAYOFF TOURNAMENT game: your team vs the bracket's next opponent
  // (playoffs.js calls this from the PLAY button). Like a season game, but flagged
  // as a playoff so endGame reports the score to the bracket and the round buff applies.
  startPlayoffGame(youAbbr, oppAbbr) {
    const team = this.teamByAbbr(youAbbr), opp = this.teamByAbbr(oppAbbr);
    if (team && opp && G.scene) beginGame(team, opp, false, false, true);
  },
  // 🌟 start the ALL-STAR GAME: your stars against a squad of the league's best
  // (allstar.js calls this). An exhibition showcase — it deliberately does NOT
  // move the ladder or the streak, and 🎲 house rules are off for it, so the
  // trophy always means you really beat them.
  startAllStarGame(youAbbr) {
    const team = this.teamByAbbr(youAbbr);
    if (team && G.scene) beginGame(team, ALLSTAR_TEAM, false, false, false, false, true);
  },
  // 🎨 redraw the field with your latest Field Designer colours (field.js calls
  // this the moment you pick a new turf, end zone or midfield logo).
  repaintField,
  // 🌈 redraw the football with your latest Ball Skins pick (ball.js calls this
  // the moment you equip one).
  repaintBall
};

// ============================================================
// KICKOFF RETURN — catch the kick deep and run it back
// ------------------------------------------------------------
// Every brand-new possession starts here: the ball is booted to your returner
// near his own goal, the coverage team spreads downfield, and you run it back.
// Get tackled → your drive starts at that spot. Reach the endzone → return TD!
// (Only the returner is your guy on the field; the rest wait for the drive.)
// ============================================================
// `asPunt` is passed by startPuntReturn: it wants everything this function sets
// up EXCEPT the kick itself, because a punt has its own flight, its own landing
// spot and its own banner. ⚠️ Without this flag the kickoff's tween still fires
// underneath the punt, sets koLive early and shouts "RETURN IT!" over the top
// of a ball that has not arrived yet.
function startKickoff(asPunt) {
  G.state = 'kickoff';
  G.koLive = false;                          // the ball is in the air first
  G.retT0 = null; if (window.TDRet) { TDRet.reset(); TDRet.paint(true); }   // 🧱 no wall called yet; the three call buttons come up while the ball is in the air
  G.replay = [];                             // start a fresh film reel for the return
  G.dashUntil = 0;                           // no leftover dash
  G.fumbleLoose = false;                     // 🏈 no leftover fumble scramble ('loose' is shared)
  G.pumpUses = 0;                            // 🧢 a kickoff is a new possession: the defense forgets your pump fakes (halftime too)
  document.body.classList.remove('kicking'); // make sure the run buttons are showing
  document.body.classList.add('returning');  // hide the pass/HIKE buttons — you only run a return

  // Only the returner is on the field — hide the other offense players + the ref.
  for (let i = 1; i < offense.length; i++) {
    offense[i].s.setVisible(false);
    if (offense[i].label) offense[i].label.setVisible(false);
  }
  if (offense[0].label) offense[0].label.setVisible(false);
  if (referee) referee.setVisible(false);
  // Hide the scrimmage labels (QB/RUSH/1/2) — they don't apply on a kickoff.
  for (const d of defense) if (d.label) d.label.setVisible(false);

  // 🏈 TOUCHBACK OR RETURN (touchback.js): about four kickoffs in ten sail INTO THE END ZONE. The returner then waits that many
  // yards deep, the coverage (which a kick that long has outkicked) starts OUTKICK_PX further back, and while the ball is still
  // falling a 🧎 TOUCHBACK button is up: knee it and the play is over at your own 25; ignore it and you run it out of the end zone.
  const deepKick = (!asPunt && window.TDTouchback) ? TDTouchback.roll() : { deep: false, depth: 0 };
  G.kickDeep = deepKick.deep; G.kickTb = false;
  const catchY = deepKick.deep ? 1100 + deepKick.depth * 10 : 1014;          // where the ball comes down
  const back = deepKick.deep ? TDTouchback.OUTKICK_PX : 0;

  // The returner waits deep, near his own 8-yard line (or in the end zone on a deep kick).
  G.ballCarrier = offense[0];
  place(offense[0], 266, catchY + 6);
  offense[0].s.setVisible(true);
  if (window.TDWedge) TDWedge.setup(offense, 266, catchY + 6);   // 🏁 five teammates in a V ahead of him

  // The coverage team: a spread wall downfield that converges on the returner.
  const cov = [
    [70, 720], [190, 720], [345, 720], [465, 720],  // front wall
    [130, 600], [270, 600], [410, 600],             // back row
  ];
  for (let i = 0; i < defense.length; i++) {
    place(defense[i], cov[i][0], cov[i][1] - back);
    defense[i].s.setVisible(true);
  }

  // Boot the ball down into the returner's hands, THEN let you run.
  ballFollow = false;
  ball.setPosition(266, 680 - back).setVisible(true);
  G.scene.cameras.main.startFollow(offense[0].s, true, 0.12, 0.12);
  if (!asPunt) {
    if (deepKick.deep) {
      showBanner('IN THE END ZONE!', false);
      sayComment(pick(['It sails into the end zone!', 'A booming kick — deep in the end zone!', 'Touchback or return?']));
      TDTouchback.show(touchbackKick);
    }
    G.scene.tweens.add({
      targets: ball, x: 266, y: catchY, duration: deepKick.deep ? 900 : 650, ease: 'Sine.In',
      onComplete: () => {
        if (window.TDTouchback) TDTouchback.hide();
        if (G.kickTb) { endKickoffTouchback(); return; }          // you waved it off: a knee
        ballFollow = true; G.koLive = true; showBanner('RETURN IT!', false);
      }
    });
  }
  updateHUD();
}

// 🏈 You tapped TOUCHBACK while the ball was falling. The play is over the instant it comes down (see startKickoff).
function touchbackKick() {
  if (G.state !== 'kickoff' || G.koLive || !G.kickDeep) return;
  G.kickTb = true;
  sayComment(pick(['Taking a knee.', 'He signals for the touchback.', 'Touchback — no need to risk it.']));
}
function endKickoffTouchback() {
  freezeEveryone();
  G.puntPlay = false; G.puntFair = false; G.puntMuffed = false;
  advanceClock(TIME_KICKOFF);
  const spot = window.TDTouchback ? TDTouchback.TB_SPOT : 25;
  G.next = { los: spot, down: 1, fd: Math.min(spot + 10, 100) };
  G.kickDeep = false; G.kickTb = false;
  G.state = 'dead';
  G.deadUntil = G.scene.time.now + 1400;
  showBanner('TOUCHBACK', false);
  if (window.TDSound) TDSound.sting('coin');
}

// ============================================================
// 🏃 THE PICK-SIX RETURN (pickreturn.js) — an interception in the one-player game, run back on the field
// ------------------------------------------------------------
// Reuses the 'kickoff' state exactly as the punt return does: `controlReturner`, `updateKickoffCoverage`, `checkKickoffTackle`,
// the replay recorder and `checkTouchdown` all work here untouched. `G.pickRet` says this one is an interception (the clock is not
// charged twice, the banner counts the yards), `G.pickSix` is the old two-player flag the HUD line, the 🏅 badge and the film read.
// The picker is `offense[0]`; the other team's seven men are `defense[0…6]`, each with a reaction delay (`holdUntil`).
// ============================================================
function startPickReturn(spot) {
  const L = TDPickRet.layout();
  startKickoff(true);                                  // everything a return needs, MINUS the kick (like a punt return)
  G.puntPlay = false; G.puntFair = false; G.puntMuffed = false;
  G.pickSix = true; G.pickRet = true;
  G.pickSpot = spot; G.losYards = spot;                // a touchdown is 100 − spot yards long, for the records and the badge
  G.koLive = false;                                    // a beat to find the arrows before anybody moves
  const now = G.scene.time.now;
  const y0 = yardsToY(spot);
  place(offense[0], L.x0, y0);
  for (let i = 0; i < defense.length; i++) {
    const m = L.men[i];
    place(defense[i], m.x, Phaser.Math.Clamp(y0 - m.dy, 24, FIELD_LENGTH - 30));   // (a pick near either goal line must not put a man outside the world)
    defense[i].holdUntil = now + TDPickRet.READY_MS + m.delay * 1000;
  }
  G.ballCarrier = offense[0];
  ballFollow = false;
  ball.setPosition(L.x0, y0 - 6).setVisible(true);
  G.scene.cameras.main.centerOn(L.x0, y0);
  G.scene.cameras.main.startFollow(offense[0].s, true, 0.12, 0.12);
  showBanner('RUN IT BACK!', true);                    // (the drive-ending banner just said INTERCEPTED)
  sayComment(pick(['Pick! Take it to the house!', 'INTERCEPTED — go, go, go!', 'It’s a PICK!']));
  G.scene.time.delayedCall(TDPickRet.READY_MS, () => {
    if (G.state !== 'kickoff' || !G.pickRet) return;   // the game moved on
    ballFollow = true; G.koLive = true;
  });
  updateHUD();
}

// ============================================================
// 🙋 A PUNT RETURN — the same machine as a kickoff, with three real differences
// ------------------------------------------------------------
// It deliberately REUSES the 'kickoff' state, so `controlReturner`,
// `updateKickoffCoverage`, `checkKickoffTackle` and the replay recorder all
// work here untouched. `G.puntPlay` is the only thing that says which one this
// is — and it is what makes the fair catch and the muff possible.
// ============================================================
function startPuntReturn() {
  startKickoff(true);        // everything a return needs, MINUS the kick itself
  G.puntPlay = true;
  G.koLive = false;          // the ball is still in the air — no running yet

  // 1. IT IS SHORTER. You field it in your own end of the field, not on the
  //    goal line, so the return starts with real field position.
  const spot = TDPunt.catchSpot();
  const y = yardsToY(spot);
  place(offense[0], 266, y);
  if (window.TDWedge) TDWedge.setup(offense, 266, y);   // 🏁 …and the wedge goes with him
  G.puntSpot = spot;

  // 2. THE GUNNERS ARE ALREADY THERE. Two of them sprinted down while the ball
  //    was in the air and are nearly on top of you; the rest are still coming.
  place(defense[0], 210, y - 70);
  place(defense[1], 322, y - 74);
  for (let i = 2; i < defense.length; i++) place(defense[i], 60 + i * 80, y - 210);

  // 3. YOU MAY SAY NO. The button is only up while the ball is falling.
  ballFollow = false;
  ball.setPosition(266, y - 330).setVisible(true);
  G.scene.cameras.main.startFollow(offense[0].s, true, 0.12, 0.12);
  showBanner('PUNT — FIELD IT!', false);
  TDPunt.show(fairCatchPunt);
  G.scene.tweens.add({
    targets: ball, x: 266, y: y - 6, duration: 900, ease: 'Sine.In',
    onComplete: catchThePunt
  });
  updateHUD();
}

// You waved for it. The play is over the instant it arrives: no return, no
// tackle, and NO MUFF — the safe option has to actually be safe.
function fairCatchPunt() {
  if (!G.puntPlay || G.koLive) return;        // too late once you are running
  G.puntFair = true;
  sayComment(pick(['Fair catch.', 'He waves it off!', 'Calls for the fair catch.']));
}

// The ball has arrived. Three ways this goes: a fair catch, a muff, or a return.
function catchThePunt() {
  if (!G.puntPlay) return;
  TDPunt.hide();
  const c = G.ballCarrier.s;

  // A fair catch ends it here, safely, wherever you are standing.
  if (G.puntFair) {
    ballFollow = true;
    finishPuntAt(Math.round(yardsFromOwnGoal(c.y)), '🙋 FAIR CATCH');
    return;
  }

  // Otherwise: how close is the nearest gunner? That — and ONLY that — decides
  // whether you can drop it. Caught in space, you never will.
  let near = Infinity;
  for (const d of defense) {
    const dist = Phaser.Math.Distance.Between(d.s.x, d.s.y, c.x, c.y);
    if (dist < near) near = dist;
  }
  if (Math.random() < TDPunt.muffChance(near)) { muffThePunt(); return; }

  ballFollow = true;
  G.koLive = true;
  showBanner('RETURN IT!', false);
}

// 💥 MUFFED IT. The ball is LIVE — this is the moment the fair catch existed to
// avoid. Mirrors fumble()'s shape (bounce, suspense, resolve) but cannot use it:
// the fumble scramble finishes through `endPlay`, and a punt has no down yet.
function muffThePunt() {
  freezeEveryone();
  G.state = 'fumble';
  G.puntMuffed = true; G.fumbleLoose = false;
  showBanner('MUFFED IT!!!', true);
  sayComment(pick(['He dropped it!', 'MUFFED! The ball is loose!', "He couldn't handle it!"]));
  if (window.TDSound) TDSound.sting('stuff');
  ballFollow = false;
  const c = G.ballCarrier.s;
  // ⚠️ THE BALL SQUIRTS PAST YOU — IT NEVER LANDS AT YOUR FEET, AND THAT WAS A
  // REAL BUG. v4.8 dropped it anywhere in an 80×60 box centred ON the returner,
  // and a lot of that box is inside RECOVER_DIST (26px). Measured on the real
  // punt with the real game loop and nobody touching anything: the returner got
  // it back 5 times out of 7, and all 5 were INSTANT — the ball landed 6–25px
  // away, `updateLooseBall` found him already on top of it on its first frame,
  // and the "scramble" lasted zero frames. Max asked to "run for it and get the
  // ball back", and most of the time nobody ran at all. (v4.8's own notes said
  // "stand still and they take it" — true only in a test that placed the ball
  // by hand, well away from the player. The real landing spot never did.)
  //
  // So now it keeps going the way a real muff does. The punt was coming DOWN
  // the screen at you; it hits your hands and pops out with that momentum —
  // PAST you, into a fan pointing at your own goal line, and therefore AWAY
  // from the gunners who were bearing down from upfield. And it always goes at
  // least MUFF_MIN (46px), so you have to take real steps to fall on it.
  //
  // ⚠️ WHY PAST YOU AND NOT A RANDOM DIRECTION: a ball that squirted UPFIELD
  // would land between the gunners, who would have it before a nine-year-old
  // could move a thumb — a race you lose before it starts is just a coin flip
  // with extra steps, which is the thing this whole feature exists to remove.
  // Past you, the race is fair and it is decided by one thing: did you go?
  const ang = Phaser.Math.DegToRad(Phaser.Math.Between(25, 155));   // 90° = straight down
  const far = Phaser.Math.Between(MUFF_MIN, MUFF_MAX);
  const bx = Phaser.Math.Clamp(c.x + Math.cos(ang) * far, 12, FIELD_WIDTH - 12);
  const by = c.y + Math.sin(ang) * far;
  G.scene.tweens.add({ targets: ball, x: bx, y: by, duration: 480, ease: 'Bounce.Out' });

  // 🏃 …and now GO GET IT. This used to be a `delayedCall` into a coin flip,
  // which is where Max's idea was only half-built: the ball was called "live"
  // in the comments and then settled by `Math.random()` while everybody stood
  // frozen. He asked to "run for it and get the ball back", so the ball is now
  // genuinely loose and you chase it. Let the bounce land first, then unfreeze.
  G.scene.time.delayedCall(520, () => {
    if (G.state !== 'fumble' || !G.puntMuffed) return;   // something else settled it
    G.state = 'loose';
    G.looseUntil = G.scene.time.now + LOOSE_MS;
    // Only the men with a real chance give chase — the whole coverage team
    // converging would be hopeless, and unreadable on a phone.
    G.looseChasers = nearestDefenders(ball.x, ball.y, LOOSE_CHASERS);
    showBanner('GET IT!!!', true);
  });
}

// The `n` defenders closest to a point — used to pick who dives for a loose ball.
function nearestDefenders(x, y, n) {
  return defense
    .map(d => ({ d: d, dist: Phaser.Math.Distance.Between(d.s.x, d.s.y, x, y) }))
    .sort((a, b) => a.dist - b.dist)
    .slice(0, n)
    .map(e => e.d);
}

// ============================================================
// 🏃 THE SCRAMBLE FOR A LOOSE BALL
// ------------------------------------------------------------
// The ball is on the turf and nobody owns it. You drive your returner with the
// D-pad exactly as you would on a return; the nearest gunners run at the BALL
// rather than at you. First man to reach it falls on it.
//
// ⚠️ THERE IS NO RANDOMNESS LEFT IN HERE AT ALL, and that is the point. A muff
// was already the unluckiest moment in the game — deciding the recovery with a
// second coin flip on top made it a thing that HAPPENED to you twice. Now it is
// a race you can win, and the reason you win it is that you got there first.
//
// ⚠️ IT STILL CANNOT HANG. If nobody reaches the ball before LOOSE_MS the pile
// is settled by who is actually closest — still not a dice roll, just the same
// question answered early.
// ============================================================
function updateLooseBall(time) {
  const me = G.ballCarrier.s;
  controlReturner();                       // your legs, your D-pad

  // 🏈 …and in a FUMBLE your two nearest teammates pile in too, a beat after the ball comes loose.
  if (G.fumbleLoose && G.looseMates) for (const o of G.looseMates) {
    if (time < G.looseMateAt) { o.s.setVelocity(0, 0); continue; }
    steer(o.s, ball.x, ball.y, WR_SPEED);
  }

  // The chasers run at the ball, not at you.
  for (const d of defense) {
    if (G.looseChasers && G.looseChasers.indexOf(d) === -1) { d.s.setVelocity(0, 0); continue; }
    if (G.twoPlayer && d === G.p2Defender) { controlP2Defender(d); continue; }
    // ⚡ an onside kick bounces unpredictably — their hands team needs a beat to read it
    // 🏈 …and after a fumble the men who made the hit are still in the pile
    if ((G.onsideLoose || G.fumbleLoose) && time < G.looseReactAt) { d.s.setVelocity(0, 0); continue; }
    steer(d.s, ball.x, ball.y, diff().koCover);
  }

  // Did anyone get there? You are checked FIRST — on a tie at the same pixel
  // the ball goes to the player, which is the friendly way to break it.
  if (Phaser.Math.Distance.Between(me.x, me.y, ball.x, ball.y) < RECOVER_DIST) {
    resolveMuff(true); return;
  }
  // 🏈 …then your teammates (still yours), then theirs.
  if (G.fumbleLoose && G.looseMates) for (const o of G.looseMates) {
    if (Phaser.Math.Distance.Between(o.s.x, o.s.y, ball.x, ball.y) < RECOVER_DIST) { resolveMuff(true); return; }
  }
  for (const d of defense) {
    if (G.looseChasers && G.looseChasers.indexOf(d) === -1) continue;
    if (Phaser.Math.Distance.Between(d.s.x, d.s.y, ball.x, ball.y) < RECOVER_DIST) {
      resolveMuff(false); return;
    }
  }

  // Out of time: closest man wins the pile.
  if (time >= G.looseUntil) {
    let best = Phaser.Math.Distance.Between(me.x, me.y, ball.x, ball.y), mine = true;
    if (G.fumbleLoose && G.looseMates) for (const o of G.looseMates) best = Math.min(best, Phaser.Math.Distance.Between(o.s.x, o.s.y, ball.x, ball.y));
    for (const d of defense) {
      if (G.looseChasers && G.looseChasers.indexOf(d) === -1) continue;
      const dist = Phaser.Math.Distance.Between(d.s.x, d.s.y, ball.x, ball.y);
      if (dist < best) { best = dist; mine = false; }
    }
    resolveMuff(mine);
  }
}

// Who fell on it? ⚠️ THIS IS NO LONGER A COIN FLIP — `byYou` comes from the
// scramble above, i.e. from who actually reached the ball. A muff is the worst
// moment in the game, and it must not be an automatic turnover OR a dice roll.
function resolveMuff(byYou) {
  if (G.pitchLoose) { resolvePitchScramble(byYou); return; }   // 🔄 a dropped pitch, not a punt
  if (G.onsideLoose) { resolveOnside(byYou); return; }          // ⚡ the onside kick, not a punt
  if (G.fumbleLoose) { resolveFumbleScramble(byYou); return; }  // 🏈 a fumble in the middle of a play, not a punt
  G.looseChasers = null;
  freezeEveryone();
  const spot = Phaser.Math.Clamp(Math.round(yardsFromOwnGoal(ball.y)), 1, 99);
  if (byYou) {
    ballFollow = true;
    finishPuntAt(spot, 'YOU GOT IT BACK!');
  } else {
    // They recovered — their ball, right here, and you are on defense again.
    G.puntPlay = false; G.puntFair = false; G.puntMuffed = false;
    G.turnoverSpotCpu = Phaser.Math.Clamp(100 - spot, 1, 99);
    freezeEveryone();
    showBanner('THEY RECOVERED IT!', true);
    if (window.TDSound) TDSound.sting('lose');
    G.state = 'dwait';
    G.scene.time.delayedCall(1500, startCpuDrive);
  }
}

// Settle a punt that ended without a return: spot the ball, first and ten.
function finishPuntAt(spot, msg) {
  G.puntPlay = false; G.puntFair = false; G.puntMuffed = false;
  TDPunt.hide();
  freezeEveryone();
  advanceClock(TIME_KICKOFF);
  const s = Phaser.Math.Clamp(Math.round(spot), 1, 99);
  G.next = { los: s, down: 1, fd: Math.min(s + 10, 100) };
  G.state = 'dead';
  G.deadUntil = G.scene.time.now + 1400;
  showBanner(msg, false);
}

// Drive the returner (movement only — no passing on a kickoff). Swipe-dash works here too.
function controlReturner() {
  const p = G.ballCarrier.s;
  const dash = dashVelocity();
  if (dash) {
    p.setVelocity(dash.vx, dash.vy);
    p.setRotation(Math.atan2(dash.vy, dash.vx) + Math.PI / 2);
    return;
  }
  const spd = runSpeed();   // your shop cleats work on returns too!
  let vx = 0, vy = 0;
  if (keys.left.isDown || touch.left) vx = -spd;
  else if (keys.right.isDown || touch.right) vx = spd;
  if (keys.up.isDown || touch.up) vy = -spd;
  else if (keys.down.isDown || touch.down) vy = spd;
  if (vx && vy) { vx *= 0.707; vy *= 0.707; }
  p.setVelocity(vx, vy);
  if (vx || vy) p.setRotation(Math.atan2(vy, vx) + Math.PI / 2);
}

// The whole coverage team runs straight at the returner.
function updateKickoffCoverage() {
  const c = G.ballCarrier.s;
  for (const d of defense) {
    // In 2-player mode, a friend drives one coverage player to hunt you down.
    if (G.twoPlayer && d === G.p2Defender) { controlP2Defender(d); continue; }
    // 🏃 a man the interception caught flat-footed has not reacted yet (pickreturn.js; zero for every kickoff and punt)
    if (d.holdUntil && G.scene.time.now < d.holdUntil) { d.s.setVelocity(0, 0); continue; }
    // 🧱 CALL THE RETURN (retcall.js): the three men on the called side are blocked for a while; the other four read it and hurry
    let retMul = 1;
    if (window.TDRet) { if (G.retT0 == null) { G.retT0 = G.scene.time.now; TDRet.paint(false); } if (TDRet.get()) retMul = TDRet.mult(defense.indexOf(d), TDRet.get(), G.scene.time.now - G.retT0); }
    if (window.TDWedge) retMul *= TDWedge.slow(d, G.scene.time.now);   // 🏁 a blocked man is slowed
    steer(d.s, c.x, c.y, diff().koCover * retMul);   // coverage speed depends on difficulty
  }
}

// Any coverage player close enough = tackle, and the return is over.
function checkKickoffTackle() {
  const c = G.ballCarrier.s;
  for (const d of defense) {
    if (Phaser.Math.Distance.Between(d.s.x, d.s.y, c.x, c.y) < TACKLE_DIST) {
      endKickoffReturn();
      return;
    }
  }
}

// Tackled! Start a normal 1st-&-10 drive from wherever you were brought down.
function endKickoffReturn() {
  freezeEveryone();
  if (window.TDWedge) TDWedge.clear(defense);   // 🏁 the blockers' holds end with the return
  // 🙋 a punt return ends through here too — clear its flags so the next
  // kickoff is a kickoff again.
  G.puntPlay = false; G.puntFair = false; G.puntMuffed = false;
  if (window.TDPunt) TDPunt.hide();
  G.pickSix = false;            // if this was an interception return, it's over now
  const wasPickRet = G.pickRet; G.pickRet = false;     // 🏃 …a ONE-PLAYER pick return (pickreturn.js): the interception play already charged its clock
  if (!wasPickRet) advanceClock(TIME_KICKOFF);   // the kickoff + return took a few seconds
  if (window.TDTouchback) TDTouchback.hide();
  const yds = yardsFromOwnGoal(G.ballCarrier.s.y);
  // 🏈 …and a man brought down INSIDE his own end zone on a kickoff did not run into a safety: the kick put the ball there, so it is a TOUCHBACK
  // (it used to be clamped to the 1-yard line, which is the worst of both).
  const inEndZone = yds <= 0 && !G.puntPlay;
  const spot = inEndZone ? (window.TDTouchback ? TDTouchback.TB_SPOT : 25) : Phaser.Math.Clamp(Math.round(yds), 1, 99);
  G.kickDeep = false; G.kickTb = false;
  G.next = { los: spot, down: 1, fd: Math.min(spot + 10, 100) };  // no 'fresh' → a normal drive next
  G.state = 'dead';
  G.deadUntil = G.scene.time.now + 1400;
  if (wasPickRet && !inEndZone) {
    const gain = spot - (G.pickSpot != null ? G.pickSpot : spot);
    showBanner(gain >= 1 ? 'RETURNED ' + gain + (gain === 1 ? ' YARD' : ' YARDS') + '!' : 'NO RETURN', false);
    return;
  }
  showBanner(G.oobEnd ? 'OUT OF BOUNDS' : inEndZone ? 'TOUCHBACK' : 'NICE RETURN!', false);
  G.oobEnd = false;
}

// ============================================================
// INSTANT REPLAY — watch the touchdown again in slow motion
// ------------------------------------------------------------
// During a play we snap a "photo" of the whole field every frame and keep the
// last ~2.5 seconds of them (a little film reel, G.replay). When you score, we
// roll that film back slowly with black movie bars and a spotlight on the ball
// carrier — then the game continues to the extra-point kick.
// ============================================================

// Snap one photo of the field: where every player + the ball is right now,
// and which offense player is carrying it (so the spotlight follows him).
function recordReplayFrame() {
  G.replay.push({
    o: offense.map(p => ({ x: p.s.x, y: p.s.y, r: p.s.rotation, vis: p.s.visible })),
    d: defense.map(p => ({ x: p.s.x, y: p.s.y, r: p.s.rotation, vis: p.s.visible })),
    bx: ball.x, by: ball.y,
    ci: offense.indexOf(G.ballCarrier),   // carrier's index in offense (-1 if none)
  });
  if (G.replay.length > REPLAY_FRAMES) G.replay.shift();   // only keep the recent film
}

// Start rolling the film. Freeze the game, add the movie bars + spotlight,
// and let updateReplay() play it out frame by frame.
function startReplay() {
  G.state = 'replay';
  G.replayIdx = 0;
  G.replayHoldUntil = 0;
  if (G.banner) { G.banner.destroy(); G.banner = null; }   // clear the "TOUCHDOWN!" banner first
  freezeEveryone();
  ballFollow = false;                       // we place the ball by hand during the film
  G.scene.cameras.main.stopFollow();
  touch.snap = false;                       // clear any stray tap so it doesn't skip instantly
  buildReplayOverlay();
}

// Build the on-screen replay decorations (bars, title, hint, spotlight ring).
function buildReplayOverlay() {
  const s = G.scene;
  // Cinematic black bars pinned to the top & bottom of the screen (540x720).
  const bars = s.add.graphics().setScrollFactor(0).setDepth(40);
  bars.fillStyle(0x000000, 0.82);
  bars.fillRect(0, 0, 540, 64);
  bars.fillRect(0, 720 - 64, 540, 64);
  G.replayBars = bars;

  G.replayText = s.add.text(270, 32, G.replayTitle || '📺  INSTANT REPLAY', {
    fontFamily: 'Arial Black, Arial', fontSize: '26px',
    color: '#ffe066', stroke: '#000', strokeThickness: 5
  }).setOrigin(0.5).setScrollFactor(0).setDepth(42);
  s.tweens.add({ targets: G.replayText, alpha: 0.25, duration: 500, yoyo: true, repeat: -1 });

  G.replayHint = s.add.text(270, 720 - 32, 'tap ▶ to skip', {
    fontFamily: 'Arial Black, Arial', fontSize: '14px',
    color: '#ffffff', stroke: '#000', strokeThickness: 3
  }).setOrigin(0.5).setScrollFactor(0).setDepth(42);

  // A glowing ring that sits UNDER the ball carrier (depth 4 = below players).
  const ring = s.add.graphics().setDepth(4);
  ring.lineStyle(4, 0xffe066, 0.9);
  ring.strokeCircle(0, 0, 26);
  ring.fillStyle(0xffe066, 0.15);
  ring.fillCircle(0, 0, 26);
  G.replayRing = ring;
}

// Play the film: advance slowly, move everyone to their filmed spots, and
// follow the action. A tap / SPACE skips to the end.
function updateReplay() {
  const frames = G.replay;
  if (!frames.length) { endReplay(); return; }

  // Let the player skip the replay (HIKE button or SPACE — a field tap is handled separately).
  if (consume('snap') || Phaser.Input.Keyboard.JustDown(keys.snap)) { skipReplay(); return; }

  if (G.replayIdx >= frames.length - 1) {
    // Reached the end — hold on the final frame a beat, then finish.
    applyReplayFrame(frames[frames.length - 1]);
    if (!G.replayHoldUntil) G.replayHoldUntil = G.scene.time.now + 700;
    else if (G.scene.time.now >= G.replayHoldUntil) endReplay();
    return;
  }

  applyReplayFrame(frames[Math.floor(G.replayIdx)]);
  G.replayIdx += REPLAY_PLAY_SPEED;         // < 1 frame per tick = slow motion
}

// Move every player + the ball to where they were in this filmed frame.
function applyReplayFrame(f) {
  for (let i = 0; i < offense.length; i++) {
    const p = offense[i], fo = f.o[i];
    p.s.setPosition(fo.x, fo.y).setRotation(fo.r).setVisible(fo.vis);
    if (p.label) p.label.setPosition(fo.x, fo.y);
  }
  for (let i = 0; i < defense.length; i++) {
    const p = defense[i], fd = f.d[i];
    p.s.setPosition(fd.x, fd.y).setRotation(fd.r).setVisible(fd.vis);
    if (p.label) p.label.setPosition(fd.x, fd.y);
  }
  ball.setPosition(f.bx, f.by);

  // Spotlight the ball carrier (fall back to the ball if there isn't one).
  const c = (f.ci >= 0 && f.o[f.ci]) ? f.o[f.ci] : { x: f.bx, y: f.by };
  G.replayRing.setPosition(c.x, c.y);

  G.scene.cameras.main.centerOn(f.bx, f.by);
}

// Skip the replay right now (a tap anywhere, the HIKE button, or SPACE).
function skipReplay() {
  if (G.state === 'replay') endReplay();
}

// The film is over — clean up the decorations and go on to the try (kick or 2-pt).
function endReplay() {
  for (const k of ['replayBars', 'replayText', 'replayHint', 'replayRing']) {
    if (G[k]) { G[k].destroy(); G[k] = null; }
  }
  G.replayHoldUntil = 0;
  G.replayTitle = null;                        // back to the default title next time
  // 🎥 A defensive-stop replay stashed "what to do next" — run it and we're done.
  const then = G.replayThen; G.replayThen = null;
  if (then) { then(); return; }
  // Otherwise this was a SCORE replay: pick up exactly where the touchdown left off.
  if (G.pendingXP) showPATChoice();
  else startNextPlay();
}

// ============================================================
// SETTING UP A PLAY — line all 14 players up at the LOS
// ============================================================
function startNextPlay() {
  // This is a dead-ball boundary: settle the game clock / quarter first.
  // Sudden death — a lead in overtime ends the game right here (🔀 overtime.js: a touchdown, or once both teams have had the ball).
  if (G.overtime && G.next && G.next.fresh && window.TDOT) TDOT.driveEnded('you');   // 🔀 your possession is over
  if (otDecided()) { endGame(); return; }
  const t = tickPeriodAtBoundary();
  if (t === 'gameover') { endGame(); return; }

  if (t === 'halftime') {
    // REAL FOOTBALL RULES at the half: whoever did NOT field the game-opening
    // kickoff gets the ball to start the second half — and a drive never
    // carries across halftime (whatever you had going is over).
    // 🪙 Which team that is now depends on the coin toss (see secondHalfKick).
    startBreak('half', secondHalfKick());
    return;
  }
  if (t === 'qbreak') {
    // Between Q1/Q2 and Q3/Q4 the game takes a breather, then picks up EXACTLY
    // where it left off — a drive DOES carry over inside a half (real rules).
    startBreak('q', () => {
      if (G.next && G.next.fresh) { if (G.drillGame) endGame(); else startCpuDrive(); }
      else { document.body.classList.remove('kicking'); setupPlay(G.next); }
    });
    return;
  }

  // A possession change (fresh) hands the ball to the COMPUTER now — its drive
  // plays out (and can score) before you get the ball back. Otherwise this same
  // drive of yours simply continues to the next down.
  // ⏱️ …except in a TWO-MINUTE DRILL, where you only ever get the ONE possession.
  // This single line covers BOTH endings: if you just scored, the extra point has
  // already been kicked and you are ahead, so endGame() reads a win; if you threw
  // it away, punted or turned it over on downs, you are still four behind and it
  // reads a loss. Either way the drill is finished.
  if (G.next && G.next.fresh) { if (G.drillGame) endGame(); else startCpuDrive(); }
  else setupPlay(G.next);
}

// ============================================================
// 🧩 FORMATIONS (v1.7) — how your skill players line up before the snap.
// Each entry gives WR#1 / WR#2's x and the RB's spot (x + how far behind the
// QB). Moving a receiver across midfield flips which way his routes break
// (routes mirror off each guy's snap side), so formations really play
// differently — TRIPS overloads one side, I-FORM tightens up for the run.
// ============================================================
const FORMATIONS = [
  { name: 'SPREAD',  wr1: 55,  wr2: 478, rbx: 266, rby: 84  },  // wide open, RB beside the QB
  { name: 'TRIPS R', wr1: 360, wr2: 470, rbx: 150, rby: 44  },  // both WRs stacked to the right
  { name: 'TRIPS L', wr1: 63,  wr2: 173, rbx: 416, rby: 44  },  // both WRs stacked to the left
  { name: 'I-FORM',  wr1: 150, wr2: 383, rbx: 266, rby: 104 },  // tight, RB deep behind the QB
  // 🔫 SHOTGUN (Round 23, pick ④): the QB lines up 12px deeper (qby 72 vs 60) = a longer pocket:
  // MEASURED, a QB who stands still is sacked at 0.93s from SPREAD and ~1.12s from here (+0.19s; the rush walks through the line at ~57px/s, so every px is ~17ms).
  // 92px was +0.5s — far too much. The back stands beside him and 16px deeper than SPREAD's, so a hand-off starts the run later and the HAND window is narrower (49px apart vs 24; HANDOFF_DIST 60).
  { name: 'SHOTGUN', wr1: 55,  wr2: 478, rbx: 306, rby: 100, qby: 72 },
];

// Put WR#1, WR#2 and the RB where the current formation says, at line 'L' (the
// pixel y of the line of scrimmage), and remember each one's snap spot (startX/
// startY) so the route system knows which side he lined up on.
function layoutSkill(L) {
  const f = FORMATIONS[G.formation] || FORMATIONS[0];
  place(offense[0], 266, L + (f.qby || 60));   // 🔫 QB (a SHOTGUN snap stands him deeper)
  place(offense[1], f.rbx, L + f.rby);   // RB
  place(offense[2], f.wr1, L + 14);      // WR #1
  place(offense[3], f.wr2, L + 14);      // WR #2
  // 🧑‍🤝‍🧑 PERSONNEL PACKAGES (personnel.js) — now that the formation has put
  // everyone on its spots, run any substitute on and stand HIM somewhere else.
  // ⚠️ Before the startX/startY loop below on purpose: a slot receiver's snap
  // spot has to be where he really lines up, or his route mirrors the wrong way.
  // On ⚖️ REGULAR (the default) this moves nobody at all.
  if (window.TDPersonnel) TDPersonnel.lineUp(L, f);
  for (const i of [1, 2, 3]) { offense[i].startY = offense[i].s.y; offense[i].startX = offense[i].s.x; }
}

// The FORMATION button (pre-snap only): cycle to the next look, re-line-up, and
// redraw the route preview from the new spots (same routes — they just move/mirror).
function cycleFormation() {
  if (G.state !== 'presnap') return;
  G.formation = (G.formation + 1) % FORMATIONS.length;
  layoutSkill(G.losY);
  drawRoutePreview();
  updateFormationBtn();
  sayComment(FORMATIONS[G.formation].name + ' formation');
}

function updateFormationBtn() {
  const b = document.getElementById('btn-formation');
  if (b) b.innerHTML = '🧩<small>' + FORMATIONS[G.formation].name + '</small>';
}

function setupPlay(next) {
  if (window.TDJump) TDJump.cancel();    // 🙌 never carry a jump-ball panel into the next play
  // Bring everyone back onto the field (a kickoff return hides all but the returner).
  for (const o of offense) { o.s.setVisible(true); if (o.label) o.label.setVisible(true); o.trail = []; }
  for (const d of defense) { d.s.setVisible(true); if (d.label) d.label.setVisible(true); }
  if (routeGfx) routeGfx.clear();   // wipe last play's route lines
  if (referee) referee.setVisible(true);
  document.body.classList.remove('returning');  // the return is over — bring the pass/HIKE buttons back

  G.down = next.down;
  G.losYards = next.los;
  G.firstDownYards = next.fd;
  if (window.TDInjury && TDInjury.midGame && !next.fresh && !G.cpu) TDInjury.midGame();   // 🚑 a snap of YOURS may be the one a starter goes down on
  // 📋 THE DRIVE CHART: a possession of yours starts at the first snap (idempotent — the
  // later downs of the same drive do nothing). Not the two-point try, which is not a drive.
  if (window.TDDrives && !G.twoPtTry) TDDrives.beginYou(next.los, driveWhen());
  G.losY = yardsToY(G.losYards);
  G.hasPassed = false;
  G.ballCarrier = offense[0];
  ballFollow = true;
  touch.snap = touch.one = touch.two = touch.three = touch.hand = touch.pitch = touch.throwaway = touch.dive = touch.pump = touch.slide = false; // clear old taps

  const L = G.losY;
  place(offense[0], 266, L + 60);   // QB
  place(offense[4], 226, L + 16);   // OL
  place(offense[5], 266, L + 16);   // OL
  place(offense[6], 306, L + 16);   // OL
  layoutSkill(L);                   // 🧩 line up the RB + WRs per the chosen formation
  updateFormationBtn();

  place(defense[0], 246, L - 16);   // DL RUSH
  place(defense[1], 286, L - 16);   // DL RUSH
  place(defense[2], 226, L - 46);   // LB
  place(defense[3], 306, L - 46);   // LB
  place(defense[4], 60,  L - 28);   // DB on WR #1
  place(defense[5], 473, L - 28);   // DB on WR #2
  place(defense[6], 266, L - 40);   // DB on the RB

  // Referee stands in the offensive backfield, off to the side (out of the way)
  referee.setPosition(410, L + 90);

  G.scene.cameras.main.startFollow(offense[0].s, true, 0.12, 0.12);
  updateBall();
  callPlay();           // 🧠 pick this down's routes + the defense's coverage/blitz
  drawRoutePreview();   // show where the receivers will run, BEFORE the snap

  // On 4th down, don't snap right away — first offer the choice:
  // go for it, or kick (a field goal if you're close, otherwise a punt).
  G.trickActive = false; G.trickArmed = false;   // 🎩 fresh play — trick not armed yet
  G.fakeKick = false;                            // 🎭 a fake only lasts the one snap

  if (G.down === 4) {
    G.state = 'decision';
    showFourthDownChoice();
  } else {
    G.state = 'presnap';
    if (window.TDTour) TDTour.maybeStart('offense');   // 🎓 first-snap offense tour
    // 🗣️ AUDIBLES (audible.js) — the defense's plan for this down was just made
    // in callPlay, and until now you only found out about it AS the ball was
    // snapped. Hand audible.js the plan so there is something to read before
    // you change the play. (It disguises the look about one time in five, so
    // the tell is a read and not an answer key.)
    // ⚠️ THE TELL IS NOT SPOKEN. It used to go through sayComment and it was
    // the line that broke the announcer bar — a fourth voice on a bar that was
    // already full, saying almost exactly what main.js says 15ms later at the
    // snap. It now lives ON the 🗣️ button instead: always readable, costs no
    // screen time, and it is right where your thumb already is.
    if (window.TDAudible) TDAudible.newPlay(G.blitz, G.coverage);
  }
  // ⏱️ SPIKE IT / KNEEL IT (clockplay.js) — is one of the two clock plays the
  // right call from here? It answers "no" almost every down and shows nothing.
  // ⚠️ Pass null on 4th down: that down has its own panel, and a clock play
  // there would just hand the ball over.
  const clockCtx = {
    down: G.down, quarter: G.quarter, clock: G.clock,
    my: G.score, opp: G.oppScore, spot: Math.round(G.losYards),
    quarters: NUM_QUARTERS, overtime: G.overtime,
    stopped: G.clockStopped,
  };
  if (window.TDClock) TDClock.update(G.down === 4 ? null : clockCtx);
  updateHailBtn();   // 🙏 …and the one play that belongs to the very last snap of a half or a game (not on 4th down yet: that panel comes first)
  // ⏰ HURRY-UP OFFENSE (hurry.js) — the same question one level up: not "is
  // this the play?" but "is this the TEMPO?". It gets the context on 4th down
  // too, because the no-huddle is about the whole drive rather than this one
  // snap — and because `update` is also what switches the mode back OFF once
  // the situation that justified it has passed.
  if (window.TDHurry) TDHurry.update(clockCtx);
  if (window.TDProtect) TDProtect.newPlay();   // 🛡 keep the protection row in sync
  if (window.TDSilent) TDSilent.newPlay();     // 🔇 …and the snap-count row beside it
  if (window.TDMotion) TDMotion.newPlay();     // 👀 …and a fresh man available to send in motion
  if (window.TDHard) TDHard.newPlay();         // 🗣 …and a fresh hard count
  if (window.TDDraw) TDDraw.newPlay();         // 🎭 …and the draw is not called until you call it
  if (window.TDScreen) TDScreen.newPlay();     // 🧱 …nor the screen
  if (window.TDPA) TDPA.newPlay();             // 🎣 …nor play action
  if (window.TDBoot) TDBoot.newPlay();         // 🌀 …nor a bootleg
  if (window.TDCalls) TDCalls.newPlay();       // 📋 …nor a special call
  if (window.TDPersonnel) TDPersonnel.newPlay();  // 🧑‍🤝‍🧑 …and read the down for a 💡 substitution
  updateTrickBtn();   // 🎩 show the 🎩 button if your trick is still available
}

// ============================================================
// THE BALL — sits with the carrier, except mid-throw
// ============================================================
function updateBall() {
  if (!ballFollow) return;
  const c = G.ballCarrier.s;
  ball.setPosition(c.x, c.y - 6);
}

// ============================================================
// HELPERS
// ============================================================
// ---- Touch button wiring ----
// Connect each on-screen button (by its id in index.html) to the touch state.
function setupTouchButtons() {
  // Player 1 (offense) — arrows move, actions do things
  bindHold('btn-up', 'up');       // arrows: true while held, false when let go
  bindHold('btn-down', 'down');
  bindHold('btn-left', 'left');
  bindHold('btn-right', 'right');
  bindTap('btn-snap', 'snap');    // actions: one tap = one action
  bindTap('btn-1', 'one');
  bindTap('btn-2', 'two');
  bindTap('btn-3', 'three');
  bindTap('btn-hand', 'hand');
  bindTap('btn-pitch', 'pitch');   // 🔄 THE PITCH (pitch.js)
  bindTap('btn-throwaway', 'throwaway');   // 🧤 THROW IT AWAY (throwaway.js)
  bindTap('btn-dive', 'dive');             // 🤸 DIVE FOR THE MARKER (dive.js)
  bindTap('btn-pump', 'pump');             // 🧢 THE PUMP FAKE
  bindTap('btn-slide', 'slide');           // 🛝 THE QB SLIDE (slide.js)

  // Player 2 (defense) — just four arrows, moving the "P2" red player
  bindHold('btn2-up', 'up', touch2);
  bindHold('btn2-down', 'down', touch2);
  bindHold('btn2-left', 'left', touch2);
  bindHold('btn2-right', 'right', touch2);

  // The 1P / 2P switch, the 3D/2D view toggle, and the Fullscreen button
  bindTapEl('btn-mode', toggleTwoPlayer);
  bindTapEl('btn-view', toggleView);
  bindTapEl('btn-fs', toggleFullscreen);

  // ⏱ Timeout + 🧩 Formation + 🎩 Trick play (in-game), and the menu HOW TO / Maxwell toggle
  bindTapEl('btn-timeout', callTimeout);
  // ⏱️ SPIKE IT / KNEEL IT — clockplay.js owns the tap and hands back the play
  // it decided on; runClockPlay just performs it.
  if (window.TDClock) TDClock.setup(runClockPlay);
  // 🙏 THE HAIL MARY — hailmary.js owns the button and the rule; hailMary() is the film.
  if (window.TDHail) TDHail.setup(hailMary);
  // ⏳ THE PLAY CLOCK — same deal: playclock.js decides WHICH foul and where it
  // leaves the ball, and presnapFoul just performs it.
  if (window.TDPlayClock) TDPlayClock.setup(presnapFoul);
  bindTapEl('btn-formation', cycleFormation);
  bindTapEl('btn-trick', callTrick);
  bindTapEl('open-howto', () => { if (window.TDTour) { TDTour.reset(); TDTour.start('menu', true); } });  // 🎓 replay ALL tutorials
  bindTapEl('toggle-maxwell', toggleMaxwell);

  // The 4th-down choice buttons (① play the down, ② kick)
  bindTapEl('btn-go', () => chooseFourthDown('play'));
  bindTapEl('btn-kick', () => chooseFourthDown('kick'));
  bindTapEl('btn-fake', () => chooseFourthDown('fake'));   // 🎭 special teams trick
  bindTapEl('btn-celeb', () => { if (G.state === 'patdecision') { G.celebBig = !G.celebBig; updateCelebBtn(); } });   // 🕺 GO BIG toggle
  bindTapEl('btn-fakespike', () => fakeSpike());           // 🎭 THE FAKE SPIKE (clockplay.js)
  bindTapEl('btn-hurdle', () => hurdle());                 // 🦘 THE HURDLE (hurdle.js)
  bindTapEl('btn-juke', () => juke());                     // 🪄 THE JUKE (juke.js)
  bindTapEl('btn-lob', () => toggleLob());                 // 🏹 BULLET OR LOB (lob.js)
  bindTapEl('btn-sneak', () => sneak());                   // 🐢 THE QB SNEAK (sneak.js)
  bindTapEl('btn-safety', () => { if (G.state === 'decision') chooseFourthDown('safety'); });   // 🛑
  bindTapEl('btn-sneak4', () => { if (G.state === 'decision') { G.state = 'presnap'; sneak(); } });   // …and the same from the 4th-down panel
  bindTapEl('btn-xp', () => choosePAT('kick'));    // 🏈 after a TD: kick the extra point
  bindTapEl('btn-two', () => choosePAT('two'));    // 🏈 …or go for two
  DefenseSim.wire();                               // 🛡 the 1-player tap-to-progress defense map

  // The main-menu buttons: ◀ ▶ flip teams, PLAY starts the game
  bindTapEl('tm-prev', () => menuNav(-1));
  bindTapEl('tm-next', () => menuNav(1));
  // ⛶ …and PLAY is the gesture that takes the game full screen (see
  // autoFullscreen — a browser only allows this inside a real tap).
  bindTapEl('tm-play', () => { autoFullscreen(); startGameWithTeam(); });

  // Difficulty picker on the menu (Easy / Medium / Hard)
  bindTapEl('diff-easy',   () => setDifficulty('easy'));
  bindTapEl('diff-medium', () => setDifficulty('medium'));
  bindTapEl('diff-hard',   () => setDifficulty('hard'));

  // Tap-to-pass: a tap on the field (not on a button) throws to the receiver
  // nearest your finger — but only when the QB can pass. We listen for a DOM
  // pointerdown on the game canvas, the same dependable way the kick screen
  // reads taps on the iPad. Taps on the D-pad / action buttons hit those
  // elements instead, so they never trigger a throw.
  const gameCanvas = window.game && window.game.canvas;
  if (gameCanvas) {
    let swipeStart = null;
    gameCanvas.addEventListener('pointerdown', e => {
      if (G.state === 'gameover') { returnToMenuFromGameOver(); return; }  // tap the final screen to play again
      if (G.state === 'qbreak') { endBreak(); return; }     // tap ends the quarter break / halftime
      if (G.state === 'replay') { skipReplay(); return; }   // tap the field to skip the instant replay
      if (canPass()) {                                       // behind the line: a tap throws to a receiver
        const w = canvasTapToWorld(e);
        passToNearest(w.x, w.y);
        return;
      }
      swipeStart = { x: e.clientX, y: e.clientY };           // else start tracking a swipe (dash / cut)
    });
    gameCanvas.addEventListener('pointerup', e => {
      if (!swipeStart) return;
      const dx = e.clientX - swipeStart.x, dy = e.clientY - swipeStart.y;
      swipeStart = null;
      if (!isRunning()) return;                              // swiping only dashes while you're running the ball
      const frac = Math.hypot(dx, dy) / (gameCanvas.getBoundingClientRect().height || 720);
      if (frac < SWIPE_MIN_FRAC) return;                     // too small = just a tap, not a swipe
      applySwipeRun(dx, dy, frac);
    });
  }

  // ---- Stop iOS Safari from zooming (the "stuck zoomed-in" bug) ----
  // Three holes were letting zoom through, so we plug all three:
  //  1) Block the pinch gesture events — and pass { passive: false }, or
  //     Safari quietly ignores our preventDefault and zooms anyway.
  //  2) Also block any TWO-finger touchmove — the surest pinch stopper,
  //     and it was missing before. (One finger still moves freely, so the
  //     D-pad and 2-player controls keep working.)
  //  3) Block the quick double-tap that zooms in.
  const noZoom = e => e.preventDefault();
  document.addEventListener('gesturestart',  noZoom, { passive: false });
  document.addEventListener('gesturechange', noZoom, { passive: false });
  document.addEventListener('gestureend',    noZoom, { passive: false });
  document.addEventListener('touchmove', e => {
    if (e.touches.length > 1) e.preventDefault();   // two fingers = a pinch
  }, { passive: false });
  let lastTap = 0;
  document.addEventListener('touchend', e => {
    const now = Date.now();
    if (now - lastTap <= 400) e.preventDefault();   // two quick taps = zoom
    lastTap = now;
  }, { passive: false });

  // Re-fit the field to the screen after rotating or entering/leaving fullscreen
  const refit = () => { if (window.game && game.scale) game.scale.refresh(); };
  window.addEventListener('resize', refit);
  window.addEventListener('orientationchange', () => setTimeout(refit, 250));
  // On some first loads the game area is measured before the layout is ready and
  // comes out 0-sized (blank screen). Watch it and re-fit the moment it gets a
  // real size — this fixes the blank-on-load without guessing a delay.
  const gc = document.getElementById('game-container');
  if (gc && window.ResizeObserver) new ResizeObserver(refit).observe(gc);
}

// ============================================================
// ⛶ FULL SCREEN — fill the whole screen to play (v3.3, Max asked for it)
// ------------------------------------------------------------
// ⚠️ A BROWSER WILL NOT LET A PAGE GO FULL SCREEN ON ITS OWN. requestFullscreen
// only works inside a real user gesture (a tap or a click), so "just make it
// full screen when I open it" is impossible on page load — every browser blocks
// it, deliberately, so a web page can't hijack your screen. What IS allowed is
// going full screen on a tap you were making anyway, so that is what this does:
// the first time you press ▶ PLAY, the game takes the whole screen with you.
//
// You stay in charge of it. The ⛶ button toggles it any time, and turning it
// OFF that way is remembered (`tdr-fullscreen`), so the game stops doing it
// until you ask again. Nothing about the football changes either way.
//
// ⚠️ iPhone Safari has no fullscreen API at all (iPad and computers do). There
// the honest answer is "Add to Home Screen", which gives a real full-screen app
// — so `fsSupported()` says no rather than failing silently, and the button
// explains instead of doing nothing.
const FS_KEY = 'tdr-fullscreen';
function fsSupported() {
  const el = document.documentElement;
  return !!(el.requestFullscreen || el.webkitRequestFullscreen);
}
function isFullscreen() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}
function fsWanted() {
  try { return localStorage.getItem(FS_KEY) !== '0'; } catch (e) { return true; }
}
function fsRemember(on) {
  try { localStorage.setItem(FS_KEY, on ? '1' : '0'); } catch (e) {}
}
function enterFullscreen() {
  const el = document.documentElement;
  if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
  else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  setTimeout(() => { if (window.game && game.scale) game.scale.refresh(); }, 300);
}
function leaveFullscreen() {
  if (document.exitFullscreen) document.exitFullscreen();
  else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
  setTimeout(() => { if (window.game && game.scale) game.scale.refresh(); }, 300);
}
// We fullscreen the WHOLE page, not just the canvas, so the touch buttons stay
// visible on top of the field.
function toggleFullscreen() {
  if (!fsSupported()) {
    sayComment && sayComment('Add to Home Screen for full screen on iPhone!');
    showBanner && showBanner('⛶ NOT AVAILABLE ON IPHONE', false);
    return;
  }
  if (!isFullscreen()) { fsRemember(true); enterFullscreen(); }
  else { fsRemember(false); leaveFullscreen(); }   // turning it off means "stop doing it"
}
// Called from INSIDE the ▶ PLAY tap — a real gesture, which is the only moment
// the browser will allow this. Silent and harmless when it can't or shouldn't.
//
// ⚠️ THERE IS NO BUTTON FOR THIS, ON PURPOSE (Max, 2026-09-13): CrazyGames will
// not accept a game carrying its own full-screen button, and their build is a
// copy of this repo. So full screen is something the game just DOES for you on
// the tap you were already making. Press Escape (or swipe down on an iPad) to
// leave it; the next ▶ PLAY puts you back.
//
// ⚠️ …and the portal build must not do it either — inside their iframe a
// fullscreen request either fails or fights their own control. `body.portal` is
// the one switch that turns this whole feature off for that build.
function autoFullscreen() {
  if (document.body && document.body.classList.contains('portal')) return;
  if (!fsSupported() || isFullscreen() || !fsWanted()) return;
  enterFullscreen();
}

// ---- 👑 MAXWELL boss-battle toggle (on the menu) --------------------------
// When it's ON, your next Quick Game opponent is MAXWELL — the boss team: maxed
// ratings, a whole-team strength buff, and a 👑 superstar free safety. The best
// team in the game. We just remember your choice; the swap happens in
// startGameWithTeam(), and beginGame() flips on G.bossGame.
function toggleMaxwell() {
  G.maxwell = !G.maxwell;
  try { localStorage.setItem('tdr-maxwell', G.maxwell ? '1' : '0'); } catch (e) {}
  updateMaxwellBtn();
  if (G.maxwell) sayComment && sayComment('👑 BOSS BATTLE ON — you take on MAXWELL next!');
}
function updateMaxwellBtn() {
  const b = document.getElementById('toggle-maxwell');
  if (b) b.classList.toggle('on', G.maxwell);
}
function loadMaxwell() {
  try { G.maxwell = localStorage.getItem('tdr-maxwell') === '1'; } catch (e) {}
  updateMaxwellBtn();
}

// ---- 🎩 TRICK PLAY (once a game) ------------------------------------------
// Tap 🎩 before the snap and the coming play becomes a FLEA FLICKER: all your
// receivers take off deep, and when you snap it the defense "bites" on the fake
// run for a beat — creeping toward the line — so somebody comes wide open deep.
// You only get ONE a game, so save it for when you really need a big play!
const TRICK_BITE_MS = 780;   // how long the defense stays fooled after the snap
const FAKE_BITE_MS  = 1050;  // 🎭 a fake kick fools them even longer (they came to block)

// Show the 🎩 button only before the snap, and only while you still have your
// trick this game (and haven't already armed it for this snap).
function updateTrickBtn() {
  const ready = G.trickAvailable && !G.trickArmed && G.state === 'presnap';
  document.body.classList.toggle('trick-ready', ready);
  const b = document.getElementById('btn-trick');
  if (b) b.classList.toggle('armed', G.trickArmed);
  // 🗣️ The audible button lives and dies with this one: this function is
  // already called the moment a play is set up, the moment it is snapped, and
  // the moment the 🎩 trick is armed — which is exactly when the 🗣️ button has
  // to appear, vanish, or give way (the trick rewrites the same routes).
  if (window.TDAudible) TDAudible.sync();
  // ⚡ …and the POWER-UPS button relabels itself at the same three moments: at
  // the line it says POWER-UPS (tap to pick), during a play it says the power
  // (tap to fire).
  if (window.TDPowerup && TDPowerup.sync) TDPowerup.sync();
}

// Arm the trick for this snap: send everyone deep and redraw the preview so you
// can see the new routes before you hike it.
function callTrick() {
  if (G.state !== 'presnap' || !G.trickAvailable || G.trickArmed) return;
  G.trickArmed = true;
  offense[2].route = 'streak';   // WR #1 — go deep
  offense[3].route = 'streak';   // WR #2 — go deep
  offense[1].route = 'wheel';    // RB slips out and up, too
  drawRoutePreview();            // repaint the pre-snap route lines (now all deep)
  updateTrickBtn();
  sayComment('🎩 FLEA FLICKER armed — hike it!');
}

// A "hold" button: down = start moving, up/leave = stop.
// `target` is which player's switches to flip (defaults to Player 1's).
function bindHold(id, action, target = touch) {
  const el = document.getElementById(id);
  if (!el) return;
  const press   = e => { e.preventDefault(); target[action] = true; };
  const release = e => { e.preventDefault(); target[action] = false; };
  el.addEventListener('pointerdown', press);
  el.addEventListener('pointerup', release);
  el.addEventListener('pointerleave', release);
  el.addEventListener('pointercancel', release);
}

// Run a function once each time a button is tapped.
function bindTapEl(id, fn) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('pointerdown', e => { e.preventDefault(); fn(); });
}

// A "tap" button: each tap raises a flag the game uses up once (see consume()).
function bindTap(id, action) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('pointerdown', e => { e.preventDefault(); touch[action] = true; });
}

// Read a tap flag and clear it, so one tap causes exactly one action.
function consume(action) {
  if (touch[action]) { touch[action] = false; return true; }
  return false;
}

// Flip between 1-player (vs computer) and 2-player pass-and-play. In 2P a friend
// uses the TOP D-pad: when YOU have the ball he plays a red defender trying to
// stop you; when the RED team has the ball HE runs their offense and you play
// defense. Whoever scores more wins — no computer!
function toggleTwoPlayer() {
  G.twoPlayer = !G.twoPlayer;
  document.body.classList.toggle('two-player', G.twoPlayer);   // shows/hides P2's D-pad
  const btn = document.getElementById('btn-mode');
  if (btn) btn.textContent = G.twoPlayer ? '2P' : '1P';
  sayComment && sayComment(G.twoPlayer
    ? '🎮 2-PLAYER! Friend uses the top D-pad — take turns on offense!'
    : '1-PLAYER — back to you vs the computer.');
}

// ---- 3D / 2D field view -----------------------------------------------------
// A pure-CSS "camera": adding the .threeD class to #game-container tilts the
// whole field back so you're looking DOWN it into the distance — the classic
// arcade-football look (all the CSS lives in index.html). It's ONLY a picture
// change: the game, the physics, and every control work exactly the same in both
// views. We remember your pick in localStorage so the game opens the way you like.
// The button shows the view you're IN (like the 1P/2P button) — tap it to flip.
function currentView() {
  try { return localStorage.getItem('tdr-view') === '2D' ? '2D' : '3D'; }
  catch (e) { return '3D'; }   // default: show off the 3D field
}
function applyView(mode) {
  const gc = document.getElementById('game-container');
  if (gc) gc.classList.toggle('threeD', mode === '3D');
  const btn = document.getElementById('btn-view');
  if (btn) btn.textContent = mode;
  try { localStorage.setItem('tdr-view', mode); } catch (e) {}
  if (window.game && game.scale) game.scale.refresh();   // re-fit after the box tilts
}
function toggleView() {
  applyView(currentView() === '3D' ? '2D' : '3D');
}

function steer(sprite, tx, ty, speed) {
  const a = Math.atan2(ty - sprite.y, tx - sprite.x);
  sprite.setVelocity(Math.cos(a) * speed, Math.sin(a) * speed);
  sprite.setRotation(a + Math.PI / 2);
}

function freezeEveryone() {
  for (const o of offense) o.s.setVelocity(0, 0);
  for (const d of defense) d.s.setVelocity(0, 0);
}

function place(o, x, y) {
  o.s.setPosition(x, y);
  o.s.setVelocity(0, 0);
  o.s.setRotation(0);
  if (o.label) o.label.setPosition(x, y);
}

function makePlayer(scene, color, role, opts) {
  const s = scene.physics.add.sprite(0, 0, color);
  // The art is painted CHIBI_SS times bigger (see makeChibiTexture), so shrink
  // it back down: identical size on the field, four times the detail.
  s.setScale(1 / CHIBI_SS);
  // Leave the collision body alone — Phaser re-derives it from the texture
  // times the sprite's scale on its first physics step, which lands right back
  // on the 40×36 body the game has always used. (Don't "fix" it by calling
  // body.setSize() here: the size you pass gets scaled too, so it comes out 4×
  // too small and players slide off the sideline.)
  s.setCollideWorldBounds(true);
  s.setDepth(5);
  const o = { s, role, num: opts.num, route: opts.route, cover: opts.cover, startY: 0, startX: 0, label: null, trail: [] };
  // Labels so the key players are obvious: QB, RB, receivers 1/2,
  // and the two rushers ("the defense on the quarterback").
  if (role === 'QB' || role === 'WR' || role === 'DL' || role === 'RB') {
    const txt = role === 'QB' ? 'QB' : role === 'DL' ? 'RUSH' : role === 'RB' ? 'RB' : String(opts.num);
    o.label = scene.add.text(0, 0, txt, {
      fontFamily: 'Arial Black, Arial', fontSize: role === 'DL' ? '9px' : role === 'RB' ? '10px' : '13px',
      color: '#ffffff', stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(7);
  }
  return o;
}

function yardsToY(yds) { return FIELD_LENGTH - ENDZONE - yds * PX_PER_YARD; }
function yardsFromOwnGoal(y) { return (FIELD_LENGTH - ENDZONE - y) / PX_PER_YARD; }

// ============================================================
// HUD — score, down & distance, ball position, instructions
// ============================================================
let hud = {};
function buildHUD(scene) {
  // The scoreboard used to be drawn ON the game canvas. Now it lives in the PAGE
  // — the little #hud boxes in index.html — so when the field tilts back into 3D
  // the score, clock and hints stay flat and crisp on top instead of leaning with
  // the field. Each box gets a tiny wrapper with a .setText() so the rest of the
  // game can keep calling hud.score.setText(...) exactly like it always has.
  const box = id => {
    const el = document.getElementById(id);
    return { el, setText: t => { if (el) el.textContent = t; } };
  };
  hud.score = box('hud-score');
  hud.down  = box('hud-down');
  hud.spot  = box('hud-spot');
  hud.clock = box('hud-clock');
  hud.help  = box('hud-help');
}

// 📋 "Q1 2:22" — when a drive started, for the Drive Chart (drives.js).
function driveWhen() { return quarterLabel() + ' ' + formatClock(G.clock); }

// 📏 What chains.js needs to paint the field this frame: the two lines are on while YOU
// have the ball and are lining up or playing (not on kicks, returns, the defense map,
// or the dead ball — except while the chains are out, which chains.js tracks itself).
function chainState() {
  const on = !G.cpu && ['presnap', 'live', 'pass', 'decision'].includes(G.state) && G.losY > 0;
  return { on, losY: G.losY, fdY: (G.firstDownYards < 100) ? yardsToY(G.firstDownYards) : null, w: FIELD_WIDTH };
}

function updateHUD() {
  // Keep number labels glued to their players
  for (const o of offense) if (o.label) o.label.setPosition(o.s.x, o.s.y);
  for (const d of defense) if (d.label) d.label.setPosition(d.s.x, d.s.y);

  // Gray out the HAND button when you're too far from the RB to hand off.
  const handBtn = document.getElementById('btn-hand');
  if (handBtn) handBtn.classList.toggle('off', !canHandOff() && !(window.TDReverse && TDReverse.ready()));

  // 📏 THE CHAINS — repaint the two lines on the field (a no-op unless something moved).
  if (window.TDChains) TDChains.sync(chainState());

  // 🧤 THROW IT AWAY — the button (green outside the pocket, red inside it) and the two pocket lines.
  const ta = throwAwayState();
  const taOn = !!(ta && ta.available);
  document.body.classList.toggle('can-throwaway', taOn);
  document.body.classList.toggle('ta-grounding', taOn && !!ta.grounding);
  if (window.TDThrowAway) TDThrowAway.sync(taOn, G.losY, taOn && ta.grounding);

  // 🎭 THE FAKE SPIKE — its button shows exactly when the spike's does
  { const fb = document.getElementById('btn-fakespike'); if (fb) fb.style.display = (G.state === 'presnap' && window.TDClock && TDClock.fakeOffered()) ? 'flex' : 'none'; }

  // 🪄 THE JUKE — the button, only while a tackler is in range
  { const jb = document.getElementById('btn-juke'); if (jb) jb.style.display = jukeState() ? 'flex' : 'none'; }

  // 🦘 THE HURDLE — the button, only while a tackler stands dead ahead
  { const hb = document.getElementById('btn-hurdle'); if (hb) hb.style.display = hurdleState() ? 'flex' : 'none'; }

  // 🪁 HOT ROUTE — the button, only against a blitz while the rush is not home
  if (window.TDHotRoute) TDHotRoute.paint();

  // 🏹 BULLET OR LOB — the button, only while a throw is possible; an armed lob lapses with the throw (or the play)
  { const on = lobState(); if (!on) G.lobArmed = false; if (window.TDLob) TDLob.paint(on, G.lobArmed); }

  // 🧱 CALL THE RETURN — its three buttons exist only while a kick is in the air
  if (window.TDRet) TDRet.paint();

  // 🛝 THE QB SLIDE — the button, only once he has scrambled across the line with a tackler closing.
  const sl = slideState();
  document.body.classList.toggle('can-slide', !!(sl && sl.available));

  // 🧢 THE PUMP FAKE — the button, only while the quarterback could still throw and has not faked this play.
  document.body.classList.toggle('can-pump', pumpState());
  document.body.classList.toggle('pump-stale', (G.pumpUses || 0) >= PUMP_SLOW.length - 1);   // they have seen it

  // 🤸 DIVE FOR THE MARKER — the button, only while a stretch short of a line with a tackler closing.
  const dv = diveState();
  document.body.classList.toggle('can-dive', !!(dv && dv.available));
  document.body.classList.toggle('dive-goal', !!(dv && dv.available && dv.kind === 'goal'));

  // 🔄 THE PITCH — show the button and ring the man who would get it, only
  // while a legal pitch exists (level or behind, in range, not blocking).
  const pt = pitchTarget();
  document.body.classList.toggle('can-pitch', !!pt);
  if (G.pitchRing) {
    G.pitchRing.setVisible(!!pt);
    if (pt) G.pitchRing.setPosition(pt.o.s.x, pt.o.s.y);
  }

  // Scoreboard now shows BOTH teams' points — yours and the computer's.
  hud.score.setText(G.team
    ? `${G.team.abbr} ${G.score}  —  ${G.oppTeam.abbr} ${G.oppScore}`
    : 'SCORE: ' + G.score);

  // The game clock + quarter (Q2 · 3:45), top-right.
  if (hud.clock) hud.clock.setText(G.team ? `${quarterLabel()} · ${formatClock(G.clock)}` : '');

  // 📈 WIN PROBABILITY (winprob.js) — this is the one function that already
  // knows the score, the clock, the down and who has the ball, so it is the
  // right place to ask. ⚠️ It runs EVERY FRAME: winprob.js compares the
  // situation with the last one and does nothing at all unless it changed.
  if (window.TDWin) TDWin.update();
  // 😮‍💨 …and the same deal for the gas tank: it empties while you run, fills in
  // the huddle, and keeps its own clock because Phaser's delta cannot be
  // trusted across a modal (src/gastank.js).
  if (window.TDGas) TDGas.tick();
  // 🔥 …and the flame follows whoever is hottest right now (src/hothand.js).
  if (window.TDHot) TDHot.follow();
  // 👀 …and a man in motion keeps jogging across until he gets there (motion.js).
  if (window.TDMotion) TDMotion.tick();
  if (window.TDHard) TDHard.paint();           // 🗣 the hard-count button (pre-snap only)
  if (window.TDSneak) TDSneak.paint(sneakAvailable() && !(function () { const h = document.getElementById('btn-hail'); return h && getComputedStyle(h).display !== 'none'; })());   // 🐢 …and the sneak button
  if (window.TDDraw) TDDraw.paint();           // 🎭 …and the draw button
  if (window.TDScreen) TDScreen.paint();       // 🧱 …and the screen button
  if (window.TDPA) TDPA.paint();               // 🎣 …and the play-action button
  if (window.TDBoot) TDBoot.paint();           // 🌀 …and the bootleg button
  if (window.TDCalls) TDCalls.paint();         // 📋 …and the special-call button

  // ⭐ While YOU play defense: show THEIR down & distance, and float the
  // YOU tag over your defender so you never lose yourself in the pile.
  const onDefense = (G.state === 'dpresnap' || G.state === 'dlive'
                  || G.state === 'dpass' || G.state === 'ddead' || G.state === 'dwait');
  if (G.youLabel) {
    G.youLabel.setVisible(onDefense);
    if (onDefense) {
      const me = (G.myDefender || offense[0]).s;
      G.youLabel.setPosition(me.x, me.y - 22);
    }
  }

  // 🎮 The "P2" tag in 2-player mode. On YOUR offense, Player 2 is the red
  // DEFENDER (p2Defender); on the RED team's drive, Player 2 IS the red BALL-
  // CARRIER he's running. Hidden any other time (and in 1-player).
  if (G.p2Label) {
    let p2guy = null;
    if (G.twoPlayer) {
      if (onDefense) { if (G.ballCarrier && defense.indexOf(G.ballCarrier) >= 0) p2guy = G.ballCarrier; }
      else if (G.p2Defender) p2guy = G.p2Defender;
    }
    if (p2guy) G.p2Label.setVisible(true).setPosition(p2guy.s.x, p2guy.s.y - 22);
    else G.p2Label.setVisible(false);
  }

  // 👑 Float the gold "MAXWELL" tag over the superstar — only while YOU'RE on
  // offense (that's when defense[6] is the CPU's ballhawk you're up against).
  if (G.starLabel) {
    const showStar = G.bossGame && G.team && !onDefense && defense[6] && G.state !== 'kickoff';
    G.starLabel.setVisible(!!showStar);
    if (showStar) G.starLabel.setPosition(defense[6].s.x, defense[6].s.y - 22);
  }
  if (onDefense) {
    if (G.cpu) {
      const toGo = (G.cpu.spot + G.cpu.togo >= 100) ? 'GOAL' : Math.max(1, Math.round(G.cpu.togo));
      hud.down.setText(`${G.oppTeam.abbr} ${ordinal(G.cpu.down)} & ${toGo}`);
      hud.spot.setText(G.cpu.spot <= 50
        ? `They're on their ${Math.round(G.cpu.spot)}`
        : `They're on YOUR ${Math.round(100 - G.cpu.spot)}!`);
    }
    hud.help.setText('PLAY DEFENSE!  Tackle whoever has the ball');
    return;
  }

  // On a kickoff there's no down & distance yet — show return info instead.
  if (G.state === 'kickoff') {
    hud.down.setText(G.pickSix ? 'INTERCEPTION!' : 'KICKOFF');
    hud.spot.setText(G.pickSix ? 'Run it back to THEIR endzone!' : 'Catch it and run it back!');
    hud.help.setText(G.koLive ? inputWords('RUN IT BACK! ⬆  ·  swipe = DASH', 'RUN IT BACK! ⬆ with the arrow keys', 'RUN IT BACK! ⬆ with the stick') : 'Here comes the kick…');
    return;
  }

  const toGo = G.firstDownYards - G.losYards;
  const distTxt = (G.firstDownYards >= 100) ? 'GOAL' : String(Math.max(0, Math.round(toGo)));
  hud.down.setText(`${ordinal(G.down)} & ${distTxt}`);
  hud.spot.setText('Ball on the ' + describeSpot(G.losYards));

  if (G.state === 'presnap') {
    hud.help.setText(inputWords('Tap HIKE to snap the ball', 'Press SPACE to hike the ball', 'Press A to hike the ball'));
  } else if (G.state === 'live' && canPass() && G.ballCarrier !== offense[0]) {
    // The RB (or a receiver) has it behind the line — the trick play is ON.
    hud.help.setText(inputWords('TRICK PLAY! TAP a receiver to throw — or just run it!', 'TRICK PLAY! Throw with 1 2 3 — or just run it!', 'TRICK PLAY! Throw with LB RB RT — or just run it!'));
  } else if (G.state === 'live' && G.ballCarrier === offense[0] && !G.hasPassed) {
    hud.help.setText(inputWords('TAP a receiver to throw   ·   HAND hands off   ·   arrows scramble', 'TAP a receiver to throw (or 1/2/3)   ·   H hand off   ·   arrows = scramble', 'LB RB RT throw   ·   Y hand off   ·   stick = scramble'));
  } else if (G.state === 'live') {
    hud.help.setText(inputWords('Run to the endzone!  ·  swipe the field = DASH / cut', 'Run to the endzone!  ·  SPACE or E = hurdle / juke', 'Run to the endzone!  ·  B = hurdle / juke'));
  } else {
    hud.help.setText('');
  }
}

// 🖐️ the same hint in the words of whatever is being used (keyhint.js knows: finger, keyboard / mouse, or controller)
function inputWords(touchText, keyText, padText) { return window.TDInput ? TDInput.pick(touchText, keyText, padText) : keyText; }
document.addEventListener('tdinput', () => { if (G.state === 'presnap' || G.state === 'live' || G.state === 'kickoff') updateHUD(); });
function ordinal(n) { return ['', '1ST', '2ND', '3RD', '4TH'][n] || n + 'TH'; }
function describeSpot(yds) {
  yds = Math.max(1, Math.min(99, Math.round(yds)));   // penalties and returns leave fractions ("own 27.00224146206109" was on screen)
  if (yds === 50) return '50';
  return yds < 50 ? `own ${yds}` : `opponent ${100 - yds}`;
}

// How wide a message may be before we shrink it. The field is 540 across, and
// the pop-in animation overshoots its final size by about a tenth, so we aim
// for 470 — that way even the overshoot stays inside the sidelines.
const TEXT_MAX_W = 470;

// Work out the scale that keeps a line of text inside the field. Anything
// already narrow enough is left completely alone (scale 1).
function fitScale(textObj) {
  const w = textObj.width || 1;
  return Math.min(1, TEXT_MAX_W / w);
}

function showBanner(text, big) {
  if (G.banner) G.banner.destroy();
  G.banner = G.scene.add.text(270, 300, text, {
    fontFamily: 'Arial Black, Arial',
    fontSize: big ? '48px' : '34px',
    color: big ? '#ffe066' : '#ffffff',
    stroke: '#000', strokeThickness: 7
  }).setOrigin(0.5).setScrollFactor(0).setDepth(30).setScale(0);

  // A long message ("TOUCHDOWN CINCINNATI BENGALS +7") used to run off both
  // ends of the field. Shrink it just enough to fit instead of clipping it.
  const fit = fitScale(G.banner);
  G.scene.tweens.add({
    targets: G.banner, scale: fit, duration: 350, ease: 'Back.Out',
    yoyo: true, hold: 800,
    onComplete: () => { if (G.banner) { G.banner.destroy(); G.banner = null; } }
  });
}

// Pick a random item from a list (used for the announcer's lines).
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

// The "announcer": pop a quick play-by-play call-out, then fade it out.
// ⚠️ THE ANNOUNCER BAR WAS ON SCREEN 100% OF THE TIME (found 2026-09-13, from
// Max: "it's stuck on the comments"). Measured over real downs: FOUR lines per
// down arriving inside a ~1.6-second window, each wanting 1.2s of screen —
// two of them 15ms apart and saying nearly the same thing. So the bar never
// cleared, and it sits right across the middle of the field where the players
// are. Two rules now keep it honest:
//   • a line that arrives while another is still FRESH is DROPPED, not swapped
//     in (a 15ms-apart pair used to flicker and only the loser was readable)
//   • the hold is shorter, so a busy down gets gaps instead of a solid wall
// Big moments do not come through here at all — TOUCHDOWN, FINAL and the rest
// are showBanner — so dropping a crowded-out line only ever loses chatter.
const COMMENT_HOLD = 600;     // was 850
const COMMENT_FRESH = 320;    // don't replace a line younger than this
function sayComment(text) {
  if (!G.comment) return;
  const now = G.scene ? G.scene.time.now : 0;
  if (G.commentAt && now - G.commentAt < COMMENT_FRESH && G.comment.visible) return;
  G.commentAt = now;
  if (G.commentTween) G.commentTween.stop();
  G.comment.setText(text).setVisible(true).setAlpha(0);
  if (window.TDVoice) TDVoice.say(text);   // 🗣 read aloud (voice.js): only a line that is really being shown
  // The longest announcer lines — event names ("TRAINING CAMP HEAT — special
  // game!") and player nicknames — used to stretch clean off both sidelines
  // and land on top of the yard numbers. Shrink those to fit; short calls like
  // "BLITZ!!" are already narrow and stay full size.
  const fit = fitScale(G.comment);
  G.comment.setScale(0.7 * fit);
  G.commentTween = G.scene.tweens.add({
    targets: G.comment, alpha: 1, scale: fit, duration: 180, ease: 'Back.Out',
    yoyo: true, hold: COMMENT_HOLD,
    onComplete: () => { if (G.comment) G.comment.setVisible(false); }
  });
}

// ============================================================
// ART — field, chibi players, football (all drawn in code)
// ============================================================
function drawField(scene) {
  const W = FIELD_WIDTH, L = FIELD_LENGTH;
  // 🎨 FIELD DESIGNER (field.js): your saved turf + end-zone colours and your
  // midfield logo. With the module absent these fall back to the classic look,
  // so the field is byte-identical to before.
  // 🎃 A Season Event game gets ITS theme first (Halloween orange, Snow Bowl
  // white…); otherwise it's whatever you designed, then the classic default.
  const look = (window.TDEvents && TDEvents.fieldOverride())
             || (window.TDField ? TDField.look()
             : { dark: GRASS_DARK, light: GRASS_LIGHT, endzone: ENDZONE_COLOR, logo: '★', logoColor: '#ffe066' });
  // Everything we create goes in here, so the Field Designer can repaint live.
  const parts = [];
  const g = scene.add.graphics().setDepth(0);
  parts.push(g);

  // --- 1) Mowed-grass stripes -------------------------------------------------
  // A real field has light + dark bands where the mower drove up and down. We
  // paint a band every 5 yards (24 bands over 120 yards) for a lush striped look.
  for (let i = 0; i < 24; i++) {
    g.fillStyle(i % 2 === 0 ? look.dark : look.light);
    g.fillRect(0, i * 5 * PX_PER_YARD, W, 5 * PX_PER_YARD);
  }

  // --- 2) End zones -----------------------------------------------------------
  // A solid painted colour with a slightly darker inner block + diagonal paint
  // stripes, so they read as real end-zone turf instead of a flat rectangle.
  for (const top of [0, L - ENDZONE]) {
    g.fillStyle(look.endzone);               g.fillRect(0, top, W, ENDZONE);
    g.fillStyle(0x000000, 0.16);             g.fillRect(6, top + 6, W - 12, ENDZONE - 12);
    g.lineStyle(2, 0xffffff, 0.14);          // faint diagonal "paint" hatching
    for (let x = -ENDZONE; x < W; x += 22) {
      g.beginPath(); g.moveTo(x, top); g.lineTo(x + ENDZONE, top + ENDZONE); g.strokePath();
    }
  }

  // --- 3) Yard lines (every 5 yds; bold on the 10s) + goal lines --------------
  for (let yd = 0; yd <= 100; yd += 5) {
    const y = ENDZONE + yd * PX_PER_YARD;
    const onTen = yd % 10 === 0;
    g.lineStyle(onTen ? 3 : 1.5, 0xffffff, onTen ? 0.9 : 0.5);
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.strokePath();
  }
  // The two GOAL lines get the boldest paint (that's where a touchdown counts).
  g.lineStyle(5, 0xffffff, 0.95);
  for (const y of [ENDZONE, L - ENDZONE]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.strokePath(); }

  // --- 4) Hash marks — two inner rows of little ticks, like the real thing ----
  g.lineStyle(1, 0xffffff, 0.4);
  for (let yd = 0; yd < 100; yd++) {
    const y = ENDZONE + yd * PX_PER_YARD;
    for (const x of [W * 0.35, W * 0.65]) {
      g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.strokePath();
    }
  }

  // --- 5) Sidelines — a bright white boundary down each edge of the field -----
  g.lineStyle(4, 0xffffff, 0.9);
  g.strokeRect(1.5, ENDZONE, W - 3, L - 2 * ENDZONE);

  // --- 6) Yard NUMBERS on both sides (10..50..10), with a dark outline so they
  //        stay readable on the light grass stripes. ---------------------------
  for (let yd = 10; yd <= 90; yd += 10) {
    const label = String(yd <= 50 ? yd : 100 - yd);
    for (const x of [42, W - 42]) {
      parts.push(scene.add.text(x, ENDZONE + yd * PX_PER_YARD, label, {
        fontFamily: 'Arial Black, Arial', fontSize: '22px', color: '#ffffff',
        stroke: '#0c3a12', strokeThickness: 3
      }).setOrigin(0.5).setDepth(1).setAlpha(0.65));
    }
  }

  // --- 7) Midfield logo at the 50-yard line (your pick — 🎨 Field Designer) ---
  const midY = ENDZONE + 50 * PX_PER_YARD;
  g.lineStyle(2, 0xffffff, 0.25); g.strokeCircle(W / 2, midY, 34);
  parts.push(scene.add.text(W / 2, midY, look.logo, {
    fontFamily: 'Arial Black, Arial', fontSize: '46px', color: look.logoColor
  }).setOrigin(0.5).setDepth(1).setAlpha(0.35));

  // --- 8) End-zone team names (nudged toward the goal line so the goalposts,
  //        drawn next, sit clearly at the back of the zone) --------------------
  parts.push(scene.add.text(W / 2, ENDZONE * 0.78, 'TOUCHDOWN', {
    fontFamily: 'Arial Black, Arial', fontSize: '26px', color: '#ffe066',
    stroke: '#000', strokeThickness: 4
  }).setOrigin(0.5).setDepth(1).setAlpha(0.92));
  // Your home end zone shows your team's name once you've picked it (see
  // startGameWithTeam). Until then it just says MAX FC.
  G.endzoneLabel = scene.add.text(W / 2, L - ENDZONE * 0.78, G.team ? G.team.name : 'MAX FC', {
    fontFamily: 'Arial Black, Arial', fontSize: '26px', color: '#ffffff',
    stroke: '#000', strokeThickness: 4
  }).setOrigin(0.5).setDepth(1).setAlpha(0.85);
  parts.push(G.endzoneLabel);

  // --- 9) Goalposts — their own layer, drawn ON TOP so they always show -------
  const gp = scene.add.graphics().setDepth(1);
  drawGoalpost(gp, W / 2, 'top');
  drawGoalpost(gp, W / 2, 'bottom');
  parts.push(gp);

  // --- 10) 🎃 SEASON EVENT DECORATIONS ----------------------------------------
  // Pumpkins in the end zones at Halloween, Santa up in the stands for the Snow
  // Bowl, turkeys for the Turkey Bowl. Purely decorative text (no physics), so
  // they can never get in the way of a play — and they ride in `parts`, so
  // repaintField() clears them when the event game is over.
  const dec = window.TDEvents && TDEvents.decorations();
  if (dec) {
    // pumpkins & friends dotted around BOTH end zones
    for (const top of [0, L - ENDZONE]) {
      for (let i = 0; i < 5; i++) {
        const e = dec.deco[i % dec.deco.length];
        parts.push(scene.add.text(38 + i * (W - 76) / 4, top + ENDZONE * 0.34, e, { fontSize: '26px' })
          .setOrigin(0.5).setDepth(1).setAlpha(0.85));
      }
    }
    // the crowd, watching from behind each end line
    for (const y of [8, L - 8]) {
      for (let i = 0; i < 7; i++) {
        const e = dec.crowd[i % dec.crowd.length];
        parts.push(scene.add.text(30 + i * (W - 60) / 6, y, e, { fontSize: '20px' })
          .setOrigin(0.5).setDepth(1).setAlpha(0.8));
      }
    }
  }

  G.fieldParts = parts;   // 🎨 so repaintField() can tear this down and redraw
}

// 🎨 Repaint the whole field with your latest Field Designer choices. Safe to
// call any time (the designer calls it when you change a colour): it destroys
// the old field pieces and draws fresh ones in their place.
function repaintField() {
  if (!G.scene) return;
  if (G.fieldParts) { for (const p of G.fieldParts) { if (p && p.destroy) p.destroy(); } }
  G.fieldParts = null;
  drawField(G.scene);
}

// A classic yellow goalpost (base pole → crossbar → two uprights), tucked into
// the back of an end zone. 'top' points down into the field; 'bottom' points up.
function drawGoalpost(g, cx, where) {
  const gold = 0xf5c518, spread = 26;
  const top = where === 'top';
  const uprightY = top ? 5  : FIELD_LENGTH - 5;    // tips of the uprights (at the end line)
  const crossY   = top ? 30 : FIELD_LENGTH - 30;   // the crossbar
  const baseY    = top ? 54 : FIELD_LENGTH - 54;   // where the base pole meets the field
  // a small shadow line first so the posts read as 3D metal
  g.lineStyle(6, 0x000000, 0.18);
  g.beginPath(); g.moveTo(cx + 2, baseY); g.lineTo(cx + 2, crossY); g.strokePath();
  g.lineStyle(5, gold, 1);
  g.beginPath(); g.moveTo(cx, baseY); g.lineTo(cx, crossY); g.strokePath();               // base pole
  g.beginPath(); g.moveTo(cx - spread, crossY); g.lineTo(cx + spread, crossY); g.strokePath(); // crossbar
  g.beginPath(); g.moveTo(cx - spread, crossY); g.lineTo(cx - spread, uprightY); g.strokePath(); // upright L
  g.beginPath(); g.moveTo(cx + spread, crossY); g.lineTo(cx + spread, uprightY); g.strokePath(); // upright R
}

// Repaint every ground shadow this frame — a soft dark oval a little BELOW each
// visible player + the ball, so they look like they're standing on the grass.
function drawShadows() {
  if (!shadowGfx) return;
  shadowGfx.clear();
  const blob = (sp, rw) => {
    if (!sp || !sp.visible) return;
    shadowGfx.fillStyle(0x0a1f0a, 0.30);
    shadowGfx.fillEllipse(sp.x, sp.y + 13, rw, rw * 0.42);
  };
  for (const o of offense) blob(o.s, 26);
  for (const d of defense) blob(d.s, 26);
  if (referee) blob(referee, 26);
  if (ball && ballFollow !== undefined) blob(ball, 15);
}

// Draw one chibi player in a team's two colors: JERSEY (body/shoulder pads) and
// HELMET (head). Now with soft shading — a bright highlight up top and a darker
// rim below — so each little guy looks rounded and three-dimensional instead of
// flat. We can call this again with the same `key` to REPAINT a team (handy when
// you flip teams in the menu), so we clear the old picture first.
// 🔍 HOW SHARP THE PLAYERS ARE DRAWN.
// The art used to be painted into a tiny 40×36 picture. On the field that was
// passable, but the team menu blows ONE player up to fill the screen — and
// stretching a 40-pixel picture that big makes it soft and blocky. (Game
// portals check for exactly this: "high resolution, free of graphical
// defects".) So now we draw everything FOUR TIMES bigger and shrink the
// sprite back down, which is the classic trick for crisp art: same size on
// screen, four times the detail, and it stays sharp on a big monitor too.
//
// If you ever change this number, that's all you change — every player, the
// menu preview and the physics all follow it automatically.
const CHIBI_SS = 4;

function makeChibiTexture(scene, key, jersey, helmet) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const k = CHIBI_SS;                     // everything below is drawn k× bigger
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  // A soft shadow on the grass, so players sit ON the field instead of
  // floating above it.
  g.fillStyle(0x000000, 0.22);  g.fillEllipse(20*k, 30*k, 31*k, 9*k);

  // Shoulder pads (jersey): a dark rim first — a thin outline makes a player
  // readable against bright grass — then the colour, shading, and a top sheen.
  g.fillStyle(0x0a0f18, 0.45);  g.fillEllipse(20*k, 25*k, 34.5*k, 19*k);
  g.fillStyle(jersey);          g.fillEllipse(20*k, 25*k, 32*k, 17*k);
  g.fillStyle(0x000000, 0.22);  g.fillEllipse(20*k, 29*k, 30*k, 9*k);
  g.fillStyle(0xffffff, 0.17);  g.fillEllipse(20*k, 20.4*k, 25*k, 7*k);

  // Arms poking out the sides (rimmed to match the pads)
  g.fillStyle(0x0a0f18, 0.45);  g.fillCircle(5*k, 25*k, 5*k);  g.fillCircle(35*k, 25*k, 5*k);
  g.fillStyle(0xd9a066);        g.fillCircle(5*k, 25*k, 4*k);  g.fillCircle(35*k, 25*k, 4*k);

  // ---- The helmet ----------------------------------------------------------
  g.fillStyle(0x0a0f18, 0.5);   g.fillCircle(20*k, 15*k, 14*k);   // dark rim
  g.fillStyle(helmet);          g.fillCircle(20*k, 15*k, 13*k);   // the shell
  g.fillStyle(0x000000, 0.20);  g.fillEllipse(20*k, 19*k, 22*k, 12*k);  // shade at the jaw
  g.fillStyle(helmet);          g.fillCircle(20*k, 14*k, 12*k);   // re-cap so the shade sits low
  g.fillStyle(0xffffff, 0.12);  g.fillEllipse(20*k, 11.5*k, 21*k, 11*k); // broad soft light
  g.fillStyle(0xffffff, 0.34);  g.fillEllipse(15.5*k, 10*k, 10.5*k, 6.5*k); // the bright shine
  g.fillStyle(jersey);          g.fillRect(18*k, 3*k, 4*k, 12*k); // stripe over the top

  // Face mask: a shadow, the pale cage, then two real bars across it. At 4×
  // there's finally room for bars, which is what reads as "football helmet"
  // rather than "ball with a smile".
  g.fillStyle(0x000000, 0.30);  g.fillEllipse(20*k, 21.2*k, 16*k, 5.6*k);
  g.fillStyle(0xe8edf2);        g.fillEllipse(20*k, 20.4*k, 15*k, 5*k);
  g.fillStyle(0x8f9aa6, 0.85);  g.fillRect(13*k, 20.1*k, 14*k, 0.7*k);
  g.fillStyle(0x8f9aa6, 0.65);  g.fillRect(14.5*k, 22*k, 11*k, 0.6*k);

  g.generateTexture(key, 40*k, 36*k);
  g.destroy();
}

function makeBallTexture(scene) {
  const k = CHIBI_SS;                     // drawn big, shown small — same trick as the players
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  // 🌈 BALL SKINS (src/ball.js) chooses the colours. Exactly like the Field
  // Designer: we ASK for a look, and if that file is missing every fallback
  // below is the classic brown leather ball the game has always drawn — so
  // without ball.js this function paints the identical picture it used to.
  const s = (window.TDBall && TDBall.look()) || {};
  const rim   = s.rim   != null ? s.rim   : 0x0a0f18;
  const base  = s.base  != null ? s.base  : 0x6f3410;
  const top   = s.top   != null ? s.top   : 0x8B4513;
  const laces = s.laces != null ? s.laces : 0xffffff;
  const ticks = s.ticks || [laces, laces, laces];   // 🌈 lets one skin stripe them
  g.fillStyle(rim, 0.45);       g.fillEllipse(9*k, 6*k, 17.5*k, 11.5*k);  // dark rim
  g.fillStyle(base);            g.fillEllipse(9*k, 6*k, 16*k, 10*k);      // leather base
  g.fillStyle(top);             g.fillEllipse(9*k, 5.4*k, 15*k, 9*k);     // the top face
  g.fillStyle(0xffffff, 0.33);  g.fillEllipse(6*k, 3.6*k, 6*k, 3*k);      // little shine
  g.fillStyle(laces);           g.fillRect(6*k, 4.5*k, 6*k, 1.1*k);       // the laces stripe
  const lxs = [7, 9, 11];
  for (let i = 0; i < lxs.length; i++) {
    g.fillStyle(ticks[i] != null ? ticks[i] : laces, 0.95);
    g.fillRect((lxs[i] - 0.22)*k, 3.5*k, 0.45*k, 3*k);
  }
  g.generateTexture('ball', 18*k, 12*k);
  g.destroy();
}

// 🌈 Redraw the football with your latest Ball Skins pick. Safe to call any
// time (ball.js calls it the moment you equip a skin): the old texture is
// thrown away, a fresh one is drawn under the same name, and the ball sprite
// already on the field is pointed at it so the change shows immediately.
function repaintBall() {
  if (!G.scene) return;
  if (G.scene.textures.exists('ball')) G.scene.textures.remove('ball');
  makeBallTexture(G.scene);
  if (ball && ball.setTexture) ball.setTexture('ball');
  // 🦵 The field-goal screen draws its OWN little ball ('k_ball' in kick.js) and
  // caches it. Drop it here so the kicker rebuilds it in the new colours next
  // time you line one up — otherwise you'd buy a golden ball and still kick a
  // brown one.
  if (G.scene.textures.exists('k_ball')) G.scene.textures.remove('k_ball');
}

function makeRefTexture(scene) {
  const k = CHIBI_SS;                     // matches the players, so the ref isn't the blurry one
  const g = scene.make.graphics({ x: 0, y: 0, add: false });
  g.fillStyle(0x000000, 0.20);  g.fillEllipse(20*k, 30*k, 31*k, 9*k);     // ground shadow
  // black-and-white striped shirt (chibi, seen from above), lightly shaded
  g.fillStyle(0x0a0f18, 0.45);  g.fillEllipse(20*k, 25*k, 34.5*k, 19*k);  // dark rim
  g.fillStyle(0xffffff);        g.fillEllipse(20*k, 25*k, 32*k, 17*k);
  g.fillStyle(0x000000);
  for (let i = 0; i < 4; i++) g.fillRect((9 + i * 7)*k, 17*k, 3*k, 16*k);
  g.fillStyle(0x000000, 0.16);  g.fillEllipse(20*k, 29*k, 30*k, 8*k);     // shade under the shirt
  // arms
  g.fillStyle(0x0a0f18, 0.45);  g.fillCircle(5*k, 25*k, 5*k);  g.fillCircle(35*k, 25*k, 5*k);
  g.fillStyle(0xd9a066);        g.fillCircle(5*k, 25*k, 4*k);  g.fillCircle(35*k, 25*k, 4*k);
  // head with a black cap + a shine
  g.fillStyle(0x0a0f18, 0.45);  g.fillCircle(20*k, 15*k, 13*k);
  g.fillStyle(0xd9a066);        g.fillCircle(20*k, 15*k, 12*k);
  g.fillStyle(0x111111);        g.fillEllipse(20*k, 10*k, 26*k, 12*k);
  g.fillStyle(0xffffff, 0.22);  g.fillEllipse(16*k, 8*k, 9*k, 4*k);
  g.generateTexture('ref', 40*k, 36*k);
  g.destroy();
}
