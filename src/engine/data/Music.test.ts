import {NodeType} from '../run/IRun';
import {BOUNTIES} from './Bounties';
import {BATTLE_MUSIC, battleMusic, EVERYDAY_BATTLE_MUSIC} from './Music';

describe('battleMusic', () => {
  const music = {boss: 'army-of-darkness', elite: 'call-to-war'} as const;

  it("plays a bounty's own music for its elites and its boss", () => {
    expect(battleMusic(NodeType.ELITE, music)).toBe('call-to-war');
    expect(battleMusic(NodeType.BOSS, music)).toBe('army-of-darkness');
  });

  it('plays the everyday battle music for everyday battles', () => {
    expect(battleMusic(NodeType.BATTLE, music)).toBe(EVERYDAY_BATTLE_MUSIC);
    expect(battleMusic(undefined, music)).toBe(EVERYDAY_BATTLE_MUSIC);
  });

  it('falls back to the everyday battle music where a bounty names none', () => {
    expect(battleMusic(NodeType.ELITE)).toBe(EVERYDAY_BATTLE_MUSIC);
    expect(battleMusic(NodeType.BOSS, {elite: 'call-to-war'})).toBe(EVERYDAY_BATTLE_MUSIC);
  });
});

it('gives every bounty its own elite and boss music, none shared', () => {
  const tracks = BOUNTIES.flatMap((bounty) => [bounty.music?.elite, bounty.music?.boss]);
  tracks.forEach((track) => expect(BATTLE_MUSIC).toContain(track));
  expect(tracks).not.toContain(EVERYDAY_BATTLE_MUSIC);
  expect(new Set(tracks).size).toBe(tracks.length);
});
