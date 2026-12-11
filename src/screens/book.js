// 동화책: 표지 → 장면들 → 쿠니의 질문. 펼친 책 모양 틀 안에 그림을 놓고, 쪽마다 쿠니 목소리로 읽어 준다.
// 읽는 낱말은 아래 글 띠에서 노랗게 표시된다. 표지·질문 쪽은 큰 그림 한 장, 장면 쪽은 4컷 만화 한 장.
// 만화의 컷을 누르면 그 컷이 커지며 말풍선 대사를 읽어 준다.
// 쿠니가 다 읽고 조금 뒤 저절로 다음 쪽으로 넘어간다(종이가 넘어가는 움직임 + "사락").
// ◀ ▶ 버튼이나 옆으로 밀기로도 넘긴다. 마지막 쪽(질문)에서 멈추고 "나의 순서 만들기"를 누르면 순서 화면으로 간다.
// 글 상자 왼쪽 버튼: 읽기와 자동 넘김을 멈춘다(다시 누르거나 쪽을 넘기면 이어서 읽는다).
// 만화 쪽에는 위에 할 일 제목과 '보호자 팁' 책갈피가 있다(누르면 펼쳐지고, 다시 누르면 접힌다).
// from(장면 id)을 주면 그 장면부터 시작한다.
import { h, art } from '@공통/widgets/dom.js';
import { artUrl } from '../art/registry.js';
import { STORIES, BUBBLES, TIPS, bookPages, bubbleId } from '../data/story.js';
import { readAlong } from '../widgets/readAlong.js';
import { turnPage } from '../widgets/pageTurn.js';

const SWIPE_PX = 50; // 이만큼 옆으로 밀면 쪽을 넘긴다
const AUTO_NEXT_MS = 2000; // 다 읽고 이만큼 쉬었다가 넘긴다
const MIN_PAGE_MS = 5000; // 소리가 안 나도 한 쪽을 이만큼은 보여 준다
const PANELS = 4;

let autoTimer = null;
const stopAuto = () => { clearTimeout(autoTimer); autoTimer = null; };

const pageSrc = (page) => artUrl(page.card ? 'comic' : 'scene', page.id);
// 보호자 팁은 한 문장씩 줄을 나눠 체크 표시와 함께 보여 준다
const tipLines = (tip) => tip.split(/(?<=[.!?]) +/).filter(Boolean).map((line) => h('span', { class: 'bk-tip-line' }, line));

