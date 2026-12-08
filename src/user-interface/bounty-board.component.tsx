import {findBounty} from '../engine/data/Bounties';
import {DIFFICULTY_TIERS} from '../engine/run/Difficulty';
import {IRun} from '../engine/run/IRun';
import RunService from '../engine/run/RunService';
import BossPortrait from './boss-portrait.component';
import Icon from './icon.component';
import {GoldAmount} from './purse.component';
import './bounty-board.component.css';
import bountiesSign from './signs/bounties.webp';
import {bountySound} from './sound';

/** The board's title: a wooden BOUNTIES sign hanging on chains from the top of the screen. */
export function BountiesSign() {
  return <h1 className='bounty-board-sign'><img src={bountiesSign} alt='Bounties' draggable={false}/></h1>;
}

const percentMore = (multiplier: number) => `+${Math.round((multiplier - 1) * 100)}%`;

/**
 * A quiet line under the posters once a bounty is cleared: word has spread, so foes
 * on the next map fight harder. Shows how much, from the run's difficulty tier.
 */
export function DangerNote({run}: {readonly run: IRun}) {
  const level = RunService.difficulty(run);
  if (!level) { return null; }
  const tier = DIFFICULTY_TIERS[level];
  return (
    <p className='bounty-board-danger'>
      Word of your deeds has spread. Foes fight harder: {percentMore(tier.health)} health, {percentMore(tier.damage)} damage.
    </p>
  );
}

interface IProps {
  readonly run: IRun;
  readonly onChoose: (bountyId: string) => void;
}

/**
 * The tavern's bounty board, where a run starts and comes back to after each
 * boss: a wanted poster for every bounty, with its boss and payout. Cleared
 * ones stay pinned up, crossed out in red, to show how far the run has come.
 */
export default function BountyBoard({run, onChoose}: IProps) {
  return (
    <ul className='bounty-board'>
      {run.bounties.map((posting) => {
        const bounty = findBounty(posting.id);
        if (!bounty) { return null; }
        return (
          <li key={posting.id}>
            {/* eslint-disable-next-line no-restricted-syntax -- one-off: a wanted poster pinned to the board */}
            <button
              className={posting.cleared ? 'bounty-poster bounty-poster-cleared' : 'bounty-poster'}
              disabled={posting.cleared}
              onClick={() => { bountySound(); onChoose(bounty.id); }}
              aria-label={`${posting.cleared ? 'Cleared' : 'Hunt'}: ${bounty.boss.name}, ${posting.gold} gold`}
            >
              <span className='bounty-poster-nail' aria-hidden='true'/>
              <strong className='bounty-poster-wanted'>Wanted</strong>
              <BossPortrait boss={bounty.boss} plain crossed={posting.cleared}/>
              {bounty.boss.hint && <span className='bounty-poster-hint'>{bounty.boss.hint}</span>}
              <span className='bounty-poster-reward'>
                <span>Reward</span>
                <GoldAmount amount={posting.gold}/>
              </span>
              {posting.cleared && (
                <span className='bounty-poster-stamp' aria-hidden='true'>
                  <Icon name='done'/> Collected
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
