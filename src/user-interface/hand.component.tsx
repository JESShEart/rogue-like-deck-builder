import React from 'react';
import {IdentifiedCard} from '../engine/battle/ICard';
import CardComponent from './card.component';
import DragLock from './DragLock';
import './hand.component.css';

interface IProps {
  hand: IdentifiedCard[];
  playCard: (cardId: number, targetId: number) => void;
}

interface IState {
  activeCardId?: number;
}

export default class HandComponent extends React.Component<IProps, IState> {
  private dragLock = new DragLock();

  constructor(props: any) {
    super(props);
    this.state = {};
    this.playCard = this.playCard.bind(this);
    this.startDrag = this.startDrag.bind(this);
    this.endDrag = this.endDrag.bind(this);
    this.onPointerRelease = this.onPointerRelease.bind(this);
  }

  public componentDidMount() {
    // A tap without movement never fires the drag library's drag end, so also
    // release the lock once every finger (or the mouse button) is lifted.
    document.addEventListener('mouseup', this.onPointerRelease);
    document.addEventListener('touchend', this.onPointerRelease);
    document.addEventListener('touchcancel', this.onPointerRelease);
  }

  public componentWillUnmount() {
    document.removeEventListener('mouseup', this.onPointerRelease);
    document.removeEventListener('touchend', this.onPointerRelease);
    document.removeEventListener('touchcancel', this.onPointerRelease);
  }

  public render() {
    return (
      <div className='hand-container'>
        <div className='hand'>
          {this.props.hand.map((card, key) => this.renderCard(card, key))}
        </div>
      </div>
    );
  }

  private renderCard(card: IdentifiedCard, key: number) {
    const activeCardId = this.state.activeCardId;
    return (
      <span
        key={key}
        className='card-container'
      >
        <CardComponent
          card={card}
          onClick={this.playCard}
          onDragStart={this.startDrag}
          onDragEnd={this.endDrag}
          noDragging={activeCardId !== undefined && activeCardId !== card.id}
        />
      </span>
    );
  }

  private startDrag(cardId: number) {
    if (this.dragLock.acquire(cardId) && this.state.activeCardId !== cardId) {
      this.setState({activeCardId: cardId});
    }
  }

  private endDrag(cardId: number) {
    if (this.dragLock.active === cardId) {
      this.releaseLock();
    }
  }

  private onPointerRelease(e: Event) {
    if ('touches' in e && (e as TouchEvent).touches.length > 0) {
      // other fingers are still down; keep the current card locked in
      return;
    }
    this.releaseLock();
  }

  private releaseLock() {
    if (!this.dragLock.isLocked()) { return; }
    this.dragLock.release();
    this.setState({activeCardId: undefined});
  }

  private playCard(cardId: number, targetId: number) {
    this.props.playCard(cardId, targetId);
  }
}
