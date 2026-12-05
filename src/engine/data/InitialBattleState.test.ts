import BattleHistoryService from '../battle/BattleHistoryService';
import BattleTesterService from '../battle/BattleTesterService';
import {BattleOutcome, Phase} from '../battle/IBattle';
import IBattleHistory from '../battle/IBattleHistory';
import {CardType} from '../battle/ICard';
import {createBattleHistory, STARTER_DECK} from './InitialBattleState';

/** Plays the whole battle with a simple strategy: block if it is cheap, otherwise hit the weakest enemy. */
const autoPlay = (state: IBattleHistory): IBattleHistory => {
  for (let steps = 0; steps < 5000 && !state.battle.outcome; steps++) {
    const {battle} = state;
    if (battle.activeEffect || battle.effectQueue.length) {
      state = BattleHistoryService.run(state);
    } else if (battle.phase !== Phase.PLAYER_ACTION) {
      state = BattleHistoryService.advancePhase(state);
    } else {
      const playable = battle.hand.filter((id) => BattleTesterService.canAfford(battle, id));
      if (!playable.length) {
        state = BattleHistoryService.endTurn(state);
        continue;
      }
      const cardId = playable[0];
      const enemies = battle.enemyList.filter((id) => battle.characterMap[id].health > 0)
        .sort((a, b) => battle.characterMap[a].health - battle.characterMap[b].health);
      const targetId = battle.cardMap[cardId].cardType === CardType.TARGETED ? enemies[0] : battle.hero;
      state = BattleHistoryService.playCard(state, cardId, targetId);
    }
  }
  return state;
};

describe('the first battle', () => {
  it('starts with the shuffled starter deck, waiting for its first upkeep', () => {
    const {battle} = createBattleHistory(1);
    expect(battle.deck).toHaveLength(STARTER_DECK.length);
    expect(battle.hand).toHaveLength(0);
    expect(battle.phase).toBe(Phase.UPKEEP);
    expect(battle.enemyList).toHaveLength(2);
    expect(createBattleHistory(1).battle.deck).toEqual(battle.deck);
    expect(createBattleHistory(2).battle.deck).not.toEqual(battle.deck);
  });

  it('always reaches an ending', () => {
    const outcomes = new Set<BattleOutcome | undefined>();
    for (let seed = 1; seed <= 20; seed++) {
      const end = autoPlay(createBattleHistory(seed));
      expect(end.battle.outcome).toBeDefined();
      outcomes.add(end.battle.outcome);
    }
    // a naive strategy should be able to win at least some of the time
    expect(outcomes.has(BattleOutcome.WON)).toBe(true);
  });
});
