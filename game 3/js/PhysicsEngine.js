// Simulates capstan torque, chain tension, and barge movement
export class PhysicsEngine {
  updateLane(lane, dt, audio) {
    const { capstan, barge, chain, current } = lane;

    if (barge.docked) {
      capstan.chainTension = Math.max(10, capstan.chainTension - 25 * dt);
      capstan.overloadTimer = 0;
      barge.bobPhase += dt * 2.2;
      return { failureReason: null };
    }

    // Natural tension decay when ratchet is disengaged
    if (!capstan.ratchetEngaged && capstan.ratchetDirection === 0) {
      capstan.chainTension = Math.max(0, capstan.chainTension - 18 * dt);
    } else if (capstan.ratchetEngaged && capstan.ratchetDirection === 0) {
      // Slight settling under water current load
      capstan.chainTension = Math.max(0, capstan.chainTension - 3.5 * dt);
    }

    // Overload check
    if (capstan.chainTension >= 98) {
      capstan.overloadTimer += dt;
      if (capstan.overloadTimer >= 1.6) {
        return { failureReason: `${capstan.label} CHAIN SNAPPED FROM OVERLOAD` };
      }
    } else {
      capstan.overloadTimer = Math.max(0, capstan.overloadTimer - dt * 1.5);
    }

    // Forces on barge (hauling left toward dockX < startX)
    // Pull force is active when tension > 12 and ratchet is engaged or actively rotating
    const effectiveTension = capstan.ratchetEngaged
      ? capstan.chainTension
      : capstan.chainTension * 0.45;

    const pullForce = effectiveTension * 1.55; // N-equivalent
    const waterForce = current.currentForce; // pushes right (positive X)
    const drag = -barge.bargeVelocity * 3.2;

    const netForce = -pullForce + waterForce + drag;
    const mass = 2.4;
    const accel = netForce / mass;

    barge.bargeVelocity += accel * dt;
    barge.bargePosition += barge.bargeVelocity * dt;
    barge.bobPhase += dt * (2.2 + Math.abs(barge.bargeVelocity) * 0.03);

    // Boundary check (drifted too far right out of trench)
    if (barge.bargePosition >= barge.minX) {
      return { failureReason: `${barge.label} BARGE SWEPT OUT OF SAFE TRENCH` };
    }

    barge.updateProgress();
    chain.update(dt);

    return { failureReason: null };
  }
}
