// 충치세균 놀이 계산: 문지른 만큼 도망간 세균 수.
const clamp01 = (n) => Math.min(1, Math.max(0, n));

/** 문지른 정도 progress(0~1) 에서 도망간 세균 수 */
export function germsGone(progress, count) {
  return Math.floor(clamp01(progress) * count);
}
