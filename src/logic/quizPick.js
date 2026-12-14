// O·X 퀴즈: 문제 모음에서 할 때마다 몇 문제를 섞어 고른다.
// ⭕와 ❌가 반씩 나오게 뽑고, 이야기 장면 순서대로 늘어놓는다.

export const QUIZ_COUNT = 10;

function shuffle(list, rand) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * @param {{ scene: string, answer: boolean }[]} items 문제 모음
 * @param {string[]} sceneOrder 이야기 장면 id 순서
 * @param {number} count 고를 문제 수
 * @param {() => number} rand 0 이상 1 미만 난수
 */
export function pickQuiz(items, sceneOrder, count = QUIZ_COUNT, rand = Math.random) {
  if (items.length <= count) return [...items];
  const yes = shuffle(items.filter((q) => q.answer), rand);
  const no = shuffle(items.filter((q) => !q.answer), rand);
  const half = Math.floor(count / 2);
  const takeYes = Math.min(yes.length, Math.max(count - no.length, count - half));
  const chosen = [...yes.slice(0, takeYes), ...no.slice(0, count - takeYes)];
  const rank = (q) => sceneOrder.indexOf(q.scene) * items.length + items.indexOf(q);
  return chosen.sort((a, b) => rank(a) - rank(b));
}
