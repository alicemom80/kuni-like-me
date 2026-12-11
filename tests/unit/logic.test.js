import { describe, it, expect } from 'vitest';
import {
  allCardIds, enabledCards, savedOrder, hasOrder, setOrderChange, clearOrderChange, toggleCardChange, shuffled,
} from '../../src/logic/routine.js';
import { checklistItems, checkedToday, allChecked, toggleCheckChange } from '../../src/logic/checklist.js';
import { chunksOf } from '../../src/logic/chunks.js';
import {
  MINUTE, DAILY_MAX_MIN, timeState, tickChange, moreTimeChange, remainingMs, capReached,
} from '../../src/app/playtime.js';
import { emptyProgress, sanitize, resetChange, createProgressStore, STORAGE_KEY } from '../../src/storage/progress.js';

const apply = (p, patch) => ({ ...p, ...patch });
const DAY = '2026-12-11';

describe('아이 순서', () => {
  const am = allCardIds('am');

  it('처음에는 순서가 없다', () => {
    expect(savedOrder(emptyProgress(), 'am')).toBeNull();
    expect(hasOrder(emptyProgress(), 'am')).toBe(false);
  });

  it('켜 둔 카드를 모두 한 번씩 담은 순서만 저장한다', () => {
    const order = [...am].reverse();
    const p = apply(emptyProgress(), setOrderChange(emptyProgress(), 'am', order));
    expect(savedOrder(p, 'am')).toEqual(order);
    expect(savedOrder(p, 'pm')).toBeNull();
    expect(() => setOrderChange(emptyProgress(), 'am', am.slice(1))).toThrow();
    expect(() => setOrderChange(emptyProgress(), 'am', [...am.slice(1), am[1]])).toThrow();
  });

  it('저장한 뒤 끈 카드는 빠지고, 다시 켜면 원래 자리로 돌아온다', () => {
    let p = apply(emptyProgress(), setOrderChange(emptyProgress(), 'am', am));
    p = apply(p, toggleCardChange(p, 'am', 'am-eat'));
    expect(savedOrder(p, 'am')).not.toContain('am-eat');
    expect(enabledCards(p, 'am')).toHaveLength(am.length - 1);
    p = apply(p, toggleCardChange(p, 'am', 'am-eat'));
    expect(savedOrder(p, 'am')).toEqual(am);
  });

  it('순서를 만든 뒤 켠 새 카드는 끝에 붙는다', () => {
    let p = apply(emptyProgress(), toggleCardChange(emptyProgress(), 'am', 'am-eat'));
    p = apply(p, setOrderChange(p, 'am', enabledCards(p, 'am')));
    p = apply(p, toggleCardChange(p, 'am', 'am-eat'));
    expect(savedOrder(p, 'am').at(-1)).toBe('am-eat');
  });

  it('마지막 카드는 끌 수 없다', () => {
    let p = emptyProgress();
    for (const id of am) p = apply(p, toggleCardChange(p, 'am', id));
    expect(enabledCards(p, 'am')).toEqual([am.at(-1)]);
  });

  it('순서 지우기', () => {
    const p = apply(emptyProgress(), setOrderChange(emptyProgress(), 'pm', allCardIds('pm')));
    expect(savedOrder(apply(p, clearOrderChange(p, 'pm')), 'pm')).toBeNull();
  });

  it('섞기는 원래 목록을 바꾸지 않고, 같은 순서로 나오지 않는다', () => {
    const ids = ['a', 'b', 'c'];
    const out = shuffled(ids, () => 0.999);
    expect(ids).toEqual(['a', 'b', 'c']);
    expect(out).not.toEqual(ids);
    expect([...out].sort()).toEqual(ids);
  });

});

