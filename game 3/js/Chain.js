// Chain link connecting a capstan unit to a barge
export class Chain {
  constructor(capstan, barge) {
    this.capstan = capstan;
    this.barge = barge;
    this.linkCount = 18;
    this.scrollOffset = 0;
  }

  update(dt) {
    if (this.capstan.ratchetDirection !== 0) {
      this.scrollOffset += this.capstan.ratchetDirection * dt * 2.5;
    }
  }

  getTensionColor() {
    const t = this.capstan.chainTension;
    if (t >= 85) return '#ff3b3b';
    if (t >= 62) return '#ff9d00';
    return '#00e5ff';
  }
}
