import {BATTLE_BACKGROUNDS, SHOP_BACKGROUNDS} from '../engine/data/Backgrounds';
import {IMapNode, NodeType} from '../engine/run/IRun';
import {BACKGROUND_ART, backdropStyle, backgroundStyle, nodeArt} from './battleBackgrounds';

const node = (type: NodeType, background?: string): IMapNode => ({id: 'n', floor: 0, column: 0, type, next: [], background});

describe('battle backgrounds', () => {
  it('has a picture for every background id', () => {
    [...BATTLE_BACKGROUNDS, ...SHOP_BACKGROUNDS].forEach((id) => expect(BACKGROUND_ART[id]).toEqual(expect.any(String)));
  });

  it('falls back to the default background for a missing or unknown id', () => {
    expect(backgroundStyle(undefined)).toBeUndefined();
    expect(backgroundStyle('nowhere')).toBeUndefined();
    expect(backgroundStyle('field')!.backgroundImage).toContain('field');
  });

  it('gives a backdrop for a known background, and leaves the tavern default otherwise', () => {
    expect((backdropStyle('swamp') as Record<string, string>)['--backdrop']).toContain('swamp');
    expect(backdropStyle(undefined)).toBeUndefined();
    expect(backdropStyle('nowhere')).toBeUndefined();
  });

  it('previews each map node with its fight\'s background, the tavern for a rest stop, and a shop\'s own picture', () => {
    expect(nodeArt(node(NodeType.BATTLE, 'swamp'))).toBe(BACKGROUND_ART.swamp);
    expect(nodeArt(node(NodeType.BOSS, 'throneroom'))).toBe(BACKGROUND_ART.throneroom);
    expect(nodeArt(node(NodeType.REST))).toContain('tavern');
    expect(nodeArt(node(NodeType.SHOP, 'hunters-lodge'))).toBe(BACKGROUND_ART['hunters-lodge']);
    expect(nodeArt(node(NodeType.SHOP))).toContain('tavern');
  });
});
