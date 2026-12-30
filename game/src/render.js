// Drawing the sheet from above: pebbled ice, the house, lines,
// stones with coloured handles, brush trails, and the scoreboard
// with end, hammer and score.

import { SHEET } from './sheet.js';
import { TEAMS } from './stones.js';
import { ENDS } from './ends.js';

export function drawSheet(ctx) {
  ctx.fillStyle = '#16222e';
  ctx.fillRect(0, 0, SHEET.width, SHEET.height);
  // Ice
  ctx.fillStyle = '#dfeaf2';
  ctx.fillRect(SHEET.iceLeft, 40, SHEET.iceRight - SHEET.iceLeft, 720);
  // Pebble speckle, fixed pattern so it never shimmers
  ctx.fillStyle = 'rgba(120,160,190,0.25)';
  for (let i = 0; i < 900; i++) {
    const x = SHEET.iceLeft + ((i * 137) % (SHEET.iceRight - SHEET.iceLeft));
    const y = 40 + ((i * 251) % 720);
    ctx.fillRect(x, y, 2, 2);
  }
  // House rings, outside in
  for (const ring of SHEET.rings) {
    ctx.beginPath();
    ctx.arc(SHEET.tee.x, SHEET.tee.y, ring.r, 0, Math.PI * 2);
    ctx.fillStyle = ring.fill;
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(SHEET.tee.x, SHEET.tee.y, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#16222e';
  ctx.fill();
  // Lines: centre, tee, hog, back
  ctx.strokeStyle = 'rgba(22,34,46,0.55)';
  ctx.lineWidth = 2;
  line(ctx, SHEET.tee.x, 40, SHEET.tee.x, 760);
  line(ctx, SHEET.iceLeft, SHEET.tee.y, SHEET.iceRight, SHEET.tee.y);
  ctx.strokeStyle = '#c63b3b';
  ctx.lineWidth = 5;
  line(ctx, SHEET.iceLeft, SHEET.hogY, SHEET.iceRight, SHEET.hogY);
  ctx.strokeStyle = 'rgba(22,34,46,0.55)';
  ctx.lineWidth = 2;
  line(ctx, SHEET.iceLeft, SHEET.backY, SHEET.iceRight, SHEET.backY);
  // Hack
  ctx.fillStyle = '#33475c';
  ctx.fillRect(SHEET.hack.x - 26, SHEET.hack.y + 14, 52, 8);
}

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function drawStones(ctx, stones, sweepingStone) {
  for (const s of stones) {
    if (!s.live) continue;
    // Brush trail behind a moving stone
    if (s.trail.length > 2) {
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.trail[0].x, s.trail[0].y);
      for (const p of s.trail) ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    // Granite body, running band, coloured handle
    ctx.beginPath();
    ctx.arc(s.x, s.y, SHEET.stoneR, 0, Math.PI * 2);
    ctx.fillStyle = '#8b98a5';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#5d6a76';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s.x, s.y, SHEET.stoneR - 6, 0, Math.PI * 2);
    ctx.fillStyle = '#aeb9c2';
    ctx.fill();
    ctx.fillStyle = TEAMS[s.team].handle;
    ctx.fillRect(s.x - 10, s.y - 3, 20, 6);
    if (s === sweepingStone) {
      // Brooms at work: two brush heads ahead of the stone
      ctx.fillStyle = '#e8b921';
      ctx.fillRect(s.x - 24, s.y - 34, 16, 7);
      ctx.fillRect(s.x + 8, s.y - 34, 16, 7);
    }
  }
}

export function drawAim(ctx, aimX, weight, handle) {
  ctx.strokeStyle = 'rgba(22,34,46,0.7)';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(SHEET.hack.x, SHEET.hack.y);
  ctx.quadraticCurveTo(
    (SHEET.hack.x + aimX) / 2 + handle * 30,
    (SHEET.hack.y + SHEET.tee.y) / 2,
    aimX,
    SHEET.tee.y,
  );
  ctx.stroke();
  ctx.setLineDash([]);
  // Weight bar
  ctx.fillStyle = '#33475c';
  ctx.fillRect(1020, 640, 200, 18);
  ctx.fillStyle = weight > 0.75 ? '#c63b3b' : '#2e6fb7';
  ctx.fillRect(1020, 640, 200 * weight, 18);
  ctx.fillStyle = '#f4f8fb';
  ctx.font = '16px sans-serif';
  ctx.fillText(weight > 0.75 ? 'Take-out weight' : 'Draw weight', 1020, 630);
}

// End, hammer and score stay on screen the whole match.
export function drawScoreboard(ctx, match, message) {
  ctx.fillStyle = '#0f1822';
  ctx.fillRect(30, 40, 280, 240);
  ctx.fillStyle = '#f4f8fb';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('HAMMER & HOUSE', 48, 82);
  ctx.font = '20px sans-serif';
  ctx.fillText(`End ${Math.min(match.end, ENDS)} of ${ENDS}`, 48, 118);
  for (let t = 0; t < 2; t++) {
    ctx.fillStyle = TEAMS[t].handle;
    ctx.fillRect(48, 140 + t * 44, 22, 22);
    ctx.fillStyle = '#f4f8fb';
    ctx.fillText(
      `${TEAMS[t].name}  ${match.score[t]}${match.hammer === t ? '  🔨 hammer' : ''}`,
      82,
      158 + t * 44,
    );
  }
  ctx.font = '17px sans-serif';
  wrapText(ctx, message, 48, 252, 244, 22);
  ctx.fillStyle = '#9fb4c4';
  ctx.font = '15px sans-serif';
  ctx.fillText('Mouse: aim · drag: weight', 48, 700);
  ctx.fillText('A/D: handle · hold Space: sweep', 48, 724);
  ctx.fillText('R: new match', 48, 748);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let lineText = '';
  let yy = y;
  for (const word of words) {
    const test = lineText ? `${lineText} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && lineText) {
      ctx.fillText(lineText, x, yy);
      lineText = word;
      yy += lineHeight;
    } else {
      lineText = test;
    }
  }
  if (lineText) ctx.fillText(lineText, x, yy);
}
