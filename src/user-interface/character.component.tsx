import {CharacterType, IdentifiedCharacter, IEnemyIntent} from '../engine/battle/ICharacter';
import {EffectType, IEffect} from '../engine/battle/IEffect';
import {StatusType} from '../engine/battle/IStatus';
import StatusService from '../engine/battle/StatusService';
import CharacterEffectComponent from './character-effect.component';
import './character.component.css';
import HealthBarComponent from './health-bar.component';
import Nightmare from './Nightmare.png';
import Phoenix from './Phoenix.png';
import {STATUS_HELP, STATUS_ICON, STATUS_LABEL} from './statusLabels';
import {DROP_TARGET_ATTRIBUTE} from './useCardDrag';

interface IProps {
  character: IdentifiedCharacter;
  effect?: IEffect;
  /** The hero, so enemy intents can show the damage they will really do. */
  hero?: IdentifiedCharacter;
  /** True while a dragged card is hovering over this character. */
  highlighted?: boolean;
}

function renderEffect(character: IdentifiedCharacter, effect?: IEffect) {
  if (!effect) { return; }
  if ('targetId' in effect && 'amount' in effect && effect.targetId === character.id && effect.amount > 0) {
    return (
      <CharacterEffectComponent
        effect={effect}
      />
    );
  }
}

/** A short summary of an enemy's plan, such as "⚔ 6  🛡 4", with Weak and Vulnerable counted in. */
function describeIntent(intent: IEnemyIntent, enemy: IdentifiedCharacter, hero?: IdentifiedCharacter): string {
  return intent.effectList.map((effect) => {
    switch (effect.effectType) {
      case EffectType.DAMAGE_TARGET:
        return `⚔ ${StatusService.attackDamage(effect.amount, enemy, hero)}`;
      case EffectType.APPLY_STATUS:
        return `${STATUS_ICON[effect.status]} ${effect.amount}`;
      case EffectType.BLOCK_TARGET:
        return `🛡 ${effect.amount}`;
      case EffectType.HEAL_TARGET:
        return `✚ ${effect.amount}`;
      default:
        return '';
    }
  }).filter((part) => part).join('  ');
}

function renderStatuses(character: IdentifiedCharacter) {
  const statuses = Object.values(StatusType)
    .map((status) => ({amount: StatusService.amount(character, status), status}))
    .filter(({amount}) => amount > 0);
  return (
    <div className='statuses'>
      {statuses.map(({status, amount}) => (
        <span key={status} className={`status status-${status.toLowerCase()}`} title={STATUS_HELP[status]}>
          {STATUS_ICON[status]} {STATUS_LABEL[status]} {amount}
        </span>
      ))}
      {!statuses.length && '\u00a0'}
    </div>
  );
}

export default function CharacterComponent({character, effect, hero, highlighted}: IProps) {
  const isEnemy = character.characterType === CharacterType.ENEMY;
  const defeated = character.health <= 0;
  const classes = ['character'];
  if (highlighted) { classes.push('drop-highlight'); }
  if (defeated) { classes.push('defeated'); }
  const intent = isEnemy && !defeated ? character.intent : undefined;
  return (
    <div
      className={classes.join(' ')}
      data-character-id={character.id}
    >
      {renderEffect(character, effect)}
      <div {...{[DROP_TARGET_ATTRIBUTE]: character.id}}>
        <div className='intent' title={intent ? intent.name : undefined}>
          {intent ? describeIntent(intent, character, hero) : '\u00a0'}
        </div>
        {character.name}
        <HealthBarComponent
          character={character}
        />
        <div className='block'>
          {character.block ? `🛡 ${character.block}` : '\u00a0'}
        </div>
        {renderStatuses(character)}
        <div>
          <img src={isEnemy ? Nightmare : Phoenix} className='App-logo' alt={character.name}/>
        </div>
      </div>
    </div>
  );
}
