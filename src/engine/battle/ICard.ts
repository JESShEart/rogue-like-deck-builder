import {ICardEffect} from './IEffect';
import IIdentified from './IIdentified';

export enum CardType {
  TARGETED,
  UN_TARGETED,
}

/** A card played on an enemy. Its effects hit the chosen enemy. */
export interface ITargetedCard {
  readonly name: string;
  readonly cost: number;
  readonly cardType: CardType.TARGETED;
  readonly effectList: ICardEffect[];
}

/** A card played without choosing a target. Its effects that need a target apply to the hero. */
export interface IUnTargetedCard {
  readonly name: string;
  readonly cost: number;
  readonly cardType: CardType.UN_TARGETED;
  readonly effectList: ICardEffect[];
}

/** Rules for where a card goes once it leaves the hand. Most cards leave them out and go to the discard pile. */
interface ICardKeywords {
  /** Used up when played: gone for the rest of the fight instead of going to the discard pile. */
  readonly exhaust?: boolean;
  /**
   * Gone for good once it leaves the hand, played or not: it vanishes when played or when the turn ends.
   * Ethereal cards are made during a fight (Bag of Tricks) and never join the deck.
   */
  readonly ethereal?: boolean;
}

/** How hard a card is to come by. Common cards leave it out. */
export type Rarity = 'rare';

/** What every card can carry besides its rules: who it belongs to and how it looks. */
interface ICardLook {
  /** The hero id (such as 'rogue') whose class card this is. Neutral cards leave it out. */
  readonly heroClass?: string;
  /** Rare cards are stronger, come from elite fights, and get a gold frame. */
  readonly rarity?: Rarity;
  /** The first effect's tooltip in the card's own words, such as "Loose an arrow for 6 damage." */
  readonly flavor?: string;
  /**
   * How often card rewards offer it compared with the other cards in its pool. Missing means 1;
   * 0.5 comes up about half as often.
   */
  readonly rewardWeight?: number;
}

export type ICard = (ITargetedCard | IUnTargetedCard) & ICardKeywords & ICardLook;

export type IdentifiedTargetedCard = IIdentified & ITargetedCard & ICardKeywords & ICardLook;
export type IdentifiedUnTargetedCard = IIdentified & IUnTargetedCard & ICardKeywords & ICardLook;

export type IdentifiedCard = IdentifiedTargetedCard | IdentifiedUnTargetedCard;

export interface IIdentifiedCardMap {
  [id: number]: IdentifiedCard;
}
