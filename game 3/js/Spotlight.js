// Sweeping spotlight hazard that tracks and illuminates the canal
export class Spotlight {
  constructor({ enabled = false, x = 640, y = 90, speed = 0.55, coneHalfAngle = 0.34 }) {
    this.enabled = enabled;
    this.x = x;
    this.y = y;
    this.angle = Math.PI * 0.5; // pointing down
    this.speed = speed;
    this.coneHalfAngle = coneHalfAngle;
    this.time = 0;
  }

  update(dt) {
    if (!this.enabled) return;
    this.time += dt;
    // Sweep smoothly across the dual trenches
    this.angle = Math.PI * 0.5 + Math.sin(this.time * this.speed) * 0.72;
  }

  isPointIlluminated(px, py) {
    if (!this.enabled) return true;
    const dx = px - this.x;
    const dy = py - this.y;
    const pointAngle = Math.atan2(dy, dx);
    let diff = pointAngle - this.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return Math.abs(diff) <= this.coneHalfAngle;
  }
}
