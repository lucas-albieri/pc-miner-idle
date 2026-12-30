import Phaser from 'phaser';
import { DESK, PC_RETRO, MONITOR_CHART, FLOOR, LIVING } from '../assets/assets';
import {
  GameState, PARTS, PC_COST, PartId, buyDesk, buyPart, buyPc, deskCost, load, partCost, save, totalHash,
} from '../game/state';

// Sala principal: fileiras de mesas, área de estar à esquerda, câmera WASD/arrastar.
// Clique num slot compra a mesa; clique na mesa compra o PC; clique no PC abre as peças.
const TILE = 64;
const COLS = 24;
const ROWS = 16;

export class RoomScene extends Phaser.Scene {
  private cursors!: Record<string, Phaser.Input.Keyboard.Key>;
  private state: GameState = load();
  private deskLayer!: Phaser.GameObjects.Container;
  private selectedDesk: number | null = null;

  constructor() {
    super('room');
  }

  preload() {
    this.load.image('desk', DESK);
    this.load.image('floor', FLOOR);
    this.load.image('living', LIVING);
    this.load.spritesheet('pc-retro', PC_RETRO, { frameWidth: 285, frameHeight: 489 });
    this.load.spritesheet('monitor-chart', MONITOR_CHART, { frameWidth: 285, frameHeight: 362 });
  }

