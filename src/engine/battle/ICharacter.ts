import {IStatusEffect, ITargetedAmountEffect} from './IEffect';
import IIdentified from './IIdentified';
import {IStatusMap} from './IStatus';

export enum CharacterType {
  HERO,
  ENEMY,
}

/**
 * Something an enemy plans to do on its turn. Damage and statuses hit the hero;
 * block and heal effects apply to the enemy itself.
 */
export interface IEnemyIntent {
  readonly name: string;
  readonly effectList: (ITargetedAmountEffect | IStatusEffect)[];
}

export interface IHeroCharacter {
  readonly characterType: CharacterType.HERO;
  readonly name: string;
  readonly health: number;
  readonly maxHealth: number;
  /** Absorbs damage before health. Missing means 0. */
  readonly block?: number;
  readonly statuses?: IStatusMap;
}

export interface IEnemyCharacter {
  readonly characterType: CharacterType.ENEMY;
  readonly name: string;
  readonly health: number;
  readonly maxHealth: number;
  readonly block?: number;
  readonly statuses?: IStatusMap;
  /** The enemy's moves, used in order and repeated. */
  readonly intents?: IEnemyIntent[];
  /** What the enemy will do this turn, shown to the player. */
  readonly intent?: IEnemyIntent;
}

export type ICharacter = IHeroCharacter | IEnemyCharacter;

export type IdentifiedEnemy = IIdentified & IEnemyCharacter;
export type IdentifiedHero = IIdentified & IHeroCharacter;

export type IdentifiedCharacter = IdentifiedEnemy | IdentifiedHero;

export interface IIdentifiedCharacterMap {
  [id: number]: IdentifiedCharacter;
}
