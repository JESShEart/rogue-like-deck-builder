import BattleBuilder from '../battle/BattleBuilder';
import {BattleService} from '../battle/BattleService';
import IBattle, {BattleOutcome} from '../battle/IBattle';
import IBattleHistory from '../battle/IBattleHistory';
import {ICard} from '../battle/ICard';
import {CharacterType, IEnemyCharacter} from '../battle/ICharacter';
import {InitialHistory} from '../battle/IHistory';
import {nextInt, shuffled} from '../battle/Random';
import {REWARD_POOL, STARTER_DECK} from '../data/Cards';
import {BOSS_ENCOUNTERS, ELITE_ENCOUNTERS, IEncounter, NORMAL_ENCOUNTERS} from '../data/Encounters';
import {IMapNode, IRun, NodeType, RunScreen} from './IRun';
import {findNode, generateMap} from './MapService';

export const HERO_NAME = 'Hero';
export const HERO_HEALTH = 70;
export const ENERGY = 3;
/** Share of max health a rest stop heals. */
export const REST_HEAL = 0.3;
export const REWARD_CHOICES = 3;

const ENCOUNTERS: {[type in NodeType]?: IEncounter[]} = {
  [NodeType.BATTLE]: NORMAL_ENCOUNTERS,
  [NodeType.ELITE]: ELITE_ENCOUNTERS,
  [NodeType.BOSS]: BOSS_ENCOUNTERS,
};

export default class RunService {
  public static create(seed: number): IRun {
    const [map, next] = generateMap(seed);
    return {
      deck: [...STARTER_DECK],
      health: HERO_HEALTH,
      map,
      maxHealth: HERO_HEALTH,
      path: [],
      screen: RunScreen.MAP,
      seed: next,
    };
  }

  public static currentNode(run: IRun): IMapNode | undefined {
    return findNode(run.map, run.currentNodeId);
  }

  /** The nodes the player may pick next. */
  public static availableNodes(run: IRun): IMapNode[] {
    if (run.screen !== RunScreen.MAP) { return []; }
    const current = RunService.currentNode(run);
    if (!current) { return run.map.floors[0]; }
    return current.next.map((id) => findNode(run.map, id)).filter((n): n is IMapNode => !!n);
  }

  /** Moves to a node: a rest heals straight away, anything else starts a fight. */
  public static chooseNode(run: IRun, nodeId: string): IRun {
    const node = RunService.availableNodes(run).find((n) => n.id === nodeId);
    if (!node) { return run; }

    if (node.type === NodeType.REST) {
      const healed = Math.min(run.maxHealth - run.health, Math.floor(run.maxHealth * REST_HEAL));
      return {
        ...run,
        currentNodeId: node.id,
        health: run.health + healed,
        path: [...run.path, node.id],
        message: `You rest and recover ${healed} HP.`,
      };
    }

    const pool = ENCOUNTERS[node.type] || NORMAL_ENCOUNTERS;
    const [index, afterPick] = nextInt(run.seed, pool.length);
    const [battleSeed, next] = nextInt(afterPick, 2 ** 31);
    return {
      ...run,
      battleSeed,
      currentNodeId: node.id,
      encounterName: pool[index].name,
      message: undefined,
      path: [...run.path, node.id],
      screen: RunScreen.BATTLE,
      seed: next,
    };
  }

  public static encounter(run: IRun): IEncounter | undefined {
    const node = RunService.currentNode(run);
    if (!node) { return undefined; }
    return (ENCOUNTERS[node.type] || []).find((e) => e.name === run.encounterName);
  }

  /** Sets up the fight for the current node, with the run's deck and the hero's current health. */
  public static createBattle(run: IRun): IBattleHistory {
    const encounter = RunService.encounter(run);
    const enemies: IEnemyCharacter[] = encounter ? encounter.enemies : [];
    let builder = BattleBuilder.initial()
      .withSeed(run.battleSeed || 1)
      .withHero({characterType: CharacterType.HERO, name: HERO_NAME, health: run.health, maxHealth: run.maxHealth})
      .withMana(ENERGY, ENERGY);
    enemies.forEach((enemy) => { builder = builder.withEnemy(enemy); });
    run.deck.forEach((card) => { builder = builder.putCardInDeck(card); });
    const battle = BattleService.startBattle(builder.build());
    return {battle, history: new InitialHistory(battle)};
  }

  /** Carries the hero's health out of the fight, then offers rewards, or ends the run. */
  public static finishBattle(run: IRun, battle: IBattle): IRun {
    if (run.screen !== RunScreen.BATTLE || !battle.outcome) { return run; }
    const health = battle.characterMap[battle.hero].health;
    if (battle.outcome === BattleOutcome.LOST) {
      return {...run, health: 0, screen: RunScreen.LOST};
    }
    const node = RunService.currentNode(run);
    if (node && node.type === NodeType.BOSS) {
      return {...run, health, screen: RunScreen.WON};
    }
    const [pool, seed] = shuffled(REWARD_POOL, run.seed);
    return {
      ...run,
      encounterName: undefined,
      health,
      rewardChoices: pool.slice(0, REWARD_CHOICES),
      screen: RunScreen.REWARD,
      seed,
    };
  }

  /** Adds the chosen card to the deck, or none when skipped, and goes back to the map. */
  public static chooseReward(run: IRun, card?: ICard): IRun {
    if (run.screen !== RunScreen.REWARD) { return run; }
    const valid = card && run.rewardChoices && run.rewardChoices.includes(card);
    return {
      ...run,
      deck: valid ? [...run.deck, card] : run.deck,
      message: valid ? `${card.name} added to your deck.` : undefined,
      rewardChoices: undefined,
      screen: RunScreen.MAP,
    };
  }
}
