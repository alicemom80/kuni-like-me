// 세균 물리치기 놀이(양치·손 씻기)가 같이 쓰는 화면: 욕실 틀, 노래를 들으며 곳곳을 문질러 세균 쫓기, 승리 카드.
import { h, art } from '@공통/widgets/dom.js';
import { artUrl } from '../art/registry.js';
import { playSong, stopSong, duckSong } from '../audio/song.js';
import { germsGone } from '../logic/brushing.js';
import { rubbable, spawnBubble, idleHint, wait } from './kit.js';

const GERM_COLORS = ['green', 'purple', 'orange'];
const RUB_WEIGHT = 0.3; // 한 곳의 세균을 다 쫓으려면 그만큼 오래 문질러야 한다
const BUBBLE_EVERY = 0.012;
const RUN_AWAY_MS = 900; // 세균이 도망가는 시간 (kuni.css germ-run 과 같게)
const NEXT_PAUSE_MS = 1000; // 세균을 다 쫓고 다음 곳으로 넘어가기까지

const germ = (color, mood) => `germ-${color}-${mood}`;
const barColor = (i) => GERM_COLORS[i % GERM_COLORS.length];

/** 놀이 내내 있는 것: 욕실 배경, 쿠니, 쿠니 말풍선, 아래 안내 글, 오른쪽 장식 */
export function buildScene(host, { hero, deco }) {
  const kuni = art('character', hero, { class: 'tg-kuni', alt: '쿠니' });
  const bubble = h('div', { class: 'tg-say' });
  const caption = h('div', { class: 'tg-caption' });
  const root = h('div', { class: 'tg' },
    art('background', 'bathroom', { class: 'tg-bg', alt: '' }),
    kuni, bubble, caption,
    art('prop', deco, { class: 'tg-deco tg-deco-cup', alt: '' }),
    art('prop', 'prop-bubbles', { class: 'tg-deco tg-deco-bubbles', alt: '' }));
  host.append(root);
  const tell = (said, action) => {
    bubble.textContent = said;
    caption.textContent = action;
  };
  return { root, kuni, tell };
}

/** 문지르는 카드: showZone(i) 로 닦을 곳을 바꾸고, 문지르면 세균이 도망간다. 다 쫓으면 onCleared 를 한 번 부른다. tool 은 손가락을 따라다니는 그림(없어도 됨) */
function createBoard(app, session, { onRubbed, onCleared }, { images, spots, tool: toolName }) {
  const picture = art('step', images[0], { class: 'tg-mouth', alt: '' });
  const germLayer = h('div', { class: 'tg-layer' });
  const bubbles = h('div', { class: 'g-layer' });
  const tool = toolName ? art('prop', toolName, { class: 'tg-tool demo', alt: '' }) : null;
  const board = h('div', { class: 'tg-card tg-board', role: 'img', 'aria-label': '문지르는 곳' },
    ...[h('div', { class: 'tg-mouth-box' }, picture, germLayer), tool, bubbles].filter(Boolean));
  let germs = [];
  let progress = 0;
  let bubbleBudget = 0;
  let cleared = false;

  const chase = (el, color) => {
    if (el.dataset.gone) return;
    el.dataset.gone = '1';
    el.src = artUrl('prop', germ(color, 'run'));
    el.classList.add('run');
  };
  const update = () => {
    const gone = germsGone(progress, germs.length);
    germs.forEach(({ el, color }, i) => {
      if (i < gone) {
        if (!el.dataset.gone) app.sfx.pop();
        chase(el, color);
      } else if (i === gone && progress > 0) el.src = artUrl('prop', germ(color, 'surprised'));
    });
  };

  rubbable(board, (amount, e) => {
    if (session.stopped) return;
    onRubbed();
    board.classList.remove('hint');
    const box = board.getBoundingClientRect();
    if (tool && box.width) {
      tool.classList.remove('demo');
      tool.style.left = `${((e.clientX - box.left) / box.width) * 100}%`;
      tool.style.top = `${((e.clientY - box.top) / box.height) * 100}%`;
    }
    progress = Math.min(1, progress + amount * RUB_WEIGHT);
    bubbleBudget += amount * RUB_WEIGHT;
    if (bubbleBudget >= BUBBLE_EVERY) {
      bubbleBudget = 0;
      spawnBubble(bubbles, e);
    }
    update();
    if (progress >= 1 && !cleared) {
      cleared = true;
      onCleared();
    }
  });

  const showZone = (zone) => {
    const old = germs;
    setTimeout(() => old.forEach(({ el }) => el.remove()), RUN_AWAY_MS);
    progress = 0;
    cleared = false;
    picture.src = artUrl('step', images[zone]);
    germs = spots[zone].map(([x, y], i) => {
      const color = barColor(zone + i);
      return { color, el: art('prop', germ(color, 'grin'), { class: 'tg-germ', alt: '', style: `left:${x}%;top:${y}%` }) };
    });
    germLayer.append(...germs.map((g) => g.el));
    tool?.removeAttribute('style');
    tool?.classList.add('demo');
  };
  return { board, showZone };
}

