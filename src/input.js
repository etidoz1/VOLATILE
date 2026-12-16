export class Input {
  constructor(canvas, callbacks) { this.keys = new Set(); this.move = { x: 0, y: 0 }; this.look = 0; this.sensitivity = 1; this.sprint = false; this.callbacks = callbacks; this.canvas = canvas; this.bind(); }
  bind() {
    window.addEventListener('keydown', e => { this.keys.add(e.code); if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault(); if (e.code === 'KeyR') this.callbacks.reload(); if (e.code === 'Space') this.callbacks.fire(); if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.sprint = true; });
    window.addEventListener('keyup', e => { this.keys.delete(e.code); if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.sprint = false; });
    this.canvas.addEventListener('click', () => { if (document.pointerLockElement !== this.canvas && matchMedia('(pointer:fine)').matches) this.canvas.requestPointerLock?.(); });
    document.addEventListener('mousemove', e => { if (document.pointerLockElement === this.canvas) this.look += e.movementX * .0025 * this.sensitivity; });
    const pad = document.getElementById('move-pad'); let moveId = null;
    pad.addEventListener('pointerdown', e => { moveId = e.pointerId; pad.setPointerCapture(moveId); this.updatePad(e, pad); });
    pad.addEventListener('pointermove', e => { if (e.pointerId === moveId) this.updatePad(e, pad); });
    const clearPad = e => { if (e.pointerId === moveId) { moveId = null; this.move.x = 0; this.move.y = 0; pad.querySelector('span').style.transform = ''; } };
    pad.addEventListener('pointerup', clearPad); pad.addEventListener('pointercancel', clearPad);
    let lookId = null, lastX = 0;
    this.canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && e.clientX > innerWidth * .42) { lookId = e.pointerId; lastX = e.clientX; this.canvas.setPointerCapture(lookId); } });
    this.canvas.addEventListener('pointermove', e => { if (e.pointerId === lookId) { this.look += (e.clientX - lastX) * .009 * this.sensitivity; lastX = e.clientX; } });
    const endLook = e => { if (e.pointerId === lookId) lookId = null; }; this.canvas.addEventListener('pointerup', endLook); this.canvas.addEventListener('pointercancel', endLook);
    document.getElementById('fire-button').addEventListener('pointerdown', e => { e.preventDefault(); this.callbacks.fire(); });
    document.getElementById('reload-button').addEventListener('click', () => this.callbacks.reload());
    document.getElementById('sprint-button').addEventListener('pointerdown', () => { this.sprint = !this.sprint; document.getElementById('sprint-button').classList.toggle('active', this.sprint); });
  }
  setSensitivity(value) { this.sensitivity = Math.max(.3, Math.min(2.5, Number(value)||1)); }
  updatePad(e, pad) { const r = pad.getBoundingClientRect(); const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const max = r.width * .34, len = Math.hypot(dx, dy), scale = len > max ? max / len : 1; this.move.x = dx * scale / max; this.move.y = dy * scale / max; pad.querySelector('span').style.transform = `translate(${dx * scale}px,${dy * scale}px)`; }
  read() { const left = this.keys.has('KeyA') || this.keys.has('ArrowLeft'), right = this.keys.has('KeyD') || this.keys.has('ArrowRight'); const forward = this.keys.has('KeyW') || this.keys.has('ArrowUp'), back = this.keys.has('KeyS') || this.keys.has('ArrowDown'); const look = this.look; this.look = 0; return { forward: (forward ? 1 : 0) - (back ? 1 : 0) - this.move.y, strafe: (right ? 1 : 0) - (left ? 1 : 0) + this.move.x, turn: (right && !forward && !back ? 1 : 0) - (left && !forward && !back ? 1 : 0), look, sprint: this.sprint || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') }; }
}
