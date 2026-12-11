// 아이 순서와 카드 켜기·끄기 계산 (화면과 상관없는 순수 함수).
// orders[이야기] : 아이가 만든 순서(카드 id 목록) 또는 null(아직 안 만듦)
// disabled[이야기] : 부모님이 끈 카드 id 목록

import { STORIES } from '../data/story.js';

export const MIN_CARDS = 1; // 카드를 모두 끌 수는 없다

export const allCardIds = (storyId) => STORIES[storyId].scenes.map((s) => s.id);

/** 부모님이 켜 둔 카드 (기본 순서대로) */
export function enabledCards(p, storyId) {
  const off = p.disabled[storyId] ?? [];
  return allCardIds(storyId).filter((id) => !off.includes(id));
}

/**
 * 같이 하기에 쓸 순서. 아직 안 만들었으면 null.
 * 저장한 뒤 부모님이 끈 카드는 빼고, 새로 켠 카드는 끝에 붙인다.
 */
export function savedOrder(p, storyId) {
  const order = p.orders[storyId];
  if (!order) return null;
  const on = enabledCards(p, storyId);
  const kept = order.filter((id) => on.includes(id));
  const added = on.filter((id) => !kept.includes(id));
  return [...kept, ...added];
}

export const hasOrder = (p, storyId) => (savedOrder(p, storyId)?.length ?? 0) > 0;

/** 아이가 만든 순서 저장. 켜 둔 카드를 빠짐없이 한 번씩 담아야 한다 */
export function setOrderChange(p, storyId, order) {
  const on = enabledCards(p, storyId);
  const complete = order.length === on.length && new Set(order).size === order.length && order.every((id) => on.includes(id));
  if (!complete) throw new Error(`[routine] 순서에 빠지거나 겹친 카드가 있어요: ${order.join(',')}`);
  return { orders: { ...p.orders, [storyId]: [...order] } };
}

export const clearOrderChange = (p, storyId) => ({ orders: { ...p.orders, [storyId]: null } });

/** 카드 켜기·끄기. 마지막 남은 카드는 끌 수 없다(아무것도 바꾸지 않음) */
export function toggleCardChange(p, storyId, cardId) {
  if (!allCardIds(storyId).includes(cardId)) throw new Error(`[routine] 없는 카드입니다: ${cardId}`);
  const off = p.disabled[storyId] ?? [];
  const turningOff = !off.includes(cardId);
  if (turningOff && enabledCards(p, storyId).length <= MIN_CARDS) return {};
  const next = turningOff ? [...off, cardId] : off.filter((id) => id !== cardId);
  return { disabled: { ...p.disabled, [storyId]: next } };
}

/** 섞은 새 목록 (원래 목록은 그대로). 원래 순서와 같게 나오면 한 칸 돌린다 */
export function shuffled(ids, rand = Math.random) {
  const list = [...ids];
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  const same = list.length > 1 && list.every((id, i) => id === ids[i]);
  return same ? [...list.slice(1), list[0]] : list;
}
