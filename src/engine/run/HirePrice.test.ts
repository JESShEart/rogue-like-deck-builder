import {BattleOutcome} from '../battle/IBattle';
import {nextInt} from '../battle/Random';
import {HEROES} from '../data/Heroes';
import {IRun, RunScreen} from './IRun';
import RunService, {HIRE_PRICE} from './RunService';

/** How a played run spends its gold: never at a shop, or on everything it can afford at each one. */
type Spending = 'never shops' | 'spends freely';

/**
 * Plays a whole run on the engine alone, winning every fight, and returns its gold at the end
 * and how many shops it went into. How a fight is won doesn't change what it pays, so the gold is
 * what a player who wins with this spending would have. Paths are picked at random from the seed.
 */
function playRun(seed: number, spending: Spending): {gold: number, shops: number} {
  let run: IRun = RunService.create(seed, HEROES[seed % HEROES.length]);
  let pathSeed = seed;
  let shops = 0;
  while (run.screen !== RunScreen.WON) {
    switch (run.screen) {
      case RunScreen.BOARD:
        run = RunService.chooseBounty(run, RunService.openBounties(run)[0].id);
        break;
      case RunScreen.MAP: {
        const nodes = RunService.availableNodes(run);
        const [pick, next] = nextInt(pathSeed, nodes.length);
        pathSeed = next;
        run = RunService.chooseNode(run, nodes[pick].id);
        break;
      }
      case RunScreen.BATTLE: {
        const {battle} = RunService.createBattle(run);
        run = RunService.finishBattle(run, {...battle, outcome: BattleOutcome.WON});
        break;
      }
      case RunScreen.REWARD:
        run = RunService.chooseReward(run, run.rewardChoices?.[0]);
        break;
      case RunScreen.BOUNTY:
        run = RunService.collectBounty(run, run.rewardChoices?.[0]);
        break;
      case RunScreen.REST:
        run = RunService.rest(run);
        break;
      case RunScreen.SHOP: {
        shops++;
        if (spending === 'spends freely') {
          // the dearest first, as a free spender would
          const offers = run.shop!.offers.map((offer, i) => ({i, price: offer.price})).sort((a, b) => b.price - a.price);
          offers.forEach(({i}) => { run = RunService.buyCard(run, i); });
          if (RunService.canBuyRemoval(run)) { run = RunService.buyRemoval(run, run.deck[0].name); }
        }
        run = RunService.leaveShop(run);
        break;
      }
      default:
        throw new Error(`a won run never reaches ${run.screen}`);
    }
  }
  return {gold: run.gold, shops};
}

const SEEDS = Array.from({length: 300}, (_, i) => (i + 1) * 7919);

describe('the hire price', () => {
  it('is in reach of every winning run that takes its card rewards but never shops', () => {
    SEEDS.forEach((seed) => expect(playRun(seed, 'never shops').gold).toBeGreaterThanOrEqual(HIRE_PRICE));
  });

  it('is out of reach of most winning runs that spend freely at two or more shops', () => {
    const spenders = SEEDS.map((seed) => playRun(seed, 'spends freely')).filter((run) => run.shops >= 2);
    const canHire = spenders.filter((run) => run.gold >= HIRE_PRICE);
    expect(spenders.length).toBeGreaterThan(50);
    expect(canHire.length / spenders.length).toBeLessThan(0.15);
  });
});
