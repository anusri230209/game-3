// Core game loop, state management, and system coordination
import { AudioSystem } from './AudioSystem.js';
import { PhysicsEngine } from './PhysicsEngine.js';
import { Renderer } from './Renderer.js';
import { InputManager } from './InputManager.js';
import { LevelManager } from './LevelManager.js';
import { ParticleSystem } from './ParticleSystem.js';
import { HUD } from './HUD.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.audio = new AudioSystem();
    this.physics = new PhysicsEngine();
    this.renderer = new Renderer(canvas);
    this.levelManager = new LevelManager();
    this.input = new InputManager(this);
    this.hud = new HUD(this);

    this.state = 'MENU'; // MENU | PLAYING | PAUSED | VICTORY | FAILURE
    this.levelData = null;
    this.lastTime = 0;

    this.hud.showMenu();
    requestAnimationFrame((t) => this.loop(t));
  }

  startLevel(levelNumber) {
    this.audio.init();
    const level = this.levelManager.createLevel(levelNumber);
    this.levelData = {
      ...level,
      activeLaneIndex: 0,
      elapsedTime: 0,
      playerHealth: 100,
      particles: new ParticleSystem(),
      tutorialMessage: levelNumber === 1 ? 'HOLD D / → TO ROTATE CW & HAUL BARGE' : 'SWITCH UNITS (E) & TIME SURGES'
    };
    this.state = 'PLAYING';
    this.hud.showGameplayHUD(levelNumber === 2);
  }

  restartCurrentLevel() {
    if (!this.levelData) return;
    this.startLevel(this.levelData.levelNumber);
  }

  togglePause() {
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
      this.hud.showStatusOverlay({
        code: 'SYSTEM PAUSED',
        title: 'OPERATION ON HOLD',
        desc: 'Capstan assemblies locked.',
        buttons: [
          { label: 'RESUME', primary: true, onClick: () => this.resumeGame() },
          { label: 'RESTART LEVEL', onClick: () => this.restartCurrentLevel() },
          { label: 'MAIN MENU', onClick: () => this.returnToMenu() }
        ]
      });
    } else if (this.state === 'PAUSED') {
      this.resumeGame();
    }
  }

  resumeGame() {
    if (this.state !== 'PAUSED') return;
    this.state = 'PLAYING';
    this.hud.showGameplayHUD(this.levelData.levelNumber === 2);
  }

  returnToMenu() {
    this.state = 'MENU';
    this.hud.showMenu();
  }

  handleToggleRatchet() {
    if (this.state !== 'PLAYING' || !this.levelData) return;
    const lane = this.levelData.lanes[this.levelData.activeLaneIndex];
    const engaged = lane.capstan.toggleRatchet();
    this.audio.playLockToggle(engaged);
  }

  handleEmergencyRelease() {
    if (this.state !== 'PLAYING' || !this.levelData) return;
    const lane = this.levelData.lanes[this.levelData.activeLaneIndex];
    lane.capstan.emergencyRelease();
    this.audio.playLockToggle(false);
    this.renderer.triggerShake(0.18, 4);
  }

  handleSwitchCapstan() {
    if (this.state !== 'PLAYING' || !this.levelData) return;
    if (this.levelData.lanes.length < 2) return;
    this.levelData.activeLaneIndex = (this.levelData.activeLaneIndex + 1) % this.levelData.lanes.length;
  }

  loop(timestamp) {
    const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000 || 0.016);
    this.lastTime = timestamp;

    if (this.state === 'PLAYING' && this.levelData) {
      this.update(dt);
      this.renderer.render(this.levelData, dt);
      this.hud.update(this.levelData);
    }

    requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    const data = this.levelData;
    data.elapsedTime += dt;

    // Active capstan input
    const activeLane = data.lanes[data.activeLaneIndex];
    const capstan = activeLane.capstan;

    let rotDir = this.input.consumeDragDirection();
    if (this.input.isRotateCW()) rotDir = 1;
    else if (this.input.isRotateCCW()) rotDir = -1;

    capstan.rotate(rotDir, dt, this.audio);
    if (this.input.isTensionUp()) capstan.adjustTension(1, dt);
    if (this.input.isTensionDown()) capstan.adjustTension(-1, dt);

    // Electrical surge check
    const surgeRes = data.electrical.update(dt, this.audio);
    if (surgeRes.triggeredSurge) {
      this.renderer.triggerShake(0.3, 7);
    }

    // If player operates capstan during active surge on that lane, deal damage
    if (
      data.electrical.enabled &&
      data.electrical.state === 'SURGE' &&
      data.electrical.activeLaneIndex === data.activeLaneIndex &&
      rotDir !== 0
    ) {
      data.playerHealth -= 35 * dt;
      data.particles.emitSparks(capstan.x, capstan.y, 2, '#ff3b3b');
      if (data.playerHealth <= 0) {
        this.triggerFailure('ELECTROCUTED BY CONDUIT SURGE');
        return;
      }
    }

    // Spotlight
    data.spotlight.update(dt);

    // Update all lanes
    for (const lane of data.lanes) {
      const wasDocked = lane.barge.docked;
      lane.current.update(dt);
      data.particles.emitWaterFlow(lane.trenchY, lane.trenchHeight, 920, lane.current.currentForce);
      const res = this.physics.updateLane(lane, dt, this.audio);
      if (res.failureReason) {
        this.triggerFailure(res.failureReason);
        return;
      }
      if (!wasDocked && lane.barge.docked) {
        this.audio.playDockingImpact();
        this.renderer.triggerShake(0.22, 5);
        data.particles.emitSparks(lane.barge.dockX, lane.barge.y + 20, 12, '#22e58a');
      }
    }

    data.particles.update(dt);

    // Contextual tutorial for Level 1
    if (data.levelNumber === 1) {
      const p = activeLane.barge.haulProgress;
      if (capstan.chainTension > 85) {
        data.tutorialMessage = 'WARNING: HIGH TENSION! RELEASE (S) OR PAUSE';
      } else if (p < 0.2) {
        data.tutorialMessage = 'HOLD D / → TO ROTATE CW & BUILD TENSION';
      } else if (p < 0.65) {
        data.tutorialMessage = 'MAINTAIN TENSION AGAINST WATER CURRENT';
      } else {
        data.tutorialMessage = 'BARGE APPROACHING DOCKING ZONE';
      }
    }

    // Victory check
    if (data.lanes.every((l) => l.barge.docked)) {
      this.triggerVictory();
    }
  }

  triggerVictory() {
    this.state = 'VICTORY';
    this.audio.playVictory();
    const isL1 = this.levelData.levelNumber === 1;
    this.hud.showStatusOverlay({
      code: isL1 ? 'LEVEL 01 COMPLETE' : 'ALL SECTORS SECURED',
      title: isL1 ? 'TRAINING COMPLETE' : 'GAME COMPLETED',
      desc: isL1
        ? 'Barge docked safely. Proceed to the Dual Relay Trench.'
        : 'Both industrial barges docked under surge conditions!',
      stats: [
        { label: 'COMPLETION TIME', value: `${this.levelData.elapsedTime.toFixed(1)}s` },
        { label: 'INTEGRITY', value: `${Math.round(this.levelData.playerHealth)}%` }
      ],
      buttons: isL1
        ? [
            { label: 'CONTINUE TO LEVEL 2', primary: true, onClick: () => this.startLevel(2) },
            { label: 'REPLAY LEVEL 1', onClick: () => this.restartCurrentLevel() }
          ]
        : [
            { label: 'PLAY AGAIN', primary: true, onClick: () => this.startLevel(1) },
            { label: 'MAIN MENU', onClick: () => this.returnToMenu() }
          ]
    });
  }

  triggerFailure(reason) {
    this.state = 'FAILURE';
    this.hud.showStatusOverlay({
      code: 'SYSTEM FAILURE',
      title: 'OPERATION FAILED',
      desc: reason,
      stats: [
        { label: 'ELAPSED TIME', value: `${this.levelData.elapsedTime.toFixed(1)}s` },
        { label: 'LEVEL', value: `0${this.levelData.levelNumber}` }
      ],
      buttons: [
        { label: 'RETRY LEVEL (R)', primary: true, onClick: () => this.restartCurrentLevel() },
        { label: 'MAIN MENU', onClick: () => this.returnToMenu() }
      ]
    });
  }
}
