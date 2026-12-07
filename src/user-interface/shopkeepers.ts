import {isShopBackground, ShopBackground} from '../engine/data/Backgrounds';
import {IShop} from '../engine/run/IRun';
import {SHOP_REMOVAL_PRICE} from '../engine/run/RunService';
import {IArtFit} from './artFit';
import elfHuntress from './shopkeepers/elf-huntress.webp';
import frogHermit from './shopkeepers/frog-hermit.webp';
import monk from './shopkeepers/monk.webp';

/** What a shopkeeper has something to say about. */
export type KeeperMoment = 'greet' | 'broke' | 'buy' | 'remove';

/** Where someone stands in front of a shop, in stage pixels: the middle of their feet. */
export interface IStandSpot {
  readonly x: number;
  readonly ground: number;
}

/**
 * Who keeps a shop and where everyone stands in front of it. The keeper stands on the right facing left,
 * below the services panel; the hero walks in from the left to face them.
 */
export interface IShopkeeper {
  readonly name: string;
  /** Full-body art facing left, drawn like the heroes' (9:16, feet on the bottom edge). */
  readonly art: string;
  /** Tuning for the art, as for heroes and enemies (see IArtFit). */
  readonly fit?: Partial<IArtFit>;
  readonly keeperSpot: IStandSpot;
  readonly heroSpot: IStandSpot;
  /** A few short lines for each moment, in the keeper's voice. */
  readonly lines: Readonly<Record<KeeperMoment, readonly string[]>>;
  /** Greetings for each hero, by hero id, said in place of the plain greetings when that hero walks in. */
  readonly heroGreet: Readonly<Record<string, readonly string[]>>;
}

export const SHOPKEEPERS: Record<ShopBackground, IShopkeeper> = {
  // a calm old monk in faded robes, who sells relics to anyone who stands against the Overlord
  'roadside-shrine': {
    name: 'Brother Aldous',
    art: monk,
    // his feet are right of the picture's middle; the staff's tip rests further back, outside the shadow
    fit: {shadowX: 17, shadowY: 14, shadowWidth: 0.75},
    keeperSpot: {x: 1400, ground: 870},
    heroSpot: {x: 720, ground: 870},
    heroGreet: {
      fighter: [
        'Set down your sword, friend. Just for a moment.',
        'A soldier\'s shoulders. Let them rest here.',
      ],
      rogue: [
        'Step out of the shadows. Nobody bites here.',
        'Quiet feet. The shrine approves.',
      ],
      sorceress: [
        'Your power hums, sister. Let it rest a while.',
        'Even the arcane needs stillness. Come.',
      ],
      trickster: [
        'Welcome. Is that really you this time?',
        'Leave your tricks at the door, child. Or don\'t.',
      ],
      brawler: [
        'No ale here, friend. Only tea and patience.',
        'Mind your fists. The relics are very old.',
      ],
      oathbound: [
        'Two oaths, one road. The shrine welcomes you both.',
        'A paladin and a priestess. Kneel, if you like.',
      ],
    },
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
    // he stands as tall as he's drawn in his picture, about three quarters of the monk's height,
    // on wide-set webbed feet, the back one raised
    fit: {scale: 0.75, shadowX: -3, shadowY: 14, shadowWidth: 0.95},
    // the hut sits on a little island: the hero stands on the path by its front edge, and he stands a
    // little further back, nearer the hero and well in from the island's edge
    keeperSpot: {x: 1170, ground: 768},
    heroSpot: {x: 700, ground: 790},
    heroGreet: {
      fighter: [
        'Big sword! Don\'t swing it near the jars.',
        'Ooh, shiny armor. Shiny like a beetle.',
      ],
      rogue: [
        'Sneaky one! Hands where I can see them.',
        'Counting my jars? I count them too. Twice.',
      ],
      sorceress: [
        'A witch? No, no, not like her. Come in!',
        'Magic hands! Don\'t turn me into a prince.',
      ],
      trickster: [
        'A trickster! I know all the tricks. Most.',
        'Was that coin real? Show me again.',
      ],
      brawler: [
        'Ale breath! My kind of visitor.',
        'No brawling! Fine. A little brawling.',
      ],
      oathbound: [
        'Two of you! Twice the coin? Please?',
        'Holy folk! Don\'t bless the jars. They fizz.',
      ],
    },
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
    // her feet are right of the picture's middle, the back one raised
    fit: {shadowX: 27, shadowY: 14, shadowWidth: 0.75},
    keeperSpot: {x: 1400, ground: 870},
    heroSpot: {x: 720, ground: 870},
    heroGreet: {
      fighter: [
        'Steel holds up in the cold. Flesh doesn\'t.',
        'A sword up the pass? Brave. Or stupid.',
      ],
      rogue: [
        'Saw your tracks a mile back. Sloppy.',
        'A fellow archer. Check your string. Ice snaps it.',
      ],
      sorceress: [
        'Can you conjure fire? Good. Sit by the hearth.',
        'Magic won\'t fill your belly up here.',
      ],
      trickster: [
        'Illusions don\'t fool the cold. Come in.',
        'Keep your hands still. I\'m counting my arrows.',
      ],
      brawler: [
        'A dwarf. Good. You won\'t mind the cold.',
        'The ale\'s frozen solid. Don\'t ask.',
      ],
      oathbound: [
        'Two of you. Good. Keep each other warm.',
        'Pray quietly up here. Avalanches listen.',
      ],
    },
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

/** The shortest time a line stays up, so even a word or two can be read without hurrying. */
export const LINE_MIN_MS = 4000;
/** A moment to notice the bubble and look at it, before reading. */
const LINE_NOTICE_MS = 1500;
/** A slow reading pace, about 150 words a minute, so a slower reader gets through the whole line. */
const LINE_MS_PER_WORD = 400;

/**
 * How long a line stays up, since it goes by itself: long enough to read at a slow pace,
 * and never under LINE_MIN_MS. A new line still replaces it straight away.
 */
export function lineMs(line: string): number {
  const words = line.split(/\s+/).filter(Boolean).length;
  return Math.max(LINE_MIN_MS, LINE_NOTICE_MS + words * LINE_MS_PER_WORD);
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

/** What a keeper can say to a moment: a greeting meant for this hero if they have one, otherwise their usual lines. */
export const keeperLines = (keeper: IShopkeeper, moment: KeeperMoment, heroId: string): readonly string[] => (
  (moment === 'greet' && keeper.heroGreet[heroId]) || keeper.lines[moment]
);

/** The nth time a keeper speaks to a moment, they say its next line, so nothing repeats until all are said. */
export const keeperLine = (keeper: IShopkeeper, moment: KeeperMoment, heroId: string, nth: number): string => {
  const lines = keeperLines(keeper, moment, heroId);
  // a run's seed can be any whole number, negative too
  return lines[((nth % lines.length) + lines.length) % lines.length];
};