describe('체크리스트', () => {
  const am = allCardIds('am');

  it('만든 순서가 없으면 쿠니의 순서, 있으면 아이의 순서. 끈 카드는 빠진다', () => {
    let p = emptyProgress();
    expect(checklistItems(p, 'am')).toEqual(am);
    const mine = [...am].reverse();
    p = apply(p, setOrderChange(p, 'am', mine));
    p = apply(p, toggleCardChange(p, 'am', 'am-eat'));
    expect(checklistItems(p, 'am')).toEqual(mine.filter((id) => id !== 'am-eat'));
  });

  it('톡 누르면 체크, 다시 누르면 취소. 이야기끼리 섞이지 않는다', () => {
    let p = apply(emptyProgress(), toggleCheckChange(emptyProgress(), 'am', 'am-bed', DAY));
    expect(checkedToday(p, 'am', DAY)).toEqual(['am-bed']);
    expect(checkedToday(p, 'pm', DAY)).toEqual([]);
    p = apply(p, toggleCheckChange(p, 'am', 'am-bed', DAY));
    expect(checkedToday(p, 'am', DAY)).toEqual([]);
  });

  it('날짜가 바뀌면 새로 시작한다', () => {
    let p = apply(emptyProgress(), toggleCheckChange(emptyProgress(), 'am', 'am-bed', DAY));
    expect(checkedToday(p, 'am', '2026-12-12')).toEqual([]);
    p = apply(p, toggleCheckChange(p, 'pm', 'pm-bath', '2026-12-12'));
    expect(p.checks).toEqual({ day: '2026-12-12', am: [], pm: ['pm-bath'] });
  });

  it('켜 둔 것을 모두 체크하면 다 한 것', () => {
    let p = emptyProgress();
    for (const id of am) p = apply(p, toggleCheckChange(p, 'am', id, DAY));
    expect(allChecked(p, 'am', DAY)).toBe(true);
    expect(allChecked(p, 'pm', DAY)).toBe(false);
  });
});

describe('놀이 시간', () => {
  it('15분을 다 쓰면 끝, 1분 남으면 알림', () => {
    const p = emptyProgress();
    expect(timeState(p)).toBe('ok');
    expect(timeState(apply(p, { usedMs: 14 * MINUTE }))).toBe('warn');
    expect(timeState(apply(p, { usedMs: 15 * MINUTE }))).toBe('over');
  });

  it('날이 바뀌면 처음부터 잰다', () => {
    const p = apply(emptyProgress(), { day: DAY, usedMs: 15 * MINUTE, bonusMs: 5 * MINUTE });
    expect(apply(p, tickChange(p, 0, '2026-12-12'))).toMatchObject({ usedMs: 0, bonusMs: 0 });
  });

  it('더 놀기는 하루 최대 시간까지만', () => {
    let p = apply(emptyProgress(), { usedMs: 15 * MINUTE });
    p = apply(p, moreTimeChange(p, 5));
    expect(remainingMs(p)).toBe(5 * MINUTE);
    for (let i = 0; i < 5; i += 1) p = apply(p, moreTimeChange(p, 5));
    expect(capReached(p)).toBe(true);
    expect(remainingMs(p)).toBe((DAILY_MAX_MIN - 15) * MINUTE);
  });
});

describe('긴 글 나누기', () => {
  it('문장 단위로 나누고, 이어 붙이면 원래 글이 된다', () => {
    const text = '목욕 시간이야! 물이 뜨겁지 않은지 어른이랑 같이 확인하자. 욕실 바닥은 미끄러우니까 천천히 걸어.';
    const chunks = chunksOf(text, 30);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.map(([a, b]) => text.slice(a, b)).join('')).toBe(text);
  });
});

describe('저장', () => {
  it('예전 스티커 기록은 버리고 순서·카드 설정은 남긴다', () => {
    const p = sanitize({
      counts: { sun: 2 },
      stickers: [{ id: 3, kind: 'sun', x: 10, y: 20 }],
      nextId: 4,
      today: { day: DAY, done: ['sun'] },
      orders: { am: ['am-bed', 'nope', 'am-bed'], pm: 'x' },
      disabled: { am: allCardIds('am'), pm: ['pm-snack'] },
    });
    expect(Object.keys(p).sort()).toEqual(Object.keys(emptyProgress()).sort());
    expect(p.orders).toEqual({ am: ['am-bed'], pm: null });
    expect(p.disabled).toEqual({ am: [], pm: ['pm-snack'] });
    expect(sanitize('broken')).toEqual(emptyProgress());
  });

  it('기록 지우기는 놀이 시간을 남긴다', () => {
    const p = apply(emptyProgress(), { usedMs: 3 * MINUTE, orders: { am: ['am-bed'], pm: null } });
    const next = apply(p, resetChange());
    expect(next.usedMs).toBe(3 * MINUTE);
    expect(next.orders).toEqual({ am: null, pm: null });
  });

  it('저장소에 쓰고 다시 읽는다', () => {
    const mem = new Map();
    const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
    const store = createProgressStore(storage);
    const p = apply(emptyProgress(), toggleCheckChange(emptyProgress(), 'pm', 'pm-bath', DAY));
    expect(store.save(p)).toBe(true);
    expect(mem.has(STORAGE_KEY)).toBe(true);
    expect(store.load()).toEqual(p);
  });
});