  create() {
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

    const living = this.add.image(4.2 * TILE, 8 * TILE, 'living');
    living.setDisplaySize(430, 430 * (508 / 640));

    this.deskLayer = this.add.container(0, 0);
    this.renderDesks();
    this.updateHud();

    // Tick de mineração (1s)
    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        const gain = totalHash(this.state);
        this.state.coins += gain;
        this.updateHud();
        save(this.state);
        // +N subindo de cada PC
        this.state.desks.forEach((desk, i) => {
          if (!desk.pc) return;
          const { x, y } = this.deskPos(i);
          const label = this.add
            .text(x + 78, y - 140, `+${gain}`, { fontSize: '22px', color: '#facc15' })
            .setOrigin(0.5);
          this.tweens.add({ targets: label, y: label.y - 50, alpha: 0, duration: 900, onComplete: () => label.destroy() });
        });
      },
    });

    const cam = this.cameras.main;
    cam.setBounds(-200, -200, COLS * TILE + 400, ROWS * TILE + 400);
    cam.setZoom(0.62);
    cam.centerOn(12 * TILE, 8 * TILE);
    this.cursors = this.input.keyboard!.addKeys('W,A,S,D') as Record<string, Phaser.Input.Keyboard.Key>;

    // Arrastar câmera (clique curto sem arrastar = interagir)
    let downX = 0, downY = 0, lastX = 0, lastY = 0, dragging = false;
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { downX = lastX = p.x; downY = lastY = p.y; dragging = true; });
    this.input.on('pointerup', () => (dragging = false));
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!dragging) return;
      if (Math.hypot(p.x - downX, p.y - downY) < 6) return;
      cam.scrollX -= (p.x - lastX) / cam.zoom;
      cam.scrollY -= (p.y - lastY) / cam.zoom;
      lastX = p.x; lastY = p.y;
    });
  }

  private deskPos(index: number) {
    const row = Math.floor(index / 4);
    const col = index % 4;
    return { x: (9 + col * 4.3) * TILE, y: (4 + row * 3.9) * TILE };
  }

  private renderDesks() {
    this.deskLayer.removeAll(true);
    this.state.desks.forEach((desk, i) => {
      const { x, y } = this.deskPos(i);
      const zone = this.add.zone(x, y, 270, 200).setInteractive({ useHandCursor: true });
      zone.on('pointerup', (p: Phaser.Input.Pointer) => {
        if (p.getDuration() > 400) return;
        this.onDeskClick(i);
      });
      this.deskLayer.add(zone);

      if (!desk.owned) {
        const slot = this.add.graphics();
        slot.lineStyle(3, 0xffffff, 0.35);
        slot.strokeRoundedRect(x - 125, y - 62, 250, 150, 12);
        const label = this.add
          .text(x, y + 6, `🪙 ${deskCost(this.state)}`, { fontSize: '26px', color: '#ffffff' })
          .setOrigin(0.5).setAlpha(0.55);
        this.deskLayer.add([slot, label]);
        return;
      }

      const shadow = this.add.graphics();
      shadow.fillStyle(0x000000, 0.18);
      shadow.fillEllipse(x, y + 78, 240, 42);
      const deskImg = this.add.image(x, y, 'desk');
      deskImg.setDisplaySize(300, 300 * (281 / 520));
      this.deskLayer.add([shadow, deskImg]);

      if (!desk.pc) {
        const label = this.add
          .text(x, y - 40, `+ PC 🪙 ${PC_COST}`, { fontSize: '24px', color: '#facc15' })
          .setOrigin(0.5);
        this.deskLayer.add(label);
        return;
      }

      const monitor = this.add.sprite(x - 62, y - 26, 'monitor-chart').setOrigin(0.5, 1);
      monitor.setDisplaySize(135, 135 * (362 / 285));
      monitor.play('monitor-chart-anim');
      const pc = this.add.sprite(x + 82, y - 26, 'pc-retro').setOrigin(0.5, 1);
      pc.setDisplaySize(118, 118 * (489 / 285));
      pc.play('pc-retro-blink');
      const level = Object.values(desk.pc.parts).reduce((a, b) => a + b, 0);
      const badge = this.add
        .text(x + 82, y - 245, `Lv ${level}`, { fontSize: '20px', color: '#ffffff', backgroundColor: '#1b2340' })
        .setOrigin(0.5).setPadding(6, 2, 6, 2);
      this.deskLayer.add([monitor, pc, badge]);
    });
  }

  private onDeskClick(index: number) {
    const desk = this.state.desks[index];
    if (!desk.owned) {
      if (buyDesk(this.state, index)) this.afterChange();
      return;
    }
    if (!desk.pc) {
      if (buyPc(this.state, index)) this.afterChange();
      return;
    }
    this.selectedDesk = index;
    this.renderPanel();
  }

  private afterChange() {
    save(this.state);
    this.renderDesks();
    this.updateHud();
    if (this.selectedDesk !== null) this.renderPanel();
  }

  private updateHud() {
    const coins = document.getElementById('coins');
    if (coins) coins.textContent = `🪙 ${Math.floor(this.state.coins)}`;
    const power = document.getElementById('power');
    if (power) power.textContent = `${totalHash(this.state)} Gh/s`;
  }

  private renderPanel() {
    const panel = document.getElementById('pc-panel');
    if (!panel || this.selectedDesk === null) return;
    const desk = this.state.desks[this.selectedDesk];
    if (!desk.pc) { panel.style.display = 'none'; return; }
    panel.style.display = 'block';
    const rows = PARTS.map((part) => {
      const level = desk.pc!.parts[part.id];
      const cost = partCost(part, level);
      const afford = this.state.coins >= cost;
      return `<div class="flex items-center justify-between py-2 border-b border-white/10">
        <span>${part.nome} <span class="text-white/50">Lv ${level}</span></span>
        <button data-part="${part.id}" class="rounded px-3 py-1 font-bold ${afford ? 'bg-yellow-400 text-black' : 'bg-white/10 text-white/40'}">🪙 ${cost}</button>
      </div>`;
    }).join('');
    panel.innerHTML = `
      <div class="flex items-center justify-between mb-2">
        <strong>PC da mesa ${this.selectedDesk + 1}</strong>
        <button id="pc-panel-close" class="text-white/60">✕</button>
      </div>${rows}
      <p class="text-white/50 text-xs mt-2">Cada peça sobe o hash e, nas próximas etapas, muda o visual do gabinete.</p>`;
    panel.querySelectorAll<HTMLButtonElement>('button[data-part]').forEach((btn) => {
      btn.onclick = () => {
        if (buyPart(this.state, this.selectedDesk!, btn.dataset.part as PartId)) this.afterChange();
      };
    });
    const close = document.getElementById('pc-panel-close');
    if (close) close.onclick = () => { panel.style.display = 'none'; this.selectedDesk = null; };
  }

  update(_time: number, delta: number) {
    const speed = (0.6 * delta) / this.cameras.main.zoom;
    const cam = this.cameras.main;
    if (this.cursors.A.isDown) cam.scrollX -= speed;
    if (this.cursors.D.isDown) cam.scrollX += speed;
    if (this.cursors.W.isDown) cam.scrollY -= speed;
    if (this.cursors.S.isDown) cam.scrollY += speed;
  }
}
