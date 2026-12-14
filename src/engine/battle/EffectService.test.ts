import BattleBuilder from './BattleBuilder';
import EffectService from './EffectService';
import IBattle from './IBattle';
import {CharacterType} from './ICharacter';
import {EffectType} from './IEffect';

const baseBattle: IBattle = BattleBuilder.initial()
  .withHero({characterType: CharacterType.HERO, name: 'hero', health: 100, maxHealth: 100})
  .withEnemy({characterType: CharacterType.ENEMY, name: 'enemy', health: 100, maxHealth: 100})
  .build();

const HERO = baseBattle.hero;
const ENEMY = baseBattle.enemyList[0];

test('damage enemy', () => {
  const testBattle = {
    ...baseBattle,
    activeEffect: {
      amount: 90,
      effectType: EffectType.DAMAGE_TARGET as const,
      targetId: ENEMY,
    },
  };
  const result = EffectService.activate(testBattle);
  expect(result.characterMap[ENEMY].health).toBe(10);
});

test('damage hero', () => {
  const testBattle = {
    ...baseBattle,
    activeEffect: {
      amount: 90,
      effectType: EffectType.DAMAGE_TARGET as const,
      targetId: HERO,
    },
  };

  const result = EffectService.activate(testBattle);
  expect(result.characterMap[HERO].health).toBe(10);
});

test('heal enemy', () => {
  const testBattle = {
    ...baseBattle,
    activeEffect: {
      amount: 80,
      effectType: EffectType.HEAL_TARGET as const,
      targetId: ENEMY,
    },
    characterMap: {
      ...baseBattle.characterMap,
      [ENEMY]: {...baseBattle.characterMap[ENEMY], health: 10},
    },
  };

  const result = EffectService.activate(testBattle);
  expect(result.characterMap[result.enemyList[0]].health).toBe(90);
});

test('heal hero', () => {
  const testBattle = {
    ...baseBattle,
    activeEffect: {
      amount: 80,
      effectType: EffectType.HEAL_TARGET as const,
      targetId: HERO,
    },
    characterMap: {
      ...baseBattle.characterMap,
      [HERO]: {...baseBattle.characterMap[HERO], health: 10},
    },
  };

  const result = EffectService.activate(testBattle);
  expect(result.characterMap[HERO].health).toBe(90);
});

test('over heal hero', () => {
  const testBattle = {
    ...baseBattle,
    activeEffect: {
      amount: 100,
      effectType: EffectType.HEAL_TARGET as const,
      targetId: HERO,
    },
    characterMap: {
      ...baseBattle.characterMap,
      [HERO]: {...baseBattle.characterMap[HERO], health: 10},
    },
  };

  const result = EffectService.activate(testBattle);
  expect(result.characterMap[HERO].health).toBe(100);
});

test('a killing blow records its full damage past block, overkill included', () => {
  const testBattle = {
    ...baseBattle,
    activeEffect: {amount: 30, effectType: EffectType.DAMAGE_TARGET as const, targetId: ENEMY},
    characterMap: {...baseBattle.characterMap, [ENEMY]: {...baseBattle.characterMap[ENEMY], health: 10, block: 5}},
  };
  const result = EffectService.activate(testBattle);
  expect(result.activeEffect).toMatchObject({blocked: 5, dealt: 10, uncapped: 25});
});

test('a heal records its full amount, overheal included', () => {
  const testBattle = {
    ...baseBattle,
    activeEffect: {amount: 12, effectType: EffectType.HEAL_TARGET as const, targetId: HERO},
    characterMap: {...baseBattle.characterMap, [HERO]: {...baseBattle.characterMap[HERO], health: 95}},
  };
  const result = EffectService.activate(testBattle);
  expect(result.characterMap[HERO].health).toBe(100);
  expect(result.activeEffect).toMatchObject({dealt: 5, uncapped: 12});
});
