import React from 'react';
import {DragDropContainer} from 'react-drag-drop-container';
import {IdentifiedCard} from '../engine/battle/ICard';
import './card.component.css';

interface IProps {
  card: IdentifiedCard;
  onClick: (cardId: number, targetId: number) => any;
  onDragStart?: (cardId: number) => any;
  onDragEnd?: (cardId: number) => any;
  noDragging?: boolean;
}

export default class CardComponent extends React.Component<IProps> {
  constructor(props: IProps) {
    super(props);
    this.cardClicked = this.cardClicked.bind(this);
    this.dragStarted = this.dragStarted.bind(this);
    this.dragEnded = this.dragEnded.bind(this);
  }

  public render() {
    return (
      <DragDropContainer
        targetKey='character'
        dragData={this.props.card}
        onDrop={this.cardClicked}
        onDragStart={this.dragStarted}
        onDragEnd={this.dragEnded}
        noDragging={this.props.noDragging}
      >
        <div className='card'>
          <div>{this.props.card.cost}</div>
          <div>{this.props.card.name}</div>
        </div>
      </DragDropContainer>
    );
  }

  private cardClicked({dragData, dropData}) {
    // The drag library listens for drops on the whole document, so this
    // handler also hears drops of other cards. Only react to our own.
    if (!dragData || dragData.id !== this.props.card.id) { return; }
    this.props.onClick(this.props.card.id, dropData);
  }

  private dragStarted() {
    if (this.props.onDragStart) { this.props.onDragStart(this.props.card.id); }
  }

  private dragEnded() {
    if (this.props.onDragEnd) { this.props.onDragEnd(this.props.card.id); }
  }
}
