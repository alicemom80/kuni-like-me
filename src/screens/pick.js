// 이야기 고르기: 통그림 한 장(backgrounds/pick-screen) 위에 투명한 누름 칸을 올린다.
// 카드·설정·소리·뒤로 버튼과 말풍선 글은 그림에 그려져 있다. 오늘 체크리스트를 다 한 카드에는 ✔ 표시.
import { h, art } from '@공통/widgets/dom.js';
import { STORIES, STORY_IDS, LINES } from '../data/story.js';
import { allChecked } from '../logic/checklist.js';
import { holdable, consumeHeld, PARENT_HOLD_MS } from '../widgets/hold.js';

const HOLD_TIP = '1초간 꾹 눌러주세요';
// 넓은 그림(pick-screen-wide): 예전 그림(1344×756) 양옆을 늘린 것. 가운데에 예전 그림이 그대로 있다.
// 길쭉한 폰에서는 화면을 꽉 채우고, 덜 길쭉한 화면에서는 늘린 양옆만 잘린다 (kuni.css .pk-cv)
const PICTURE = Object.freeze({ width: 1796, height: 756 });
const CENTER_LEFT = 226; // 넓은 그림 속 예전 그림의 왼쪽 끝

// 누름 칸 자리: 예전 그림 속 [왼쪽, 위, 너비, 높이] (그림 픽셀)
const SPOTS = Object.freeze({
  am: [147, 70, 500, 452],
  pm: [697, 70, 500, 452],
  settings: [20, 18, 80, 80],
  replay: [22, 114, 80, 80],
  back: [1238, 649, 90, 90],
});

function place([left, top, width, height]) {
  const pct = (value, whole) => `${((value / whole) * 100).toFixed(3)}%`;
  return `left:${pct(left + CENTER_LEFT, PICTURE.width)};top:${pct(top, PICTURE.height)};`
    + `width:${pct(width, PICTURE.width)};height:${pct(height, PICTURE.height)}`;
}

const spot = (name, className, label, onclick, ...children) =>
  h('button', { class: `pk-spot ${className}`, style: place(SPOTS[name]), 'aria-label': label, onclick }, ...children);

export const pickScreen = {
  background: null,
  showBar: false, // 버튼이 그림에 있어서 위쪽 막대는 쓰지 않는다
  render(root, app) {
    const guide = () => app.say('pick-story');
    const tap = (action) => () => {
      app.sfx.pop();
      action();
    };
    const card = (id) => {
      const done = allChecked(app.progress, id);
      return spot(
        id,
        `pk-story${done ? ' done' : ''}`,
        `${STORIES[id].title}${done ? ', 오늘 다 했어요' : ''}`,
        tap(() => app.go('menu', { story: id })),
        done ? art('ui', 'check', { class: 'pk-check' }) : null,
      );
    };
    // 부모님 메뉴는 다른 화면과 같이 1초 꾹 눌러야 열린다
    const settings = spot('settings', 'pk-round', '부모님 메뉴, 1초 동안 누르고 있기', () => {
      if (!consumeHeld(settings)) app.toast(HOLD_TIP);
    });
    holdable(settings, PARENT_HOLD_MS, () => app.openParentMenu());

    root.append(
      // 화면 비율이 달라 남는 자리는 같은 그림을 흐리게 채운다
      h('div', { class: 'scene pk-blur' }, art('background', 'pick-screen-wide', { class: 'scene-bg' })),
      h(
        'div',
        { class: 'cv pk-cv' },
        art('background', 'pick-screen-wide', { class: 'pk-picture', alt: LINES['pick-story'] }),
        ...STORY_IDS.map(card),
        settings,
        spot('replay', 'pk-round', '다시 듣기', tap(guide)),
        spot('back', 'pk-round', '처음으로', tap(() => app.go('start'))),
      ),
    );
    app.preloadVoice([...STORY_IDS.map((id) => STORIES[id].cover.id)]);
    guide();
  },
};
