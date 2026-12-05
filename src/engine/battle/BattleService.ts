import EffectService from './EffectService';
import IBattle, {BattleOutcome, Phase} from './IBattle';
import {CardType, ICard} from './ICard';
import {CharacterType, IdentifiedCharacter, IdentifiedEnemy} from './ICharacter';
import {EffectType, IEffect, IUnTargetedEffect} from './IEffect';
import {shuffled} from './Random';
import StatusService from './StatusService';

export const HAND_SIZE = 5;

export class BattleService {

  /** Shuffles the starting deck and gets the battle ready for its first upkeep. */
  public static startBattle(battle: IBattle): IBattle {
    const [deck, seed] = shuffled([...battle.deck, ...battle.discardPile, ...battle.hand], battle.seed);
    return {
      ...battle,
      deck,
      discardPile: [],
      hand: [],
      mana: battle.maxMana,
      phase: Phase.UPKEEP,
      seed,
      turn: 1,
    };
  }

  /** Draws from the top of the deck, shuffling the discard pile in when the deck runs out. */
  public static draw(battle: IBattle, quantity: number = 1): IBattle {
    for (let i = 0; i < quantity; i++) {
      if (!battle.deck.length) {
        battle = BattleService.shuffle(battle);
      }
      if (!battle.deck.length) { break; }
      battle = {
        ...battle,
        deck: battle.deck.slice(1),
        hand: [battle.deck[0], ...battle.hand],
      };
    }
    return battle;
  }

  /** Shuffles the discard pile into the deck. */
  public static shuffle(battle: IBattle): IBattle {
    const [deck, seed] = shuffled([...battle.deck, ...battle.discardPile], battle.seed);
    return {
      ...battle,
      deck,
      discardPile: [],
      seed,
    };
  }

  public static playCard(battle: IBattle, cardId: number, targetId?: number): IBattle {
    const card = battle.cardMap[cardId];
    if (battle.mana < card.cost) {
      // TODO fire an event to show a 'not enough mana' message
      return battle;
    }
    const effectToQueueList = BattleService.prepCardEffects(card, battle.hero, targetId);
    const effectQueue = [...battle.effectQueue, ...effectToQueueList];
    const hand = battle.hand.filter((id) => id !== cardId);
    const discardPile = [...battle.discardPile, cardId];
    const mana = battle.mana - card.cost;
    return {
      ...battle,
      discardPile,
      effectQueue,
      hand,
      mana,
    };
  }

  /**
   * Starts the next queued effect. Effects from a character who has died since they
   * were queued (such as an enemy killed by its own poison before its move) are
   * dropped: the dead never act, not even for a no-op animation.
   */
  public static activateNextEffect(battle: IBattle): IBattle {
    const queue = battle.effectQueue.filter((effect) => !BattleService.sourceIsDead(battle, effect));
    const activeEffect = queue[0];
    const effectQueue = queue.slice(1);
    const effectActive = {
      ...battle,
      activeEffect,
      effectQueue,
    };
    return EffectService.activate(effectActive);
  }

  public static completeActiveEffect(battle: IBattle): IBattle {
    if (!battle.activeEffect) { return battle; }
    const effectLog = [...battle.effectLog, battle.activeEffect];
    const activeEffect = undefined;
    // once the battle is decided, nothing left in the queue matters
    const effectQueue = battle.outcome ? [] : battle.effectQueue;
    return {
      ...battle,
      activeEffect,
      effectLog,
      effectQueue,
    };
  }

  /** Works out whether the battle has been won or lost. */
  public static checkOutcome(battle: IBattle): IBattle {
    if (battle.outcome) { return battle; }
    let outcome: BattleOutcome | undefined;
    if (battle.characterMap[battle.hero].health <= 0) {
      outcome = BattleOutcome.LOST;
    } else if (battle.enemyList.every((id) => battle.characterMap[id].health <= 0)) {
      outcome = BattleOutcome.WON;
    }
    return outcome ? {...battle, outcome} : battle;
  }

  public static isAlive(character?: IdentifiedCharacter): boolean {
    return !!character && character.health > 0;
  }

  /** Whether the effect came from a character who is no longer alive. */
  public static sourceIsDead(battle: IBattle, effect: IEffect): boolean {
    const sourceId = 'sourceId' in effect ? effect.sourceId : undefined;
    return sourceId !== undefined && !BattleService.isAlive(battle.characterMap[sourceId]);
  }

  /** Living enemies, in the order they appear. */
  public static livingEnemies(battle: IBattle): IdentifiedEnemy[] {
    return battle.enemyList
      .map((id) => battle.characterMap[id])
      .filter((c): c is IdentifiedEnemy => c.characterType === CharacterType.ENEMY && c.health > 0);
  }

  public static endTurn(battle: IBattle): IBattle {
    if (battle.phase !== Phase.PLAYER_ACTION || battle.outcome) { return battle; }
    const discardPile = [...battle.discardPile, ...battle.hand];
    const hand = [];
    battle = {
      ...battle,
      discardPile,
      hand,
    };
    return this.advanceNonPlayerPhase(battle);
  }

