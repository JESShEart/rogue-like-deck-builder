import {CharacterType, IdentifiedCharacter} from '../engine/battle/ICharacter';
import {IEffect} from '../engine/battle/IEffect';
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

export default function CharacterComponent({character, effect, highlighted}: IProps) {
  const isEnemy = character.characterType === CharacterType.ENEMY;
  return (
    <div
      className={highlighted ? 'character drop-highlight' : 'character'}
    >
      {renderEffect(character, effect)}
      <div {...{[DROP_TARGET_ATTRIBUTE]: character.id}}>
        {character.name}
        <HealthBarComponent
          character={character}
        />
        <div>
          <img src={isEnemy ? Nightmare : Phoenix} className='App-logo' alt={character.name}/>
        </div>
      </div>
    </div>
  );
}
