// 나도 쿠니처럼 할래! 대사를 Azure 음성(TTS)으로 녹음한다.
// 사용: npm run voice:azure -- [--only id1,id2] [--limit 3] [--force]
// 대사는 문서/쿠니처럼-할래-대사.md 표(| id | 화자 | 대사 |)에서 읽는다.
// 키는 파일에 적지 않고 환경 변수로 넣는다: AZURE_SPEECH_KEY, AZURE_SPEECH_REGION (예: koreacentral)
// 이미 같은 문장으로 만든 줄은 건너뛴다(기록: 공용/녹음 원본/azure-done-쿠니처럼.json).
// 원본은 자료실에 저장하고, 같은 파일을 앱의 public/audio/voice 에도 넣는다.
// 동화 글(am-*, pm-*)은 낱말마다 읽은 시각도 받아 src/data/word-times.json 에 적는다 (글자 하이라이트용).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sdk from 'microsoft-cognitiveservices-speech-sdk';

const APP = fileURLToPath(new URL('..', import.meta.url));
const ROOT = join(APP, '../../..'); // 어린이 앱 개발
const LINES_FILE = join(ROOT, '문서/쿠니처럼-할래-대사.md');
const OUT_DIR = join(ROOT, '자료실/소리-원본/쿠니처럼-할래/voice');
const APP_VOICE_DIR = join(APP, 'public/audio/voice');
const DONE_FILE = join(ROOT, '공용/녹음 원본/azure-done-쿠니처럼.json');
const TIMES_FILE = join(APP, 'src/data/word-times.json');
const TIMED = /^(am|pm)-/; // 동화 쪽 글
const TICKS_PER_MS = 10000;

const SPEAKERS = {
  쿠니: { voice: 'ko-KR-JiMinNeural', rate: '+20%', pitch: '+10%' },
  미니: { voice: 'ko-KR-SeoHyeonNeural', rate: '+15%', pitch: '+5%' },
};
const FORMAT = 'audio-24khz-48kbitrate-mono-mp3';
const GAP_MS = 3100; // 무료 요금제(F0)는 1분에 20번까지
const BUSY_WAIT_MS = 15000;
const MAX_TRIES = 4;
const ROW = /^\|\s*([a-z0-9-]+)\s*\|\s*(쿠니|미니)\s*\|\s*(.+?)\s*\|\s*$/;

const key = process.env.AZURE_SPEECH_KEY;
const region = process.env.AZURE_SPEECH_REGION;
if (!key || !region) {
  console.error('[azure] AZURE_SPEECH_KEY 와 AZURE_SPEECH_REGION 을 먼저 넣어 주세요.');
  process.exit(1);
}

const args = process.argv.slice(2);
const valueOf = (flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined);
const limit = Number(valueOf('--limit') ?? Infinity);
const only = valueOf('--only')?.split(',');
const force = args.includes('--force');
// 시험 모드: --test <이름> --as "목소리,속도,높이" → voice/시험/<id>-<이름>.mp3 로 저장, 기록은 남기지 않음
const testName = valueOf('--test');
const asVoice = valueOf('--as')?.split(',');
const outDir = testName ? join(OUT_DIR, '시험') : OUT_DIR;
const fileName = (line) => (testName ? `${line.id}-${testName}.mp3` : `${line.id}.mp3`);
const settingsFor = (speaker) =>
  asVoice ? { voice: asVoice[0], rate: asVoice[1], pitch: asVoice[2] } : SPEAKERS[speaker];

function readLines() {
  const lines = readFileSync(LINES_FILE, 'utf8')
    .split(/\r?\n/)
    .map((row) => row.match(ROW))
    .filter(Boolean)
    .map(([, id, speaker, text]) => ({ id, speaker, text }));
  const ids = new Set();
  for (const line of lines) {
    if (ids.has(line.id)) throw new Error(`id가 두 번 나와요: ${line.id}`);
    ids.add(line.id);
  }
  return lines;
}

