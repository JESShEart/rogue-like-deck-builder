import {BOUNTIES} from '../data/Bounties';
import {HEROES, IHero} from '../data/Heroes';
import {IRun} from './IRun';
import RunService from './RunService';

/** For tests: a new run that has taken the first bounty and stands at the start of its map. */
export function huntingRun(seed: number, hero: IHero = HEROES[0], name?: string): IRun {
  return RunService.chooseBounty(RunService.create(seed, hero, name), BOUNTIES[0].id);
}
