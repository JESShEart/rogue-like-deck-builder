import {StatusType} from '../engine/battle/IStatus';

export const STATUS_LABEL: {[status in StatusType]: string} = {
  [StatusType.VULNERABLE]: 'Vulnerable',
  [StatusType.WEAK]: 'Weak',
  [StatusType.POISON]: 'Poison',
};

export const STATUS_ICON: {[status in StatusType]: string} = {
  [StatusType.VULNERABLE]: '💔',
  [StatusType.WEAK]: '🪶',
  [StatusType.POISON]: '☠',
};

export const STATUS_HELP: {[status in StatusType]: string} = {
  [StatusType.VULNERABLE]: 'Takes 50% more damage from attacks.',
  [StatusType.WEAK]: 'Deals 25% less damage with attacks.',
  [StatusType.POISON]: 'Loses this much health at the start of its turn, then poison goes down by 1.',
};
