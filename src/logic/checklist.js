// 체크리스트 계산 (화면과 상관없는 순수 함수).
// checks = { day: '2026-12-11', am: [체크한 카드 id], pm: [...] }. 날짜가 바뀌면 빈 목록부터 다시 시작한다.
import { enabledCards, savedOrder, allCardIds } from './routine.js';

export const localDay = (date = new Date()) => {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/** 화면에 늘어놓을 할 일: 아이가 만든 순서, 없으면 쿠니의 순서. 부모님이 끈 것은 빠진다 */
export const checklistItems = (p, storyId) => savedOrder(p, storyId) ?? enabledCards(p, storyId);

/** 오늘 체크한 것 가운데 지금 목록에 있는 것 */
export function checkedToday(p, storyId, day = localDay()) {
  if (p.checks.day !== day) return [];
  const items = checklistItems(p, storyId);
  return (p.checks[storyId] ?? []).filter((id) => items.includes(id));
}

export const allChecked = (p, storyId, day = localDay()) => {
  const items = checklistItems(p, storyId);
  return items.length > 0 && checkedToday(p, storyId, day).length === items.length;
};

/** 톡 누르면 체크, 다시 누르면 취소 */
export function toggleCheckChange(p, storyId, cardId, day = localDay()) {
  if (!allCardIds(storyId).includes(cardId)) throw new Error(`[checklist] 없는 카드입니다: ${cardId}`);
  const base = p.checks.day === day ? p.checks : { day, am: [], pm: [] };
  const list = base[storyId] ?? [];
  const next = list.includes(cardId) ? list.filter((id) => id !== cardId) : [...list, cardId];
  return { checks: { ...base, day, [storyId]: next } };
}
