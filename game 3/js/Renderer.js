// Coordinates canvas rendering across environment, water, and entity layers
import { AssetLoader } from './AssetLoader.js';
import { EnvironmentRenderer } from './renderers/EnvironmentRenderer.js';
import { WaterRenderer } from './renderers/WaterRenderer.js';
import { MachineryRenderer } from './renderers/MachineryRenderer.js';
import { LightingRenderer } from './renderers/LightingRenderer.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.cameraY = 0;

    this.assets = new AssetLoader();
    this.envRenderer = new EnvironmentRenderer(canvas.width, canvas.height);
    this.waterRenderer = new WaterRenderer();
    this.machineryRenderer = new MachineryRenderer();
    this.lightingRenderer = new LightingRenderer();
  }

  triggerShake(duration = 0.25, intensity = 6) {
    this.shakeTime = duration;
    this.shakeIntensity = intensity;
  }

  render(gameState, dt) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Smooth subtle camera focus toward active capstan
    const activeLane = gameState.lanes[gameState.activeLaneIndex];
    const targetCamY = gameState.lanes.length > 1 ? (360 - activeLane.capstan.y) * 0.08 : 0;
    this.cameraY += (targetCamY - this.cameraY) * Math.min(1, dt * 4);

    ctx.save();
    ctx.translate(0, this.cameraY);
    if (this.shakeTime > 0) {
      this.shakeTime -= dt;
      const dx = (Math.random() - 0.5) * this.shakeIntensity * 2;
      const dy = (Math.random() - 0.5) * this.shakeIntensity * 2;
      ctx.translate(dx, dy);
    }

    // 1. Background & animated facility machinery
    const bgImg = this.assets.get(gameState.levelNumber === 1 ? 'bg1' : 'bg2');
    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, w, h);
      ctx.fillStyle = 'rgba(5, 9, 15, 0.32)';
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.drawImage(this.envRenderer.getBackdrop(gameState.levelNumber), 0, 0);
    }
    this.envRenderer.renderAnimatedBackground(ctx, gameState.elapsedTime);
    this.lightingRenderer.renderPlasmaConduits(ctx, w, gameState.elapsedTime);

    gameState.particles.emitSteam(260, 92);
    gameState.particles.emitSteam(780, 92);

    // 2. Water trenches, surges, chains, barges, capstans
    gameState.lanes.forEach((lane, idx) => {
      const isActive = idx === gameState.activeLaneIndex;
      const isSurgeLane =
        gameState.electrical.enabled &&
        gameState.electrical.activeLaneIndex === idx;

      gameState.particles.emitBargeWake(lane.barge);
      this.waterRenderer.renderTrench(ctx, lane, gameState.elapsedTime);
      this.lightingRenderer.renderSurgeEffects(ctx, lane, isSurgeLane, gameState.electrical, gameState.elapsedTime);
      this.machineryRenderer.renderChain(ctx, lane.capstan, lane.barge, lane.chain);
      this.machineryRenderer.renderBarge(ctx, lane.barge, gameState.elapsedTime, this.assets);
      this.machineryRenderer.renderCapstan(ctx, lane.capstan, isActive, isSurgeLane && gameState.electrical.state === 'SURGE');
    });

    // 3. Pooled particles
    gameState.particles.render(ctx);

    // 4. Spotlight darkness mask & cone (Level 2)
    this.lightingRenderer.renderSpotlight(ctx, w, h, gameState.spotlight, gameState.lanes, gameState.activeLaneIndex);

    ctx.restore();
  }
}
