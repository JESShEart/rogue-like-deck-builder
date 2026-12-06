import {brute, cogwisp, hexer, overlord, raider, stinger, warlord} from '../engine/data/Enemies';
import {ENEMY_ART, enemyArt, enemyArtId, enemyFit, enemyFlies, enemyIsLarge} from './enemyArt';

describe('enemy art', () => {
  it('finds art by the enemy name, ignoring the number a repeat gets', () => {
    expect(enemyArtId('Raider')).toBe('raider');
    expect(enemyArtId('Cogwisp 2')).toBe('cogwisp');
    expect(enemyArt('Raider 1')).toBe(ENEMY_ART.raider);
  });

  it('has art for the raider and a placeholder for an enemy without any', () => {
    expect(ENEMY_ART.raider).toEqual(expect.any(String));
    expect(enemyArt('Nobody')).toEqual(expect.any(String));
    expect(enemyArt('Nobody')).not.toBe(ENEMY_ART.raider);
  });

  it('only has art files named after real enemies', () => {
    const ids = [brute, cogwisp, hexer, overlord, raider, stinger, warlord].map((e) => enemyArtId(e.name));
    Object.keys(ENEMY_ART).forEach((id) => expect(ids).toContain(id));
  });

  it('knows which enemies fly', () => {
    expect(enemyFlies('Stinger 2')).toBe(true);
    expect(enemyFlies('Brute')).toBe(false);
  });

  it('draws the elite and the boss larger', () => {
    expect(enemyIsLarge('Warlord')).toBe(true);
    expect(enemyIsLarge('Overlord')).toBe(true);
    expect(enemyIsLarge('Raider')).toBe(false);
  });

  it('tunes the size and shadow of art that needs it, and leaves the rest alone', () => {
    expect(enemyFit('Raider 2')).toEqual({scale: 0.8, shadowX: 55, shadowWidth: 1});
    expect(enemyFit('Hexer')).toEqual({scale: 1, shadowX: 0, shadowWidth: 1});
    expect(enemyFit('Warlord').scale).toBe(1.3);
    expect(enemyFit('Overlord').scale).toBe(1.3);
  });
});