function readDone() {
  try {
    return new Map(Object.entries(JSON.parse(readFileSync(DONE_FILE, 'utf8'))));
  } catch {
    return new Map();
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const escapeXml = (s) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]);
const ssml = ({ speaker, text }) => {
  const { voice, rate, pitch } = settingsFor(speaker);
  return `<speak version="1.0" xml:lang="ko-KR"><voice name="${voice}"><prosody rate="${rate}" pitch="${pitch}">${escapeXml(text)}</prosody></voice></speak>`;
};

async function synth(line) {
  for (let tryNo = 1; tryNo <= MAX_TRIES; tryNo += 1) {
    const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': key,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': FORMAT,
        'User-Agent': 'kids-app-voice',
      },
      body: ssml(line),
    });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    if (res.status === 401) throw new Error('키 또는 지역이 맞지 않아요 (401).');
    if (res.status !== 429 && res.status < 500) throw new Error(`Azure 오류 ${res.status}: ${await res.text()}`);
    console.warn(`  잠시 기다렸다 다시 보내요 (${res.status}, ${tryNo}번째)`);
    await sleep(BUSY_WAIT_MS);
  }
  throw new Error('여러 번 다시 보내도 실패했어요.');
}

/** 낱말마다 읽기 시작한 시각(ms)과 글 속 위치 [시작, 끝]. 문장 부호는 뺀다 */
function synthTimed(line) {
  const config = sdk.SpeechConfig.fromSubscription(key, region);
  config.speechSynthesisOutputFormat = sdk.SpeechSynthesisOutputFormat.Audio24Khz48KBitRateMonoMp3;
  const synthesizer = new sdk.SpeechSynthesizer(config, null);
  const words = [];
  let cursor = 0;
  synthesizer.wordBoundary = (_, e) => {
    if (e.boundaryType !== sdk.SpeechSynthesisBoundaryType.Word) return;
    const at = line.text.indexOf(e.text, cursor);
    if (at < 0) return;
    cursor = at + e.text.length;
    words.push([Math.round(e.audioOffset / TICKS_PER_MS), at, cursor]);
  };
  return new Promise((resolve, reject) => {
    synthesizer.speakSsmlAsync(ssml(line), (result) => {
      synthesizer.close();
      if (result.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
        resolve({ sound: Buffer.from(result.audioData), words });
      } else reject(new Error(`Azure 오류: ${result.errorDetails}`));
    }, (error) => {
      synthesizer.close();
      reject(new Error(String(error)));
    });
  });
}

function readTimes() {
  try {
    return JSON.parse(readFileSync(TIMES_FILE, 'utf8'));
  } catch {
    return {};
  }
}

const all = readLines();
const done = testName ? new Map() : readDone();
const stamp = (line) => {
  const { voice, rate, pitch } = settingsFor(line.speaker);
  return `${voice}|${rate}|${pitch}|${line.text}`;
};
const todo = all
  .filter((line) => !only || only.includes(line.id))
  .filter((line) => force || done.get(line.id) !== stamp(line))
  .slice(0, limit);
console.log(`[azure] 만들 문장 ${todo.length}개 (전체 ${all.length}개, 이미 만든 것 ${done.size}개)`);
mkdirSync(outDir, { recursive: true });
mkdirSync(dirname(DONE_FILE), { recursive: true });

let made = 0;
try {
  for (const [i, line] of todo.entries()) {
    if (i > 0) await sleep(GAP_MS);
    let sound;
    if (TIMED.test(line.id) && !testName) {
      const timed = await synthTimed(line);
      sound = timed.sound;
      writeFileSync(TIMES_FILE, `${JSON.stringify({ ...readTimes(), [line.id]: timed.words })}
`);
    } else sound = await synth(line);
    writeFileSync(join(outDir, fileName(line)), sound);
    if (!testName) {
      writeFileSync(join(APP_VOICE_DIR, fileName(line)), sound);
      done.set(line.id, stamp(line));
      writeFileSync(DONE_FILE, JSON.stringify(Object.fromEntries(done), null, 1));
    }
    made += 1;
    console.log(`  ${made}/${todo.length} ${line.id} (${line.speaker})`);
  }
} catch (error) {
  console.error(`[azure] 멈췄어요: ${error.message} 다시 실행하면 이어서 만들어요.`);
  process.exitCode = 1;
}
console.log(`[azure] ${made}개를 만들었어요.`);
