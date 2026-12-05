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

/** Block and statuses as compact chips, in a row whose height is always reserved. */
function renderTags(character: IdentifiedCharacter) {
  const statuses = Object.values(StatusType)
    .map((status) => ({amount: StatusService.amount(character, status), status}))
    .filter(({amount}) => amount > 0);
  return (
    <div className='character-tags'>
      {!!character.block && <span className='tag tag-block' title='Block: absorbs damage first'>🛡 {character.block}</span>}
      {statuses.map(({status, amount}) => (
        <span
          key={status}
          className={`tag status status-${status.toLowerCase()}`}
          title={`${STATUS_LABEL[status]} ${amount}: ${STATUS_HELP[status]}`}
        >
          {STATUS_ICON[status]} {amount}
        </span>
      ))}
    </div>
  );
}

export default function CharacterComponent({character, effect, hero, highlighted}: IProps) {
  const isEnemy = character.characterType === CharacterType.ENEMY;
  const defeated = character.health <= 0;
  const classes = ['character', isEnemy ? 'character-enemy' : 'character-hero'];
  if (highlighted) { classes.push('drop-highlight'); }
  if (defeated) { classes.push('defeated'); }
  const intent = isEnemy && !defeated ? character.intent : undefined;
  return (
    <div
      className={classes.join(' ')}
      data-character-id={character.id}
      {...{[DROP_TARGET_ATTRIBUTE]: character.id}}
    >
      <div className='character-info'>
        <div className='intent' title={intent ? intent.name : undefined}>
          {intent ? describeIntent(intent, character, hero) : ''}
        </div>
        <div className='vitals'>
          <div className='character-name'>{character.name}</div>
          <HealthBarComponent character={character}/>
        </div>
        {renderTags(character)}
      </div>
      <div className='portrait'>
        <img src={isEnemy ? Nightmare : Phoenix} alt={character.name} draggable={false}/>
        {renderEffect(character, effect)}
      </div>
    </div>
  );
}
