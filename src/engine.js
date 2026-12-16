import { CONFIG } from './config.js';
import { MAP, EXTRACTION, isWall } from './world.js';

export class Renderer {
  constructor(canvas) { this.canvas = canvas; this.ctx = canvas.getContext('2d', { alpha: false }); this.zBuffer = []; this.resize(); }
  resize() { const dpr = Math.min(window.devicePixelRatio || 1, 1.5); this.width = Math.max(320, Math.floor(this.canvas.clientWidth * dpr)); this.height = Math.max(240, Math.floor(this.canvas.clientHeight * dpr)); this.canvas.width = this.width; this.canvas.height = this.height; }
  cast(px, py, angle) {
    const sin = Math.sin(angle), cos = Math.cos(angle); let mapX = Math.floor(px), mapY = Math.floor(py);
    const deltaX = Math.abs(1 / (cos || 1e-9)), deltaY = Math.abs(1 / (sin || 1e-9));
    const stepX = cos < 0 ? -1 : 1, stepY = sin < 0 ? -1 : 1;
    let sideX = (cos < 0 ? px - mapX : mapX + 1 - px) * deltaX;
    let sideY = (sin < 0 ? py - mapY : mapY + 1 - py) * deltaY;
    let side = 0, hit = false, steps = 0;
    while (!hit && steps++ < 40) { if (sideX < sideY) { sideX += deltaX; mapX += stepX; side = 0; } else { sideY += deltaY; mapY += stepY; side = 1; } hit = isWall(mapX + 0.5, mapY + 0.5); }
    const raw = side === 0 ? (mapX - px + (1 - stepX) / 2) / (cos || 1e-9) : (mapY - py + (1 - stepY) / 2) / (sin || 1e-9);
    const wallX = side === 0 ? py + raw * sin : px + raw * cos;
    return { distance: Math.max(0.001, Math.min(raw, CONFIG.maxDepth)), side, wallX: wallX - Math.floor(wallX), mapX, mapY };
  }
  render(game) {
    const { ctx, width: w, height: h } = this; const horizon = h * 0.49; const columns = Math.ceil(w / 2); const strip = w / columns;
    const sky = ctx.createLinearGradient(0, 0, 0, horizon); sky.addColorStop(0, '#26362f'); sky.addColorStop(1, '#66735d'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, horizon);
    const floor = ctx.createLinearGradient(0, horizon, 0, h); floor.addColorStop(0, '#42483a'); floor.addColorStop(1, '#151a15'); ctx.fillStyle = floor; ctx.fillRect(0, horizon, w, h - horizon);
    this.zBuffer.length = columns;
    for (let i = 0; i < columns; i++) {
      const cameraX = 2 * i / columns - 1; const rayAngle = game.player.angle + Math.atan(cameraX * Math.tan(CONFIG.fov / 2));
      const hit = this.cast(game.player.x, game.player.y, rayAngle); const corrected = hit.distance * Math.cos(rayAngle - game.player.angle); this.zBuffer[i] = corrected;
      const wallHeight = Math.min(h * 2, h / Math.max(0.05, corrected)); const y = horizon - wallHeight / 2;
      const shade = Math.max(35, 155 - corrected * 10 - (hit.side ? 28 : 0)); const stripe = Math.floor(hit.wallX * 9) % 2 ? 0.88 : 1;
      const green = Math.floor(shade * stripe); ctx.fillStyle = `rgb(${Math.floor(green * .73)},${green},${Math.floor(green * .67)})`; ctx.fillRect(i * strip, y, strip + 1, wallHeight);
      ctx.fillStyle = `rgba(0,0,0,${Math.min(.5, corrected / 24)})`; ctx.fillRect(i * strip, y, strip + 1, wallHeight);
      if (wallHeight > 35 && hit.wallX > .04 && hit.wallX < .96) { ctx.fillStyle = 'rgba(210,220,190,.07)'; ctx.fillRect(i * strip, y, 1, wallHeight); }
    }
    this.drawExtraction(game, horizon);
    this.drawEnemies(game, horizon);
    this.drawWeapon(game);
    if (game.damageFlash > 0) { ctx.fillStyle = `rgba(160,20,12,${game.damageFlash * .35})`; ctx.fillRect(0, 0, w, h); }
    if (game.muzzleFlash > 0) { ctx.fillStyle = `rgba(255,220,130,${game.muzzleFlash * .55})`; ctx.beginPath(); ctx.arc(w / 2, h * .58, 35 + game.muzzleFlash * 55, 0, Math.PI * 2); ctx.fill(); }
  }
  project(game, x, y) { const dx = x - game.player.x, dy = y - game.player.y; const sin = Math.sin(game.player.angle), cos = Math.cos(game.player.angle); const depth = dx * cos + dy * sin; const side = -dx * sin + dy * cos; return { depth, x: this.width / 2 + side / Math.max(.01, depth) * (this.width / (2 * Math.tan(CONFIG.fov / 2))), scale: this.height / Math.max(.1, depth) }; }
  drawEnemies(game, horizon) {
    const ctx = this.ctx; const list = game.enemies.filter(e => e.alive).map(e => ({ e, p: this.project(game, e.x, e.y) })).filter(o => o.p.depth > .12).sort((a, b) => b.p.depth - a.p.depth);
    for (const { e, p } of list) { const col = Math.floor(p.x / (this.width / this.zBuffer.length)); if (col >= 0 && col < this.zBuffer.length && p.depth > this.zBuffer[col] + .1) continue;
      const size = Math.min(this.height * .8, p.scale * .72); const x = p.x, y = horizon + size * .08; const bodyW = size * .34, bodyH = size * .52;
      ctx.fillStyle = '#161c18'; ctx.fillRect(x - bodyW / 2, y - bodyH * .25, bodyW, bodyH);
      ctx.fillStyle = '#69765a'; ctx.fillRect(x - bodyW * .42, y - bodyH * .18, bodyW * .84, bodyH * .62);
      ctx.fillStyle = '#b5a58b'; ctx.beginPath(); ctx.arc(x, y - bodyH * .38, size * .105, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2b342a'; ctx.fillRect(x - bodyW * .58, y - bodyH * .25, bodyW * .18, bodyH * .53); ctx.fillRect(x + bodyW * .4, y - bodyH * .25, bodyW * .18, bodyH * .53);
      ctx.fillStyle = '#111'; ctx.fillRect(x - bodyW * .36, y + bodyH * .33, bodyW * .28, bodyH * .25); ctx.fillRect(x + bodyW * .08, y + bodyH * .33, bodyW * .28, bodyH * .25);
      const barW = bodyW * .9; ctx.fillStyle = '#381c18'; ctx.fillRect(x - barW / 2, y - bodyH * .58, barW, 4); ctx.fillStyle = '#d5e46a'; ctx.fillRect(x - barW / 2, y - bodyH * .58, barW * (e.health / CONFIG.enemy.health), 4);
    }
  }
  drawExtraction(game, horizon) { const p = this.project(game, EXTRACTION.x, EXTRACTION.y); if (p.depth < .2) return; const col = Math.floor(p.x / (this.width / this.zBuffer.length)); if (col < 0 || col >= this.zBuffer.length || p.depth > this.zBuffer[col]) return; const s = Math.min(120, p.scale * .42); const ctx = this.ctx; ctx.strokeStyle = '#c5f36b'; ctx.lineWidth = Math.max(1, s * .035); ctx.strokeRect(p.x - s / 2, horizon + s * .2, s, s * .28); ctx.fillStyle = '#c5f36b'; ctx.font = `bold ${Math.max(9, s * .12)}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('EXTRACTION', p.x, horizon + s * .17); }
  drawWeapon(game) { const ctx = this.ctx, w = this.width, h = this.height; const bob = Math.sin(game.time * (game.moving ? 11 : 2)) * (game.moving ? 5 : 1); ctx.save(); ctx.translate(w * .73, h * .91 + bob); ctx.rotate(-.06); ctx.fillStyle = '#18201a'; ctx.beginPath(); ctx.moveTo(-w * .06, h * .13); ctx.lineTo(-w * .035, -h * .22); ctx.lineTo(w * .035, -h * .24); ctx.lineTo(w * .07, h * .14); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#4a5547'; ctx.fillRect(-w * .015, -h * .2, w * .03, h * .24); ctx.fillStyle = '#242b23'; ctx.fillRect(-w * .025, -h * .28, w * .05, h * .1); ctx.restore(); }
}
