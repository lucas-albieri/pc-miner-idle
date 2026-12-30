import Phaser from 'phaser';

// Sala em grade, maior que a tela: câmera move com WASD ou arrastando.
// Assets aprovados pelo Lucas em 2026-12-30: mesa, gabinete retrô (spritesheet,
// luz piscando) e monitor com gráfico (spritesheet). PC é o protagonista:
// maior que o monitor.
const TILE = 64;
const COLS = 24;
const ROWS = 16;

export class RoomScene extends Phaser.Scene {
  private cursors!: Record<string, Phaser.Input.Keyboard.Key>;
  private coins = 0;

  constructor() {
    super('room');
  }

  preload() {
    this.load.image('desk', 'assets/desk.png');
    this.load.image('floor', 'assets/floor.png');
    this.load.spritesheet('pc-retro', 'assets/pc-retro.png', {
      frameWidth: 532,
      frameHeight: 429,
    });
    this.load.spritesheet('monitor-chart', 'assets/monitor-chart.png', {
      frameWidth: 570,
      frameHeight: 616,
    });
  }

  create() {
    // Chão de madeira (textura) + parede do fundo
    this.add.tileSprite(0, 0, COLS * TILE, ROWS * TILE, 'floor').setOrigin(0, 0).setTileScale(0.25, 0.25);
    const wall = this.add.graphics();
    wall.fillStyle(0x8a9478, 1);
    wall.fillRect(0, -140, COLS * TILE, 140);
    wall.fillStyle(0x6f7a5e, 1);
    wall.fillRect(0, -12, COLS * TILE, 12);
    wall.lineStyle(4, 0x5b4632, 1);
    wall.strokeRect(0, -140, COLS * TILE, ROWS * TILE + 140);

    this.anims.create({
      key: 'pc-retro-blink',
      frames: this.anims.generateFrameNumbers('pc-retro', { start: 0, end: 3 }),
      frameRate: 2,
      repeat: -1,
    });
    this.anims.create({
      key: 'monitor-chart-anim',
      frames: this.anims.generateFrameNumbers('monitor-chart', { start: 0, end: 3 }),
      frameRate: 3,
      repeat: -1,
    });

    // Layout da referência: fileiras de mesas lado a lado, área livre à esquerda.
    // Primeira mesa tem o PC inicial; as outras esperam compra (vazias por enquanto).
    const rug = this.add.graphics();
    rug.fillStyle(0x3b5bdb, 0.85);
    rug.fillEllipse(4 * TILE, 8 * TILE, 340, 220);
    rug.lineStyle(6, 0x2f4bb3, 1);
    rug.strokeEllipse(4 * TILE, 8 * TILE, 340, 220);

    let pc!: Phaser.GameObjects.Sprite;
    const deskW = 300;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const dx = (9 + col * 4.6) * TILE;
        const dy = (4 + row * 4.2) * TILE;
        const desk = this.add.image(dx, dy, 'desk').setOrigin(0.5, 0.5);
        desk.setDisplaySize(deskW, deskW * (891 / 1306));
        if (row === 0 && col === 0) {
          const monitor = this.add.sprite(dx - 55, dy - 72, 'monitor-chart');
          monitor.setDisplaySize(135, 135 * (616 / 570));
          monitor.play('monitor-chart-anim');
          pc = this.add.sprite(dx + 78, dy - 62, 'pc-retro');
          pc.setDisplaySize(150, 150 * (429 / 532));
          pc.play('pc-retro-blink');
        }
      }
    }
    const deskX = 9 * TILE;
    const deskY = 4 * TILE;

    // Tick de mineração: moeda sobe do PC a cada segundo
    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        this.coins += 1;
        const el = document.getElementById('coins');
        if (el) el.textContent = `🪙 ${this.coins}`;
        const label = this.add
          .text(pc.x, pc.y - 110, '+1', { fontSize: '22px', color: '#facc15' })
          .setOrigin(0.5);
        this.tweens.add({
          targets: label,
          y: label.y - 50,
          alpha: 0,
          duration: 900,
          onComplete: () => label.destroy(),
        });
      },
    });

    const cam = this.cameras.main;
    cam.setBounds(-200, -200, COLS * TILE + 400, ROWS * TILE + 400);
    cam.setZoom(0.62);
    cam.centerOn(12 * TILE, 8 * TILE);

    this.cursors = this.input.keyboard!.addKeys('W,A,S,D') as Record<
      string,
      Phaser.Input.Keyboard.Key
    >;

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      dragging = true;
      lastX = p.x;
      lastY = p.y;
    });
    this.input.on('pointerup', () => (dragging = false));
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!dragging) return;
      cam.scrollX -= p.x - lastX;
      cam.scrollY -= p.y - lastY;
      lastX = p.x;
      lastY = p.y;
    });
  }

  update(_time: number, delta: number) {
    const speed = 0.6 * delta;
    const cam = this.cameras.main;
    if (this.cursors.A.isDown) cam.scrollX -= speed;
    if (this.cursors.D.isDown) cam.scrollX += speed;
    if (this.cursors.W.isDown) cam.scrollY -= speed;
    if (this.cursors.S.isDown) cam.scrollY += speed;
  }
}
