export const CONFIG = Object.freeze({
  fov: Math.PI / 3, maxDepth: 18, renderScale: 1,
  player: { speed: 2.65, sprintMultiplier: 1.55, radius: 0.19, health: 100, fireRate: 260, magazine: 12, reserve: 60, reloadMs: 1150 },
  enemy: { speed: 0.72, chaseSpeed: 1.05, detectionRange: 7.5, attackRange: 1.05, damage: 8, attackMs: 1050, health: 100 },
  world: { tile: 1 }
});
