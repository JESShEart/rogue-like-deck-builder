import BattleBuilder from './BattleBuilder';
import BattleHistoryService from './BattleHistoryService';
import {BattleService} from './BattleService';
import BattleTesterService from './BattleTesterService';
import IBattle, {Phase} from './IBattle';
import IBattleHistory from './IBattleHistory';
import {CharacterType} from './ICharacter';
import {EffectType} from './IEffect';
import {InitialHistory} from './IHistory';
import {POTION_ENERGY, potionHealAmount} from './Potion';

/** A hurt hero on their turn with one potion on the belt: hero 1, enemy 2. */
const hurt = (health = 40, potions = 1): IBattle => BattleBuilder.initial()
  .withHero({characterType: CharacterType.HERO, name: 'Hero', health, maxHealth: 80})
  .withEnemy({characterType: CharacterType.ENEMY, name: 'Enemy', health: 20, maxHealth: 20})
  .withMana(3, 3)
  .withPhase(Phase.PLAYER_ACTION)
  .withPotions(potions)
  .build();

const withHistory = (battle: IBattle): IBattleHistory => ({battle, history: new InitialHistory(battle)});

/** Plays out everything queued. */
const settle = (state: IBattleHistory): IBattleHistory => {
  while (state.battle.activeEffect || state.battle.effectQueue.length) { state = BattleHistoryService.run(state); }
  return state;
};

describe('health potions', () => {
  it('heal a quarter of max health for one energy, as one action of the hero\'s', () => {
    const battle = hurt();
    const drinking = BattleService.drinkPotion(battle);
    expect(drinking.potions).toBe(0);
    expect(drinking.mana).toBe(3 - POTION_ENERGY);
    expect(drinking.cardsPlayed).toBe(battle.cardsPlayed);
    expect(drinking.effectQueue).toEqual([{
      amount: potionHealAmount(80), effectType: EffectType.HEAL_TARGET, sourceId: 1, startsAction: true, targetId: 1,
    }]);
    const drunk = settle(BattleHistoryService.drinkPotion(withHistory(battle)));
    expect(drunk.battle.characterMap[1].health).toBe(40 + 20);
  });

  it('never heal past max health', () => {
    const drunk = settle(BattleHistoryService.drinkPotion(withHistory(hurt(75))));
    expect(drunk.battle.characterMap[1].health).toBe(80);
  });

  it('can\'t be drunk without one, without the energy, at full health, outside the hero\'s turn, or mid effect', () => {
    expect(BattleTesterService.canDrinkPotion(hurt())).toBe(true);
    expect(BattleTesterService.canDrinkPotion(hurt(40, 0))).toBe(false);
    expect(BattleTesterService.canDrinkPotion({...hurt(), potions: undefined})).toBe(false);
    expect(BattleTesterService.canDrinkPotion({...hurt(), mana: POTION_ENERGY - 1})).toBe(false);
    expect(BattleTesterService.canDrinkPotion(hurt(80))).toBe(false);
    expect(BattleTesterService.canDrinkPotion({...hurt(), phase: Phase.ENEMY_ACTION})).toBe(false);
    const busy = BattleService.drinkPotion(hurt(40, 2));
    expect(BattleTesterService.canDrinkPotion(busy)).toBe(false);
    [hurt(40, 0), hurt(80), {...hurt(), phase: Phase.ENEMY_ACTION}].forEach((battle) => {
      const state = withHistory(battle);
      expect(BattleHistoryService.drinkPotion(state)).toBe(state);
    });
    expect(BattleService.drinkPotion({...hurt(), mana: 0})).toEqual({...hurt(), mana: 0});
  });
});
