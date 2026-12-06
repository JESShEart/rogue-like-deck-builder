import {IEffect} from './IEffect';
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
  readonly effectList: IEffect[];
}

/** A card played without choosing a target. Its effects that need a target apply to the hero. */
export interface IUnTargetedCard {
  readonly name: string;
  readonly cost: number;
  readonly cardType: CardType.UN_TARGETED;
  readonly effectList: IEffect[];
}

/** How hard a card is to come by. Common cards leave it out. */
export type Rarity = 'rare';

/** What every card can carry besides its rules: who it belongs to and how it looks. */
interface ICardLook {
  /** The hero id (such as 'rogue') whose class card this is. Neutral cards leave it out. */
  readonly heroClass?: string;
  /** Rare cards are stronger, come from elite fights, and get a gold frame. */
  readonly rarity?: Rarity;
  /** Icon name shown for the card's first effect instead of the usual one, such as an arrow for Shoot. */
  readonly glyph?: string;
  /** The first effect's tooltip in the card's own words, such as "Loose an arrow for 6 damage." */
  readonly flavor?: string;
}

export type ICard = (ITargetedCard | IUnTargetedCard) & ICardLook;

export type IdentifiedTargetedCard = IIdentified & ITargetedCard & ICardLook;
export type IdentifiedUnTargetedCard = IIdentified & IUnTargetedCard & ICardLook;

export type IdentifiedCard = IdentifiedTargetedCard | IdentifiedUnTargetedCard;

export interface IIdentifiedCardMap {
  [id: number]: IdentifiedCard;
}
