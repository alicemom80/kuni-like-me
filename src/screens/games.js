// 게임 고르기: O·X 퀴즈, 양치 놀이, 손 씻기 놀이.
import { h, art } from '@공통/widgets/dom.js';
import { STORIES, LINES } from '../data/story.js';

const GAMES = Object.freeze([
  { line: 'game-quiz', kind: 'prop', pic: 'menu-mat', to: 'quiz' },
  { line: 'game-brush', kind: 'character', pic: 'kuni-brush-1', to: 'brush' },
  { line: 'game-wash', kind: 'character', pic: 'kuni-handwash-1', to: 'wash' },
]);

export const gamesScreen = {
  background: null,
  render(root, app, { story: storyId }) {
    const story = STORIES[storyId];
    const open = (game) => {
      app.sfx.pop();
      app.go(game.to, { story: storyId });
    };
    root.append(
      h('div', { class: 'scene soft' }, art('background', story.intro.room, { class: 'scene-bg' })),
      h('div', { class: 'cv' },
        h('div', { class: 'gm-title' }, LINES['game-intro']),
        h('div', { class: 'gm-row' }, ...GAMES.map((g) => h(
          'button',
          { class: 'gm-card press', 'aria-label': LINES[g.line], onclick: () => open(g) },
          art(g.kind, g.pic, { class: 'gm-pic' }),
          h('b', {}, LINES[g.line]),
        )))),
    );
    const guide = () => app.say('game-intro');
    app.bar.setBack(() => app.go('menu', { story: storyId }), story.title);
    app.bar.setReplay(guide);
    guide();
  },
};
