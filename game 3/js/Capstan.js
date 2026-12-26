// Capstan winch unit for hauling and paying out chain
export class Capstan {
  constructor({ id, label, x, y, haulDirection = 1 }) {
    this.id = id;
    this.label = label;
    this.x = x;
    this.y = y;
    this.radius = 34;

    this.capstanAngle = 0;
    this.angularVelocity = 0; // smooth inertia
    this.ratchetDirection = 0; // -1 CCW, 0 IDLE, 1 CW
    this.haulDirection = haulDirection;
    this.ratchetEngaged = true;

    this.chainTension = 15; // 0 - 100+
    this.overloadTimer = 0;
    this.pawlBounce = 0;
    this.isElectrified = false;
  }

  toggleRatchet() {
    this.ratchetEngaged = !this.ratchetEngaged;
    return this.ratchetEngaged;
  }

  emergencyRelease() {
    this.ratchetEngaged = false;
    this.chainTension = Math.max(5, this.chainTension - 45);
    this.angularVelocity = -1.8;
  }

  rotate(dir, dt, audio) {
    const maxSpeed = 2.8;
    const accel = 14.0;
    const friction = 10.0;

    if (dir !== 0) {
      this.ratchetDirection = dir;
      this.angularVelocity += dir * accel * dt;
      this.angularVelocity = Math.max(-maxSpeed, Math.min(maxSpeed, this.angularVelocity));
    } else {
      // Smooth deceleration
      if (Math.abs(this.angularVelocity) < 0.05) {
        this.angularVelocity = 0;
        this.ratchetDirection = 0;
      } else {
        this.angularVelocity -= Math.sign(this.angularVelocity) * friction * dt;
      }
    }

    if (this.angularVelocity !== 0) {
      this.capstanAngle += this.angularVelocity * dt;
      const activeDir = Math.sign(this.angularVelocity);

      if (activeDir === this.haulDirection) {
        const speedRatio = Math.abs(this.angularVelocity) / maxSpeed;
        const gain = (this.ratchetEngaged ? 34 : 18) * speedRatio;
        this.chainTension = Math.min(105, this.chainTension + gain * dt);
        this.pawlBounce = Math.abs(Math.sin(this.capstanAngle * 6)) * 4;
        if (audio && dir !== 0) audio.playRatchetClick(0.9 + this.chainTension / 150);
      } else {
        const drop = !this.ratchetEngaged ? 40 : 8;
        this.chainTension = Math.max(0, this.chainTension - drop * dt);
      }
    } else {
      this.pawlBounce = Math.max(0, this.pawlBounce - 12 * dt);
    }
  }

  adjustTension(delta, dt) {
    this.chainTension = Math.max(0, Math.min(105, this.chainTension + delta * 38 * dt));
  }
}
