// O·X 퀴즈 (게임하기): 문제 모음(이야기마다 20개)에서 할 때마다 10문제를 섞어 낸다.
// 쿠니가 문제를 읽어 주면 ⭕ 또는 ❌ 를 누른다. 맞아도 틀려도 쿠니가 바른 행동을 알려 준다(혼내지 않는다).
// 풀이를 다 들으면 저절로 다음 문제로. 다 풀면 "다른 놀이" 버튼이 나온다.
import { h, art } from '@공통/widgets/dom.js';
import { artUrl } from '../art/registry.js';
import { STORIES, LINES, QUIZ, sceneOf } from '../data/story.js';
import { pickQuiz } from '../logic/quizPick.js';

const NEXT_MS = 900; // 풀이를 듣고 이만큼 쉬었다가 다음 문제

let nextTimer = null;
const stopNext = () => { clearTimeout(nextTimer); nextTimer = null; };

export const quizScreen = {
  background: null,
  leave() {
    stopNext();
  },
  render(root, app, { story: storyId }) {
    const story = STORIES[storyId];
    const items = pickQuiz(QUIZ[storyId], story.scenes.map((s) => s.id));
    let index = 0;
    let answered = false;
    const here = () => app.current?.name === 'quiz';

    const count = h('h2', { class: 'qz-head' });
    const kuni = h('img', { class: 'qz-kuni', alt: '', draggable: 'false' });
    const question = h('div', { class: 'bubble qz-bubble' });
    const why = h('p', { class: 'qz-why', hidden: true });
    const yes = h('button', { class: 'qz-btn o press', 'aria-label': '맞아요, 동그라미', onclick: () => choose(true) }, h('span', { class: 'qz-o' }));
    const no = h('button', { class: 'qz-btn x press', 'aria-label': '아니에요, 가위표', onclick: () => choose(false) }, h('span', { class: 'qz-x' }));
    const toGames = h('button', {
      class: 'od-go qz-go press',
      hidden: true,
      onclick: () => {
        app.sfx.chime();
        app.go('games', { story: storyId });
      },
    }, art('ui', 'play', { class: 'od-go-ico' }), '다른 놀이');

    const setKuni = (name) => { kuni.src = artUrl('character', name); };

    function show() {
      stopNext();
      const item = items[index];
      answered = false;
      count.textContent = `O·X 퀴즈 ${index + 1} / ${items.length}`;
      setKuni(sceneOf(storyId, item.scene).kuni);
      question.textContent = item.q;
      why.hidden = true;
      [yes, no].forEach((b) => { b.disabled = false; b.classList.remove('right', 'wrong'); });
      app.say(item.id);
      const ahead = items[index + 1];
      app.preloadVoice([`${item.id}-why`, ahead ? ahead.id : 'quiz-end']);
    }

    async function choose(value) {
      if (answered) return;
      answered = true;
      const shown = index;
      const item = items[shown];
      const correct = value === item.answer;
      [yes, no].forEach((b) => { b.disabled = true; });
      (item.answer ? yes : no).classList.add('right');
      if (!correct) (value ? yes : no).classList.add('wrong');
      if (correct) app.sfx.yes(); else app.sfx.boing();
      why.textContent = item.why;
      why.hidden = false;
      const finished = await app.sayAll([correct ? 'quiz-right' : 'quiz-wrong', `${item.id}-why`]);
      if (!finished || shown !== index || !here()) return;
      nextTimer = setTimeout(() => {
        if (!here()) return;
        if (index < items.length - 1) {
          index += 1;
          show();
        } else finish();
      }, NEXT_MS);
    }

    function finish() {
      count.textContent = 'O·X 퀴즈 끝!';
      setKuni('kuni-clap');
      question.textContent = LINES['quiz-end'];
      question.classList.add('shout');
      why.hidden = true;
      yes.hidden = true;
      no.hidden = true;
      toGames.hidden = false;
      app.sfx.fanfare();
      app.say('quiz-end');
    }

    root.append(
      h('div', { class: 'scene od-blur' }, art('background', story.intro.room, { class: 'scene-bg' })),
      count,
      h('div', { class: 'qz-stage' }, kuni, question),
      why,
      h('div', { class: 'qz-btns' }, yes, no),
      toGames,
    );
    app.bar.setBack(() => app.go('games', { story: storyId }), '게임 고르기');
    app.bar.setReplay(() => {
      if (!toGames.hidden) app.say('quiz-end');
      else if (answered) app.say(`${items[index].id}-why`);
      else app.say(items[index].id);
    });
    app.preloadVoice(['quiz-right', 'quiz-wrong', items[0].id]);
    // 처음: 안내를 듣고 나서 첫 문제
    count.textContent = 'O·X 퀴즈';
    setKuni('kuni-point');
    question.textContent = LINES['quiz-intro'];
    [yes, no].forEach((b) => { b.disabled = true; });
    app.sayAll(['quiz-intro']).then((done) => { if (done && here()) show(); });
  },
};
