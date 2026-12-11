// 녹음 목소리: public/audio/voice/<id>.mp3 를 Web Audio로 튼다. (대사 목록: 문서/쿠니네-하루습관-대사.md)
// say(id)는 말이 끝나거나 멈추면 풀리는 Promise를 돌려준다. 소리 장치가 멈춰 있어도 놀이가 멈추지 않게,
// 녹음 길이 + 여유 시간이 지나면 스스로 풀린다. 녹음을 못 받으면 조용히 넘어간다.
import { audioContext } from './context.js';

const BASE = `${import.meta.env.BASE_URL}audio/voice/`;
const GUARD_EXTRA_MS = 1500;
const LINE_GAP_MS = 250; // sayAll: 줄 사이 쉬는 시간

const files = new Map(); // id → Promise<ArrayBuffer>
const decoded = new Map(); // id → AudioBuffer
let token = 0; // 새 말이 시작되거나 멈추면 늘어난다
let current = null; // { source, finish }

function fetchFile(id) {
  if (!files.has(id)) {
    const request = fetch(`${BASE}${id}.mp3`).then((res) =>
      (res.ok ? res.arrayBuffer() : Promise.reject(new Error(`녹음 ${id}: ${res.status}`))));
    request.catch(() => files.delete(id)); // 다음에 다시 받아 보게
    files.set(id, request);
  }
  return files.get(id);
}

async function bufferOf(id, ctx) {
  if (decoded.has(id)) return decoded.get(id);
  const data = await fetchFile(id);
  const buffer = await ctx.decodeAudioData(data.slice(0)); // 사파리는 원본을 비워 버리므로 복사본으로
  decoded.set(id, buffer);
  return buffer;
}

/** 곧 쓸 녹음을 미리 받아 둔다 (소리 장치는 켜지 않는다) */
export function preloadVoice(ids) {
  ids.forEach((id) => fetchFile(id).catch(() => {}));
}

function silenceCurrent() {
  const playing = current;
  current = null;
  if (!playing) return;
  try {
    playing.source.stop();
  } catch {
    // 이미 끝난 소리
  }
  playing.finish();
}

export const isSpeaking = () => current !== null;

export function stopVoice() {
  token += 1;
  silenceCurrent();
}

/** 녹음 한 줄을 튼다. onStart: 소리가 실제로 나기 시작할 때 부른다(글자 하이라이트용) */
export async function say(id, { onStart } = {}) {
  stopVoice();
  const mine = token;
  const ctx = audioContext();
  if (!ctx) return;
  let buffer;
  try {
    buffer = await bufferOf(id, ctx);
  } catch (error) {
    console.warn(`[voice] 녹음을 틀 수 없습니다: ${id}`, error);
    return;
  }
  if (mine !== token) return; // 받는 동안 다른 말이 시작됐다
  await new Promise((resolve) => {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    let guard = null;
    const finish = () => {
      clearTimeout(guard);
      if (current?.source === source) current = null;
      resolve();
    };
    guard = setTimeout(finish, buffer.duration * 1000 + GUARD_EXTRA_MS);
    source.onended = finish;
    current = { source, finish };
    source.start();
    onStart?.(id);
  });
}

/** 여러 줄을 차례로 튼다. 중간에 다른 말이 시작되거나 멈추면 남은 줄은 건너뛴다. 끝까지 했으면 true */
export async function sayAll(ids, gapMs = LINE_GAP_MS, options = {}) {
  for (const id of ids) {
    const spoken = say(id, options);
    const mine = token;
    await spoken;
    if (mine !== token) return false;
    await new Promise((r) => setTimeout(r, gapMs));
    if (mine !== token) return false;
  }
  return true;
}
