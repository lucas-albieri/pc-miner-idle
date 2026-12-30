import Phaser from 'phaser';
import { DESK, PC_RETRO, MONITOR_CHART, LIVING } from '../assets/assets';
import {
  GameState, PARTS, PC_COST, PartId, buyDesk, buyPart, buyPc, deskCost, load, partCost, save, totalHash,
} from '../game/state';

// Sala principal: fileiras de mesas, área de estar à esquerda, câmera WASD/arrastar.
// Clique num slot compra a mesa; clique na mesa compra o PC; clique no PC abre as peças.
const ROOM_ORIGIN_X = 1200;
const ROOM_ORIGIN_Y = 30;
const ROOM_WIDTH = 24;
const ROOM_DEPTH = 20;
const ISO_X = 64;
const ISO_Y = 45;
const WALL_HEIGHT = 760;
const LIVING_WIDTH = 280;
const DESK_WIDTH = 132;
const MONITOR_WIDTH = 80;
const PC_WIDTH = 70;

type Point = { x: number; y: number };

function fillPolygon(graphics: Phaser.GameObjects.Graphics, points: Point[], color: number, alpha = 1) {
  graphics.fillStyle(color, alpha);
  graphics.beginPath();
  graphics.moveTo(points[0].x, points[0].y);
  points.slice(1).forEach(({ x, y }) => graphics.lineTo(x, y));
  graphics.closePath();
  graphics.fillPath();
}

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
    this.load.image('living', LIVING);
    this.load.spritesheet('pc-retro', PC_RETRO, { frameWidth: 285, frameHeight: 489 });
    this.load.spritesheet('monitor-chart', MONITOR_CHART, { frameWidth: 285, frameHeight: 362 });
  }

  create() {
    this.drawRoom();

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

    const livingPosition = this.isoPoint(4, 3.5);
    const living = this.add.image(livingPosition.x, livingPosition.y, 'living');
    living.setDisplaySize(LIVING_WIDTH, LIVING_WIDTH * (508 / 640));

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
            .text(x + 36, y - 160, `+${gain}`, { fontSize: '16px', color: '#facc15' })
            .setOrigin(0.5);
          this.tweens.add({ targets: label, y: label.y - 50, alpha: 0, duration: 900, onComplete: () => label.destroy() });
        });
      },
    });

    this.fitCamera();
    this.scale.on('resize', () => this.fitCamera());
    const cam = this.cameras.main;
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
    return this.isoPoint(6 + col * 2.4, 2 + row * 2.4);
  }

  private isoPoint(u: number, v: number): Point {
    return {
      x: ROOM_ORIGIN_X + (u - v) * ISO_X,
      y: ROOM_ORIGIN_Y + (u + v) * ISO_Y,
    };
  }

  private drawRoom() {
    const floor = this.add.graphics();
    const plankColors = [0x93633f, 0x9a6a45, 0x8c5c39, 0x966541];

    for (let strip = 0; strip < ROOM_DEPTH * 2; strip += 1) {
      const v = strip / 2;
      const nextV = v + 0.5;
      fillPolygon(floor, [
        this.isoPoint(0, v),
        this.isoPoint(ROOM_WIDTH, v),
        this.isoPoint(ROOM_WIDTH, nextV),
        this.isoPoint(0, nextV),
      ], plankColors[strip % plankColors.length]);

      floor.lineStyle(2, 0x67452e, 0.8);
      const seamStart = this.isoPoint(0, v);
      const seamEnd = this.isoPoint(ROOM_WIDTH, v);
      floor.lineBetween(seamStart.x, seamStart.y, seamEnd.x, seamEnd.y);

      floor.lineStyle(1, 0x583a29, 0.72);
      const jointOffset = strip % 2 === 0 ? 1 : 2;
      for (let u = jointOffset; u < ROOM_WIDTH; u += 3) {
        const jointStart = this.isoPoint(u, v);
        const jointEnd = this.isoPoint(u, nextV);
        floor.lineBetween(jointStart.x, jointStart.y, jointEnd.x, jointEnd.y);
      }

      floor.lineStyle(1, 0xc28c59, 0.25);
      for (let u = 0.7; u < ROOM_WIDTH - 0.6; u += 3.5) {
        const grainStart = this.isoPoint(u, v + 0.25);
        const grainEnd = this.isoPoint(u + 1.1, v + 0.25);
        floor.lineBetween(grainStart.x, grainStart.y, grainEnd.x, grainEnd.y);
      }
    }

    const corners = [
      this.isoPoint(0, 0),
      this.isoPoint(ROOM_WIDTH, 0),
      this.isoPoint(ROOM_WIDTH, ROOM_DEPTH),
      this.isoPoint(0, ROOM_DEPTH),
    ];
    floor.lineStyle(8, 0x543823, 1);
    corners.forEach((point, index) => {
      const next = corners[(index + 1) % corners.length];
      floor.lineBetween(point.x, point.y, next.x, next.y);
    });

    const walls = this.add.graphics();
    this.drawWall(walls, corners[0], corners[1], 0x8a806e);
    this.drawWall(walls, corners[0], corners[3], 0x777262);
  }

  private drawWall(graphics: Phaser.GameObjects.Graphics, start: Point, end: Point, color: number) {
    const topStart = { x: start.x, y: start.y - WALL_HEIGHT };
    const topEnd = { x: end.x, y: end.y - WALL_HEIGHT };
    fillPolygon(graphics, [start, end, topEnd, topStart], color);

    graphics.lineStyle(2, 0x544d42, 0.32);
    for (const height of [0.28, 0.58, 0.82]) {
      const offset = WALL_HEIGHT * height;
      graphics.lineBetween(start.x, start.y - offset, end.x, end.y - offset);
    }

    graphics.lineStyle(2, 0x4f493e, 0.45);
    for (let t = 0.12; t < 0.96; t += 0.12) {
      const x = start.x + (end.x - start.x) * t;
      const y = start.y + (end.y - start.y) * t;
      graphics.lineBetween(x, y, x, y - WALL_HEIGHT);
    }

    graphics.lineStyle(13, 0x5b3925, 1);
    graphics.lineBetween(start.x, start.y, end.x, end.y);
    graphics.lineStyle(4, 0xb17b49, 1);
    graphics.lineBetween(start.x, start.y - 7, end.x, end.y - 7);
    graphics.lineStyle(5, 0xb7a27e, 1);
    graphics.lineBetween(topStart.x, topStart.y, topEnd.x, topEnd.y);
  }

  private fitCamera() {
    const cam = this.cameras.main;
    const minX = ROOM_ORIGIN_X - ROOM_DEPTH * ISO_X - 250;
    const minY = ROOM_ORIGIN_Y - WALL_HEIGHT - 250;
    const maxX = ROOM_ORIGIN_X + ROOM_WIDTH * ISO_X + 250;
    const maxY = ROOM_ORIGIN_Y + (ROOM_WIDTH + ROOM_DEPTH) * ISO_Y + 250;
    cam.setBounds(minX, minY, maxX - minX, maxY - minY);
    cam.setZoom(Math.min(0.52, cam.width / 1235, cam.height / 1008));
    cam.centerOn(1539, 500);
  }

  private renderDesks() {
    this.deskLayer.removeAll(true);
    this.state.desks.forEach((desk, i) => {
      const { x, y } = this.deskPos(i);
      const zone = this.add.zone(x, y, 135, 84).setInteractive({ useHandCursor: true });
      zone.on('pointerup', (p: Phaser.Input.Pointer) => {
        if (p.getDuration() > 400) return;
        this.onDeskClick(i);
      });
      this.deskLayer.add(zone);

      const shadow = this.add.graphics();
      shadow.fillStyle(0x000000, 0.18);
      shadow.fillEllipse(x, y + 34, 128, 22);
      const deskImg = this.add.image(x, y, 'desk');
      deskImg.setDisplaySize(DESK_WIDTH, DESK_WIDTH * (281 / 520));
      this.deskLayer.add([shadow, deskImg]);

      if (!desk.owned) {
        const label = this.add
          .text(x, y + 6, `${deskCost(this.state)}`, {
            fontSize: '16px',
            color: '#ffffff',
            backgroundColor: '#1b2340',
          })
          .setOrigin(0.5).setPadding(4, 2, 4, 2).setAlpha(0.9);
        this.deskLayer.add(label);
        return;
      }

      if (!desk.pc) {
        const label = this.add
          .text(x, y - 16, `+ PC ${PC_COST}`, { fontSize: '16px', color: '#facc15' })
          .setOrigin(0.5);
        this.deskLayer.add(label);
        return;
      }

      const monitor = this.add.sprite(x - 34, y - 18, 'monitor-chart').setOrigin(0.5, 1);
      monitor.setDisplaySize(MONITOR_WIDTH, MONITOR_WIDTH * (362 / 285));
      monitor.play('monitor-chart-anim');
      const pc = this.add.sprite(x + 36, y - 18, 'pc-retro').setOrigin(0.5, 1);
      pc.setDisplaySize(PC_WIDTH, PC_WIDTH * (489 / 285));
      pc.play('pc-retro-blink');
      const level = Object.values(desk.pc.parts).reduce((a, b) => a + b, 0);
      const badge = this.add
        .text(x + 36, y - 164, `Lv ${level}`, { fontSize: '14px', color: '#ffffff', backgroundColor: '#1b2340' })
        .setOrigin(0.5).setPadding(4, 2, 4, 2);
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
    if (coins) coins.textContent = `${Math.floor(this.state.coins)}`;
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
