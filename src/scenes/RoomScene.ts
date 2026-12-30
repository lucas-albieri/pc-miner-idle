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
    this.load.spritesheet('pc-retro', 'assets/pc-retro.png', {
      frameWidth: 512,
      frameHeight: 588,
    });
    this.load.spritesheet('monitor-chart', 'assets/monitor-chart.png', {
      frameWidth: 572,
      frameHeight: 688,
    });
  }

  create() {
    const g = this.add.graphics();
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        g.fillStyle((x + y) % 2 === 0 ? 0x9a6b46 : 0x8f6240, 1);
        g.fillRect(x * TILE, y * TILE, TILE, TILE);
      }
    }
    g.lineStyle(4, 0x5b4632, 1);
    g.strokeRect(0, 0, COLS * TILE, ROWS * TILE);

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

    // Primeira estação: mesa + PC (protagonista) + monitor
    const deskX = 8 * TILE;
    const deskY = 6 * TILE;
    const desk = this.add.image(deskX, deskY, 'desk').setOrigin(0.5, 0.5);
    desk.setDisplaySize(340, 340 * (839 / 1171));

    const monitor = this.add.sprite(deskX - 70, deskY - 95, 'monitor-chart');
    monitor.setDisplaySize(150, 150 * (688 / 572));
    monitor.play('monitor-chart-anim');

    const pc = this.add.sprite(deskX + 95, deskY - 80, 'pc-retro');
    pc.setDisplaySize(150, 150 * (588 / 512));
    pc.play('pc-retro-blink');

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
    cam.centerOn(deskX, deskY);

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
