// Pooled particle system for 60 FPS performance (water foam, steam, dust, sparks)
export class ParticleSystem {
  constructor(maxParticles = 320) {
    this.pool = Array.from({ length: maxParticles }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 2,
      color: '#00e5ff',
      type: 'spark' // 'spark' | 'water' | 'steam' | 'dust'
    }));
  }

  emit(x, y, { vx = 0, vy = 0, life = 0.6, size = 3, color = '#00e5ff', type = 'spark' }) {
    for (let i = 0; i < this.pool.length; i++) {
      const p = this.pool[i];
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = vx;
        p.vy = vy;
        p.life = life;
        p.maxLife = life;
        p.size = size;
        p.color = color;
        p.type = type;
        return;
      }
    }
  }

  emitWaterFlow(trenchY, trenchHeight, width, currentForce) {
    if (Math.random() < 0.55) {
      this.emit(70 + Math.random() * (width - 140), trenchY + 12 + Math.random() * (trenchHeight - 24), {
        vx: currentForce * 1.5 + 25,
        vy: (Math.random() - 0.5) * 8,
        life: 0.85,
        size: 1.8 + Math.random() * 1.6,
        color: 'rgba(110, 225, 255, 0.42)',
        type: 'water'
      });
    }
  }

  emitBargeWake(barge) {
    const speed = Math.abs(barge.bargeVelocity);
    if (speed > 4 && Math.random() < 0.6) {
      const by = barge.getCenterY() + barge.height * 0.72;
      const wakeX = barge.bargeVelocity < 0 ? barge.bargePosition + barge.width : barge.bargePosition;
      this.emit(wakeX, by + (Math.random() - 0.5) * 14, {
        vx: -barge.bargeVelocity * 0.35 + (Math.random() - 0.5) * 15,
        vy: (Math.random() - 0.5) * 12,
        life: 0.55,
        size: 2.5 + Math.random() * 2.5,
        color: 'rgba(200, 245, 255, 0.55)',
        type: 'water'
      });
    }
  }

  emitSteam(x, y) {
    if (Math.random() < 0.22) {
      this.emit(x + (Math.random() - 0.5) * 8, y, {
        vx: (Math.random() - 0.5) * 14,
        vy: -18 - Math.random() * 20,
        life: 1.2 + Math.random() * 0.6,
        size: 5 + Math.random() * 6,
        color: 'rgba(160, 195, 220, 0.14)',
        type: 'steam'
      });
    }
  }

  emitSparks(x, y, count = 6, color = '#ff9d00') {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 45 + Math.random() * 130;
      this.emit(x, y, {
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.28 + Math.random() * 0.28,
        size: 2.2,
        color,
        type: 'spark'
      });
    }
  }

  update(dt) {
    for (let i = 0; i < this.pool.length; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'spark') {
        p.vy += 180 * dt; // gravity on sparks
      } else if (p.type === 'steam') {
        p.size += 8 * dt;
      }
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
      }
    }
  }

  render(ctx) {
    for (let i = 0; i < this.pool.length; i++) {
      const p = this.pool[i];
      if (!p.active) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}
