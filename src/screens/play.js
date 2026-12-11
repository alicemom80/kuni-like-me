// 양치 놀이·손 씻기 놀이 화면: 놀이를 끝까지 하면 말로 칭찬하고 게임 고르기로 돌아간다.
import { brushGame } from '../games/brush.js';
import { handwashGame } from '../games/handwash.js';
import { createSession } from '../games/kit.js';

const PRAISE_IDS = Object.freeze(['praise-1', 'praise-2', 'praise-3', 'praise-4', 'praise-5']);

function playScreen(game) {
  let session = null;
  return {
    background: null,
    leave() {
      session?.stop(); // 타이머·노래를 멈추고 남은 단계는 하지 않는다
      session = null;
    },
    render(root, app, { story }) {
      const mine = createSession();
      session = mine;
      const toGames = () => app.go('games', { story });
      app.bar.setBack(toGames, '다른 놀이');
      const play = async () => {
        const finished = await game(root, app, mine);
        if (!finished || mine.stopped) return;
        await app.sayAll([PRAISE_IDS[Math.floor(Math.random() * PRAISE_IDS.length)]]);
        if (!mine.stopped) toGames();
      };
      play().catch((error) => {
        console.error('[play] 놀이를 이어 갈 수 없어요.', error);
        if (!mine.stopped) toGames();
      });
    },
  };
}

export const brushScreen = playScreen(brushGame);
export const washScreen = playScreen(handwashGame);
