// 잠금 화면: 놀이 시간이 다 되면. 잠든 쿠니 + 화면 밖 놀이. 부모님이 1초 누르면 다시 논다.
import { h, art } from '@공통/widgets/dom.js';
import { holdable, PARENT_HOLD_MS } from '../widgets/hold.js';
import { pickMission, unlockChange, capReached } from '../app/playtime.js';
import { LINES } from '../data/story.js';

export const lockScreen = {
  showBar: false,
  background: null,
  render(root, app, { resume = { name: 'pick', params: {} } } = {}) {
    const hold = h('button', { class: 'lk-hold', 'aria-label': '부모님: 1초 동안 누르면 다시 놀 수 있어요' }, '🔒 부모님: 1초 동안 누르기');
    holdable(hold, PARENT_HOLD_MS, () => {
      app.update((p) => unlockChange(p));
      app.sfx.yes();
      app.go(resume.name, resume.params);
      app.say('unlock');
    });
    root.append(
      h('div', { class: 'scene lk-bg' }, art('background', 'room-pm', { class: 'scene-bg' })),
      h('div', { class: 'lk-zzz', 'aria-hidden': 'true' }, 'Z z z'),
      art('character', 'kuni-sleep', { class: 'lk-kuni', alt: '잠든 쿠니' }),
      h('p', { class: 'lk-text' }, LINES.lock),
      h('p', { class: 'lk-mission' }, pickMission()),
      ...(capReached(app.progress) ? [] : [hold]), // 하루 최대 시간을 다 쓰면 풀기 버튼이 없다
    );
    app.say('lock');
  },
};
