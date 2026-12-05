/**
 * Lets only one card be dragged at a time.
 *
 * Multi-touch screens can start a drag on several cards at once. The drag
 * library registers a document-wide "dropped" listener per dragging card, so
 * dropping one card could play every card being held. A card must acquire the
 * lock before it may start dragging, and the lock is released once the drag ends
 * or every pointer has been lifted.
 */
export default class DragLock {
  private activeId?: number;

  public get active(): number | undefined {
    return this.activeId;
  }

  public isLocked(): boolean {
    return this.activeId !== undefined;
  }

  /** Returns true when the given card now holds the lock. */
  public acquire(id: number): boolean {
    if (this.activeId === undefined) {
      this.activeId = id;
    }
    return this.activeId === id;
  }

  public release(): void {
    this.activeId = undefined;
  }
}
