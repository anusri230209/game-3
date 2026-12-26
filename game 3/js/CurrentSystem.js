// Simulates water current forces acting on the barge
export class CurrentSystem {
  constructor({ baseForce = 42, amplitude = 16, frequency = 0.45, phase = 0 }) {
    this.baseForce = baseForce;
    this.amplitude = amplitude;
    this.frequency = frequency;
    this.time = phase;
    this.currentForce = baseForce;
  }

  update(dt) {
    this.time += dt;
    this.currentForce =
      this.baseForce + Math.sin(this.time * this.frequency) * this.amplitude;
  }

  getDisplayKn() {
    return (this.currentForce / 10).toFixed(1);
  }
}
