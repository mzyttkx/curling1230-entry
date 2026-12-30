// Hammer & House: you skip Red against the computer's Yellow.
// Aim with the mouse, drag for weight, A/D sets the handle, hold
// Space to sweep. Four ends, eight stones a side, hammer to the
// team that did not score.

import { SHEET } from './sheet.js';
import { makeStone, throwStone, stepStones, anyMoving, TEAMS } from './stones.js';
import { newMatch, teamToThrow, finishEnd, STONES_PER_END } from './ends.js';
import { callShot } from './skip.js';
import { drawSheet, drawStones, drawAim, drawScoreboard } from './render.js';

const canvas = document.getElementById('rink');
const ctx = canvas.getContext('2d');

let match = newMatch();
let stones = [];
let phase = 'aim'; // aim | sliding | cpu | end-done | over
let aimX = SHEET.tee.x;
let weight = 0.55;
let handle = 1;
let sweeping = false;
let message = 'Your stone. Aim at the house, drag for weight.';
let cpuTimer = 0;

// One delivery: a fresh stone out of the hack.
function deliver(team, aim, w, h) {
  const stone = makeStone(team);
  stones.push(stone);
  throwStone(stone, aim, w, h);
  match.thrown++;
  phase = 'sliding';
}

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  aimX = ((e.clientX - rect.left) / rect.width) * SHEET.width;
});
canvas.addEventListener('mousedown', (e) => {
  if (phase !== 'aim') return;
  const rect = canvas.getBoundingClientRect();
  const y = ((e.clientY - rect.top) / rect.height) * SHEET.height;
  weight = Math.min(1, Math.max(0.1, (SHEET.hack.y - y) / 480));
});
canvas.addEventListener('mouseup', () => {
  if (phase !== 'aim' || match.over) return;
  message = handle > 0 ? 'In-turn delivered…' : 'Out-turn delivered…';
  deliver(0, aimX, weight, handle);
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') sweeping = true;
  if (e.key === 'a' || e.key === 'A') handle = -1;
  if (e.key === 'd' || e.key === 'D') handle = 1;
  if (e.key === 'r' || e.key === 'R') {
    match = newMatch();
    stones = [];
    phase = 'aim';
    message = 'New match. Your stone.';
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') sweeping = false;
});

function afterStonesRest() {
  if (match.thrown >= STONES_PER_END) {
    const { team, points } = finishEnd(match, stones);
    message =
      team < 0
        ? 'Blank end. Hammer stays.'
        : `${TEAMS[team].name} scores ${points}.`;
    stones = [];
    if (match.over) {
      phase = 'over';
      const [r, y] = match.score;
      message =
        r === y
          ? `Match tied ${r}–${y}. Press R.`
          : `${r > y ? 'Red' : 'Yellow'} wins ${Math.max(r, y)}–${Math.min(r, y)}. Press R.`;
    } else {
      phase = teamToThrow(match) === 0 ? 'aim' : 'cpu';
      cpuTimer = 1.2;
    }
    return;
  }
  if (teamToThrow(match) === 0) {
    phase = 'aim';
    message = `Stone ${match.thrown + 1} of ${STONES_PER_END}. Your call, skip.`;
  } else {
    phase = 'cpu';
    cpuTimer = 1.2;
    message = 'Yellow skip is reading the house…';
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;

  if (phase === 'cpu') {
    cpuTimer -= dt;
    if (cpuTimer <= 0) {
      const shot = callShot(stones, 1, STONES_PER_END - match.thrown);
      message = `Yellow calls: “${shot.call}!”`;
      deliver(1, shot.aimX, shot.weight, shot.handle);
    }
  }
  if (phase === 'sliding') {
    const live = stones[stones.length - 1];
    stepStones(stones, dt, sweeping && live && live.team === 0);
    if (!anyMoving(stones)) afterStonesRest();
  }

  drawSheet(ctx);
  const liveStone =
    phase === 'sliding' && sweeping ? stones[stones.length - 1] : null;
  drawStones(ctx, stones, liveStone);
  if (phase === 'aim') drawAim(ctx, aimX, weight, handle);
  drawScoreboard(ctx, match, message);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Screenshot hook: ?shot=play stages a mid-end house so the cover
// shows stones from both teams, a brush trail and the scoreboard.
if (new URLSearchParams(location.search).get('shot') === 'play') {
  match.score = [3, 2];
  match.end = 3;
  match.hammer = 0;
  match.thrown = 11;
  const staged = [
    [0, 618, 232], [1, 668, 268], [0, 596, 300], [1, 706, 214],
    [0, 640, 168], [1, 560, 262], [0, 652, 392], [1, 628, 470],
  ];
  stones = staged.map(([team, x, y]) => {
    const s = makeStone(team);
    s.x = x;
    s.y = y;
    return s;
  });
  const sliding = stones[stones.length - 1];
  sliding.moving = true;
  sliding.trail = Array.from({ length: 40 }, (_, i) => ({
    x: 640 + Math.sin(i / 6) * 14,
    y: 700 - i * 6,
  }));
  phase = 'sliding';
  message = 'Yellow draws behind cover. Sweep it, Red!';
}
