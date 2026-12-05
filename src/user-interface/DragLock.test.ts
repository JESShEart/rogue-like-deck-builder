import DragLock from './DragLock';

describe('DragLock', () => {
  it('starts unlocked', () => {
    const lock = new DragLock();
    expect(lock.isLocked()).toBe(false);
    expect(lock.active).toBeUndefined();
  });

  it('lets the first card acquire the lock', () => {
    const lock = new DragLock();
    expect(lock.acquire(3)).toBe(true);
    expect(lock.isLocked()).toBe(true);
    expect(lock.active).toBe(3);
  });

  it('refuses a second card while one is held', () => {
    const lock = new DragLock();
    lock.acquire(3);
    expect(lock.acquire(5)).toBe(false);
    expect(lock.active).toBe(3);
  });

  it('lets the holding card re-acquire', () => {
    const lock = new DragLock();
    lock.acquire(3);
    expect(lock.acquire(3)).toBe(true);
  });

  it('allows a new card after release', () => {
    const lock = new DragLock();
    lock.acquire(3);
    lock.release();
    expect(lock.acquire(5)).toBe(true);
    expect(lock.active).toBe(5);
  });
});
