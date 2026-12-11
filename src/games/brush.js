// 충치세균 물리치기: 치약은 완두콩만큼 → 6곳을 차례로 문질러 세균 쫓기
// → 컵을 눌러 퉤! · 헹구기 → 승리. 한 곳의 세균을 다 쫓으면 바로 다음 곳으로 넘어간다(노래는 배경 음악).
import { h, art } from '@공통/widgets/dom.js';
import { artUrl } from '../art/registry.js';
import { buildScene, rubWithSong, winCard } from './germRub.js';
import { tapOn, wait } from './kit.js';

// 미니 가르치기(teach.js)의 순서 카드가 쓰는 그림
export const ZONES = Object.freeze([
  'brush-zone1-top-out', 'brush-zone2-top-in', 'brush-zone3-bottom-out',
  'brush-zone4-bottom-in', 'brush-zone5-chewing', 'brush-zone6-tongue',
]);
const MOUTHS = ZONES.map((zone) => zone.replace('brush-', 'mouth-'));
const CAPTIONS = [
  '윗니를 동글동글!', '윗니 안쪽도 쓱쓱!', '아랫니를 동글동글!',
  '아랫니 안쪽도 쓱쓱!', '어금니는 치카치카!', '혀도 살살!',
];
const LINES = ZONES.map((_, i) => [`germ-zone${i + 1}`]);
// 곳마다 세균 자리, 입 그림 기준 %
const GERM_SPOTS = [
  [[30, 31], [50, 29], [70, 31]], [[28, 30], [50, 19], [72, 30]], [[32, 73], [50, 77], [68, 73]],
  [[29, 72], [50, 81], [71, 72]], [[18, 55], [82, 55], [24, 70]], [[39, 63], [61, 66], [50, 81]],
];
const SONG = Object.freeze({ file: 'brush-teeth', seconds: 53 });
const PEA_PAUSE_MS = 500;
const SPIT_PAUSE_MS = 1200;

async function pasteStep(ui, app, session) {
  const brush = art('prop', 'prop-toothbrush', { class: 'tg-paste-brush', alt: '칫솔' });
  const tube = h('button', { class: 'tg-tube press', 'aria-label': '치약' }, art('prop', 'prop-toothpaste', { class: 'pic' }));
  const pea = h('div', { class: 'tg-pea' }, art('prop', 'prop-pea', { alt: '' }), '완두콩 하나만큼');
  const card = h('div', { class: 'tg-card' }, brush, tube, pea);
  ui.root.append(card);
  ui.tell('치약은\n완두콩만큼!', '치약을 톡! 눌러 봐');
  await tapOn(app, session, tube, 'germ-paste');
  if (session.stopped) return;
  brush.src = artUrl('prop', 'prop-toothbrush-pea');
  app.sfx.place(3);
  await app.sayAll(['germ-pea']);
  await wait(PEA_PAUSE_MS);
  card.remove();
}

async function rinseStep(ui, app, session) {
  const cup = h('button', { class: 'tg-cup press', 'aria-label': '물컵' }, art('prop', 'prop-water-cup', { class: 'pic' }));
  const card = h('div', { class: 'tg-card' }, cup);
  ui.root.append(card);
  ui.tell('거품은\n삼키지 말고 퉤!', '컵을 톡! 눌러 봐');
  await tapOn(app, session, cup, 'germ-spit');
  if (session.stopped) return;
  ui.kuni.src = artUrl('character', 'kuni-spit');
  app.sfx.place(2);
  await wait(SPIT_PAUSE_MS);
  if (session.stopped) return;
  ui.tell('물로\n오물오물!', '컵을 한 번 더 톡!');
  await tapOn(app, session, cup, 'germ-rinse');
  if (session.stopped) return;
  ui.kuni.src = artUrl('character', 'kuni-rinse');
  app.sfx.place(4);
  await wait(SPIT_PAUSE_MS * 2);
  card.remove();
}

async function winStep(ui, app) {
  ui.root.append(winCard('충치세균을 물리쳤어!', [
    ['prop', 'prop-toothbrush-pea', '완두콩만큼'],
    ['step', MOUTHS[1], '안쪽까지'],
    ['prop', 'prop-bubbles', '퉤! 뱉기'],
  ]));
  ui.kuni.src = artUrl('character', 'kuni-brush-win');
  ui.tell('우와,\n이가 반짝반짝!', '어른한테 한 번 더 봐 달라고 하자!');
  app.sfx.fanfare();
  await app.sayAll(['germ-win', 'germ-night', 'song-brush-after-2']);
}

/** 다 하면 true, 중간에 나가면 false */
export async function brushGame(host, app, session) {
  const ui = buildScene(host, { hero: 'kuni-brush-hero', deco: 'prop-water-cup' });
  ui.tell('앗,\n충치세균이야!', '칫솔로 물리치자!');
  await app.sayAll(['germ-intro']);
  if (session.stopped) return false;
  await pasteStep(ui, app, session);
  if (session.stopped) return false;
  const brushed = await rubWithSong(ui, app, session, {
    title: '충치세균', images: MOUTHS, spots: GERM_SPOTS, tool: 'prop-toothbrush',
    captions: CAPTIONS, lines: LINES, action: '반짝이는 곳을 문질러!', song: SONG,
  });
  if (!brushed) return false;
  await rinseStep(ui, app, session);
  if (session.stopped) return false;
  await winStep(ui, app);
  return !session.stopped;
}
