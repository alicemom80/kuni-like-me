// 부모님 메뉴 (설정 버튼을 1초 누르면 열림). 구성·모양·동작은 한글-자음편 앱과 같고,
// 이 앱에 필요한 "카드 고르기"·"순서 다시 만들기"가 더 있다.
import { h } from '@공통/widgets/dom.js';
import { STORIES, STORY_IDS } from '../data/story.js';
import { clearOrderChange, enabledCards, hasOrder, toggleCardChange } from '../logic/routine.js';
import {
  remainingMs, MINUTE, MORE_MINUTES, DAILY_MAX_MIN, DEFAULT_LIMIT_MIN, capReached, testMode, moreTimeChange, testLimitChange,
} from '../app/playtime.js';
import { resetChange } from '../storage/progress.js';

const INSTAGRAM_URL = 'https://www.instagram.com/alicemom80/';
const COPYRIGHT = '© 2026 alicemom80. All rights reserved.';
const ACTIVITY_SCREENS = ['book', 'quiz', 'order', 'checklist']; // "놀이 그만하고 나가기"가 보이는 화면
const REDRAW_SCREENS = ['order', 'checklist']; // 순서·카드를 바꾸고 닫으면 다시 그리는 화면

export function createParentMenu(stage, app) {
  let modal = null;
  let armed = false;
  let view = 'main'; // 'main' | 이야기 id (카드 고르기)
  let openedWith = null; // 열 때의 기록 (바뀌었는지 보려고)

  function close() {
    modal?.remove();
    modal = null;
    armed = false;
    view = 'main';
  }

  /** 닫기 버튼: 순서·카드를 바꿨으면 지금 화면에 바로 보이게 한다 */
  function done() {
    const { orders, disabled } = app.progress;
    const changed = openedWith && (openedWith.orders !== orders || openedWith.disabled !== disabled);
    const { name, params } = app.current;
    close();
    if (changed && REDRAW_SCREENS.includes(name)) app.go(name, { ...params, redo: false });
  }

  function apply(change, message) {
    app.update(change);
    if (message) app.toast(message);
    render();
  }

  const row = (label, ...controls) => h('div', { class: 'row' }, h('span', {}, label), h('span', { class: 'ctrls' }, ...controls));

  function moreTime() {
    if (capReached(app.progress)) {
      app.toast(`오늘은 최대 ${DAILY_MAX_MIN}분까지 놀 수 있어요`);
      return;
    }
    apply((q) => moreTimeChange(q, MORE_MINUTES), `${MORE_MINUTES}분 더 놀 수 있어요 (하루 최대 ${DAILY_MAX_MIN}분)`);
  }

  function resetButton() {
    return h(
      'button',
      {
        class: armed ? 'danger' : '',
        onclick: () => {
          if (!armed) {
            armed = true;
            render();
            return;
          }
          app.update(resetChange());
          close();
          app.go('pick');
          app.toast('진행 기록을 지웠어요');
        },
      },
      armed ? '한 번 더 누르면 지워져요' : '지우기',
    );
  }

  function storyRow(id) {
    const story = STORIES[id];
    const p = app.progress;
    return row(
      `${story.title} (카드 ${enabledCards(p, id).length}/${story.scenes.length})`,
      h('button', { onclick: () => { view = id; render(); } }, '카드 고르기'),
      h('button', {
        disabled: !hasOrder(p, id),
        onclick: () => apply((q) => clearOrderChange(q, id), `${story.title} 순서를 지웠어요. 다음에 아이가 새로 만들어요`),
      }, '순서 다시 만들기'),
    );
  }

  function mainPanel() {
    const p = app.progress;
    const left = Math.ceil(remainingMs(p) / MINUTE);
    const inActivity = ACTIVITY_SCREENS.includes(app.current.name);
    return h(
      'div',
      { class: 'panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': '부모님 메뉴' },
      h('h3', {}, '부모님 메뉴'),
      h('div', { class: 'left' }, `오늘 남은 놀이 시간: 약 ${left}분`),
      row('놀이 시간', h('button', { onclick: moreTime }, `${MORE_MINUTES}분 더 놀기`)),
      row(
        '시간 제한',
        h('button', { class: p.limitMin === DEFAULT_LIMIT_MIN ? 'on' : '', onclick: () => apply({ limitMin: DEFAULT_LIMIT_MIN }) }, `${DEFAULT_LIMIT_MIN}분`),
        testMode() ? h('button', { class: p.limitMin === 1 ? 'on' : '', onclick: () => apply(testLimitChange, '1분 뒤에 잠겨요 (시험용)') }, '1분 (시험용)') : null,
      ),
      inActivity ? row('놀이 그만하고 나가기', h('button', { onclick: () => { close(); app.go('pick'); } }, '놀이 고르기로')) : null,
      ...STORY_IDS.map(storyRow),
      row('진행 기록 지우기', resetButton()),
      row('만든 사람 소식',
        h('a', { class: 'ig', href: INSTAGRAM_URL, target: '_blank', rel: 'noopener noreferrer' },
          h('i', { class: 'igicon', 'aria-hidden': 'true' }), ' @alicemom80')),
      h('button', { class: 'close', onclick: done }, '닫기'),
      h('div', { class: 'copyright-note' }, COPYRIGHT),
    );
  }

  function cardsPanel(id) {
    const story = STORIES[id];
    const on = enabledCards(app.progress, id);
    const chips = story.scenes.map((s) => h('button', {
      class: `pm-chip${on.includes(s.id) ? ' on' : ''}`,
      'aria-pressed': String(on.includes(s.id)),
      onclick: () => {
        if (on.length === 1 && on.includes(s.id)) {
          app.toast('카드는 한 장 이상 켜 두어야 해요');
          return;
        }
        apply((q) => toggleCardChange(q, id, s.id));
      },
    }, s.card));
    return h(
      'div',
      { class: 'panel wide', role: 'dialog', 'aria-modal': 'true', 'aria-label': `${story.title} 카드 고르기` },
      h('h3', {}, `${story.title} 카드 고르기`),
      h('div', { class: 'left' }, '우리 아이가 하는 일만 켜 두세요. 끈 카드는 이야기에는 나오고, 순서 만들기·체크리스트에서는 빠져요.'),
      h('div', { class: 'pm-chips' }, ...chips),
      h('button', {
        class: 'close',
        onclick: () => {
          view = 'main';
          render();
        },
      }, '뒤로'),
    );
  }

  function render() {
    const next = h('div', { class: 'modal' }, view === 'main' ? mainPanel() : cardsPanel(view));
    if (modal) modal.replaceWith(next);
    else stage.append(next);
    modal = next;
  }

  return {
    open() {
      app.sfx.ding();
      armed = false;
      view = 'main';
      openedWith = app.progress;
      render();
    },
    close,
    get isOpen() {
      return modal != null;
    },
  };
}
