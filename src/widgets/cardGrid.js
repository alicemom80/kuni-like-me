// 순서 카드 묶음: 장면 그림 + 카드 이름 (+ 번호). 이야기 시작 화면과 나의 순서 화면이 함께 쓴다.
// size 'big' = 다 만든 순서를 크게 보여 줄 때, 'small' = 순서를 짜는 중(칸과 쟁반이 함께 있을 때)
import { h, art } from '@공통/widgets/dom.js';
import { sceneOf } from '../data/story.js';

const BIG_ROW = 2;   // 크게 보여 줄 때 줄 수
const SMALL_COLS = 7;

/** cards: [{ id, number?, label, onclick }] */
export function cardNode(storyId, { id, number, label, onclick }) {
  return h(
    'button',
    { class: `od-card press${number ? ' placed' : ''}`, 'aria-label': label, onclick },
    art('scene', id, { class: 'od-pic' }),
    h('span', { class: 'od-name' }, sceneOf(storyId, id).card),
    number ? h('b', { class: 'od-num' }, String(number)) : null,
  );
}

/** 카드 수에 맞춰 한 줄에 몇 장 놓을지 정한다 */
export const columnsFor = (count, size) => (size === 'big'
  ? Math.ceil(count / BIG_ROW)
  : Math.min(SMALL_COLS, Math.ceil(count / 2)));

export function gridOf(children, cols, size) {
  return h('div', { class: `od-grid ${size}`, style: `--cols:${cols}` }, ...children);
}

export function orderGrid(storyId, cards, size, cols = columnsFor(cards.length, size)) {
  return gridOf(cards.map((c) => cardNode(storyId, c)), cols, size);
}
