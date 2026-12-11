// 시작 화면: 배경, 제목, 쿠니, ▶ → 이야기 고르기
import { h, art } from '@공통/widgets/dom.js';
import { isInApp, openOutside } from '../openOutside.js';

const COPYRIGHT = '© 2026 alicemom80. All rights reserved.';
const FIRST_LINES = ['pick-story', 'menu-am', 'menu-pm'];

/** 주소창 없는 전체 화면 (+ 지원하면 가로 고정). 막혀도 앱은 그대로 쓸 수 있다 */
function enterFullscreen() {
  const page = document.documentElement;
  const request = page.requestFullscreen ?? page.webkitRequestFullscreen;
  if (!request || document.fullscreenElement || document.webkitFullscreenElement) return;
  if (matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) return;
  Promise.resolve(request.call(page, { navigationUI: 'hide' }))
    .then(() => screen.orientation?.lock?.('landscape'))
    .catch((error) => console.info('[start] 전체 화면·가로 고정을 쓸 수 없어요.', error.message));
}

export const startScreen = {
  showBar: false,
  background: 'start',
  render(root, app) {
    const begin = () => {
      // 앱 안 브라우저(카카오톡 등)에서는 ▶가 폰의 기본 브라우저로 연다
      if (isInApp()) {
        openOutside(app.toast);
        return;
      }
      enterFullscreen();
      app.startSound();
      app.sfx.chime();
      app.go('pick');
    };
    root.append(
      h('h1', { class: 'title title-logo' }, art('ui', 'title-logo', { alt: '나도 쿠니처럼 할래!' })),
      h('div', { class: 'start-heroes' }, art('character', 'kuni-wave', { class: 'hero', alt: '쿠니' })),
      h('button', { class: 'rbtn press', 'aria-label': '시작', onclick: begin }, art('ui', 'play', { class: 'ico' })),
      h('div', { class: 'copyright', 'aria-hidden': 'true' }, COPYRIGHT),
    );
    app.preloadVoice(FIRST_LINES);
  },
};
