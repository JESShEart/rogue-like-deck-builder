import BattleBuilder from '../battle/BattleBuilder';
import {BattleService} from '../battle/BattleService';
import IBattleHistory from '../battle/IBattleHistory';
import {CharacterType} from '../battle/ICharacter';
import {InitialHistory} from '../battle/IHistory';
import {defend, heavyBlow, strike} from './Cards';
import {brute, raider} from './Enemies';

export const STARTER_DECK = [
  strike, strike, strike, strike, strike,
  defend, defend, defend, defend,
  heavyBlow,
];

/** A fresh battle against the first encounter. The seed decides every shuffle. */
export const createBattleHistory = (seed: number): IBattleHistory => {
  let builder = BattleBuilder.initial()
    .withSeed(seed)
    .withHero({characterType: CharacterType.HERO, name: 'Hero', health: 70, maxHealth: 70})
    .withEnemy(raider)
    .withEnemy(brute)
    .withMana(3, 3);
  STARTER_DECK.forEach((card) => { builder = builder.putCardInDeck(card); });
  const battle = BattleService.startBattle(builder.build());
  return {
    battle,
    history: new InitialHistory(battle),
  };
};

export const newSeed = (): number => Math.floor(Math.random() * 2 ** 31);

export const getInitialBattleHistory = (): IBattleHistory => createBattleHistory(newSeed());
