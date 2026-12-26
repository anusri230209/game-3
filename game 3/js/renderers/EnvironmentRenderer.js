// Renders canal walls, docks, and background structures
export class EnvironmentRenderer {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.cache = new Map();
  }

  getBackdrop(levelNumber) {
    if (this.cache.has(levelNumber)) return this.cache.get(levelNumber);
    const off = document.createElement('canvas');
    off.width = this.w;
    off.height = this.h;
    const ctx = off.getContext('2d');

    // 1. Weathered concrete & dark steel wall base
    const bg = ctx.createLinearGradient(0, 0, 0, this.h);
    if (levelNumber === 1) {
      bg.addColorStop(0, '#0c1520');
      bg.addColorStop(0.5, '#121f2e');
      bg.addColorStop(1, '#080e16');
    } else {
      bg.addColorStop(0, '#070b12');
      bg.addColorStop(0.5, '#0b121c');
      bg.addColorStop(1, '#05080d');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.w, this.h);

    // 2. Concrete panel seams & subtle texture
    ctx.strokeStyle = 'rgba(35, 55, 78, 0.32)';
    ctx.lineWidth = 1;
    for (let x = 0; x < this.w; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.h);
      ctx.stroke();
    }
    for (let y = 0; y < this.h; y += 90) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(this.w, y);
      ctx.stroke();
    }

    // 3. Heavy vertical steel I-beam columns with rivets
    for (let x = 100; x < this.w; x += 240) {
      const beam = ctx.createLinearGradient(x, 0, x + 32, 0);
      beam.addColorStop(0, '#0e1722');
      beam.addColorStop(0.5, '#1e2e40');
      beam.addColorStop(1, '#0a1018');
      ctx.fillStyle = beam;
      ctx.fillRect(x, 40, 32, this.h - 80);
      ctx.strokeStyle = '#273c52';
      ctx.strokeRect(x, 40, 32, this.h - 80);

      ctx.fillStyle = '#3c5875';
      for (let ry = 56; ry < this.h - 56; ry += 44) {
        ctx.fillRect(x + 5, ry, 3, 3);
        ctx.fillRect(x + 24, ry, 3, 3);
      }
    }

    // 4. Overhead cable trays & electrical transformers
    ctx.fillStyle = '#111b27';
    ctx.fillRect(0, 44, this.w, 52);
    ctx.strokeStyle = '#294057';
    ctx.strokeRect(0, 44, this.w, 52);

    // Transformer cabinets along upper wall
    for (let tx = 160; tx < 960; tx += 240) {
      ctx.fillStyle = '#152230';
      ctx.fillRect(tx, 102, 58, 42);
      ctx.strokeStyle = '#2d445c';
      ctx.strokeRect(tx, 102, 58, 42);
      // Hazard stripe
      ctx.fillStyle = '#ff9d00';
      ctx.fillRect(tx + 4, 136, 50, 4);
    }

    // 5. Metal floor walkway & safety railing at bottom
    ctx.fillStyle = '#0f1823';
    ctx.fillRect(0, this.h - 46, this.w, 46);
    ctx.strokeStyle = '#2a4159';
    ctx.beginPath();
    ctx.moveTo(0, this.h - 46);
    ctx.lineTo(this.w, this.h - 46);
    ctx.stroke();

    this.cache.set(levelNumber, off);
    return off;
  }

  renderAnimatedBackground(ctx, time) {
    // Rotating ventilation turbines
    const turbines = [{ x: 340, y: 124 }, { x: 580, y: 124 }, { x: 820, y: 124 }];
    for (const tb of turbines) {
      ctx.save();
      ctx.translate(tb.x, tb.y);
      ctx.fillStyle = '#0a111a';
      ctx.strokeStyle = '#263b52';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.rotate(time * 2.4);
      ctx.strokeStyle = '#3b5a78';
      ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(16, 0);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}
