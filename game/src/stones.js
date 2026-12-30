// Stone physics: friction, curl from handle rotation, sweeping,
// and stone-on-stone collisions with equal masses.

import { SHEET, outOfPlay } from './sheet.js';

export const TEAMS = [
  { name: 'Red', handle: '#c63b3b' },
  { name: 'Yellow', handle: '#e8b921' },
];

const FRICTION = 26; // px/s^2 on keen ice
const CURL = 9; // sideways px/s^2 at full handle, grows as it slows

export function makeStone(team) {
  return {
    team,
    x: SHEET.hack.x,
    y: SHEET.hack.y,
    vx: 0,
    vy: 0,
    spin: 1,
    moving: false,
    live: true,
    trail: [],
  };
}

export function throwStone(stone, aimX, weight, handle) {
  // weight 0..1 maps to a draw that stops short of the house up to
  // a take-out that blows through it.
  const speed = 260 + weight * 520;
  const dx = aimX - stone.x;
  const dy = SHEET.tee.y - stone.y;
  const len = Math.hypot(dx, dy);
  stone.vx = (dx / len) * speed;
  stone.vy = (dy / len) * speed;
  stone.spin = handle;
  stone.moving = true;
}

export function stepStones(stones, dt, sweeping) {
  for (const s of stones) {
    if (!s.live || !s.moving) continue;
    const speed = Math.hypot(s.vx, s.vy);
    if (speed < 4) {
      s.vx = 0;
      s.vy = 0;
      s.moving = false;
      continue;
    }
    const ux = s.vx / speed;
    const uy = s.vy / speed;
    // Curl bends the line sideways, more as the stone slows;
    // sweeping eases friction and straightens the curl out.
    const curl = (CURL * s.spin * (160 / (speed + 60))) * (sweeping ? 0.35 : 1);
    s.vx += -uy * curl * dt;
    s.vy += ux * curl * dt;
    const drag = FRICTION * (sweeping ? 0.45 : 1);
    const next = Math.max(0, speed - drag * dt);
    s.vx *= next / speed;
    s.vy *= next / speed;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    // The brush trail: where the sweepers have been.
    s.trail.push({ x: s.x, y: s.y });
    if (s.trail.length > 90) s.trail.shift();
  }
  collide(stones);
  for (const s of stones) {
    if (s.live && !s.moving && outOfPlay(s)) s.live = false;
  }
}

function collide(stones) {
  for (let i = 0; i < stones.length; i++) {
    for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i];
      const b = stones[j];
      if (!a.live || !b.live) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const min = SHEET.stoneR * 2;
      if (dist === 0 || dist >= min) continue;
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = (min - dist) / 2;
      a.x -= nx * overlap;
      a.y -= ny * overlap;
      b.x += nx * overlap;
      b.y += ny * overlap;
      // Equal masses: swap the velocity along the line of centres.
      const aAlong = a.vx * nx + a.vy * ny;
      const bAlong = b.vx * nx + b.vy * ny;
      const impulse = bAlong - aAlong;
      if (impulse < 0) {
        a.vx += impulse * nx;
        a.vy += impulse * ny;
        b.vx -= impulse * nx;
        b.vy -= impulse * ny;
        a.moving = Math.hypot(a.vx, a.vy) >= 4;
        b.moving = Math.hypot(b.vx, b.vy) >= 4;
      }
    }
  }
}

export function anyMoving(stones) {
  return stones.some((s) => s.live && s.moving);
}
