// 노래(반주): public/audio/song/<이름>.mp3. 길이가 길어 <audio>로 튼다.
// 노래를 못 틀면(막힘·파일 없음) 같은 길이만큼 조용히 시간을 재서, 같이 하기가 멈추지 않게 한다.
import { audioContext } from './context.js';

const BASE = `${import.meta.env.BASE_URL}audio/song/`;
const GUARD_EXTRA_MS = 3000;
const DUCK_LEVEL = 0.3; // 쿠니가 말할 때 노래 크기

let current = null; // { audio, stop, gain }
let ducked = false;

export function stopSong() {
  current?.stop();
  current = null;
  ducked = false;
}

// 아이폰은 audio.volume 을 무시하므로 소리 장치(Web Audio)를 거쳐 크기를 바꾼다
function applyLevel() {
  if (!current) return;
  try {
    if (!current.gain) {
      const ctx = audioContext();
      if (!ducked || ctx?.state !== 'running') return;
      const gain = ctx.createGain();
      ctx.createMediaElementSource(current.audio).connect(gain).connect(ctx.destination);
      current.gain = gain;
    }
    current.gain.gain.value = ducked ? DUCK_LEVEL : 1;
  } catch (error) {
    console.warn('[song] 노래 크기를 바꿀 수 없습니다.', error);
  }
}

/** 노래 소리를 줄이거나(true) 되돌린다(false). 다음에 트는 노래에도 이어진다 */
export function duckSong(quiet) {
  ducked = quiet;
  applyLevel();
}

/** 노래를 끝까지 틀면 true, 중간에 멈추면 false. onProgress(0~1) 로 진행을 알린다 */
export function playSong(name, seconds, onProgress = () => {}) {
  current?.stop(); // stopSong 과 달리 "소리 줄임" 상태는 이어 간다
  current = null;
  return new Promise((resolve) => {
    const audio = new Audio(`${BASE}${name}.mp3`);
    let frame = 0;
    let quietTimer = null;
    let settled = false;
    const settle = (completed) => {
      if (settled) return;
      settled = true;
      cancelAnimationFrame(frame);
      clearTimeout(guard);
      clearInterval(quietTimer);
      audio.pause();
      if (current?.audio === audio) current = null;
      if (completed) onProgress(1);
      resolve(completed);
    };
    const guard = setTimeout(() => settle(true), seconds * 1000 + GUARD_EXTRA_MS);
    const tick = () => {
      if (audio.duration) onProgress(Math.min(1, audio.currentTime / audio.duration));
      frame = requestAnimationFrame(tick);
    };
    // 소리 없이 시간만 잰다
    const playQuietly = (reason) => {
      if (settled || quietTimer) return;
      console.warn('[song] 노래를 틀 수 없어 시간만 잽니다.', reason);
      const startedAt = performance.now();
      quietTimer = setInterval(() => {
        const ratio = (performance.now() - startedAt) / (seconds * 1000);
        onProgress(Math.min(1, ratio));
        if (ratio >= 1) settle(true);
      }, 200);
    };
    audio.onended = () => settle(true);
    audio.onerror = () => playQuietly(audio.error);
    current = { audio, stop: () => settle(false) };
    audio.play().then(() => {
      if (settled) return;
      applyLevel();
      tick();
    }).catch(playQuietly);
  });
}
