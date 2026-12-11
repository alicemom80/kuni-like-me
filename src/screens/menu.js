// 이야기를 고른 뒤 화면: 큰 물건 버튼 4개 (이야기 듣기 · 내 순서 만들기 · 게임하기 · 체크리스트).
// 버튼을 한 번 누르면 쿠니가 이름을 말하고 바로 들어간다.
import { h, art } from '@공통/widgets/dom.js';
import { STORIES, LINES } from '../data/story.js';

const NAME_MAX_MS = 1500; // 이름 말하기를 이보다 오래 기다리지 않는다

const BUTTONS = Object.freeze([
  { prop: 'menu-book', line: 'menu-story', to: 'book' },
  { prop: 'menu-blocks', line: 'menu-order', to: 'order' },
  { prop: 'menu-mat', line: 'menu-game', to: 'games' },
  { prop: 'menu-bag', line: 'menu-check', to: 'checklist' },
]);

export const menuScreen = {
  background: null,
  render(root, app, { story: storyId }) {
    const story = STORIES[storyId];
    let busy = false;

    async function open(button) {
      if (busy) return;
      busy = true;
      app.sfx.pop();
      const shown = app.current;
      await Promise.race([app.say(button.line), new Promise((r) => setTimeout(r, NAME_MAX_MS))]);
      if (app.current === shown) app.go(button.to, { story: storyId });
    }

    const buttons = BUTTONS.map((b, i) => h(
      'button',
      { class: `mn-obj o${i}`, 'aria-label': LINES[b.line], onclick: () => open(b) },
      h('span', { class: 'mn-halo' }),
      art('prop', b.prop, { class: 'mn-pic' }),
      h('b', {}, LINES[b.line]),
    ));

    root.append(
      h('div', { class: 'scene soft' }, art('background', story.intro.room, { class: 'scene-bg' })),
      h('div', { class: 'cv' },
        h('div', { class: 'mn-title' }, story.title),
        h('div', { class: 'mn-bubble' }, LINES[story.intro.menu]),
        art('character', 'kuni-wave', { class: 'mn-kuni', alt: '쿠니' }),
        ...buttons),
    );
    const guide = () => app.say(story.intro.menu);
    app.bar.setBack(() => app.go('pick'), '이야기 고르기');
    app.bar.setReplay(guide);
    app.preloadVoice(BUTTONS.map((b) => b.line));
    guide();
  },
};
