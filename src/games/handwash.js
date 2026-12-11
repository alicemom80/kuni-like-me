// 손 세균 물리치기: 비누 칠하기 → 6곳을 차례로 문질러 세균 쫓기
// → 물을 틀고 열까지 세며 헹구기 → 수건으로 닦기 → 승리. 한 곳의 세균을 다 쫓으면 바로 다음 곳(노래는 배경 음악).
import { h, art } from '@공통/widgets/dom.js';
import { artUrl } from '../art/registry.js';
import { buildScene, rubWithSong, winCard } from './germRub.js';
import { tapOn, wait } from './kit.js';

const STEPS = 6;
const IMAGES = Array.from({ length: STEPS }, (_, i) => `handwash-step${i + 1}`);
const LINES = IMAGES.map((_, i) => [`wash-zone${i + 1}`]);
const CAPTIONS = [
  '손바닥을 쓱쓱!', '손등도 쓱쓱!', '손가락 사이도!',
  '손가락 등도 쓱쓱!', '엄지는 빙글빙글!', '손톱 밑도 콕콕!',
];
// 곳마다 세균 자리, 손 그림 기준 %
const GERM_SPOTS = IMAGES.map(() => [[28, 34], [71, 38], [50, 68]]);
const SONG = Object.freeze({ file: 'clean-hands', seconds: 23 });
const COUNT_TO = 10;
const COUNT_MS = 1100;
const TAP_PAUSE_MS = 1500;

/** 큰 그림 하나를 눌러야 넘어가는 단계. 누른 뒤의 카드를 돌려준다 */
async function tapStep(ui, app, session, { prop, label, line, said, action }) {
  const button = h('button', { class: 'tg-cup press', 'aria-label': label }, art('prop', prop, { class: 'pic' }));
  const card = h('div', { class: 'tg-card' }, button);
  ui.root.append(card);
  ui.tell(said, action);
  await tapOn(app, session, button, line);
  return card;
}

async function soapStep(ui, app, session) {
  const card = await tapStep(ui, app, session, {
    prop: 'prop-soap', label: '비누', line: 'wash-soap', said: '비누를\n칠하자!', action: '비누를 톡! 눌러 봐',
  });
  if (session.stopped) return;
  app.sfx.place(3);
  await wait(TAP_PAUSE_MS / 2);
  card.remove();
}

/** 물을 틀고 1부터 10까지 세는 동안 거품이 씻겨 내려간다 */
async function rinseStep(ui, app, session) {
  const card = await tapStep(ui, app, session, {
    prop: 'prop-sink', label: '수도꼭지', line: 'wash-rinse', said: '헹구면서\n열까지 세자!', action: '물을 톡! 틀어 봐',
  });
  if (session.stopped) return;
  const foam = art('prop', 'prop-foam', { class: 'tg-foam', alt: '' });
  const number = h('strong', { class: 'tg-number', 'aria-live': 'polite' });
  const drops = Array.from({ length: COUNT_TO }, () => h('i', {}));
  card.replaceChildren(
    art('prop', 'prop-water-drops', { class: 'tg-water', alt: '' }),
    art('step', IMAGES[0], { class: 'tg-hands', alt: '손' }),
    foam, number, h('div', { class: 'tg-drops', 'aria-hidden': 'true' }, ...drops));
  ui.tell('흐르는 물에\n깨끗이!', '같이 세어 보자!');
  for (let n = 1; n <= COUNT_TO; n += 1) {
    number.textContent = String(n);
    drops[n - 1].classList.add('on');
    foam.style.opacity = String(1 - n / COUNT_TO);
    app.say(`wash-n${n}`);
    await wait(COUNT_MS);
    if (session.stopped) return;
  }
  ui.tell('거품이\n다 없어졌다!', '물은 꼭 잠그자!');
  await app.sayAll(['wash-rinsed']);
  card.remove();
}

async function towelStep(ui, app, session) {
  const card = await tapStep(ui, app, session, {
    prop: 'prop-towel', label: '수건', line: 'wash-towel', said: '수건으로\n톡톡!', action: '수건을 톡! 눌러 봐',
  });
  if (session.stopped) return;
  ui.kuni.src = artUrl('character', 'kuni-towel');
  app.sfx.place(4);
  await wait(TAP_PAUSE_MS);
  card.remove();
}

async function winStep(ui, app) {
  ui.root.append(winCard('손 세균을 물리쳤어!', [
    ['prop', 'prop-soap', '비누로'],
    ['step', IMAGES[STEPS - 1], '손톱 밑까지'],
    ['prop', 'prop-towel', '물기 닦기'],
  ]));
  ui.kuni.src = artUrl('character', 'kuni-clap');
  ui.tell('우와,\n손이 뽀득뽀득!', '밥 먹기 전에도 씻자!');
  app.sfx.fanfare();
  await app.sayAll(['wash-win']);
}

/** 다 하면 true, 중간에 나가면 false */
export async function handwashGame(host, app, session) {
  const ui = buildScene(host, { hero: 'kuni-handwash-1', deco: 'prop-soap' });
  ui.tell('손에\n세균이 숨었어!', '비누로 물리치자!');
  await app.sayAll(['wash-intro']);
  if (session.stopped) return false;
  await soapStep(ui, app, session);
  if (session.stopped) return false;
  const washed = await rubWithSong(ui, app, session, {
    title: '손 세균', images: IMAGES, spots: GERM_SPOTS, tool: null,
    captions: CAPTIONS, lines: LINES, action: '손을 쓱쓱 문질러!', song: SONG,
  });
  if (!washed) return false;
  await rinseStep(ui, app, session);
  if (session.stopped) return false;
  await towelStep(ui, app, session);
  if (session.stopped) return false;
  await winStep(ui, app);
  return !session.stopped;
}
