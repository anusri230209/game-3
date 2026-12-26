// Renders water trenches, ripples, and current flow indicators
export class WaterRenderer {
  renderTrench(ctx, lane, time) {
    const { barge, current, trenchY, trenchHeight } = lane;
    const leftX = 40;
    const rightX = 1040;
    const width = rightX - leftX;

    // 1. Concrete trench back-wall & recessed shadow
    ctx.fillStyle = 'rgba(4, 8, 14, 0.72)';
    ctx.fillRect(leftX, trenchY - 12, width, 16);

    // Steel lip along top of trench
    const lipGrad = ctx.createLinearGradient(0, trenchY - 12, 0, trenchY);
    lipGrad.addColorStop(0, '#2a3b4d');
    lipGrad.addColorStop(1, '#141e29');
    ctx.fillStyle = lipGrad;
    ctx.fillRect(leftX, trenchY - 12, width, 12);

    // 2. Seamless deep water with animated wave surface
    const waterTop = trenchY + 18;
    const waterH = trenchHeight - 18;
    const grad = ctx.createLinearGradient(0, waterTop, 0, waterTop + waterH);
    grad.addColorStop(0, 'rgba(10, 42, 68, 0.88)');
    grad.addColorStop(0.45, 'rgba(6, 26, 44, 0.94)');
    grad.addColorStop(1, 'rgba(3, 12, 22, 0.98)');

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(leftX, waterTop + waterH);
    ctx.lineTo(leftX, waterTop);
    const speed = current.currentForce * 0.08;
    for (let x = leftX; x <= rightX; x += 24) {
      const waveY = waterTop + Math.sin(x * 0.03 + time * speed) * 3.5;
      ctx.lineTo(x, waveY);
    }
    ctx.lineTo(rightX, waterTop + waterH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Surface crest highlight
    ctx.strokeStyle = 'rgba(90, 210, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = leftX; x <= rightX; x += 24) {
      const waveY = waterTop + Math.sin(x * 0.03 + time * speed) * 3.5;
      if (x === leftX) ctx.moveTo(x, waveY);
      else ctx.lineTo(x, waveY);
    }
    ctx.stroke();

    // Directional current streamlines
    ctx.clip();
    const streamOffset = (time * current.currentForce * 1.8) % 110;
    ctx.strokeStyle = 'rgba(120, 220, 255, 0.14)';
    ctx.lineWidth = 1.5;
    for (let y = waterTop + 18; y < waterTop + waterH - 8; y += 22) {
      for (let x = leftX - streamOffset; x < rightX; x += 110) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 44, y);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 3. Physical Steel Docking Platform (replaces dashed rectangle)
    const dockX = barge.dockX - 24;
    const dockW = 42;
    ctx.fillStyle = '#1c2836';
    ctx.fillRect(dockX, trenchY - 6, dockW, trenchHeight + 6);
    ctx.strokeStyle = '#3a526b';
    ctx.lineWidth = 2;
    ctx.strokeRect(dockX, trenchY - 6, dockW, trenchHeight + 6);

    // Shock-absorbing rubber bumpers
    ctx.fillStyle = '#11161d';
    ctx.fillRect(dockX + dockW - 6, trenchY + 24, 10, 28);
    ctx.fillRect(dockX + dockW - 6, trenchY + trenchHeight - 52, 10, 28);

    // Docking status beacon
    ctx.fillStyle = barge.docked ? '#22e58a' : '#ff9d00';
    ctx.beginPath();
    ctx.arc(dockX + 20, trenchY + 14, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}
