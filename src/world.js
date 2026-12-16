export const MAP = [
  '11111111111111111111',
  '10000000000000000001',
  '10200001110001111001',
  '10000001110001111001',
  '10000001110001111001',
  '10000001110003000001',
  '10000000000000000001',
  '10000000000000000001',
  '10001111001110000001',
  '10001111001110000001',
  '10001111001110000001',
  '10000000000000000001',
  '10111100001111100001',
  '10111100001111100001',
  '10111100001111100001',
  '10000000000000000001',
  '10000000000000000001',
  '11111111111111111111'
];
export const SPAWN = { x: 2.5, y: 2.5, angle: 0.12 };
export const ENEMY_SPAWNS = [
  { x: 11.5, y: 2.5 }, { x: 8.5, y: 8.5 }, { x: 6.5, y: 11.2 },
  { x: 18.2, y: 6.5 }, { x: 17.5, y: 15.2 }, { x: 8.5, y: 15.2 }
];
export const EXTRACTION = { x: 13.3, y: 11.8, radius: 0.8 };
export function isWall(x, y) {
  const row = MAP[Math.floor(y)];
  if (!row || x < 0 || x >= row.length) return true;
  const tile = row[Math.floor(x)];
  return tile !== '0' && tile !== '2' && tile !== '3';
}
export function canOccupy(x, y, radius = 0.18) {
  return !isWall(x-radius,y-radius) && !isWall(x+radius,y-radius) && !isWall(x-radius,y+radius) && !isWall(x+radius,y+radius);
}
export function distance(a,b) { return Math.hypot(a.x-b.x,a.y-b.y); }
