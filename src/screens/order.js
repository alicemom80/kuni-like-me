// 내 순서 만들기: 들어가면 먼저 번호 카드로 순서를 보여 준다 (만든 순서가 없으면 쿠니의 순서).
// [내 순서 만들기]를 누르면 아래 쟁반의 카드를 먼저 하는 것부터 톡톡 눌러 위쪽 칸에 채운다.
// 위쪽 칸의 카드를 누르면 다시 쟁반으로 돌아간다. 다 채우면 저장하고 "나의 순서" 화면을 보여 준다.
import { h, art } from '@공통/widgets/dom.js';
import { STORIES, sceneOf } from '../data/story.js';
import { enabledCards, savedOrder, setOrderChange, shuffled } from '../logic/routine.js';
import { cardNode, columnsFor, gridOf } from '../widgets/cardGrid.js';

const SHOW_MINE_MS = 900; // 마지막 카드가 놓인 것을 잠깐 보여 준 뒤 "나의 순서"로

export const orderScreen = {
  background: null,
  render(root, app, { story: storyId, redo = false }) {
    const story = STORIES[storyId];
    const cards = enabledCards(app.progress, storyId);
    root.append(h('div', { class: 'scene od-blur' }, art('background', story.intro.room, { class: 'scene-bg' })));
    app.bar.setBack(() => app.go('menu', { story: storyId }), story.title);
    app.preloadVoice(['order-intro', 'order-done']);

    if (!redo) {
      const saved = savedOrder(app.progress, storyId);
      const shown = saved ?? cards;
      const big = shown.map((id, i) => ({
        id,
        number: i + 1,
        label: `${i + 1}번 ${sceneOf(storyId, id).card}`,
        onclick: () => app.say(`card-${id}`),
      }));
      root.classList.add('big');
      root.append(
        h('h2', { class: 'od-head' }, saved ? '나의 순서' : `쿠니의 ${story.title} 순서`),
        gridOf(big.map((c) => cardNode(storyId, c)), columnsFor(big.length, 'big'), 'big'),
        h('div', { class: 'od-actions' },
          h('button', {
            class: 'od-go press',
            onclick: () => {
              app.sfx.pop();
              app.go('order', { story: storyId, redo: true });
            },
          }, '내 순서 만들기')),
      );
      const guide = () => app.say(saved ? 'order-done' : story.intro.show);
      app.bar.setReplay(guide);
      guide();
      return;
    }

    const cols = columnsFor(cards.length, 'small');
    let picked = [];
    let tray = shuffled(cards);
    const slotsBox = h('div', { class: 'od-slots' });
    const trayBox = h('div', { class: 'od-tray' });

    function draw() {
      const slots = cards.map((_, i) => {
        const id = picked[i];
        if (!id) return h('div', { class: 'od-slot', 'aria-hidden': 'true' }, h('b', {}, String(i + 1)));
        return cardNode(storyId, {
          id,
          number: i + 1,
          label: `${i + 1}번 ${sceneOf(storyId, id).card}, 빼기`,
          onclick: () => {
            app.sfx.pop();
            picked = picked.filter((x) => x !== id);
            tray = [...tray, id];
            draw();
          },
        });
      });
      slotsBox.replaceChildren(gridOf(slots, cols, 'small'));
      trayBox.replaceChildren(gridOf(tray.map((id) => cardNode(storyId, {
        id,
        label: sceneOf(storyId, id).card,
        onclick: () => {
          app.sfx.place(picked.length + 1);
          picked = [...picked, id];
          tray = tray.filter((x) => x !== id);
          draw();
          if (picked.length === cards.length) finish();
          else app.say(`card-${id}`);
        },
      })), cols, 'small'));
      trayBox.hidden = tray.length === 0;
    }

    function finish() {
      app.update((p) => setOrderChange(p, storyId, picked));
      app.sfx.yes();
      // "나의 순서" 화면이 완성 인사(order-done)를 들려준다
      setTimeout(() => {
        // 그 사이 화면을 떠났거나 카드를 다시 뺐으면 넘어가지 않는다
        if (slotsBox.isConnected && picked.length === cards.length) app.go('order', { story: storyId });
      }, SHOW_MINE_MS);
    }

    const guide = () => app.say('order-intro');
    root.append(slotsBox, trayBox);
    app.bar.setReplay(guide);
    draw();
    guide();
  },
};
