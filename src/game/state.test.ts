import { describe, expect, it } from 'vitest';
import { buyDesk, buyPart, buyPc, deskCost, newGame, offlineEarnings, totalHash } from './state';

describe('economia', () => {
  it('começa com 1 mesa, 1 PC, hash 1', () => {
    const s = newGame();
    expect(s.desks[0].owned).toBe(true);
    expect(totalHash(s)).toBe(1);
  });
  it('comprar mesa e PC aumenta o hash', () => {
    const s = newGame();
    s.coins = 1000;
    expect(buyDesk(s, 1)).toBe(true);
    expect(buyPc(s, 1)).toBe(true);
    expect(totalHash(s)).toBe(2);
  });
  it('sem moedas não compra', () => {
    const s = newGame();
    expect(buyDesk(s, 1)).toBe(false);
  });
  it('peça aumenta hash e custo escala', () => {
    const s = newGame();
    s.coins = 10000;
    const before = deskCost(s);
    buyDesk(s, 1);
    expect(deskCost(s)).toBeGreaterThan(before);
    buyPart(s, 0, 'gpu');
    expect(totalHash(s)).toBe(3);
  });
  it('offline tem teto de 8h', () => {
    const s = newGame(0);
    expect(offlineEarnings(s, 100 * 3600 * 1000)).toBe(8 * 3600);
  });
});
