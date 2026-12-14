import { describe, it, expect } from 'vitest';
import { pickQuiz, QUIZ_COUNT } from '../../src/logic/quizPick.js';
import { STORIES, QUIZ } from '../../src/data/story.js';

// 매번 같은 결과가 나오는 난수 (테스트용)
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

describe('O·X 퀴즈 고르기', () => {
  for (const story of Object.values(STORIES)) {
    const order = story.scenes.map((s) => s.id);
    const pool = QUIZ[story.id];

    it(`${story.id}: 문제 모음이 20개이고 id가 겹치지 않는다`, () => {
      expect(pool).toHaveLength(20);
      expect(new Set(pool.map((q) => q.id)).size).toBe(pool.length);
    });

    it(`${story.id}: 10문제를 고르고 ⭕·❌가 5개씩이다`, () => {
      for (let seed = 1; seed <= 30; seed += 1) {
        const picked = pickQuiz(pool, order, QUIZ_COUNT, seeded(seed));
        expect(picked).toHaveLength(10);
        expect(new Set(picked.map((q) => q.id)).size).toBe(10);
        expect(picked.filter((q) => q.answer)).toHaveLength(5);
      }
    });

    it(`${story.id}: 고른 문제는 장면 순서대로 놓인다`, () => {
      const picked = pickQuiz(pool, order, QUIZ_COUNT, seeded(7));
      const ranks = picked.map((q) => order.indexOf(q.scene));
      expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    });

    it(`${story.id}: 할 때마다 다른 문제가 나올 수 있다`, () => {
      const sets = new Set([1, 2, 3, 4, 5].map((seed) => pickQuiz(pool, order, QUIZ_COUNT, seeded(seed)).map((q) => q.id).join()));
      expect(sets.size).toBeGreaterThan(1);
    });
  }

  it('문제가 고를 수보다 적으면 모두 낸다', () => {
    const few = [{ id: 'a', scene: 's', answer: true }, { id: 'b', scene: 's', answer: false }];
    expect(pickQuiz(few, ['s'], 10)).toHaveLength(2);
  });
});
