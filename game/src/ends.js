// Ends, hammer, and scoring. Eight stones a side, four ends.
// Only the team with the stone closest to the tee scores, one
// point for each of its stones nearer than the other team's best.

import { SHEET, inHouse } from './sheet.js';

export const STONES_PER_END = 16;
export const ENDS = 4;

export function newMatch() {
  return {
    end: 1,
    hammer: 0, // team with last stone this end
    score: [0, 0],
    thrown: 0,
    over: false,
  };
}

// Who delivers next, from how many stones are already down.
export function teamToThrow(match) {
  // The hammer team throws last, so it throws the even stones.
  const first = 1 - match.hammer;
  return match.thrown % 2 === 0 ? first : match.hammer;
}

export function scoreEnd(stones) {
  const counting = stones
    .filter((s) => s.live && inHouse(s))
    .map((s) => ({
      team: s.team,
      dist: Math.hypot(s.x - SHEET.tee.x, s.y - SHEET.tee.y),
    }))
    .sort((a, b) => a.dist - b.dist);
  if (counting.length === 0) return { team: -1, points: 0 };
  const best = counting[0].team;
  let points = 0;
  for (const c of counting) {
    if (c.team !== best) break;
    points++;
  }
  return { team: best, points };
}

export function finishEnd(match, stones) {
  const { team, points } = scoreEnd(stones);
  if (team >= 0) {
    match.score[team] += points;
    // The team that did not score takes the hammer next end;
    // a blank end keeps it where it was.
    match.hammer = 1 - team;
  }
  match.end++;
  match.thrown = 0;
  if (match.end > ENDS) match.over = true;
  return { team, points };
}
