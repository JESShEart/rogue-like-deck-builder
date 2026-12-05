// @vitest-environment jsdom
import {cleanup, fireEvent, render, screen} from '@testing-library/react';
import {REWARD_POOL, STARTER_DECK} from '../engine/data/Cards';
import {IRun, NodeType, RunScreen} from '../engine/run/IRun';
import RunService, {MAX_DECK_SIZE, MIN_DECK_SIZE} from '../engine/run/RunService';
import RunComponent from './run.component';

afterEach(cleanup);

const fresh = () => RunService.create(4);

describe('RunComponent', () => {
  it('shows the map with only the first floor open', () => {
    const run = fresh();
    render(<RunComponent initialRun={run} newSeed={() => 1}/>);
    const enabled = screen.getAllByRole('button').filter((b) => b.className.includes('map-node') && !b.hasAttribute('disabled'));
    expect(enabled).toHaveLength(run.map.floors[0].length);
    expect(screen.getByText('70/70 HP')).toBeTruthy();
  });

  it('adds the chosen reward card to the deck and returns to the map', () => {
    const run: IRun = {...fresh(), rewardChoices: REWARD_POOL.slice(0, 3), screen: RunScreen.REWARD};
    render(<RunComponent initialRun={run} newSeed={() => 1}/>);
    expect(screen.getByText('Choose a card to add to your deck')).toBeTruthy();
    fireEvent.click(screen.getByText(REWARD_POOL[1].name));
    expect(screen.getByText(`${REWARD_POOL[1].name} added to your deck.`)).toBeTruthy();
    expect(screen.getByText('11 cards')).toBeTruthy();
  });

  it('can skip the reward', () => {
    const run: IRun = {...fresh(), rewardChoices: REWARD_POOL.slice(0, 3), screen: RunScreen.REWARD};
    render(<RunComponent initialRun={run} newSeed={() => 1}/>);
    fireEvent.click(screen.getByText('Skip'));
    expect(screen.getByText('10 cards')).toBeTruthy();
  });

  const atRest = (deck = fresh().deck): IRun => {
    const run = fresh();
    const rest = run.map.floors.flat().find((n) => n.type === NodeType.REST)!;
    const before = run.map.floors[rest.floor - 1].find((n) => n.next.includes(rest.id))!;
    return RunService.chooseNode({...run, currentNodeId: before.id, deck, health: 20, path: [before.id]}, rest.id);
  };

  it('heals at a rest stop', () => {
    let run = fresh();
    const rest = run.map.floors.flat().find((n) => n.type === NodeType.REST)!;
    const before = run.map.floors[rest.floor - 1].find((n) => n.next.includes(rest.id))!;
    run = {...run, currentNodeId: before.id, health: 20, path: [before.id]};
    render(<RunComponent initialRun={run} newSeed={() => 1}/>);
    fireEvent.click(screen.getAllByRole('button', {name: new RegExp(`Rest, floor ${rest.floor + 1}`)})[0]);
    expect(screen.getByText('A quiet campfire. Choose one.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', {name: /Recover 21 HP/}));
    expect(screen.getByText('You rest and recover 21 HP.')).toBeTruthy();
    expect(screen.getByText('41/70 HP')).toBeTruthy();
  });

  it('removes a card at a rest stop after confirming', () => {
    render(<RunComponent initialRun={atRest([...fresh().deck, REWARD_POOL[0]])} newSeed={() => 1}/>);
    fireEvent.click(screen.getByRole('button', {name: /Remove a card/}));
    fireEvent.click(screen.getByRole('button', {name: 'Remove Strike'}));
    expect(screen.getByText('Remove one Strike from your deck?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', {name: 'Yes, remove Strike'}));
    expect(screen.getByText('Strike removed from your deck.')).toBeTruthy();
    expect(screen.getByText('10 cards')).toBeTruthy();
    expect(screen.getByText('20/70 HP')).toBeTruthy();
  });

  it(`won't remove a card from a ${MIN_DECK_SIZE} card deck`, () => {
    render(<RunComponent initialRun={atRest()} newSeed={() => 1}/>);
    const remove = screen.getByRole('button', {name: /Remove a card/}) as HTMLButtonElement;
    expect(remove.disabled).toBe(true);
    expect(screen.getByText(`Your deck can't go below ${MIN_DECK_SIZE} cards`)).toBeTruthy();
  });

  it('shows the deck from the map, grouped by card', () => {
    render(<RunComponent initialRun={fresh()} newSeed={() => 1}/>);
    fireEvent.click(screen.getByRole('button', {name: /View deck/}));
    const viewer = screen.getByRole('dialog', {name: 'Your deck'});
    expect(viewer.textContent).toContain('×5');
    expect(screen.getByLabelText('4 copies')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', {name: /Close/}));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it(`asks for room before taking a reward into a ${MAX_DECK_SIZE} card deck`, () => {
    const deck = Array.from({length: MAX_DECK_SIZE}, (_, i) => STARTER_DECK[i % STARTER_DECK.length]);
    const run: IRun = {...fresh(), deck, rewardChoices: REWARD_POOL.slice(0, 3), screen: RunScreen.REWARD};
    render(<RunComponent initialRun={run} newSeed={() => 1}/>);
    expect(screen.getByText(/Your deck is full/)).toBeTruthy();
    const reward = screen.getByText(REWARD_POOL[1].name).closest('button') as HTMLButtonElement;
    expect(reward.disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', {name: /Remove a card/}));
    fireEvent.click(screen.getByRole('button', {name: 'Remove Defend'}));
    fireEvent.click(screen.getByRole('button', {name: 'Yes, remove Defend'}));
    expect(screen.getByText('Defend removed from your deck.')).toBeTruthy();
    expect(screen.queryByText(/Your deck is full/)).toBeNull();
    fireEvent.click(screen.getByText(REWARD_POOL[1].name));
    expect(screen.getByText(`${MAX_DECK_SIZE} cards`)).toBeTruthy();
  });

  it('lets the player trim their deck after beating the boss, down to the minimum', () => {
    const run: IRun = {...fresh(), deck: [...STARTER_DECK, REWARD_POOL[0], REWARD_POOL[1]], screen: RunScreen.WON};
    render(<RunComponent initialRun={run} newSeed={() => 1}/>);
    fireEvent.click(screen.getByRole('button', {name: /Manage your deck/}));
    expect(screen.getByText(`A deck holds ${MIN_DECK_SIZE} to ${MAX_DECK_SIZE} cards.`)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', {name: 'Remove Strike'}));
    fireEvent.click(screen.getByRole('button', {name: 'Yes, remove Strike'}));
    fireEvent.click(screen.getByRole('button', {name: 'Remove Strike'}));
    fireEvent.click(screen.getByRole('button', {name: 'Yes, remove Strike'}));
    expect(screen.getByText(`Your deck is at the ${MIN_DECK_SIZE} card minimum.`)).toBeTruthy();
    expect((screen.getByRole('button', {name: 'Remove Defend'}) as HTMLButtonElement).disabled).toBe(true);
  });

  it('offers a new run after losing', () => {
    const run: IRun = {...fresh(), health: 0, path: ['0-0', '1-0'], screen: RunScreen.LOST};
    render(<RunComponent initialRun={run} newSeed={() => 9}/>);
    expect(screen.getByText('Your run is over')).toBeTruthy();
    fireEvent.click(screen.getByText('New run'));
    expect(screen.getByText('Choose your path')).toBeTruthy();
    expect(screen.getByText('70/70 HP')).toBeTruthy();
  });

  it('celebrates a won run', () => {
    render(<RunComponent initialRun={{...fresh(), screen: RunScreen.WON}} newSeed={() => 1}/>);
    expect(screen.getByText('You defeated the Overlord!')).toBeTruthy();
  });
});
