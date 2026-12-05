import {NodeType} from '../engine/run/IRun';
import {IconName} from './icons';

export const NODE_ICON: {[type in NodeType]: IconName} = {
  [NodeType.BATTLE]: 'attack',
  [NodeType.ELITE]: 'elite',
  [NodeType.REST]: 'rest',
  [NodeType.BOSS]: 'boss',
};

export const NODE_LABEL: {[type in NodeType]: string} = {
  [NodeType.BATTLE]: 'Battle',
  [NodeType.ELITE]: 'Elite battle',
  [NodeType.REST]: 'Rest',
  [NodeType.BOSS]: 'Boss',
};
