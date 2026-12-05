import {NodeType} from '../engine/run/IRun';

export const NODE_ICON: {[type in NodeType]: string} = {
  [NodeType.BATTLE]: '⚔',
  [NodeType.ELITE]: '💀',
  [NodeType.REST]: '🔥',
  [NodeType.BOSS]: '👑',
};

export const NODE_LABEL: {[type in NodeType]: string} = {
  [NodeType.BATTLE]: 'Battle',
  [NodeType.ELITE]: 'Elite battle',
  [NodeType.REST]: 'Rest',
  [NodeType.BOSS]: 'Boss',
};
