// Preloads and caches image assets for the game
export class AssetLoader {
  constructor() {
    this.images = {};
    this.loadImage('bg1', 'assets/bg_level1.jpg');
    this.loadImage('bg2', 'assets/bg_level2.jpg');
    this.loadImage('barge', 'assets/barge.jpg');
  }

  loadImage(key, src) {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      this.images[key] = img;
    };
  }

  get(key) {
    const img = this.images[key];
    return img && img.complete && img.naturalWidth > 0 ? img : null;
  }
}
