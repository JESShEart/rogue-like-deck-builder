import {CharacterType, IdentifiedCharacter, IEnemyIntent} from '../engine/battle/ICharacter';
import {EffectType, IEffect} from '../engine/battle/IEffect';
import CharacterEffectComponent from './character-effect.component';
import './character.component.css';
import HealthBarComponent from './health-bar.component';
import Nightmare from './Nightmare.png';
import Phoenix from './Phoenix.png';
import {DROP_TARGET_ATTRIBUTE} from './useCardDrag';

interface IProps {
  character: IdentifiedCharacter;
  effect?: IEffect;
  /** True while a dragged card is hovering over this character. */
  highlighted?: boolean;
}

function renderEffect(character: IdentifiedCharacter, effect?: IEffect) {
  if (!effect) { return; }
  if ('targetId' in effect && 'amount' in effect && effect.targetId === character.id) {
    return (
      <CharacterEffectComponent
        effect={effect}
      />
    );
  }
}

/** A short summary of an enemy's plan, such as "⚔ 6  🛡 4". */
function describeIntent(intent: IEnemyIntent): string {
  return intent.effectList.map((effect) => {
    switch (effect.effectType) {
      case EffectType.DAMAGE_TARGET:
        return `⚔ ${effect.amount}`;
      case EffectType.BLOCK_TARGET:
        return `🛡 ${effect.amount}`;
      case EffectType.HEAL_TARGET:
        return `✚ ${effect.amount}`;
      default:
        return '';
    }
  }).filter((part) => part).join('  ');
}

export default function CharacterComponent({character, effect, highlighted}: IProps) {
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
          {intent ? describeIntent(intent) : ' '}
        </div>
        {character.name}
        <HealthBarComponent
          character={character}
        />
        <div className='block'>
          {character.block ? `🛡 ${character.block}` : ' '}
        </div>
        <div>
          <img src={isEnemy ? Nightmare : Phoenix} className='App-logo' alt={character.name}/>
        </div>
      </div>
    </div>
  );
}
