import IBattle from '../engine/battle/IBattle';
import {ICard} from '../engine/battle/ICard';
import {IRun} from '../engine/run/IRun';
import RunService from '../engine/run/RunService';

export type RunAction =
  | {readonly type: 'CHOOSE_NODE', readonly nodeId: string}
  | {readonly type: 'FINISH_BATTLE', readonly battle: IBattle}
  | {readonly type: 'CHOOSE_REWARD', readonly card?: ICard}
  | {readonly type: 'NEW_RUN', readonly seed: number};

export function runReducer(run: IRun, action: RunAction): IRun {
  switch (action.type) {
    case 'CHOOSE_NODE':
      return RunService.chooseNode(run, action.nodeId);
    case 'FINISH_BATTLE':
      return RunService.finishBattle(run, action.battle);
    case 'CHOOSE_REWARD':
      return RunService.chooseReward(run, action.card);
    case 'NEW_RUN':
      return RunService.create(action.seed);
    default:
      return run;
  }
}
