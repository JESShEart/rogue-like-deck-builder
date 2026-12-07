import {CSSProperties, useEffect, useState} from 'react';
import {IRun, IShop} from '../engine/run/IRun';
import {fitStyle, NO_FIT} from './artFit';
import './character.component.css';
import {artAtHealth, heroArt, heroFit} from './heroArt';
import './shop-stage.component.css';
import {broke, IShopkeeper, IShopTally, keeperLine, KeeperMoment, lineMs, shopMoment, shopTally} from './shopkeepers';

/** How long the hero takes to walk in from the left, and so how long the greeting waits for them. */
export const HERO_ARRIVE_MS = 700;

/** What the keeper is saying, if anything; each new line gets a new key, so its bubble pops in fresh. */
interface ISaid {
  readonly text?: string;
  readonly key: number;
  /** How long the line waits before it shows: the greeting waits for the hero to walk in. */
  readonly wait: number;
  /** Where in each moment's lines this visit starts, so shops don't always open with the same words. */
  readonly offset: number;
  /** The shop as the keeper last saw it, to notice a sale. */
  readonly tally: IShopTally;
  /** How many times each moment has been spoken to, so the next line comes up. */
  readonly counts: Partial<Record<KeeperMoment, number>>;
}

function say(said: ISaid, keeper: IShopkeeper, moment: KeeperMoment, tally: IShopTally, wait = 0): ISaid {
  const nth = said.counts[moment] ?? 0;
  return {
    text: keeperLine(keeper, moment, said.offset + nth),
    key: said.key + 1,
    wait,
    offset: said.offset,
    tally,
    counts: {...said.counts, [moment]: nth + 1},
  };
}

/**
 * The keeper's latest line: a greeting when the shop opens (or a shrug at an empty purse), then a word on each
 * card bought or removed. A new line replaces the one up at once, and each goes by itself after a few seconds.
 */
function useKeeperLine(keeper: IShopkeeper, shop: IShop, gold: number, seed: number): ISaid {
  const tally = shopTally(shop);
  const [said, setSaid] = useState<ISaid>(() => say(
    {key: 0, wait: 0, offset: seed, tally, counts: {}}, keeper, broke(shop, gold) ? 'broke' : 'greet', tally, HERO_ARRIVE_MS,
  ));
  if (tally.sold !== said.tally.sold || tally.removalSold !== said.tally.removalSold) {
    // adjusting state during render: React re-renders straight away, before painting
    const moment = shopMoment(said.tally, tally);
    setSaid(moment ? say(said, keeper, moment, tally) : {...said, tally});
  }
  const {text, key, wait} = said;
  useEffect(() => {
    if (!text) { return undefined; }
    const timer = setTimeout(() => setSaid((now) => (now.key === key ? {...now, text: undefined} : now)), wait + lineMs(text));
    return () => clearTimeout(timer);
  }, [text, key, wait]);
  return said;
}

interface IProps {
  readonly run: IRun;
  readonly shop: IShop;
  readonly keeper: IShopkeeper;
}

/**
 * The hero and the shopkeeper face each other in front of the shop: the keeper waits on the right,
 * and the hero walks in from the left when the shop opens. Both are drawn as in battle, the same
 * size and with the same ground shadow, standing on the shop's ground line. The keeper's lines pop
 * up in a speech bubble beside their head and never need closing.
 */
export default function ShopStage({run, shop, keeper}: IProps) {
  const said = useKeeperLine(keeper, shop, run.gold, run.seed);
  const art = artAtHealth(heroArt(run.heroId), run.health, run.maxHealth);
  const ground = {'--shop-ground': `${keeper.ground}px`} as CSSProperties;
  const keeperFit = fitStyle({...NO_FIT, ...keeper.fit});
  const standAt = (x: number) => ({'--stand-x': `${x}px`} as CSSProperties);
  return (
    <div className='shop-stage' style={ground}>
      <figure className='character-hero shop-figure shop-hero' style={{...fitStyle(heroFit(art)), ...standAt(keeper.heroX)}}>
        <div className='portrait'>
          <span className='ground-shadow' aria-hidden='true'/>
          <img src={art} alt={run.heroName} draggable={false}/>
        </div>
      </figure>
      <figure className='character-hero shop-figure shop-keeper' style={{...keeperFit, ...standAt(keeper.keeperX)}}>
        <div className='portrait'>
          <span className='ground-shadow' aria-hidden='true'/>
          <img src={keeper.art} alt={keeper.name} draggable={false}/>
        </div>
        <p className='shop-keeper-line' role='status'>
          {said.text && (
            <span
              key={said.key}
              className='shop-keeper-bubble'
              style={{'--bubble-ms': `${lineMs(said.text)}ms`, '--bubble-wait': `${said.wait}ms`} as CSSProperties}
            >
              {said.text}
            </span>
          )}
        </p>
      </figure>
    </div>
  );
}
