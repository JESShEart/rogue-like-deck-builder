import {
  chainLightning, delayedBlast, quake, flurry, foresight, quickJab, shieldSlam,
} from '../data/Cards';
import BattleBuilder from './BattleBuilder';
import {BattleService} from './BattleService';
import IBattle, {Phase} from './IBattle';
import {ICard} from './ICard';
import {CharacterType, IEnemyIntent} from './ICharacter';
import {EffectType} from './IEffect';
import {StatusType} from './IStatus';
import StatusService from './StatusService';

const slash: IEnemyIntent = {name: 'Slash', effectList: [{amount: 1, effectType: EffectType.DAMAGE_TARGET}]};
const guard: IEnemyIntent = {name: 'Guard', effectList: [{amount: 3, effectType: EffectType.BLOCK_TARGET}]};

// hero 1, enemies 2 and 3
const base: IBattle = BattleBuilder.initial()
  .withHero({characterType: CharacterType.HERO, name: 'Hero', health: 50, maxHealth: 50})
  .withEnemy({characterType: CharacterType.ENEMY, name: 'A', health: 40, maxHealth: 40, intents: [slash, guard]})
  .withEnemy({characterType: CharacterType.ENEMY, name: 'B', health: 40, maxHealth: 40, intents: [guard]})
  .withMana(9, 9)
  .build();
const [A, B] = base.enemyList;

const resolve = (battle: IBattle): IBattle => {
  while (battle.activeEffect || battle.effectQueue.length) {
    battle = BattleService.completeActiveEffect(battle);
    if (battle.effectQueue.length) { battle = BattleService.activateNextEffect(battle); }
  }
  return battle;
};

/** A battle on the player's turn with these cards in hand. */
const withHand = (...cards: ICard[]): IBattle => {
  let builder = BattleBuilder.from(base);
  cards.forEach((card) => { builder = builder.putCardInHand(card); });
  return {...builder.build(), phase: Phase.PLAYER_ACTION, cardsPlayed: 0};
};
const play = (battle: IBattle, card: ICard, target?: number): IBattle => {
  const id = battle.hand.find((h) => battle.cardMap[h].name === card.name)!;
  return resolve(BattleService.playCard(battle, id, target));
};
const health = (battle: IBattle, id: number) => battle.characterMap[id].health;

describe('class card mechanics', () => {
  it('Shield Slam hits as hard as the hero\'s block', () => {
    let battle = withHand(shieldSlam);
    battle = {...battle, characterMap: {...battle.characterMap, [battle.hero]: {...battle.characterMap[battle.hero], block: 11}}};
    expect(health(play(battle, shieldSlam, A), A)).toBe(29);
  });

  it('Flurry gains 2 damage for each card played before it this turn, and the count resets each turn', () => {
    let battle = withHand(quickJab, quickJab, flurry);
    battle = play(play(battle, quickJab, B), quickJab, B);
    expect(battle.cardsPlayed).toBe(2);
    expect(health(play(battle, flurry, A), A)).toBe(33);
    // the next player turn starts the count again
    let next = resolve(BattleService.endTurn(battle));
    while (next.phase !== Phase.PLAYER_ACTION) { next = resolve(BattleService.advanceNonPlayerPhase(next)); }
    expect(next.cardsPlayed).toBe(0);
  });

  it('hit-all cards hit every living enemy', () => {
    const battle = play(withHand(chainLightning), chainLightning);
    expect([health(battle, A), health(battle, B)]).toEqual([33, 33]);
    const split = play(withHand(quake), quake);
    expect([health(split, A), health(split, B)]).toEqual([30, 30]);
    expect(StatusService.amount(split.characterMap[B], StatusType.VULNERABLE)).toBe(2);
  });

  it('Delayed Blast lands at the start of the hero\'s next turn, then is gone', () => {
    let battle = play(withHand(delayedBlast), delayedBlast, A);
    expect(health(battle, A)).toBe(40);
    expect(StatusService.amount(battle.characterMap[A], StatusType.BLAST)).toBe(13);
    battle = resolve(BattleService.endTurn(battle));
    expect(health(battle, A)).toBe(40);
    battle = resolve(BattleService.advanceNonPlayerPhase(battle));
    expect(battle.phase).toBe(Phase.UPKEEP);
    expect(health(battle, A)).toBe(27);
    expect(StatusService.amount(battle.characterMap[A], StatusType.BLAST)).toBe(0);
  });

  it('Foresight reveals the move after the current one, for the rest of the fight', () => {
    let battle = play(withHand(foresight), foresight);
    expect(battle.foresight).toBe(true);
    // turn 1 shows Slash, so Guard is next
    expect(BattleService.nextIntent(battle, battle.characterMap[A])?.name).toBe('Guard');
    expect(BattleService.nextIntent({...battle, turn: 2}, battle.characterMap[A])?.name).toBe('Slash');
    // in upkeep the turn has moved on but the enemy has not picked its move yet
    expect(BattleService.nextIntent({...battle, phase: Phase.UPKEEP, turn: 2}, battle.characterMap[A])?.name).toBe('Guard');
    expect(BattleService.nextIntent(battle, battle.characterMap[battle.hero])).toBeUndefined();
    battle = resolve(BattleService.endTurn(battle));
    expect(battle.foresight).toBe(true);
  });
});
