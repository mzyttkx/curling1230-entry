// The sheet: geometry of the ice, the house, and where stones may
// rest. Everything is in canvas pixels, top-down: the hack is at
// the bottom, the house near the top, hog line between.

export const SHEET = {
  width: 1280,
  height: 800,
  iceLeft: 340,
  iceRight: 940,
  hack: { x: 640, y: 730 },
  hogY: 560,
  backY: 120,
  tee: { x: 640, y: 250 },
  rings: [
    { r: 130, fill: '#2e6fb7' },
    { r: 96, fill: '#f4f8fb' },
    { r: 62, fill: '#c63b3b' },
    { r: 28, fill: '#f4f8fb' },
  ],
  stoneR: 17,
};

// A stone counts when any part of it touches the twelve-foot ring.
export function inHouse(stone) {
  const dx = stone.x - SHEET.tee.x;
  const dy = stone.y - SHEET.tee.y;
  return Math.hypot(dx, dy) <= SHEET.rings[0].r + SHEET.stoneR;
}

export function outOfPlay(stone) {
  return (
    stone.x < SHEET.iceLeft - SHEET.stoneR ||
    stone.x > SHEET.iceRight + SHEET.stoneR ||
    stone.y < SHEET.backY - SHEET.stoneR ||
    stone.y > SHEET.hogY + SHEET.stoneR
  );
}
