import {ICard} from '../engine/battle/ICard';
import {EffectType, IEffect} from '../engine/battle/IEffect';
import {IconName} from './icons';
import {STATUS_ICON, STATUS_LABEL, statusHelp} from './statusLabels';

/** The broad kind of a card, used to tint it so cards in the hand are easy to tell apart. */
export type CardTheme = 'attack' | 'defend' | 'debuff' | 'skill';

/** One line of a card's rules text: a big icon and number, then a short word. */
export interface IEffectLine {
  readonly icon: IconName;
  readonly amount?: number;
  readonly label: string;
  /** The full sentence, for tooltips and screen readers. */
  readonly sentence: string;
  /** For statuses: what the status does, the same words its chip on a character uses. */
  readonly help?: string;
  readonly theme: CardTheme;
}

function effectLine(effect: IEffect): IEffectLine | undefined {
  switch (effect.effectType) {
    case EffectType.DAMAGE_TARGET:
      return {icon: 'attack', amount: effect.amount, label: 'damage', sentence: `Deal ${effect.amount} damage.`, theme: 'attack'};
    case EffectType.BLOCK_TARGET:
      return {icon: 'block', amount: effect.amount, label: 'block', sentence: `Gain ${effect.amount} block.`, theme: 'defend'};
    case EffectType.HEAL_TARGET:
      return {icon: 'heal', amount: effect.amount, label: 'heal', sentence: `Heal ${effect.amount}.`, theme: 'skill'};
    case EffectType.APPLY_STATUS: {
      const label = STATUS_LABEL[effect.status];
      const sentence = `Apply ${effect.amount} ${label}.`;
      const help = statusHelp(effect.status, effect.amount);
      return {icon: STATUS_ICON[effect.status], amount: effect.amount, label, sentence, help, theme: 'debuff'};
    }
    case EffectType.DRAW_EFFECT:
      return {icon: 'draw', amount: 1, label: 'draw', sentence: 'Draw a card.', theme: 'skill'};
    default:
      return undefined;
  }
}

export function effectLines(card: ICard): IEffectLine[] {
  return card.effectList.map(effectLine).filter((line): line is IEffectLine => line !== undefined);
}

/** A card takes the look of its first effect: Shield Bash is an attack, Second Wind a defend. */
export function cardTheme(card: ICard): CardTheme {
  return effectLines(card)[0]?.theme ?? 'skill';
}

/** The class names for a card element, including its theme tint. */
export function cardClass(card: ICard, ...extra: string[]): string {
  return ['card', `card-${cardTheme(card)}`, ...extra].join(' ');
}
