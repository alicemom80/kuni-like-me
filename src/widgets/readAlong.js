// 아래 글 상자: 긴 글은 한두 문장씩 끊어 보여 주고, 쿠니가 읽는 낱말을 노랗게 표시한다.
// 낱말마다 읽기 시작한 시각은 녹음할 때 Azure에서 받아 둔 것(src/data/word-times.json: id → [[ms, 시작, 끝], ...]).
// 시각 정보가 없는 글은 글자 수에 맞춰 다음 문장으로 넘어간다.
import { h } from '@공통/widgets/dom.js';
import WORD_TIMES from '../data/word-times.json';
import { chunksOf } from '../logic/chunks.js';

const CHAR_MS = 140; // 시각 정보가 없을 때 한 글자에 주는 시간

export function readAlong(textEl) {
  let timers = [];
  let words = [];
  let chunks = [];
  let full = '';
  let shown = -1;
  let spans = new Map(); // 낱말 번호 → span

  const clearTimers = () => {
    timers.forEach(clearTimeout);
    timers = [];
  };

  function render(ci) {
    shown = ci;
    spans = new Map();
    const [from, to] = chunks[ci];
    const inside = words.map((w, i) => [w, i]).filter(([w]) => w[1] >= from && w[1] < to);
    if (inside.length === 0) {
      textEl.textContent = full.slice(from, to).trim();
      return;
    }
    const nodes = [full.slice(from, inside[0][0][1])];
    inside.forEach(([w, i], n) => {
      const span = h('span', {}, full.slice(w[1], inside[n + 1]?.[0][1] ?? to));
      spans.set(i, span);
      nodes.push(span);
    });
    textEl.replaceChildren(...nodes);
  }

  function mark(now) {
    if (now >= 0) {
      const ci = chunks.findIndex(([from, to]) => words[now][1] >= from && words[now][1] < to);
      if (ci >= 0 && ci !== shown) render(ci);
    }
    spans.forEach((s, i) => { s.className = i === now ? 'ra-now' : ''; });
  }

  return {
    /** 새 쪽의 글을 놓는다 */
    set(id, text) {
      clearTimers();
      full = text;
      words = WORD_TIMES[id] ?? [];
      chunks = chunksOf(text);
      render(0);
    },
    /** 소리가 나기 시작한 순간에 부른다 */
    start() {
      clearTimers();
      render(0);
      if (words.length) {
        words.forEach(([ms], i) => timers.push(setTimeout(() => mark(i), ms)));
        return;
      }
      let at = 0;
      chunks.slice(1).forEach(([from], i) => {
        at += (from - chunks[i][0]) * CHAR_MS;
        timers.push(setTimeout(() => render(i + 1), at));
      });
    },
    /** 글을 다 보여 주는 데 필요한 시간 (시각 정보가 있으면 소리가 알아서 맞추므로 0) */
    minMs: () => (words.length ? 0 : full.length * CHAR_MS),
    /** 소리가 끝났을 때: 낱말 표시만 지운다. 시각 정보가 없으면 문장 넘기기는 계속한다 */
    finish() {
      if (words.length) {
        clearTimers();
        mark(-1);
      }
    },
    /** 멈췄거나 다른 쪽으로 갈 때 */
    stop() {
      clearTimers();
      mark(-1);
    },
  };
}
