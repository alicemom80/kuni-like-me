// 쪽 넘김: 책 가운데(책등)를 축으로 종이 반쪽이 넘어간다.
// 앞으로(+1): 예전 쪽의 오른쪽 반이 왼쪽으로 넘어가며, 뒷면에 새 쪽의 왼쪽 반이 보인다.
// 뒤로(-1): 거꾸로. 새 쪽 그림은 이미 아래에 깔려 있고, 그 위에 잠깐 덮개만 얹었다가 치운다.
import { h } from '@공통/widgets/dom.js';

const FLIP_MS = 650;
let running = null; // 지금 넘어가는 중인 { animation, parts }

/** src 그림의 한쪽 반만 보이는 칸 */
const half = (src, side, extra = '') => h(
  'div',
  { class: `pt-half ${side} ${extra}`.trim() },
  h('img', { class: `pt-img ${side}`, src, alt: '', draggable: 'false' }),
);

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function turnPage(pageEl, oldSrc, newSrc, dir) {
  running?.animation.finish();
  if (!oldSrc || oldSrc === newSrc || calm()) return;
  const forward = dir > 0;
  const still = half(oldSrc, forward ? 'left' : 'right');
  const leaf = h(
    'div',
    { class: `pt-leaf ${forward ? 'right' : 'left'}` },
    half(oldSrc, forward ? 'right' : 'left', 'pt-face front'),
    half(newSrc, forward ? 'left' : 'right', 'pt-face back'),
  );
  pageEl.append(still, leaf);
  const animation = leaf.animate(
    [{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${forward ? -180 : 180}deg)` }],
    { duration: FLIP_MS, easing: 'cubic-bezier(0.45, 0.05, 0.35, 1)' },
  );
  const job = { animation };
  running = job;
  const cleanUp = () => {
    still.remove();
    leaf.remove();
    if (running === job) running = null;
  };
  animation.addEventListener('finish', cleanUp);
  animation.addEventListener('cancel', cleanUp);
}
