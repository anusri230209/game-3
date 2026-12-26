// Renders plasma conduits, spotlights, and electrical surge effects
export class LightingRenderer {
  renderPlasmaConduits(ctx, w, time) {
    const pulse = 0.65 + 0.35 * Math.sin(time * 3.2);
    ctx.save();
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 14 * pulse;
    ctx.strokeStyle = `rgba(0, 229, 255, ${0.48 * pulse})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 62);
    ctx.lineTo(w, 62);
    ctx.stroke();

    ctx.strokeStyle = `rgba(0, 160, 255, ${0.32 * pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 76);
    ctx.lineTo(w, 76);
    ctx.stroke();
    ctx.restore();
  }

  renderSurgeEffects(ctx, lane, isSurgeLane, electrical, time) {
    if (!isSurgeLane || electrical.state === 'SAFE') return;
    const { capstan, barge, trenchY, trenchHeight } = lane;
    const isActiveSurge = electrical.state === 'SURGE';

    ctx.fillStyle = isActiveSurge
      ? 'rgba(255, 59, 59, 0.24)'
      : `rgba(255, 157, 0, ${0.12 + 0.12 * Math.sin(time * 16)})`;
    ctx.fillRect(60, trenchY, 920, trenchHeight);

    if (isActiveSurge) {
      ctx.save();
      ctx.strokeStyle = '#ff6b6b';
      ctx.shadowColor = '#ff3b3b';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(capstan.x, capstan.y);
      const segments = 10;
      for (let i = 1; i < segments; i++) {
        const t = i / segments;
        const lx = capstan.x + (barge.bargePosition - capstan.x) * t;
        const ly = capstan.y + (Math.random() - 0.5) * 32;
        ctx.lineTo(lx, ly);
      }
      ctx.lineTo(barge.bargePosition, capstan.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  renderSpotlight(ctx, w, h, spotlight, lanes, activeLaneIndex) {
    if (!spotlight.enabled) return;

    ctx.save();
    ctx.fillStyle = 'rgba(3, 6, 10, 0.84)';
    ctx.beginPath();
    ctx.rect(0, 0, w, h);

    const range = 980;
    ctx.moveTo(spotlight.x, spotlight.y);
    ctx.arc(
      spotlight.x,
      spotlight.y,
      range,
      spotlight.angle - spotlight.coneHalfAngle,
      spotlight.angle + spotlight.coneHalfAngle
    );
    ctx.closePath();
    ctx.fill('evenodd');

    // Soft radial falloff inside cone
    const beamGrad = ctx.createRadialGradient(spotlight.x, spotlight.y, 20, spotlight.x, spotlight.y, range);
    beamGrad.addColorStop(0, 'rgba(180, 235, 255, 0.18)');
    beamGrad.addColorStop(1, 'rgba(0, 180, 255, 0.0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(spotlight.x, spotlight.y);
    ctx.arc(
      spotlight.x,
      spotlight.y,
      range,
      spotlight.angle - spotlight.coneHalfAngle,
      spotlight.angle + spotlight.coneHalfAngle
    );
    ctx.closePath();
    ctx.fill();

    // Subtle outlines for capstans so controls remain identifiable
    lanes.forEach((lane, idx) => {
      const c = lane.capstan;
      ctx.strokeStyle = idx === activeLaneIndex ? 'rgba(0, 229, 255, 0.75)' : 'rgba(120, 160, 200, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.radius + 16, 0, Math.PI * 2);
      ctx.stroke();
    });

    ctx.restore();
  }
}