/** 놀이를 하는 동안 노래를 되풀이해 튼다. stopSong 이 불리면 끝난다 */
async function loopSong(session, { file, seconds }) {
  let completed = true;
  while (completed && !session.stopped) completed = await playSong(file, seconds);
}

/**
 * images 를 차례로 문질러 세균을 쫓는다. 한 곳의 세균을 다 쫓으면 바로 다음 곳. 끝까지 했으면 true.
 * title: 위쪽 막대 이름, captions·lines: 곳마다 말풍선 글과 녹음 id 목록, action: 아래 안내 글
 */
export async function rubWithSong(ui, app, session, { title, images, spots, tool, captions, lines, action, song }) {
  const icons = images.map((_, i) => h('span', { class: 'tg-count' },
    art('prop', germ(barColor(i), 'grin'), { alt: '' })));
  const bar = h('div', { class: 'tg-bar' }, title, ...icons);
  let zone = -1;
  let finish = () => {};
  const finished = new Promise((resolve) => { finish = resolve; });
  session.add(() => finish());
  const speak = async (ids) => {
    duckSong(true);
    // 다른 말이 끼어들면(false) 그 말이 끝날 때 되돌린다
    if (await app.sayAll(ids)) duckSong(false);
  };
  const hint = idleHint(session, () => {
    card.board.classList.add('hint');
    speak(['hand-hint']);
  });
  const markDone = (i) => {
    icons[i].classList.remove('now');
    icons[i].classList.add('done');
    icons[i].replaceChildren('✨');
  };
  const goTo = (next) => {
    zone = next;
    icons[zone].classList.add('now');
    card.showZone(zone);
    ui.tell(captions[zone], action);
    hint.reset();
    speak(lines[zone]);
  };
  const onCleared = async () => {
    markDone(zone);
    hint.stop();
    await wait(NEXT_PAUSE_MS);
    if (session.stopped) return;
    if (zone + 1 < images.length) goTo(zone + 1);
    else finish();
  };
  const card = createBoard(app, session, { onRubbed: () => hint.reset(), onCleared }, { images, spots, tool });
  const music = h('div', { class: 'tg-notes', 'aria-hidden': 'true' }, h('span', {}, '♪'), h('span', {}, '♫'), h('span', {}, '♪'));
  ui.root.append(bar, card.board, music);
  session.add(stopSong);

  goTo(0);
  loopSong(session, song);
  await finished;
  if (session.stopped) return false;
  hint.stop();
  stopSong();
  [bar, card.board, music].forEach((el) => el.remove());
  return true;
}

/** 승리 카드: lessons = [[그림 종류, 그림 이름, 글], ...] */
export function winCard(title, lessons) {
  const lesson = ([kind, name, text]) => h('div', { class: 'tg-lesson' }, art(kind, name, { alt: '' }), h('span', {}, text));
  return h('div', { class: 'tg-card tg-win' },
    h('strong', {}, title),
    h('div', { class: 'tg-lessons' }, ...lessons.map(lesson)));
}
