// 긴 동화 글을 아래 글 상자에 들어갈 만큼(한두 문장)씩 나눈다 (화면과 상관없는 순수 함수).
export const CHUNK_MAX = 52; // 한 번에 보여 주는 글자 수

/** 글을 문장 단위로 묶어 [시작, 끝] 조각들로 나눈다. 조각을 이어 붙이면 원래 글이 된다 */
export function chunksOf(text, max = CHUNK_MAX) {
  const sentences = text.match(/[^.!?~]*[.!?~]+["']?\s*|[^.!?~]+$/g) ?? [text];
  const chunks = [];
  let from = 0;
  let to = 0;
  for (const s of sentences) {
    if (to > from && to + s.trimEnd().length - from > max) {
      chunks.push([from, to]);
      from = to;
    }
    to += s.length;
  }
  chunks.push([from, text.length]);
  return chunks;
}
