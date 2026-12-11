// 앱 시작점: 진행 기록을 읽고, 화면 전환·소리·위쪽 막대·부모 메뉴·놀이 시간을 묶어 첫 화면을 띄운다.
import '@fontsource/jua';
import './styles/base.css';
import './styles/app.css';
import './styles/kuni.css';
import './styles/story.css';
import './styles/games.css';
import { art, setArtLookup } from '@공통/widgets/dom.js';
import { createRouter, blockBackButton } from './app/router.js';
import { registerOffline } from './app/offline.js';
import { watchTextScale } from './app/textScale.js';
import { createClock, timeState, tickChange, TIME_LIMIT_ON } from './app/playtime.js';
import { createProgressStore } from './storage/progress.js';
import { localDay } from './logic/checklist.js';
import { LINES } from './data/story.js';
import { sfx } from './audio/sfx.js';
import { audioContext } from './audio/context.js';
import { say, sayAll, stopVoice, preloadVoice } from './audio/voice.js';
import { artUrl } from './art/registry.js';
import { createToast } from './widgets/toast.js';
import { createTopbar } from './widgets/topbar.js';
import { createParentMenu } from './widgets/parentMenu.js';
import { startScreen } from './screens/start.js';
import { pickScreen } from './screens/pick.js';
import { menuScreen } from './screens/menu.js';
import { bookScreen } from './screens/book.js';
import { quizScreen } from './screens/quiz.js';
import { orderScreen } from './screens/order.js';
import { gamesScreen } from './screens/games.js';
import { checklistScreen } from './screens/checklist.js';
import { lockScreen } from './screens/lock.js';
import { brushScreen, washScreen } from './screens/play.js';

setArtLookup(artUrl);
watchTextScale();

const $ = (id) => document.getElementById(id);
const SCREENS = {
  start: startScreen,
  pick: pickScreen,
  menu: menuScreen,
  book: bookScreen,
  quiz: quizScreen,
  order: orderScreen,
  games: gamesScreen,
  checklist: checklistScreen,
  lock: lockScreen,
  brush: brushScreen,
  wash: washScreen,
};
const NO_CLOCK = ['start', 'lock']; // 놀이 시간을 재지 않는 화면
const LOCK_NOW = ['pick', 'menu', 'book', 'order', 'games', 'checklist']; // 시간이 다 되면 바로 잠그는 화면 (퀴즈·놀이는 끝난 뒤)

const store = createProgressStore();
let progress = Object.freeze(store.load());

let background = '';
function setBackground(name) {
  if (background === (name ?? '')) return;
  background = name ?? '';
  $('bg').replaceChildren(...(name ? [art('background', name)] : []));
}

const app = {
  get progress() {
    return progress;
  },
  /** 기록 바꾸기: 새 객체를 만든다. change 는 객체 또는 (기록) => 객체 */
  update(change, { save = true } = {}) {
    const patch = typeof change === 'function' ? change(progress) : change;
    progress = Object.freeze({ ...progress, ...patch });
    if (save) store.save(progress);
  },
  get current() {
    return router.current;
  },
  /** 화면 바꾸기. 오늘 놀이 시간이 다 됐으면 잠금 화면으로 */
  go(name, params) {
    if (!NO_CLOCK.includes(name)) {
      if (progress.day !== localDay()) app.update(tickChange(progress, 0, localDay())); // 새 날은 처음부터
      if (TIME_LIMIT_ON && timeState(progress) === 'over') {
        router.go('lock', { resume: { name, params } });
        return;
      }
    }
    router.go(name, params);
  },
  openParentMenu: () => parentMenu.open(),
  startSound: () => audioContext(),
  say,
  sayAll,
  stopVoice,
  preloadVoice,
  sfx,
  toast: createToast($('toast')),
};

const topbar = createTopbar($('bar'), app);
app.bar = {
  setBack: (fn, label, icon) => topbar.setBack(fn, label, icon),
  setReplay: (fn) => topbar.setReplay(fn),
};
const parentMenu = createParentMenu($('stage'), app);

let leaving = null;
const router = createRouter({
  screens: SCREENS,
  onChange: ({ name, params }) => {
    leaving?.(); // 앞 화면 정리 (타이머 등)
    stopVoice();
    parentMenu.close();
    const screen = SCREENS[name];
    leaving = screen.leave ? () => screen.leave() : null;
    const root = $('screen');
    root.replaceChildren();
    root.className = `screen ${name}`;
    setBackground(screen.background);
    topbar.update(screen.showBar !== false);
    screen.render(root, app, params);
  },
});

const clock = createClock({
  getProgress: () => progress,
  update: (change, options) => app.update(change, options),
  today: () => localDay(),
  isPaused: () => document.hidden || NO_CLOCK.includes(router.current?.name),
  onWarn: () => app.toast(LINES['time-warn']),
  onOver: () => {
    const now = router.current;
    if (LOCK_NOW.includes(now.name)) router.go('lock', { resume: now });
  },
});

// 화면이 꺼질 때(다른 앱으로 갈 때) 기록을 바로 저장
document.addEventListener('visibilitychange', () => {
  if (document.hidden) store.save(progress);
});

blockBackButton();
router.go('start');
if (TIME_LIMIT_ON) clock.start();
registerOffline({ canReload: () => router.current?.name === 'start' });
