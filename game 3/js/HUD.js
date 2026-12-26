// Updates and controls the DOM heads-up display
export class HUD {
  constructor(game) {
    this.game = game;
    this.topHud = document.getElementById('top-hud');
    this.sideHud = document.getElementById('side-hud');
    this.bottomHud = document.getElementById('bottom-hud');
    this.tutorialBanner = document.getElementById('tutorial-banner');
    this.tutorialText = document.getElementById('tutorial-text');

    this.overlay = document.getElementById('overlay-screen');
    this.menuCard = document.getElementById('menu-card');
    this.statusCard = document.getElementById('status-card');

    this.bindButtons();
  }

  bindButtons() {
    document.getElementById('btn-start-l1').onclick = () => this.game.startLevel(1);
    document.getElementById('btn-start-l2').onclick = () => this.game.startLevel(2);
    document.getElementById('btn-restart').onclick = () => this.game.restartCurrentLevel();
    document.getElementById('btn-pause').onclick = () => this.game.togglePause();
    document.getElementById('btn-ratchet').onclick = () => this.game.handleToggleRatchet();
    document.getElementById('btn-switch').onclick = () => this.game.handleSwitchCapstan();
    document.getElementById('btn-emergency-release').onclick = () => this.game.handleEmergencyRelease();

    const slider = document.getElementById('tension-slider');
    slider.addEventListener('input', (e) => {
      if (this.game.state === 'PLAYING' && this.game.levelData) {
        const lane = this.game.levelData.lanes[this.game.levelData.activeLaneIndex];
        lane.capstan.chainTension = Number(e.target.value);
      }
    });

    const muteBtn = document.getElementById('btn-mute');
    muteBtn.onclick = () => this.toggleMuteUI();

    const holdBtn = (id, action) => {
      const el = document.getElementById(id);
      const start = (e) => {
        e.preventDefault();
        this.game.input.mouseAction = action;
      };
      const end = () => {
        if (this.game.input.mouseAction === action) {
          this.game.input.mouseAction = null;
        }
      };
      el.addEventListener('mousedown', start);
      el.addEventListener('mouseup', end);
      el.addEventListener('mouseleave', end);
    };

    holdBtn('btn-ccw', 'ccw');
    holdBtn('btn-cw', 'cw');
    holdBtn('btn-tension-up', 'tensionUp');
    holdBtn('btn-tension-down', 'tensionDown');
  }

  toggleMuteUI() {
    const muted = this.game.audio.toggleMute();
    document.getElementById('btn-mute').textContent = muted ? '🔇 MUTED' : '🔊 AUDIO';
  }

  showGameplayHUD(isLevel2) {
    this.overlay.classList.add('hidden');
    this.topHud.classList.remove('hidden');
    this.sideHud.classList.remove('hidden');
    this.bottomHud.classList.remove('hidden');
    document.getElementById('btn-switch').classList.toggle('hidden', !isLevel2);
  }

  showMenu() {
    this.topHud.classList.add('hidden');
    this.sideHud.classList.add('hidden');
    this.bottomHud.classList.add('hidden');
    this.tutorialBanner.classList.add('hidden');
    this.overlay.classList.remove('hidden');
    this.menuCard.classList.remove('hidden');
    this.statusCard.classList.add('hidden');
  }

  showStatusOverlay({ code, title, desc, stats = [], buttons = [] }) {
    this.overlay.classList.remove('hidden');
    this.menuCard.classList.add('hidden');
    this.statusCard.classList.remove('hidden');

    document.getElementById('status-code').textContent = code;
    document.getElementById('status-title').textContent = title;
    document.getElementById('status-desc').textContent = desc;

    const statsEl = document.getElementById('status-stats');
    statsEl.innerHTML = stats
      .map((s) => `<div class="stat-box"><span class="label">${s.label}</span><span class="val">${s.value}</span></div>`)
      .join('');

    const actionsEl = document.getElementById('status-actions');
    actionsEl.innerHTML = '';
    buttons.forEach((b) => {
      const btn = document.createElement('button');
      btn.className = b.primary ? 'primary-btn' : 'secondary-btn';
      btn.textContent = b.label;
      btn.onclick = b.onClick;
      actionsEl.appendChild(btn);
    });
  }

  update(state) {
    const lane = state.lanes[state.activeLaneIndex];
    const capstan = lane.capstan;

    document.getElementById('hud-level').textContent = `LVL 0${state.levelNumber}`;
    document.getElementById('hud-objective').textContent = state.objective;
    document.getElementById('hud-timer').textContent = `${state.elapsedTime.toFixed(1)}s`;

    const avgProgress =
      state.lanes.reduce((sum, l) => sum + l.barge.haulProgress, 0) / state.lanes.length;
    const pct = Math.round(avgProgress * 100);
    document.getElementById('hud-progress-fill').style.width = `${pct}%`;
    document.getElementById('hud-progress-text').textContent = `${pct}%`;

    const hp = Math.max(0, Math.round(state.playerHealth));
    document.getElementById('hud-health-fill').style.width = `${hp}%`;
    document.getElementById('hud-health-text').textContent = `${hp}%`;

    // Capstan panel
    document.getElementById('active-capstan-tag').textContent = capstan.label;
    const dirText =
      capstan.ratchetDirection === 1
        ? 'CW (HAUL)'
        : capstan.ratchetDirection === -1
          ? 'CCW (SLACK)'
          : 'IDLE';
    document.getElementById('hud-direction').textContent = dirText;
    document.getElementById('hud-ratchet').textContent = capstan.ratchetEngaged
      ? 'ENGAGED'
      : 'RELEASED';

    const tension = Math.min(100, Math.round(capstan.chainTension));
    document.getElementById('hud-tension-val').textContent = `${tension}%`;
    const slider = document.getElementById('tension-slider');
    if (document.activeElement !== slider) {
      slider.value = tension;
    }
    const tBar = document.getElementById('hud-tension-bar');
    tBar.style.width = `${tension}%`;
    tBar.style.backgroundColor =
      tension >= 85 ? '#ff3b3b' : tension >= 62 ? '#ff9d00' : '#00e5ff';

    document.getElementById('hud-mech-warning').classList.toggle('hidden', tension < 85);

    // Environment panel
    document.getElementById('hud-current').textContent = `${lane.current.getDisplayKn()} kN`;
    document.getElementById('hud-surge').textContent = state.electrical.getCountdownText();
    document.getElementById('hud-spotlight').textContent = state.spotlight.enabled
      ? `${Math.round((state.spotlight.angle * 180) / Math.PI)}°`
      : 'STATIC';

    // Tutorial banner
    if (state.tutorialMessage) {
      this.tutorialBanner.classList.remove('hidden');
      this.tutorialText.textContent = state.tutorialMessage;
    } else {
      this.tutorialBanner.classList.add('hidden');
    }
  }
}
