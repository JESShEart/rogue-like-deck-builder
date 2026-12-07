import {useEffect, useMemo, useReducer, useState} from 'react';
import {IRun, NodeType, RunScreen} from '../engine/run/IRun';
import RunService, {MAX_DECK_SIZE, MIN_DECK_SIZE, SKIP_GOLD} from '../engine/run/RunService';
import BattleComponent from './battle.component';
import BossPortrait from './boss-portrait.component';
import BountyBoard, {BountiesSign, DangerNote} from './bounty-board.component';
import BountyCleared from './bounty-payout.component';
import {backdropStyle, nodeArt} from './battleBackgrounds';
import './card.component.css';
import CardFace from './card-face.component';
import DeckViewer from './deck-viewer.component';
import {cardClass} from './cardLook';
import {artAtHealth, heroArt} from './heroArt';
import {useArtFade} from './artFade';
import './art-fade.css';
import {findHero} from '../engine/data/Heroes';
import MapComponent from './map.component';
import {useMusic} from './music';
import {NODE_ICON, NODE_LABEL} from './nodeLabels';
import GameButton from './game-button.component';
import Icon from './icon.component';
import './character-effect.component.css';
import Purse, {GoldAmount} from './purse.component';
import './run.component.css';
import {clickSound, pickSound} from './sound';
import {RunAction, runReducer} from './runReducer';
import Shop from './shop.component';

interface IProps {
  readonly initialRun: IRun;
  /** Called with the run each time it changes, to autosave it. */
  readonly onChange?: (run: IRun) => void;
  /** Back to the save slots. */
  readonly onExit: () => void;
}

interface IHealPop {
  readonly amount: number;
  /** Changes with every heal, so a second heal in a row plays again. */
  readonly id: number;
}

/**
 * The last heal the hero got on the map, such as from resting: health that went up
 * while the map is showing. Health a battle changes is never counted, since it
 * reaches the run on the reward screen.
 */
function useHealPop(run: IRun): IHealPop | undefined {
  const [seen, setSeen] = useState(run.health);
  const [pop, setPop] = useState<IHealPop>();
  if (run.health !== seen) {
    setSeen(run.health);
    if (run.health > seen && run.screen === RunScreen.MAP) {
      setPop({amount: run.health - seen, id: (pop?.id ?? 0) + 1});
    }
  }
  return pop;
}

/**
 * The hero standing by the map, beaten up at low health. A rest that heals them past
 * the threshold fades the damaged art out over the healed one.
 */
function MapHero({run, healPop}: {run: IRun; healPop?: IHealPop}) {
  const art = artAtHealth(heroArt(run.heroId), run.health, run.maxHealth);
  const fade = useArtFade(art);
  return (
    <figure className='run-map-hero'>
      <img
        key={healPop?.id ?? 'hero'}
        className={healPop ? 'run-map-hero-healed' : undefined}
        src={art}
        alt={run.heroName}
        draggable={false}
      />
      {fade && (
        <span key={`fade-${fade.key}`} className='art-fade-out' aria-hidden='true'>
          <img src={fade.from} alt='' draggable={false}/>
        </span>
      )}
      {healPop && (
        <div key={healPop.id} className='effect-amount heal map-heal-pop' role='status'>
          <span className='effect-icon'><Icon name='heal'/></span>+{healPop.amount}
        </div>
      )}
    </figure>
  );
}

interface IStatusProps {
  run: IRun;
  onViewDeck: () => void;
  onExit: () => void;
  healPop?: IHealPop;
}

function RunStatus({run, onViewDeck, onExit, healPop}: IStatusProps) {
  return (
    <div className='run-status'>
      <span className='run-hero-name'>{run.heroName}</span>
      <span key={healPop?.id ?? 'hp'} className={healPop ? 'run-hp run-hp-healed' : 'run-hp'}>
        <Icon name='health'/> {run.health}/{run.maxHealth} HP
      </span>
      <Purse gold={run.gold}/>
      <GameButton size='small' className='run-deck-button' onClick={() => { clickSound(); onViewDeck(); }}>
        <Icon name='draw'/> {run.deck.length} cards <span className='run-deck-button-hint'>View deck</span>
      </GameButton>
      {run.map
        ? <span>Stage {run.path.length}/{run.map.floors.length}</span>
        : <span>Bounties {run.bounties.filter((b) => b.cleared).length}/{run.bounties.length}</span>}
      <GameButton size='small' className='run-exit-button' onClick={() => { clickSound(); onExit(); }}>Save &amp; quit</GameButton>
    </div>
  );
}

