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

export type ICard = ITargetedCard | IUnTargetedCard;

export type IdentifiedTargetedCard = IIdentified & ITargetedCard;
export type IdentifiedUnTargetedCard = IIdentified & IUnTargetedCard;

export type IdentifiedCard = IdentifiedTargetedCard | IdentifiedUnTargetedCard;

export interface IIdentifiedCardMap {
  [id: number]: IdentifiedCard;
}
