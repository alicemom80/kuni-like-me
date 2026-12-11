// 하루 놀이 시간: 계산(화면과 상관없음) + 1초마다 재는 시계. 한글-자음편 앱과 같은 동작.
// 시간이 다 되면 잠금 화면으로 가고, 부모님이 1초 눌러 풀 수 있다.

// 시간 제한 스위치. 만들면서 오래 시험할 때만 false 로 바꾼다.
export const TIME_LIMIT_ON = true;

export const MINUTE = 60_000;
export const DEFAULT_LIMIT_MIN = 15;
export const MORE_MINUTES = 5; // 한 번에 늘려 주는 시간(분)
export const DAILY_MAX_MIN = 30; // 하루에 놀 수 있는 시간의 맨 위 (늘려도 이만큼까지만)
export const WARN_BEFORE_MS = MINUTE; // 끝나기 1분 전에 알림
const TICK_MS = 1000;
const MAX_GAP_MS = 5000; // 기기가 잠들었다 깨어난 틈은 이만큼만 센다
const SAVE_EVERY_TICKS = 5;

// 잠금 화면에 보여 주는 화면 밖 놀이 (글로만)
export const MISSIONS = Object.freeze([
  '창밖을 보고 하늘 색을 말해 볼까?',
  '기지개를 쭈욱 켜 볼까?',
  '좋아하는 인형을 꼭 안아 줄까?',
  '어른이랑 물 한 잔 마셔 볼까?',
  '장난감 하나를 제자리에 놓아 볼까?',
]);
export const pickMission = (rnd = Math.random) => MISSIONS[Math.floor(rnd() * MISSIONS.length)];

export const limitMs = (p) => p.limitMin * MINUTE + p.bonusMs;
export const remainingMs = (p) => Math.max(0, limitMs(p) - p.usedMs);

/** 'ok' | 'warn'(1분 이하 남음) | 'over'(다 씀) */
export function timeState(p) {
  const left = limitMs(p) - p.usedMs;
  if (left <= 0) return 'over';
  if (left <= WARN_BEFORE_MS) return 'warn';
  return 'ok';
}

/** 시간이 흐른 만큼의 변경. 날짜가 바뀌었으면 오늘 시간을 처음부터 잰다 */
export function tickChange(p, ms, today) {
  if (p.day !== today) return { day: today, usedMs: ms, bonusMs: 0 };
  return { usedMs: p.usedMs + ms };
}

/** 하루 최대 시간까지 다 열어 줬는가 */
export const capReached = (p) => limitMs(p) >= DAILY_MAX_MIN * MINUTE;
/** 주소 끝에 ?test=1 을 붙였을 때만 시험용 버튼이 보인다 */
export const testMode = () => typeof location !== 'undefined' && /[?&]test=1/.test(location.search);

/** 지금부터 minutes분 더. 하루 합계는 DAILY_MAX_MIN분까지. 더 줄 수 없으면 변경 없음({}) */
export function moreTimeChange(p, minutes) {
  const newLimit = Math.min(Math.max(p.usedMs, limitMs(p)) + minutes * MINUTE, DAILY_MAX_MIN * MINUTE);
  if (newLimit <= p.usedMs) return {};
  return { bonusMs: newLimit - p.limitMin * MINUTE };
}
export const unlockChange = (p) => moreTimeChange(p, MORE_MINUTES);
/** 부모 메뉴 "1분 (시험용)" */
export const testLimitChange = () => ({ limitMin: 1, usedMs: 0, bonusMs: 0 });

/**
 * 1초마다 시간을 잰다.
 * @param update (change, { save }) => void — save 가 true 일 때만 저장소에 쓴다
 */
export function createClock({ getProgress, update, today, isPaused, onWarn, onOver, now = Date.now }) {
  let timer = null;
  let ticks = 0;
  let warned = false;
  let last = now();

  function tick() {
    const t = now();
    const elapsed = Math.min(Math.max(t - last, 0), MAX_GAP_MS);
    last = t;
    if (isPaused()) return;
    ticks += 1;
    update(tickChange(getProgress(), elapsed, today()), { save: ticks % SAVE_EVERY_TICKS === 0 });
    const state = timeState(getProgress());
    if (state === 'ok') warned = false; // 시간을 더 받으면 다시 알릴 수 있게
    if (state === 'warn' && !warned) {
      warned = true;
      onWarn();
    }
    if (state === 'over') onOver();
  }

  return {
    start() {
      clearInterval(timer);
      last = now();
      timer = setInterval(tick, TICK_MS);
    },
    stop() {
      clearInterval(timer);
      timer = null;
    },
  };
}
