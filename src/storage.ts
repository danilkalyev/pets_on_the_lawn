import type { PetState } from './model';
const KEY = 'pixel-friend-v1';
function isPetState(value: unknown): value is PetState {
  if (!value || typeof value !== 'object') return false;
  const s = value as Record<string, unknown>;
  return typeof s.name === 'string' && s.name.trim().length > 0 && s.name.length <= 20
    && ['hunger','joy','energy'].every(k => typeof s[k] === 'number' && Number.isInteger(s[k]) && s[k] >= 0 && s[k] <= 100)
    && typeof s.coins === 'number' && Number.isSafeInteger(s.coins) && s.coins >= 0
    && typeof s.lastUpdate === 'number' && Number.isSafeInteger(s.lastUpdate) && s.lastUpdate >= 0;
}
export class PetStorage {
  async load(): Promise<PetState | null> {
    // Имитация асинхронного источника с воспроизводимым отказом.
    await new Promise(resolve => setTimeout(resolve, 350));
    if (new URLSearchParams(location.search).has('fail')) throw new Error('Не удалось загрузить сохранение. Попробуй повторить загрузку.');
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (!isPetState(value)) throw new Error('Сохранение повреждено. Исходные данные оставлены в браузере.');
    return {...value, lastUpdate: Math.min(Date.now(), value.lastUpdate)};
  }
  save(state: PetState): void { localStorage.setItem(KEY, JSON.stringify(state)); }
}
