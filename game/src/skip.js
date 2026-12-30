// The computer skip: reads the house and calls a shot. With
// shot stone against it, it hits; sitting shot, it draws behind
// cover; last stone with hammer, it draws for the point.

import { SHEET, inHouse } from './sheet.js';

function closest(stones, team) {
  let best = null;
  for (const s of stones) {
    if (!s.live || !inHouse(s)) continue;
    if (team !== undefined && s.team !== team) continue;
    const d = Math.hypot(s.x - SHEET.tee.x, s.y - SHEET.tee.y);
    if (!best || d < best.d) best = { stone: s, d };
  }
  return best;
}

// Aim, weight, handle and the call as the skip would shout it.
export function callShot(stones, team, stonesLeft) {
  const mine = closest(stones, team);
  const theirs = closest(stones, 1 - team);
  const jitter = () => (Math.random() - 0.5) * 26;

  if (theirs && (!mine || theirs.d < mine.d) && stonesLeft > 1) {
    // Take-out weight at their shot stone.
    return {
      aimX: theirs.stone.x + jitter() * 0.4,
      weight: 0.82 + Math.random() * 0.12,
      handle: theirs.stone.x < SHEET.tee.x ? 1 : -1,
      call: 'Hit and stay',
    };
  }
  if (mine && theirs && mine.d < theirs.d) {
    // Guard the shot stone.
    return {
      aimX: mine.stone.x + jitter(),
      weight: 0.38 + Math.random() * 0.08,
      handle: Math.random() < 0.5 ? 1 : -1,
      call: 'Guard',
    };
  }
  // Draw to the button.
  return {
    aimX: SHEET.tee.x + jitter(),
    weight: 0.55 + Math.random() * 0.07,
    handle: Math.random() < 0.5 ? 1 : -1,
    call: 'Draw to the button',
  };
}
