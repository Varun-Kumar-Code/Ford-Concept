import { describe, expect, it } from 'vitest';
import { getNextSequenceFrame } from './frameSequence';

describe('getNextSequenceFrame', () => {
  it('advances one frame at a time toward a distant target', () => {
    let frame = 2;
    const visited = [frame];
    while (frame !== 8) {
      frame = getNextSequenceFrame(frame, 8);
      visited.push(frame);
    }
    expect(visited).toEqual([2, 3, 4, 5, 6, 7, 8]);
  });

  it('moves one frame at a time in reverse', () => {
    expect(getNextSequenceFrame(8, 2)).toBe(7);
    expect(getNextSequenceFrame(4, 2)).toBe(3);
  });

  it('changes direction from the displayed frame when the scroll target reverses', () => {
    const currentFrame = getNextSequenceFrame(4, 10);
    expect(currentFrame).toBe(5);
    expect(getNextSequenceFrame(currentFrame, 2)).toBe(4);
  });

  it('keeps the current frame when already at the target', () => {
    expect(getNextSequenceFrame(4, 4)).toBe(4);
  });
});
