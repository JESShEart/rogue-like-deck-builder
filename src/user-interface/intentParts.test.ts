import {CharacterType, IdentifiedCharacter} from '../engine/battle/ICharacter';
import {overlord, stinger} from '../engine/data/Enemies';
import {intentParts} from './intentParts';

const as = (enemy: typeof overlord): IdentifiedCharacter => ({...enemy, id: 1, characterType: CharacterType.ENEMY} as IdentifiedCharacter);

describe('intent parts', () => {
  it('folds repeated hits of the same size into one part', () => {
    const doubleStrike = overlord.intents!.find((i) => i.name === 'Double Strike')!;
    expect(intentParts(doubleStrike, as(overlord))).toEqual([{icon: 'attack', amount: 7, kind: 'attack', times: 2}]);
  });

  it('keeps different kinds apart and names each kind', () => {
    const sting = stinger.intents![0];
    expect(intentParts(sting, as(stinger)).map((p) => p.kind)).toEqual(['attack', 'status-poison']);
  });

  it('shows a summon as how many come', () => {
    const callTheSwarm = overlord.intents!.find((i) => i.name === 'Call the Swarm')!;
    expect(intentParts(callTheSwarm, as(overlord))).toEqual([
      {icon: 'summon', amount: 2, kind: 'summon', times: 1},
      {icon: 'block', amount: 8, kind: 'block', times: 1},
    ]);
  });
});
