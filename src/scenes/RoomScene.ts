import Phaser from 'phaser';
import { DESK, PC_RETRO, MONITOR_CHART, FLOOR, LIVING } from '../assets/assets';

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
    this.load.image('desk', DESK);
    this.load.image('floor', FLOOR);
    this.load.image('living', LIVING);
    this.load.spritesheet('pc-retro', PC_RETRO, {
      frameWidth: 266,
      frameHeight: 214,
    });
    this.load.spritesheet('monitor-chart', MONITOR_CHART, {
      frameWidth: 285,
      frameHeight: 308,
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

    const living = this.add.image(4.2 * TILE, 8 * TILE, 'living');
    living.setDisplaySize(430, 430 * (508 / 640));

    let pc!: Phaser.GameObjects.Sprite;
    const deskW = 270;
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const dx = (9 + col * 4.3) * TILE;
        const dy = (4 + row * 3.9) * TILE;
        if (!(row === 0 && col === 0)) {
          // Slot vazio: contorno tracejado + preço (mesa ainda não comprada)
          const slot = this.add.graphics();
          slot.lineStyle(3, 0xffffff, 0.35);
          slot.strokeRoundedRect(dx - 125, dy - 62, 250, 150, 12);
          this.add
            .text(dx, dy + 6, '🪙 100', { fontSize: '26px', color: '#ffffff' })
            .setOrigin(0.5)
            .setAlpha(0.55);
          continue;
        }
        const shadow = this.add.graphics();
        shadow.fillStyle(0x000000, 0.18);
        shadow.fillEllipse(dx, dy + 78, 240, 42);
        const desk = this.add.image(dx, dy, 'desk').setOrigin(0.5, 0.5);
        desk.setDisplaySize(deskW, deskW * (354 / 520));
        if (row === 0 && col === 0) {
          const monitor = this.add.sprite(dx - 55, dy - 72, 'monitor-chart');
          monitor.setDisplaySize(125, 125 * (308 / 285));
          monitor.play('monitor-chart-anim');
          pc = this.add.sprite(dx + 78, dy - 62, 'pc-retro');
          pc.setDisplaySize(145, 145 * (214 / 266));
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
