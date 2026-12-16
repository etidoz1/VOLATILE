import test from 'node:test';
import assert from 'node:assert/strict';
import { MAP, EXTRACTION, SPAWN, ENEMY_SPAWNS, isWall, canOccupy, distance } from '../src/world.js';

test('map is rectangular and enclosed by walls', () => {
  const width = MAP[0].length;
  assert.ok(MAP.length > 5);
  assert.ok(MAP.every(row => row.length === width));
  assert.ok([...MAP[0]].every(c => c === '1'));
  assert.ok([...MAP.at(-1)].every(c => c === '1'));
});
test('spawn points are walkable and extraction is inside the map', () => {
  assert.equal(isWall(SPAWN.x, SPAWN.y), false);
  assert.equal(isWall(EXTRACTION.x, EXTRACTION.y), false);
  for (const enemy of ENEMY_SPAWNS) assert.equal(isWall(enemy.x, enemy.y), false);
});
test('collision rejects walls and accepts open floor', () => {
  assert.equal(canOccupy(SPAWN.x, SPAWN.y), true);
  assert.equal(canOccupy(0.2, 0.2), false);
});
test('distance returns Euclidean distance', () => {
  assert.equal(distance({x:0,y:0},{x:3,y:4}), 5);
});

test('expanded urban district has multiple streets and all traffic lanes remain open', () => {
  assert.equal(MAP.length, 18);
  assert.equal(MAP[0].length, 20);
  for (const z of [1, 7, 11, 15]) assert.ok(MAP[z].slice(1, -1).split('').every(tile => tile === '0'));
});
