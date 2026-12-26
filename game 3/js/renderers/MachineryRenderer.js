// Renders capstan units, chains, and barge machinery
export class MachineryRenderer {
  renderChain(ctx, capstan, barge, chain) {
    const startX = capstan.x + capstan.radius * 0.7;
    const startY = capstan.y;
    const endX = barge.bargePosition + 6;
    const endY = barge.getCenterY() + barge.height * 0.45;

    const tensionRatio = Math.min(1, capstan.chainTension / 100);
    const sag = (1 - tensionRatio) * 34;
    const vib = capstan.chainTension > 82 ? (Math.random() - 0.5) * 3 : 0;

    const midX = (startX + endX) * 0.5;
    const midY = (startY + endY) * 0.5 + sag + vib;

    // Heavy metallic chain links (no cyan ovals)
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const omt = 1 - t;
      const lx = omt * omt * startX + 2 * omt * t * midX + t * t * endX;
      const ly = omt * omt * startY + 2 * omt * t * midY + t * t * endY;

      const tx = 2 * omt * (midX - startX) + 2 * t * (endX - midX);
      const ty = 2 * omt * (midY - startY) + 2 * t * (endY - midY);
      const angle = Math.atan2(ty, tx);

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(angle);

      // Outer steel link
      ctx.fillStyle = '#3c4d5e';
      ctx.strokeStyle = '#141c24';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-7, -3.5, 14, 7);
      ctx.strokeRect(-7, -3.5, 14, 7);

      // Inner opening
      ctx.fillStyle = '#09111a';
      ctx.fillRect(-4, -1.5, 8, 3);

      // Top metallic highlight
      ctx.fillStyle = 'rgba(220, 240, 255, 0.45)';
      ctx.fillRect(-6, -3.2, 12, 1.2);
      ctx.restore();
    }
  }

  renderBarge(ctx, barge, time) {
    const by = barge.getCenterY();
    const tilt = Math.sin(barge.bobPhase) * 0.025;

    ctx.save();
    ctx.translate(barge.bargePosition + barge.width * 0.5, by + barge.height * 0.5);
    ctx.rotate(tilt);
    ctx.translate(-barge.width * 0.5, -barge.height * 0.5);

    // Waterline shadow
    ctx.fillStyle = 'rgba(0, 10, 20, 0.55)';
    ctx.fillRect(8, barge.height - 4, barge.width - 14, 10);

    // Heavy beveled steel hull
    const hullGrad = ctx.createLinearGradient(0, 18, 0, barge.height);
    hullGrad.addColorStop(0, '#4a5f75');
    hullGrad.addColorStop(0.5, '#2b3a4a');
    hullGrad.addColorStop(1, '#161f29');
    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = barge.docked ? '#22e58a' : '#7892ad';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.lineTo(22, 14);
    ctx.lineTo(barge.width - 16, 14);
    ctx.lineTo(barge.width, 22);
    ctx.lineTo(barge.width - 12, barge.height);
    ctx.lineTo(14, barge.height);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hazard stripe along hull
    ctx.fillStyle = '#ff9d00';
    ctx.fillRect(18, barge.height - 12, barge.width - 36, 4);

    // Cargo containers & deckhouse
    ctx.fillStyle = '#1e2c3b';
    ctx.fillRect(28, -2, 46, 20);
    ctx.fillRect(80, 2, 44, 16);
    ctx.strokeStyle = '#ff9d00';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(28, -2, 46, 20);
    ctx.strokeStyle = '#00e5ff';
    ctx.strokeRect(80, 2, 44, 16);

    // Stern wheelhouse
    ctx.fillStyle = '#2d4054';
    ctx.fillRect(barge.width - 42, -10, 26, 24);
    ctx.fillStyle = '#8ce8ff';
    ctx.fillRect(barge.width - 38, -6, 14, 6);

    // Navigation beacon
    const blink = Math.sin(time * 5) > 0;
    ctx.fillStyle = barge.docked ? '#22e58a' : (blink ? '#ff9d00' : '#663d00');
    ctx.beginPath();
    ctx.arc(barge.width - 28, -13, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  renderCapstan(ctx, capstan, isActive, isSurging) {
    const vibX = capstan.chainTension > 82 ? (Math.random() - 0.5) * 2.5 : 0;
    const vibY = capstan.chainTension > 82 ? (Math.random() - 0.5) * 2.5 : 0;

    ctx.save();
    ctx.translate(capstan.x + vibX, capstan.y + vibY);

    // Steel mounting platform bolted to trench wall
    ctx.fillStyle = '#141e29';
    ctx.strokeStyle = '#2f465e';
    ctx.lineWidth = 2;
    ctx.fillRect(-52, -46, 104, 96);
    ctx.strokeRect(-52, -46, 104, 96);

    // Heavy steel base housing
    const baseGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, capstan.radius + 18);
    baseGrad.addColorStop(0, '#25384d');
    baseGrad.addColorStop(1, '#0e1620');
    ctx.fillStyle = baseGrad;
    ctx.strokeStyle = isActive ? '#00e5ff' : '#3a5470';
    ctx.lineWidth = isActive ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, capstan.radius + 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rotating ratchet gear & drum
    ctx.save();
    ctx.rotate(capstan.capstanAngle);

    ctx.fillStyle = isSurging ? '#4a151b' : '#2a3d52';
    ctx.strokeStyle = isSurging ? '#ff3b3b' : '#8fb3d9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, capstan.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 11);
      ctx.lineTo(Math.cos(a) * capstan.radius, Math.sin(a) * capstan.radius);
      ctx.stroke();
    }

    // Plasma-powered central hub
    ctx.save();
    ctx.shadowColor = isSurging ? '#ff3b3b' : '#00e5ff';
    ctx.shadowBlur = 14;
    ctx.fillStyle = isSurging ? '#ff3b3b' : '#00e5ff';
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();

    // Articulated locking pawl
    ctx.fillStyle = capstan.ratchetEngaged ? '#22e58a' : '#ff9d00';
    ctx.beginPath();
    ctx.moveTo(-8, -capstan.radius - 13);
    ctx.lineTo(8, -capstan.radius - 13);
    ctx.lineTo(0, -capstan.radius + 3 - capstan.pawlBounce);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = isActive ? '#00e5ff' : '#9fb6cc';
    ctx.font = 'bold 11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(capstan.label, 0, capstan.radius + 30);

    ctx.restore();
  }
}
