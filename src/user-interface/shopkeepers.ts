import {isShopBackground, ShopBackground} from '../engine/data/Backgrounds';
import {IShop} from '../engine/run/IRun';
import {SHOP_REMOVAL_PRICE} from '../engine/run/RunService';
import {IArtFit} from './artFit';
import elfHuntress from './shopkeepers/elf-huntress.webp';
import frogHermit from './shopkeepers/frog-hermit.webp';
import monk from './shopkeepers/monk.webp';

/** What a shopkeeper has something to say about. */
export type KeeperMoment = 'greet' | 'broke' | 'buy' | 'remove';

/**
 * Who keeps a shop and where everyone stands in front of it, in stage pixels: the middle of each one's
 * feet on the shop's ground line. The keeper stands on the right facing left, below the services panel;
 * the hero walks in from the left to face them.
 */
export interface IShopkeeper {
  readonly name: string;
  /** Full-body art facing left, drawn like the heroes' (9:16, feet on the bottom edge). */
  readonly art: string;
  /** Tuning for the art, as for heroes and enemies (see IArtFit). */
  readonly fit?: Partial<IArtFit>;
  readonly keeperX: number;
  readonly heroX: number;
  readonly ground: number;
  /** A few short lines for each moment, in the keeper's voice. */
  readonly lines: Readonly<Record<KeeperMoment, readonly string[]>>;
}

export const SHOPKEEPERS: Record<ShopBackground, IShopkeeper> = {
  // a calm old monk in faded robes, who sells relics to anyone who stands against the Overlord
  'roadside-shrine': {
    name: 'Brother Aldous',
    art: monk,
    keeperX: 1400,
    heroX: 720,
    ground: 870,
    lines: {
      greet: [
        'Peace, traveler. Rest your feet a moment.',
        'The road has been unkind to you. Come.',
        'Every blade against the Overlord is welcome here.',
      ],
      broke: [
        'An empty purse is no shame. Look all the same.',
        'Faith is free. These relics, sadly, are not.',
      ],
      buy: [
        'May it serve you well.',
        'Carry it with a quiet heart.',
        'A fine choice. The shrine thanks you.',
      ],
      remove: [
        'Let go of what weighs on you.',
        'There. Lighter already.',
      ],
    },
  },
  // the frog-folk hermit, an odd old peddler with jars and a lantern
  'hermits-hut': {
    name: 'Old Croaker',
    art: frogHermit,
    // he stands as tall as he's drawn in his picture: about three quarters of the monk's height
    fit: {scale: 0.75},
    // the hut sits on a little island: both stand on its grass, by the path's front edge, and
    // he keeps to the island's right end, clear of the drop below the services panel
    keeperX: 1250,
    heroX: 700,
    ground: 790,
    lines: {
      greet: [
        'Visitors! Mind the jars, mind the jars.',
        'Wipe your boots. No, don\'t. Mud is lucky.',
        'Ribbit. Er, welcome. Mostly welcome.',
      ],
      broke: [
        'No coin? I take flies. No? Pity.',
        'Looking is free. Touching costs extra.',
      ],
      buy: [
        'Heh! Don\'t ask where I found that one.',
        'Sold! No refunds. No questions.',
        'Ooh, shiny coin. Into the jar it goes.',
      ],
      remove: [
        'Gone! Into the soup with it.',
        'I\'ll keep that. For... reasons.',
      ],
    },
  },
  // an elf huntress in furs with a bow on her back, trading gear taken from the giant's lands
  'hunters-lodge': {
    name: 'Sylvra',
    art: elfHuntress,
    keeperX: 1400,
    heroX: 720,
    ground: 870,
    lines: {
      greet: [
        'Shut the door. You\'re letting the cold in.',
        'You made it up the pass. Impressive.',
        'The giant\'s loss is your gain. Have a look.',
      ],
      broke: [
        'Come back when your purse is heavier.',
        'Gold first. Then we talk.',
      ],
      buy: [
        'Good eye. That one bit me twice.',
        'Took it off a frozen corpse. Still works.',
        'Spend wisely. The mountain won\'t.',
      ],
      remove: [
        'Dead weight. Gone.',
        'Travel light up there. Smart.',
      ],
    },
  },
};

/** Who keeps the shop in this picture; a shop without a picture of its own has nobody behind the counter. */
export const shopkeeper = (background?: string): IShopkeeper | undefined => (
  isShopBackground(background) ? SHOPKEEPERS[background] : undefined
);

/** How long a line stays up: about 2.5 seconds, longer for a longer line, at most 3.5. */
export function lineMs(line: string): number {
  return Math.min(3500, 2500 + line.length * 25);
}

/** The shop's state that its keeper reacts to. */
export interface IShopTally {
  readonly sold: number;
  readonly removalSold: boolean;
}

export const shopTally = (shop: IShop): IShopTally => (
  {sold: shop.offers.filter((o) => o.sold).length, removalSold: shop.removalSold}
);

/** What just happened in the shop between two tallies, if anything worth a word. */
export function shopMoment(before: IShopTally, after: IShopTally): KeeperMoment | undefined {
  if (after.sold > before.sold) { return 'buy'; }
  if (after.removalSold && !before.removalSold) { return 'remove'; }
  return undefined;
}

/** Whether the purse can't pay for anything still for sale. */
export function broke(shop: IShop, gold: number): boolean {
  const prices = shop.offers.filter((o) => !o.sold).map((o) => o.price);
  if (!shop.removalSold) { prices.push(SHOP_REMOVAL_PRICE); }
  return prices.every((price) => gold < price);
}

/** The nth time a keeper speaks to a moment, they say its next line, so nothing repeats until all are said. */
export const keeperLine = (keeper: IShopkeeper, moment: KeeperMoment, nth: number): string => {
  const lines = keeper.lines[moment];
  // a run's seed can be any whole number, negative too
  return lines[((nth % lines.length) + lines.length) % lines.length];
};
