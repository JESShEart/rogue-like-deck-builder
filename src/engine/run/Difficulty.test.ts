import {EffectType, ISummonEffect} from '../battle/IEffect';
import {StatusType} from '../battle/IStatus';
import {
  BOSS_ENCOUNTERS, BOUNTY_ENCOUNTERS, EASY_ENCOUNTERS, ELITE_ENCOUNTERS, NORMAL_ENCOUNTERS,
} from '../data/Encounters';
import {bogWitch, mireTroll, overlord, raider} from '../data/Enemies';
import {DIFFICULTY_TIERS, difficultyTier, scaleEnemy} from './Difficulty';

const damages = (enemy = raider) => enemy.intents!.flatMap((intent) => intent.effectList)
  .filter((effect) => effect.effectType === EffectType.DAMAGE_TARGET).map((effect) => effect.amount);

describe('difficulty', () => {
  it('starts at the base numbers and only gets harder, one tier per bounty cleared', () => {
    expect(DIFFICULTY_TIERS[0]).toEqual({health: 1, damage: 1});
    DIFFICULTY_TIERS.slice(1).forEach((tier, i) => {
      expect(tier.health).toBeGreaterThan(DIFFICULTY_TIERS[i].health);
      expect(tier.damage).toBeGreaterThan(DIFFICULTY_TIERS[i].damage);
    });
    expect([0, 1, 2].map(difficultyTier)).toEqual([0, 1, 2]);
    expect(difficultyTier(9)).toBe(DIFFICULTY_TIERS.length - 1);
  });

  it('leaves enemies as they are at the first tier', () => {
    [...EASY_ENCOUNTERS, ...NORMAL_ENCOUNTERS, ...BOUNTY_ENCOUNTERS, ...ELITE_ENCOUNTERS, ...BOSS_ENCOUNTERS]
      .flatMap((encounter) => encounter.enemies)
      .forEach((enemy) => expect(scaleEnemy(enemy, DIFFICULTY_TIERS[0])).toBe(enemy));
  });

  it('raises health and attack damage, rounded, and nothing else', () => {
    const tier = {health: 1.4, damage: 1.3};
    const tough = scaleEnemy(raider, tier);
    expect(tough.health).toBe(34);
    expect(tough.maxHealth).toBe(34);
    expect(damages(tough)).toEqual([8, 4]);
    // block stays the same
    expect(tough.intents![1].effectList[1]).toEqual(raider.intents![1].effectList[1]);
    expect(tough.name).toBe(raider.name);

    const witch = scaleEnemy(bogWitch, tier);
    expect(witch.intents!.map((intent) => intent.effectList.filter((e) => e.effectType !== EffectType.DAMAGE_TARGET)))
      .toEqual(bogWitch.intents!.map((intent) => intent.effectList.filter((e) => e.effectType !== EffectType.DAMAGE_TARGET)));
    expect(scaleEnemy(mireTroll, tier).statuses).toEqual({[StatusType.REGENERATE]: 6});
  });

  it('scales the enemies a boss summons too', () => {
    const tier = DIFFICULTY_TIERS[2];
    const summon = scaleEnemy(overlord, tier).intents![0].effectList[0] as ISummonEffect;
    const base = overlord.intents![0].effectList[0] as ISummonEffect;
    expect(summon.enemy.maxHealth).toBe(Math.round(base.enemy.maxHealth * tier.health));
    expect(damages(summon.enemy)).toEqual(damages(base.enemy).map((amount) => Math.round(amount * tier.damage)));
  });
});
