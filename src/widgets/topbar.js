// 위쪽 막대: 왼쪽 설정(1초 꾹)과 그 아래 다시 듣기. 뒤로 가기는 오른쪽 아래 (아이콘은 한글 앱과 같은 것)
import { h, art } from '@공통/widgets/dom.js';
import { holdable, consumeHeld, PARENT_HOLD_MS } from './hold.js';

const TIP = '1초간 꾹 눌러주세요';
const TIP_MS = 2000;

export function createTopbar(el, app) {
  const tip = h('span', { class: 'ptip', role: 'status', hidden: true }, TIP);
  let tipTimer = null;
  const settings = h(
    'button',
    {
      class: 'pbtn',
      'aria-label': '부모님 메뉴, 1초 동안 누르고 있기',
      onclick: () => {
        if (consumeHeld(settings)) return;
        tip.hidden = false;
        clearTimeout(tipTimer);
        tipTimer = setTimeout(() => { tip.hidden = true; }, TIP_MS);
      },
    },
    art('ui', 'settings', { class: 'ico' }),
  );
  holdable(settings, PARENT_HOLD_MS, () => app.openParentMenu());

  let onBack = null;
  const back = h(
    'button',
    { class: 'backbtn press', hidden: true, onclick: () => { app.sfx.pop(); onBack?.(); } },
  );
  let onReplay = null;
  const replay = h(
    'button',
    { class: 'replaybtn press', 'aria-label': '다시 듣기', hidden: true, onclick: () => { app.sfx.pop(); onReplay?.(); } },
    art('ui', 'speaker', { class: 'ico' }),
  );
  el.replaceChildren(settings, tip, replay, back);

  return {
    /** visible: 막대를 보일지 */
    update(visible) {
      el.hidden = !visible;
      this.setBack(null);
      this.setReplay(null);
    },
    setReplay(handler) {
      onReplay = handler;
      replay.hidden = !handler;
    },
    /** icon: 'back'(뒤로) 또는 'close'(닫기) */
    setBack(handler, label = '', icon = 'back') {
      onBack = handler;
      back.replaceChildren(art('ui', icon, { class: 'ico' }));
      back.hidden = !handler;
      back.setAttribute('aria-label', label);
    },
  };
}
