// 한 번의 몰 방문 동안 이 휴대폰의 브라우저(localStorage)에만 저장하는 값들이에요 (decisions.md D12).
export const ROUTE_KEY = "ijjogiyo.route.v1"; // S4·S5: 받은 순서와 칸마다 진행 상황
export const OPENED_AT_KEY = "ijjogiyo.planOpenedAt"; // S4: /plan을 연 시각
export const DONE_KEY = "ijjogiyo.done.v1"; // S7: 완주 질문에 답했는지

export type DoneState = { answered: boolean };

export function loadDone(): DoneState | null {
  try {
    const saved = JSON.parse(localStorage.getItem(DONE_KEY) ?? "null") as Partial<DoneState> | null;
    return saved ? { answered: saved.answered === true } : null;
  } catch {
    return null;
  }
}

export function saveDone(state: DoneState) {
  try {
    localStorage.setItem(DONE_KEY, JSON.stringify(state));
  } catch {}
}

// "새 동선 짜기": 진행 상황만 비워요. 고른 매장 목록(S3)은 남겨 둬요.
export function clearProgress() {
  try {
    localStorage.removeItem(ROUTE_KEY);
    localStorage.removeItem(OPENED_AT_KEY);
    localStorage.removeItem(DONE_KEY);
  } catch {}
}
