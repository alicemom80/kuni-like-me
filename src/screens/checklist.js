// 체크리스트 (부모님과 같이): 오늘 할 일이 나무 판 한 장에 모두 나온다.
// 아무 순서로나 톡 누르면 체크, 다시 누르면 취소. 누를 때 할 일 이름을 읽어 준다.
// 모두 체크하면 쿠니가 말로 칭찬한다. 못 한 일은 재촉하지 않는다.
import { h, art } from '@공통/widgets/dom.js';
import { artUrl } from '../art/registry.js';
import { STORIES, sceneOf } from '../data/story.js';
import { checklistItems, checkedToday, allChecked, toggleCheckChange } from '../logic/checklist.js';

const ROOMY_MAX = 10; // 이보다 많으면 카드를 조금 작게, 세 줄로

export const checklistScreen = {
  background: null,
  render(root, app, { story: storyId }) {
    const story = STORIES[storyId];
    const items = checklistItems(app.progress, storyId);
    const count = h('em', { class: 'ck-count', role: 'status' });
    const lights = h('div', { class: 'ck-lights', 'aria-hidden': 'true' }, ...items.map(() => h('i', {}, '★')));

    const cards = items.map((id) => {
      const scene = sceneOf(storyId, id);
      return h(
        'button',
        { class: 'ck-item', 'aria-label': scene.card, onclick: () => tap(id) },
        h('span', {},
          art('card', id, { class: 'ck-pic' }), // 순서 카드와 같은 그림
          h('u', { style: `--check:url("${artUrl('ui', 'check')}")` })),
        h('b', {}, scene.card),
      );
    });

    function draw() {
      const done = checkedToday(app.progress, storyId);
      cards.forEach((card, i) => {
        const on = done.includes(items[i]);
        card.classList.toggle('on', on);
        card.setAttribute('aria-pressed', String(on));
      });
      [...lights.children].forEach((star, i) => star.classList.toggle('on', i < done.length));
      count.textContent = `${items.length}개 중 ${done.length}개 했어요`;
    }

    function tap(id) {
      const before = allChecked(app.progress, storyId);
      app.update((p) => toggleCheckChange(p, storyId, id));
      draw();
      const card = cards[items.indexOf(id)];
      card.classList.remove('pop');
      void card.offsetWidth;
      card.classList.add('pop');
      if (!card.classList.contains('on')) {
        app.sfx.pop();
        app.say(`card-${id}`);
        return;
      }
      if (!before && allChecked(app.progress, storyId)) {
        app.sfx.fanfare();
        app.sayAll([`card-${id}`, story.checkDone]);
        return;
      }
      app.sfx.yes();
      app.say(`card-${id}`);
    }

    root.append(
      h('div', { class: 'scene soft' }, art('background', story.intro.room, { class: 'scene-bg' })),
      h('div', { class: 'cv' },
        art('background', 'check-board', { class: 'ck-board' }),
        h('div', { class: 'ck-head' }, h('h2', {}, story.title), count, lights),
        h('div', { class: `ck-items ${items.length > ROOMY_MAX ? 'many' : 'roomy'}` }, ...cards)),
    );
    draw();
    const guide = () => app.say('check-intro');
    app.bar.setBack(() => app.go('menu', { story: storyId }), story.title);
    app.bar.setReplay(guide);
    app.preloadVoice([...items.map((id) => `card-${id}`), story.checkDone]);
    guide();
  },
};
