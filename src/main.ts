import Phaser from 'phaser';
import './style.css';
import { RoomScene } from './scenes/RoomScene';
import { renderHud } from './ui/hud';

renderHud();

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#0b1023',
  scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
  pixelArt: true,
  scene: [RoomScene],
});