export const bookScreen = {
  background: null,
  leave() {
    stopAuto();
  },
  render(root, app, { story: storyId, from = null }) {
    const story = STORIES[storyId];
    const pages = bookPages(storyId);
    let index = Math.max(0, pages.findIndex((p) => p.id === from));
    let narrated = false; // 이 쪽 글을 끝까지 읽었는지
    let paused = false;
    const here = () => app.current?.name === 'book';

    const backdrop = art('scene', pages[index].id, { class: 'scene-bg' });
    const picture = h('img', { class: 'bk-art', alt: '', draggable: 'false' });
    const panels = h('div', { class: 'bk-panels' });
    const page = h('div', { class: 'bk-page' }, picture, h('div', { class: 'bk-spine' }), panels);
    const heading = h('h2', { class: 'bk-title' }); // 4컷 만화 위의 할 일 이름
    const tipText = h('span', { class: 'bk-tip-text' });
    const tip = h('button', {
      class: 'bk-tip press',
      'aria-label': '보호자 팁 보기',
      onclick: () => tip.classList.toggle('open'),
    }, h('b', { class: 'bk-tip-head' }, h('span', { class: 'bk-bulb', 'aria-hidden': 'true' }, '💡'), '보호자 팁'), tipText);
    const view = h('div', { class: `bk-view ${storyId}` },
      h('div', { class: 'scene bk-blur' }, backdrop),
      h('div', { class: 'bk-veil' }),
      h('div', { class: 'bk-book' }, heading, page, tip));
    const text = h('p', { class: 'bk-text' });
    const reader = readAlong(text);
    // 한글 앱 책 화면처럼 주황 화살표를 좌우로 뒤집어 쓴다
    const prev = h('button', { class: 'bk-arrow left press', 'aria-label': '앞쪽', onclick: () => turn(-1) }, art('ui', 'back', { class: 'ico' }));
    const next = h('button', { class: 'bk-arrow right press', 'aria-label': '다음 쪽', onclick: () => turn(1) }, art('ui', 'back', { class: 'ico' }));
    const toOrder = h('button', {
      class: 'bk-go press',
      onclick: () => {
        app.sfx.chime();
        app.go('order', { story: storyId });
      },
    }, art('ui', 'play', { class: 'bk-go-ico' }), '나의 순서 만들기');

    const pauseBtn = h('button', { class: 'bk-play press', 'aria-label': '멈추기', onclick: () => setPaused(!paused) },
      art('ui', 'play', { class: 'ico ic-resume' }), art('ui', 'pause', { class: 'ico ic-stop' }));

    function setPaused(on) {
      app.sfx.pop();
      paused = on;
      pauseBtn.classList.toggle('paused', on);
      pauseBtn.setAttribute('aria-label', on ? '이어서 읽기' : '멈추기');
      if (on) {
        stopAuto();
        reader.stop();
        app.stopVoice();
      } else readThenNext();
    }

    function waitThenNext(shown, wait) {
      stopAuto();
      if (paused || shown === pages.length - 1) return; // 멈춤 중이거나 마지막 쪽이면 넘기지 않는다
      autoTimer = setTimeout(() => {
        if (shown === index && here()) turn(1);
      }, wait);
    }

    async function readThenNext() {
      if (paused) return;
      const shown = index;
      const started = Date.now();
      narrated = false;
      reader.start(); // 소리가 막혀도 글은 넘어가게. 소리가 시작되면 다시 맞춘다
      const finished = await app.sayAll([pages[shown].id], undefined, { onStart: () => reader.start() });
      if (shown === index && finished) reader.finish();
      if (!finished || shown !== index || !here()) return; // 그 사이 넘겼거나 다른 말이 시작됐다
      narrated = true;
      const need = Math.max(MIN_PAGE_MS, reader.minMs() + AUTO_NEXT_MS); // 글을 끝까지 보여 준 뒤에 넘긴다
      waitThenNext(shown, Math.max(AUTO_NEXT_MS, need - (Date.now() - started)));
    }

    /** 컷을 누르면: 그 컷이 커지고 말풍선 대사를 읽는다. 다 들으면 자동 넘김을 이어 간다 */
    async function tapPanel(n, cell) {
      const shown = index;
      const sceneId = pages[shown].id;
      stopAuto();
      reader.stop();
      app.sfx.pop();
      panels.querySelectorAll('.bk-panel.big').forEach((b) => b.classList.remove('big'));
      cell.classList.add('big');
      const finished = await app.sayAll([bubbleId(sceneId, n)]);
      if (shown !== index || !here()) return;
      if (!finished) return; // 다른 컷을 눌렀다
      cell.classList.remove('big');
      if (narrated) waitThenNext(shown, AUTO_NEXT_MS);
      else readThenNext();
    }

    function drawPanels(current) {
      const lines = current.card ? BUBBLES[current.id] : null;
      panels.replaceChildren(...(lines ?? []).slice(0, PANELS).map((line, i) => {
        const cell = h('button', {
          class: `bk-panel p${i + 1}`,
          'aria-label': `${i + 1}번째 컷: ${line}`,
          style: `background-image:url("${pageSrc(current)}")`,
        });
        cell.addEventListener('click', () => tapPanel(i + 1, cell));
        return cell;
      }));
    }

    function show(dir = 0) {
      stopAuto();
      const current = pages[index];
      const oldSrc = picture.getAttribute('src');
      const newSrc = pageSrc(current);
      picture.src = newSrc;
      picture.alt = current.card ? `${current.card} 4컷 만화` : '';
      backdrop.src = artUrl('scene', current.id);
      if (dir) turnPage(page, oldSrc, newSrc, dir);
      drawPanels(current);
      page.classList.toggle('flat', !current.card); // 표지·질문 쪽은 한 장 그림: 책등 그림자 없음
      heading.textContent = current.card ?? '';
      heading.hidden = !current.card; // 표지·질문 쪽에는 제목이 없다
      tip.hidden = !TIPS[current.id];
      tip.classList.remove('open');
      tipText.replaceChildren(...tipLines(TIPS[current.id] ?? ''));
      reader.set(current.id, current.text);
      prev.hidden = index === 0;
      const last = index === pages.length - 1;
      next.hidden = last;
      toOrder.hidden = !last;
      readThenNext();
      const ahead = pages[index + 1];
      if (ahead) {
        app.preloadVoice([ahead.id]);
        new Image().src = pageSrc(ahead);
      } else app.preloadVoice(['order-intro']);
      if (current.card) app.preloadVoice(BUBBLES[current.id].map((_, i) => bubbleId(current.id, i + 1)));
    }

    function turn(step) {
      const to = index + step;
      if (to < 0 || to >= pages.length) return;
      app.sfx.page();
      index = to;
      if (paused) {
        paused = false;
        pauseBtn.classList.remove('paused');
        pauseBtn.setAttribute('aria-label', '멈추기');
      }
      show(step);
    }

    // 옆으로 밀기. 세로로 든 휴대폰은 화면을 눕혀 보여 주므로(base.css) 위아래 움직임을 본다
    let start = null;
    view.addEventListener('pointerdown', (e) => { start = { x: e.clientX, y: e.clientY }; });
    view.addEventListener('pointerup', (e) => {
      if (!start) return;
      const portrait = matchMedia('(orientation: portrait)').matches;
      const delta = portrait ? e.clientY - start.y : e.clientX - start.x;
      start = null;
      if (Math.abs(delta) >= SWIPE_PX) turn(delta < 0 ? 1 : -1);
    });
    view.addEventListener('pointercancel', () => { start = null; });

    root.append(view, h('div', { class: 'bk-band' }, pauseBtn, text), prev, next, toOrder);
    app.bar.setBack(() => app.go('menu', { story: storyId }), `${story.title} 닫기`, 'close');
    app.bar.setReplay(() => { stopAuto(); if (paused) setPaused(false); else readThenNext(); });
    show();
  },
};
