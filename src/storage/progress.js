// 진행 기록: 브라우저 저장소(localStorage)에만 저장한다. 서버로 보내지 않는다.
import { STORY_IDS } from '../data/story.js';
import { allCardIds } from '../logic/routine.js';
import { DEFAULT_LIMIT_MIN, DAILY_MAX_MIN, MINUTE } from '../app/playtime.js';

export const STORAGE_KEY = 'kuni-like-me';
const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const perStory = (value) => Object.fromEntries(STORY_IDS.map((id) => [id, value()]));

export const emptyProgress = () => ({
  orders: perStory(() => null), // 이야기 → 아이가 만든 순서 또는 null
  disabled: perStory(() => []), // 이야기 → 부모님이 끈 카드
  checks: { day: '', ...perStory(() => []) }, // 오늘 체크리스트에서 체크한 것
  limitMin: DEFAULT_LIMIT_MIN, // 하루 놀이 시간(분)
  day: '', // 놀이 시간을 잰 날
  usedMs: 0,
  bonusMs: 0,
});

/** 기록 지우기: 순서·카드 설정·체크만 처음으로. 놀이 시간은 그대로 둔다 */
export const resetChange = () => {
  const { orders, disabled, checks } = emptyProgress();
  return { orders, disabled, checks };
};

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isDay = (v) => typeof v === 'string' && DAY_PATTERN.test(v);
const amount = (v, max) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : 0);

/** 이야기에 있는 카드 id만, 한 번씩 */
const cardList = (storyId, list) => (Array.isArray(list) ? [...new Set(list.filter((id) => allCardIds(storyId).includes(id)))] : []);

function sanitizeOrders(saved) {
  const source = isObject(saved) ? saved : {};
  return Object.fromEntries(STORY_IDS.map((id) => {
    const list = cardList(id, source[id]);
    return [id, list.length ? list : null];
  }));
}

function sanitizeDisabled(saved) {
  const source = isObject(saved) ? saved : {};
  return Object.fromEntries(STORY_IDS.map((id) => {
    const list = cardList(id, source[id]);
    // 모두 꺼져 있으면 버린다 (적어도 한 장은 켜져 있어야 한다)
    return [id, list.length >= allCardIds(id).length ? [] : list];
  }));
}

function sanitizeChecks(saved) {
  if (!isObject(saved) || !isDay(saved.day)) return emptyProgress().checks;
  return { day: saved.day, ...Object.fromEntries(STORY_IDS.map((id) => [id, cardList(id, saved[id])])) };
}

/** 저장된 값을 칸별로 검사한다. 모양이 틀린 것(예전 스티커 기록 포함)은 버린다 */
export function sanitize(saved) {
  const base = emptyProgress();
  if (!isObject(saved)) return base;
  const dayMs = 24 * 60 * MINUTE;
  return {
    orders: sanitizeOrders(saved.orders),
    disabled: sanitizeDisabled(saved.disabled),
    checks: sanitizeChecks(saved.checks),
    limitMin: saved.limitMin === 1 ? 1 : DEFAULT_LIMIT_MIN,
    day: isDay(saved.day) ? saved.day : '',
    usedMs: amount(saved.usedMs, dayMs),
    bonusMs: amount(saved.bonusMs, DAILY_MAX_MIN * MINUTE),
  };
}

export function createProgressStore(storage = globalThis.localStorage) {
  return {
    load() {
      try {
        return sanitize(JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null'));
      } catch (error) {
        console.warn('[progress] 저장된 기록을 읽지 못해 새로 시작합니다.', error);
        return emptyProgress();
      }
    },
    save(progress) {
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(progress));
        return true;
      } catch (error) {
        console.warn('[progress] 기록을 저장하지 못했습니다.', error);
        return false;
      }
    },
  };
}
