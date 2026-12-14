import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { STORIES, LINES, BUBBLES, TIPS, QUIZ, bookPages, bubbleId, sceneOf } from '../../src/data/story.js';
import WORD_TIMES from '../../src/data/word-times.json';

const voiceFile = (id) => fileURLToPath(new URL(`../../public/audio/voice/${id}.mp3`, import.meta.url));

// 대사 문서는 내 컴퓨터에만 있다 (GitHub에 올린 앱 폴더에는 없음) → 없으면 건너뛴다
const LINES_FILE = fileURLToPath(new URL('../../../../../문서/쿠니처럼-할래-대사.md', import.meta.url));
const ROW = /^\|\s*([a-z0-9-]+)\s*\|\s*쿠니\s*\|\s*(.+?)\s*\|\s*$/;
// 문서의 대사는 읽는 소리에 맞춰 적은 글자(할 쑤, 둘께)다. 화면 글(할 수, 둘게)과 비교할 때는 되돌려서 본다
const SOUND_SPELLINGS = [['할 쑤', '할 수'], ['둘께', '둘게'], ['기다릴께', '기다릴게'], ['쉴께', '쉴게']];
const fromSound = (text) => SOUND_SPELLINGS.reduce((t, [sound, shown]) => t.replaceAll(sound, shown), text);
const docLines = existsSync(LINES_FILE)
  ? new Map(readFileSync(LINES_FILE, 'utf8').split(/\r?\n/).map((r) => r.match(ROW)).filter(Boolean).map(([, id, text]) => [id, fromSound(text)]))
  : null;

describe('이야기 데이터', () => {
  it('동화책은 표지 → 장면 → 질문 순서', () => {
    const pages = bookPages('am');
    expect(pages[0].id).toBe('am-cover');
    expect(pages.at(-1).id).toBe('am-ask');
    expect(pages).toHaveLength(STORIES.am.scenes.length + 2);
  });

  it('장면마다 쿠니 그림과 카드 이름이 있다', () => {
    for (const story of Object.values(STORIES)) {
      for (const s of story.scenes) {
        expect(s.kuni, s.id).toMatch(/^kuni-/);
        expect(s.card, s.id).toBeTruthy();
      }
    }
  });
});

describe('4컷 만화', () => {
  it('장면마다 만화 그림 파일이 있다', () => {
    for (const story of Object.values(STORIES)) {
      for (const s of story.scenes) {
        const file = fileURLToPath(new URL(`../../public/images/comics/${s.id}.webp`, import.meta.url));
        expect(existsSync(file), file).toBe(true);
      }
    }
  });
});

describe('만화 컷 누르기', () => {
  it('장면마다 말풍선 대사 4줄과 녹음이 있다', () => {
    for (const story of Object.values(STORIES)) {
      for (const s of story.scenes) {
        expect(BUBBLES[s.id], s.id).toHaveLength(4);
        BUBBLES[s.id].forEach((_, i) => expect(existsSync(voiceFile(bubbleId(s.id, i + 1))), bubbleId(s.id, i + 1)).toBe(true));
      }
    }
  });
});

describe('보호자 팁', () => {
  it('만화 장면마다 보호자 팁이 있다', () => {
    for (const story of Object.values(STORIES)) {
      for (const s of story.scenes) expect(TIPS[s.id], s.id).toBeTruthy();
    }
  });
});

describe('O·X 퀴즈', () => {
  it('이야기마다 문제가 있고, 장면·답·녹음이 맞다', () => {
    for (const story of Object.values(STORIES)) {
      const items = QUIZ[story.id];
      expect(items.length, story.id).toBeGreaterThanOrEqual(3);
      expect(items.some((q) => q.answer) && items.some((q) => !q.answer), story.id).toBe(true);
      for (const q of items) {
        expect(() => sceneOf(story.id, q.scene), q.id).not.toThrow();
        expect(existsSync(voiceFile(q.id)), q.id).toBe(true);
        expect(existsSync(voiceFile(`${q.id}-why`)), `${q.id}-why`).toBe(true);
      }
    }
    for (const id of ['quiz-intro', 'quiz-right', 'quiz-wrong', 'quiz-end']) expect(existsSync(voiceFile(id)), id).toBe(true);
  });
});

// 새 대사는 아직 녹음 전이라 낱말 시각이 없는 쪽이 있다 (녹음하면 생긴다). 있는 것은 글과 맞아야 한다
describe('글자 하이라이트', () => {
  it('낱말 시각이 있으면 시각과 글 위치가 차례로 늘어난다', () => {
    for (const story of Object.values(STORIES)) {
      for (const page of bookPages(story.id)) {
        (WORD_TIMES[page.id] ?? []).forEach(([ms, from, to], i, words) => {
          expect(to, page.id).toBeLessThanOrEqual(page.text.length);
          if (i > 0) {
            expect(ms, page.id).toBeGreaterThanOrEqual(words[i - 1][0]);
            expect(from, page.id).toBeGreaterThanOrEqual(words[i - 1][2]);
          }
        });
      }
    }
  });
});

describe.skipIf(!docLines)('대사 문서와 같은지', () => {
  it('동화 글·카드 이름·안내 글이 문서와 같다', () => {
    for (const story of Object.values(STORIES)) {
      for (const page of bookPages(story.id)) expect(page.text, page.id).toBe(docLines.get(page.id));
      for (const s of story.scenes) expect(s.card, s.id).toBe(docLines.get(`card-${s.id}`));
    }
    for (const [id, text] of Object.entries(LINES)) expect(text, id).toBe(docLines.get(id));
    for (const [sceneId, lines] of Object.entries(BUBBLES)) {
      lines.forEach((text, i) => expect(text, bubbleId(sceneId, i + 1)).toBe(docLines.get(bubbleId(sceneId, i + 1))));
    }
    for (const q of Object.values(QUIZ).flat()) {
      expect(q.q, q.id).toBe(docLines.get(q.id));
      expect(q.why, `${q.id}-why`).toBe(docLines.get(`${q.id}-why`));
    }
  });
});
