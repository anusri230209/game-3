// Barge entity representing the hauled vessel
export class Barge {
  constructor({ id, x, y, width = 110, height = 42, dockX, minX }) {
    this.id = id;
    this.startX = x;
    this.bargePosition = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.dockX = dockX;
    this.minX = minX;

    this.bargeVelocity = 0;
    this.bobPhase = Math.random() * Math.PI * 2;
    this.haulProgress = 0;
    this.docked = false;
  }

  getCenterY() {
    return this.y + Math.sin(this.bobPhase) * 2.5;
  }

  updateProgress() {
    const totalDist = Math.abs(this.dockX - this.startX);
    const covered = Math.max(0, this.startX - this.bargePosition);
    this.haulProgress = Math.max(0, Math.min(1, covered / totalDist));
    if (this.bargePosition <= this.dockX + 6) {
      this.docked = true;
      this.haulProgress = 1;
      this.bargePosition = this.dockX;
      this.bargeVelocity = 0;
    }
  }
}
