// Manages periodic electrical surges and warning cycles
export class ElectricalSystem {
  constructor({ enabled = false, cycleDuration = 10, warnDuration = 2.4, surgeDuration = 2.2 }) {
    this.enabled = enabled;
    this.cycleDuration = cycleDuration;
    this.warnDuration = warnDuration;
    this.surgeDuration = surgeDuration;
    this.timer = 0;
    this.state = 'SAFE'; // SAFE | WARNING | SURGE
    this.activeLaneIndex = 0;
    this.zapCooldown = 0;
  }

  update(dt, audio) {
    if (!this.enabled) {
      this.state = 'SAFE';
      return { triggeredSurge: false, hitPlayer: false };
    }

    this.timer += dt;
    if (this.zapCooldown > 0) this.zapCooldown -= dt;

    const safeTime = this.cycleDuration - this.warnDuration - this.surgeDuration;
    let triggeredSurge = false;

    if (this.timer < safeTime) {
      this.state = 'SAFE';
    } else if (this.timer < safeTime + this.warnDuration) {
      if (this.state !== 'WARNING' && audio) {
        audio.playSurgeWarning();
      }
      this.state = 'WARNING';
    } else if (this.timer < this.cycleDuration) {
      if (this.state !== 'SURGE') {
        this.state = 'SURGE';
        triggeredSurge = true;
        if (audio) audio.playSurgeZap();
      }
    } else {
      this.timer = 0;
      this.state = 'SAFE';
      this.activeLaneIndex = (this.activeLaneIndex + 1) % 2;
    }

    return { triggeredSurge };
  }

  getCountdownText() {
    if (!this.enabled) return 'OFFLINE';
    if (this.state === 'SURGE') return 'ACTIVE SURGE!';
    if (this.state === 'WARNING') return 'SURGE IMMINENT';
    const safeTime = this.cycleDuration - this.warnDuration - this.surgeDuration;
    const rem = Math.max(0, safeTime - this.timer);
    return `SAFE (${rem.toFixed(1)}s)`;
  }
}
