// Estado e economia do jogo (lógica pura, testável)
export interface PcState {
  parts: Record<PartId, number>; // nível de cada peça
}
export interface DeskState {
  owned: boolean;
  pc: PcState | null;
}
export interface GameState {
  coins: number;
  desks: DeskState[]; // 12 slots (3 fileiras x 4)
  lastSeen: number;
}

export type PartId = 'gpu' | 'cpu' | 'ram' | 'fonte' | 'refrigeracao';
export const PARTS: { id: PartId; nome: string; baseCost: number; hash: number }[] = [
  { id: 'gpu', nome: 'GPU', baseCost: 50, hash: 2 },
  { id: 'cpu', nome: 'CPU', baseCost: 40, hash: 1 },
  { id: 'ram', nome: 'RAM', baseCost: 30, hash: 1 },
  { id: 'fonte', nome: 'Fonte', baseCost: 25, hash: 0.5 },
  { id: 'refrigeracao', nome: 'Refrigeração', baseCost: 35, hash: 0.5 },
];

export const DESK_BASE_COST = 100;
export const PC_COST = 150;
export const SLOTS = 12;

export function newGame(now = Date.now()): GameState {
  const desks: DeskState[] = Array.from({ length: SLOTS }, () => ({ owned: false, pc: null }));
  desks[0] = { owned: true, pc: { parts: { gpu: 0, cpu: 0, ram: 0, fonte: 0, refrigeracao: 0 } } };
  return { coins: 0, desks, lastSeen: now };
}

export function deskCost(state: GameState): number {
  const owned = state.desks.filter((d) => d.owned).length;
  return Math.round(DESK_BASE_COST * Math.pow(1.6, owned - 1));
}

export function partCost(part: (typeof PARTS)[number], level: number): number {
  return Math.round(part.baseCost * Math.pow(1.55, level));
}

/** Hash total (moedas/segundo): cada PC rende 1 base + peças. */
export function totalHash(state: GameState): number {
  let total = 0;
  for (const desk of state.desks) {
    if (!desk.pc) continue;
    total += 1;
    for (const part of PARTS) total += part.hash * desk.pc.parts[part.id];
  }
  return total;
}

export function buyDesk(state: GameState, index: number): boolean {
  const desk = state.desks[index];
  if (!desk || desk.owned) return false;
  const cost = deskCost(state);
  if (state.coins < cost) return false;
  state.coins -= cost;
  desk.owned = true;
  return true;
}

export function buyPc(state: GameState, index: number): boolean {
  const desk = state.desks[index];
  if (!desk || !desk.owned || desk.pc) return false;
  if (state.coins < PC_COST) return false;
  state.coins -= PC_COST;
  desk.pc = { parts: { gpu: 0, cpu: 0, ram: 0, fonte: 0, refrigeracao: 0 } };
  return true;
}

export function buyPart(state: GameState, deskIndex: number, partId: PartId): boolean {
  const desk = state.desks[deskIndex];
  const part = PARTS.find((p) => p.id === partId);
  if (!desk?.pc || !part) return false;
  const cost = partCost(part, desk.pc.parts[partId]);
  if (state.coins < cost) return false;
  state.coins -= cost;
  desk.pc.parts[partId] += 1;
  return true;
}

/** Ganhos offline: hash * segundos fora, teto de 8h. */
export function offlineEarnings(state: GameState, now = Date.now()): number {
  const seconds = Math.min((now - state.lastSeen) / 1000, 8 * 3600);
  if (seconds <= 0) return 0;
  return Math.floor(totalHash(state) * seconds);
}

const SAVE_KEY = 'pc-miner-idle-save';
export function save(state: GameState) {
  state.lastSeen = Date.now();
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}
export function load(): GameState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return newGame();
    const state = JSON.parse(raw) as GameState;
    if (!Array.isArray(state.desks) || state.desks.length !== SLOTS) return newGame();
    state.coins += offlineEarnings(state);
    state.lastSeen = Date.now();
    return state;
  } catch {
    return newGame();
  }
}
