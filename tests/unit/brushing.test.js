import { describe, expect, test } from 'vitest';
import { germsGone } from '../../src/logic/brushing.js';

describe('germsGone: 문지른 만큼 세균이 도망간다', () => {
  test('no germ leaves before any rubbing', () => {
    expect(germsGone(0, 3)).toBe(0);
  });

  test('one germ leaves per third of progress', () => {
    expect(germsGone(0.34, 3)).toBe(1);
    expect(germsGone(0.67, 3)).toBe(2);
  });

  test('all germs leave at full progress, never more', () => {
    expect(germsGone(1, 3)).toBe(3);
    expect(germsGone(5, 3)).toBe(3);
  });
});