  public static advanceNonPlayerPhase(battle: IBattle): IBattle {
    if (battle.outcome) { return battle; }
    switch (battle.phase) {
      case Phase.UPKEEP:
        return this.selectEnemyAction(battle);
      case Phase.ENEMY_CHOOSE_ACTION:
        return this.doDrawStep(battle);
      case Phase.DRAW:
        return this.beginPlayerAction(battle);
      case Phase.PLAYER_ACTION:
        return this.queueEnemyActions(battle);
      case Phase.ENEMY_ACTION:
        return this.doUpkeep(battle);
      default:
        return battle;
    }
  }

  private static doUpkeep(battle: IBattle): IBattle {
    const phase = Phase.UPKEEP;
    // TODO stuff like, tick buffs and expire any that have timed out
    const mana = battle.maxMana; // TODO possibly factor in any buffs/de-buffs for this
    const turn = battle.turn + 1;
    // the enemies' turn is over: their Weak and Vulnerable count down
    battle = StatusService.tickDurations(battle, battle.enemyList);
    // the hero's block lasts through the enemies' turn, then wears off
    battle = BattleService.clearBlock(battle, [battle.hero]);
    // poison hurts at the start of the hero's turn
    battle = StatusService.tickPoison(battle, [battle.hero]);
    return {
      ...battle,
      mana,
      phase,
      turn,
    };
  }

  /** Each living enemy picks its next move, in order, repeating once it runs out. */
  private static selectEnemyAction(battle: IBattle): IBattle {
    const phase = Phase.ENEMY_CHOOSE_ACTION;
    const characterMap = {...battle.characterMap};
    BattleService.livingEnemies(battle).forEach((enemy) => {
      const intents = enemy.intents || [];
      const intent = intents.length ? intents[(battle.turn - 1) % intents.length] : undefined;
      characterMap[enemy.id] = {...enemy, intent};
    });
    return {
      ...battle,
      characterMap,
      phase,
    };
  }

  private static doDrawStep(battle: IBattle): IBattle {
    const phase = Phase.DRAW;
    const drawCard: IUnTargetedEffect = {effectType: EffectType.DRAW_EFFECT};
    const available = battle.deck.length + battle.discardPile.length;
    const effectQueue = Array.from({length: Math.min(HAND_SIZE, available)}, () => drawCard);
    return {
      ...battle,
      effectQueue,
      phase,
    };
  }

  /**
   * The hero's turn is over, so the hero's Weak and Vulnerable count down. Enemies
   * lose last turn's block, take their poison, then carry out the moves they
   * showed the player.
   */
  private static queueEnemyActions(battle: IBattle): IBattle {
    const phase = Phase.ENEMY_ACTION;
    battle = StatusService.tickDurations(battle, [battle.hero]);
    battle = BattleService.clearBlock(battle, battle.enemyList);
    battle = StatusService.tickPoison(battle, battle.enemyList);
    const enemyEffects = BattleService.livingEnemies(battle).flatMap((enemy) =>
      BattleService.markActionStart((enemy.intent ? enemy.intent.effectList : []).map((effect): IEffect => ({
        ...effect,
        sourceId: enemy.id,
        targetId: BattleService.hitsHero(effect) ? battle.hero : enemy.id,
      }))),
    );
    const effectQueue = [...battle.effectQueue, ...enemyEffects];
    return {
      ...battle,
      effectQueue,
      phase,
    };
  }

  private static beginPlayerAction(battle: IBattle): IBattle {
    const phase = Phase.PLAYER_ACTION;
    return {
      ...battle,
      phase,
    };
  }

  /** Enemy attacks and statuses go to the hero; their block and heals are for themselves. */
  private static hitsHero(effect: IEffect): boolean {
    return effect.effectType === EffectType.DAMAGE_TARGET || effect.effectType === EffectType.APPLY_STATUS;
  }

  private static clearBlock(battle: IBattle, ids: number[]): IBattle {
    const characterMap = {...battle.characterMap};
    ids.forEach((id) => {
      if (characterMap[id] && characterMap[id].block) {
        characterMap[id] = {...characterMap[id], block: 0};
      }
    });
    return {...battle, characterMap};
  }

  /**
   * Fills in targets. Block always goes to the hero who played the card. Other
   * effects of a targeted card hit the chosen target; on an untargeted card they
   * apply to the hero.
   */
  /** Flags the first effect of one action (a card or an enemy move). */
  private static markActionStart(effects: IEffect[]): IEffect[] {
    return effects.map((effect, i) => (i === 0 ? {...effect, startsAction: true} : effect));
  }

  private static prepCardEffects(card: ICard, heroId: number, targetId?: number): IEffect[] {
    return BattleService.markActionStart(BattleService.prepCardTargets(card, heroId, targetId));
  }

  private static prepCardTargets(card: ICard, heroId: number, targetId?: number): IEffect[] {
    return card.effectList.map((effect) => {
      if (effect.effectType === EffectType.BLOCK_TARGET) {
        return {...effect, sourceId: heroId, targetId: heroId};
      }
      if (card.cardType === CardType.TARGETED) {
        return 'amount' in effect ? {...effect, sourceId: heroId, targetId} : {...effect, targetId};
      }
      if ('amount' in effect) {
        return {...effect, sourceId: heroId, targetId: heroId};
      }
      return effect;
    });
  }
}
