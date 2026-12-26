// Handles keyboard and pointer input for capstan control
export class InputManager {
  constructor(game) {
    this.game = game;
    this.keys = new Set();
    this.mouseAction = null; // 'ccw' | 'cw' | 'tensionUp' | 'tensionDown' | null

    // Canvas pointer interaction state
    this.pointer = { x: 0, y: 0, isDown: false, draggingCapstan: null, lastAngle: 0, dragDelta: 0 };
    this.hoveredTarget = null; // { type: 'capstan' | 'pawl', laneIndex: number }

    this.bindEvents();
  }

  getCanvasCoords(e) {
    const rect = this.game.canvas.getBoundingClientRect();
    const scaleX = this.game.canvas.width / rect.width;
    const scaleY = this.game.canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  bindEvents() {
    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(code)) {
        e.preventDefault();
      }
      this.keys.add(code);

      if (code === 'Space') this.game.handleToggleRatchet();
      if (code === 'KeyE' || code === 'Tab') {
        this.game.handleSwitchCapstan();
      }
      if (code === 'KeyR') this.game.restartCurrentLevel();
      if (code === 'Escape') this.game.togglePause();
      if (code === 'KeyM') this.game.hud.toggleMuteUI();
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });

    // Prevent stuck keys when browser loses focus
    window.addEventListener('blur', () => {
      this.keys.clear();
      this.mouseAction = null;
      this.pointer.isDown = false;
      this.pointer.draggingCapstan = null;
    });

    const canvas = this.game.canvas;
    canvas.addEventListener('pointerdown', (e) => {
      if (this.game.state !== 'PLAYING' || !this.game.levelData) return;
      const pos = this.getCanvasCoords(e);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.isDown = true;

      const hit = this.hitTest(pos.x, pos.y);
      if (hit) {
        this.game.levelData.activeLaneIndex = hit.laneIndex;
        if (hit.type === 'pawl') {
          this.game.handleToggleRatchet();
        } else if (hit.type === 'capstan') {
          const cap = this.game.levelData.lanes[hit.laneIndex].capstan;
          this.pointer.draggingCapstan = hit.laneIndex;
          this.pointer.lastAngle = Math.atan2(pos.y - cap.y, pos.x - cap.x);
          canvas.style.cursor = 'grabbing';
        }
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.game.levelData) return;
      const pos = this.getCanvasCoords(e);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;

      if (this.pointer.isDown && this.pointer.draggingCapstan !== null) {
        const cap = this.game.levelData.lanes[this.pointer.draggingCapstan].capstan;
        const angle = Math.atan2(pos.y - cap.y, pos.x - cap.x);
        let diff = angle - this.pointer.lastAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        this.pointer.dragDelta += diff;
        this.pointer.lastAngle = angle;
      } else if (this.game.state === 'PLAYING') {
        this.hoveredTarget = this.hitTest(pos.x, pos.y);
        canvas.style.cursor = this.hoveredTarget
          ? (this.hoveredTarget.type === 'capstan' ? 'grab' : 'pointer')
          : 'default';
      }
    });

    window.addEventListener('pointerup', () => {
      this.pointer.isDown = false;
      this.pointer.draggingCapstan = null;
      this.pointer.dragDelta = 0;
      this.game.canvas.style.cursor = this.hoveredTarget ? 'grab' : 'default';
    });
  }

  hitTest(x, y) {
    if (!this.game.levelData) return null;
    for (let i = 0; i < this.game.levelData.lanes.length; i++) {
      const cap = this.game.levelData.lanes[i].capstan;
      // Check pawl area above capstan
      if (Math.abs(x - cap.x) <= 16 && y >= cap.y - cap.radius - 22 && y <= cap.y - cap.radius + 6) {
        return { type: 'pawl', laneIndex: i };
      }
      // Check capstan drum
      const dist = Math.hypot(x - cap.x, y - cap.y);
      if (dist <= cap.radius + 18) {
        return { type: 'capstan', laneIndex: i };
      }
    }
    return null;
  }

  consumeDragDirection() {
    if (this.pointer.draggingCapstan === null) return 0;
    const d = this.pointer.dragDelta;
    this.pointer.dragDelta = 0;
    if (Math.abs(d) < 0.008) return 0;
    return d > 0 ? 1 : -1;
  }

  isRotateCCW() {
    return this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.mouseAction === 'ccw';
  }

  isRotateCW() {
    return this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.mouseAction === 'cw';
  }

  isTensionUp() {
    return this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.mouseAction === 'tensionUp';
  }

  isTensionDown() {
    return this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.mouseAction === 'tensionDown';
  }
}