export default function RunComponent({initialRun, onChange, onExit}: IProps) {
  const [run, dispatch] = useReducer(runReducer, initialRun);
  const [deckOpen, setDeckOpen] = useState(false);
  const [removing, setRemoving] = useState(false);
  const owner = {heroClass: findHero(run.heroId)?.title ?? 'Hero', heroId: run.heroId};
  useMusic(run.screen === RunScreen.BATTLE ? RunService.battleMusic(run) : 'map');
  const healPop = useHealPop(run);
  const status = <RunStatus run={run} onViewDeck={() => setDeckOpen(true)} onExit={onExit} healPop={healPop}/>;

  // autosave: every change to the run is a safe point, including arriving at a fight,
  // so reloading during a battle restarts that battle
  useEffect(() => { onChange?.(run); }, [run, onChange]);
  const deckViewer = deckOpen && (
    <DeckViewer cards={run.deck} title='Your deck' owner={owner} onClose={() => setDeckOpen(false)}/>
  );
  /**
   * Picks a card to remove, by default for free. It stays open after beating the boss, so several can go.
   * A shop sells the removal instead.
   */
  const removeForFree = (cardName: string): RunAction => ({type: 'REMOVE_CARD', cardName});
  const remover = (title: string, stayOpen = false, remove = removeForFree) => removing && (
    <DeckViewer
      cards={run.deck}
      title={title}
      owner={owner}
      onClose={() => setRemoving(false)}
      pick={{
        blocked: RunService.canRemoveCard(run) ? undefined : `Your deck is at the ${MIN_DECK_SIZE} card minimum.`,
        onPick: (cardName) => {
          pickSound();
          if (!stayOpen) { setRemoving(false); }
          dispatch(remove(cardName));
        },
        verb: 'Remove',
      }}
    />
  );

  // a new battle each time the player steps onto a fight
  const battleKey = run.screen === RunScreen.BATTLE ? `${run.currentNodeId}:${run.battleSeed}` : undefined;
  const battle = useMemo(
    () => (battleKey ? RunService.createBattle(run) : undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [battleKey],
  );

  if (run.screen === RunScreen.BATTLE && battle) {
    const node = RunService.currentNode(run);
    return (
      <div className='run'>
        <BattleComponent
          key={battleKey}
          title={<>{node && <Icon name={NODE_ICON[node.type]}/>} {run.encounterName || ''}</>}
          initialState={battle}
          background={node?.background}
          heroArt={heroArt(run.heroId)}
          onFinish={(finished) => dispatch({type: 'FINISH_BATTLE', battle: finished.battle})}
        />
      </div>
    );
  }

  if (run.screen === RunScreen.REWARD) {
    const full = RunService.deckFull(run);
    // the spoils of the fight just won, over the place it was fought
    return (
      <div className='run run-panel run-backdrop run-reward-screen' style={backdropStyle(RunService.currentNode(run)?.background)}>
        {status}
        {run.rewardGold !== undefined && (
          <p className='reward-gold'>You found <GoldAmount amount={run.rewardGold}/> gold</p>
        )}
        <h2>Choose a card to add to your deck</h2>
        {full
          ? (
            <div className='deck-full'>
              <p>
                Your deck is full. It can hold at most {MAX_DECK_SIZE} cards.
                Remove a card to make room, or skip this reward.
              </p>
              <GameButton onClick={() => { clickSound(); setRemoving(true); }}><Icon name='remove'/> Remove a card</GameButton>
            </div>
          )
          : run.message && <p className='run-message'>{run.message}</p>}
        <div className={full ? 'reward-choices reward-choices-full' : 'reward-choices'}>
          {(run.rewardChoices || []).map((card, i) => (
            // eslint-disable-next-line no-restricted-syntax -- one-off: a reward card
            <button
              key={i}
              className='reward-card'
              disabled={full}
              onClick={() => { pickSound(); dispatch({type: 'CHOOSE_REWARD', card}); }}
            >
              <div className={cardClass(card)}><CardFace card={card}/></div>
            </button>
          ))}
        </div>
        <GameButton size='large' className='skip' onClick={() => { clickSound(); dispatch({type: 'CHOOSE_REWARD'}); }}>
          Skip <GoldAmount amount={SKIP_GOLD} sign/>
        </GameButton>
        {remover('Make room in your deck')}
        {deckViewer}
      </div>
    );
  }

  const bounty = RunService.currentBounty(run);
  if (run.screen === RunScreen.BOUNTY && bounty) {
    const arena = RunService.currentNode(run)?.background;
    return (
      <div className='run run-panel run-backdrop bounty-cleared' style={backdropStyle(arena)}>
        {status}
        <BountyCleared
          bounty={bounty}
          background={arena}
          gold={run.rewardGold ?? bounty.gold}
          cards={run.rewardChoices ?? []}
          deckFull={RunService.deckFull(run)}
          onCollect={(card) => dispatch({type: 'COLLECT_BOUNTY', card})}
          onManageDeck={() => setRemoving(true)}
        />
        {remover('Manage your deck', true)}
        {deckViewer}
      </div>
    );
  }

  if (run.screen === RunScreen.REST) {
    const heal = RunService.restHealAmount(run);
    const canRemove = RunService.canRemoveCard(run);
    return (
      <div className='run run-panel run-backdrop run-rest-screen' style={backdropStyle(RunService.currentNode(run)?.background)}>
        {status}
        <h2>A quiet campfire. Choose one.</h2>
        <div className='rest-choices'>
          {/* eslint-disable-next-line no-restricted-syntax -- one-off: a campfire choice card */}
          <button className='rest-choice' onClick={() => { pickSound(); dispatch({type: 'REST'}); }}>
            <Icon name='heal'/>
            <strong>Rest</strong>
            <span>{heal > 0 ? `Recover ${heal} HP` : 'Already at full HP'}</span>
          </button>
          {/* eslint-disable-next-line no-restricted-syntax -- one-off: a campfire choice card */}
          <button
            className='rest-choice'
            disabled={!canRemove}
            onClick={() => { clickSound(); setRemoving(true); }}
          >
            <Icon name='remove'/>
            <strong>Remove a card</strong>
            <span>{canRemove ? 'Take one card out of your deck' : `Your deck can't go below ${MIN_DECK_SIZE} cards`}</span>
          </button>
        </div>
        {remover('Remove a card')}
        {deckViewer}
      </div>
    );
  }

  const shopNode = RunService.currentNode(run);
  if (run.screen === RunScreen.SHOP && shopNode) {
    const art = nodeArt(shopNode);
    return (
      <div className='run run-panel shop-screen' style={art ? {backgroundImage: `url('${art}')`} : undefined}>
        {status}
        <Shop
          run={run}
          onBuyCard={(index) => dispatch({type: 'BUY_CARD', index})}
          onBuyRemoval={() => setRemoving(true)}
          onLeave={() => dispatch({type: 'LEAVE_SHOP'})}
        />
        {remover('Remove a card', false, (cardName) => ({type: 'BUY_REMOVAL', cardName}))}
        {deckViewer}
      </div>
    );
  }

  if (run.screen === RunScreen.WON || run.screen === RunScreen.LOST) {
    const won = run.screen === RunScreen.WON;
    return (
      <div
        className={`run run-panel run-backdrop ${won ? 'run-won' : 'run-lost'}`}
        style={won ? undefined : backdropStyle(RunService.currentNode(run)?.background)}
      >
        <h1>{won ? 'Every bounty is cleared!' : 'Your run is over'}</h1>
        <p>
          {won
            ? `You won with ${run.gold} gold and a deck of ${run.deck.length} cards.`
            : `You fell at stage ${run.path.length} of ${run.map?.floors.length ?? 0}.`}
        </p>
        {won && run.message && <p className='run-message'>{run.message}</p>}
        <div className='run-end-buttons'>
          {won && (
            <GameButton size='large' onClick={() => { clickSound(); setRemoving(true); }}>
              <Icon name='remove'/> Manage your deck
            </GameButton>
          )}
          <GameButton size='large' onClick={() => { clickSound(); onExit(); }}>Back to save slots</GameButton>
        </div>
        {won && remover('Manage your deck', true)}
      </div>
    );
  }

  if (run.screen === RunScreen.BOARD || !run.map || !bounty) {
    return (
      <div className='run run-panel bounty-board-screen wood-buttons'>
        {status}
        <BountiesSign/>
        <BountyBoard run={run} onChoose={(bountyId) => dispatch({type: 'CHOOSE_BOUNTY', bountyId})}/>
        <DangerNote run={run}/>
        {run.message && <p className='run-message'>{run.message}</p>}
        {deckViewer}
      </div>
    );
  }

  const map = run.map;
  return (
    <div className='run run-panel run-map-screen'>
      <MapHero run={run} healPop={healPop}/>
      {status}
      <BossPortrait boss={bounty.boss} background={map.floors[map.floors.length - 1][0]?.background}/>
      <h2>{run.path.length ? 'Choose your next stop' : 'Choose your path'}</h2>
      {run.message && <p className='run-message'>{run.message}</p>}
      <MapComponent
        map={map}
        path={run.path}
        available={RunService.availableNodes(run)}
        onChoose={(nodeId) => dispatch({type: 'CHOOSE_NODE', nodeId})}
      />
      <div className='map-legend'>
        {Object.values(NodeType).map((type) => (
          <span key={type}><Icon name={NODE_ICON[type]} className={`node-icon-${type.toLowerCase()}`}/> {NODE_LABEL[type]}</span>
        ))}
      </div>
      {deckViewer}
    </div>
  );
}
