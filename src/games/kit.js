// 놀이 공통 도구: 놀이 묶음(session), 문지르기, 거품, 무반응 안내, 누르기.
import { art } from '@공통/widgets/dom.js';

const IDLE_MS = 8000; // 이만큼 가만히 있으면 쿠니가 다시 안내
const BUBBLE_MS = 900;
const TAP_AMOUNT = 0.06; // 문지르지 않고 톡 눌러도 조금씩 닦인다
const RUB_SCREENS = 2.5; // 판 너비의 이 배만큼 문지르면 한 그림이 끝난다

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * 손가락이 el 안 어디쯤인지 (0~1, 왼쪽 위가 0,0).
 * 세로로 든 휴대폰은 화면 전체를 시계 방향으로 90도 눕혀 보여 주므로(base.css) 화면 좌표의 가로·세로가 el 의 세로·가로와 바뀐다.
 */
export function localPoint(el, e) {
  const box = el.getBoundingClientRect();
  const across = (e.clientX - box.left) / box.width;
  const down = (e.clientY - box.top) / box.height;
  const turned = typeof matchMedia === 'function' && matchMedia('(orientation: portrait)').matches;
  return turned ? { x: down, y: 1 - across } : { x: across, y: down };
}

/** 놀이 하나의 묶음: 화면을 떠나면 stop() → 타이머를 모두 멈추고, 남은 단계는 진행하지 않는다 */
export function createSession() {
  const cleanups = [];
  const session = {
    stopped: false,
    add: (fn) => cleanups.push(fn),
    stop() {
      session.stopped = true;
      cleanups.splice(0).forEach((fn) => fn());
    },
  };
  return session;
}

/** 가만히 있으면 onIdle (계속 반복). 누를 때마다 reset() */
export function idleHint(session, onIdle, ms = IDLE_MS) {
  let timer = null;
  const reset = () => {
    clearTimeout(timer);
    if (session.stopped) return;
    timer = setTimeout(() => {
      onIdle();
      reset();
    }, ms);
  };
  const stop = () => clearTimeout(timer);
  session.add(stop);
  return { reset, stop };
}

/** 문지르기: 손가락이 움직인 거리만큼 onRub(양, 이벤트). 화면 스크롤과 다투지 않게 CSS 에서 touch-action: none */
export function rubbable(el, onRub) {
  let last = null;
  el.addEventListener('pointerdown', (e) => {
    last = { x: e.clientX, y: e.clientY };
    el.setPointerCapture?.(e.pointerId);
    onRub(TAP_AMOUNT, e);
  });
  el.addEventListener('pointermove', (e) => {
    if (!last) return;
    const moved = Math.hypot(e.clientX - last.x, e.clientY - last.y);
    last = { x: e.clientX, y: e.clientY };
    onRub(moved / (el.clientWidth * RUB_SCREENS), e);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((type) => el.addEventListener(type, () => { last = null; }));
}

export function spawnBubble(layer, e) {
  const box = layer.getBoundingClientRect();
  if (!box.width) return;
  const bubble = art('prop', 'prop-bubbles', { class: 'bubble-pop' });
  const at = localPoint(layer, e);
  bubble.style.left = `${at.x * 100}%`;
  bubble.style.top = `${at.y * 100}%`;
  layer.append(bubble);
  setTimeout(() => bubble.remove(), BUBBLE_MS);
}

/** 한 곳을 times 번 누를 때까지 기다린다 (반짝이며 "눌러 봐"). 누를 때마다 onTap(몇 번째) */
export function tapOn(app, session, el, line, { times = 1, onTap = () => {}, speak = true } = {}) {
  return new Promise((resolve) => {
    let count = 0;
    el.classList.add('tap-me');
    const hint = idleHint(session, () => app.say(line));
    const handler = () => {
      if (session.stopped) return;
      count += 1;
      hint.reset();
      onTap(count);
      if (count < times) return;
      hint.stop();
      el.classList.remove('tap-me');
      el.removeEventListener('click', handler);
      resolve();
    };
    el.addEventListener('click', handler);
    if (speak) app.say(line);
    hint.reset();
  });
}
