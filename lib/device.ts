// 지표용 무작위 기기 번호 (decisions.md D12). 이름·연락처와 연결되지 않아요.
const KEY = "ijjogiyo.device.v1";

export function getDeviceId(): string {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved;
    const id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}
