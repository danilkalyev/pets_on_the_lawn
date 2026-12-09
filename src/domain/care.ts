import type { GameState } from "./model";
const cap = (value: number) => Math.max(0, Math.min(100, value));
export function care(
  state: GameState,
  action: "feed" | "play" | "rest",
): string {
  if (action === "feed") {
    if (state.hunger === 100) return "Уже сыт.";
    state.hunger = cap(state.hunger + 10);
    return "Перекусили.";
  }
  if (action === "rest") {
    if (state.energy === 100) return "Сил хватает.";
    state.energy = cap(state.energy + 25);
    return "Можно идти дальше.";
  }
  if (state.energy < 15) return "Устал. Надо отдохнуть.";
  state.joy = cap(state.joy + 20);
  state.energy -= 15;
  state.hunger = cap(state.hunger - 5);
  return "Ещё разок?";
}
export type Need = "hunger" | "joy" | "energy";
export function petNeed(state: GameState): Need | null {
  const needs: Need[] = ["hunger", "joy", "energy"];
  const lowest = needs.reduce((a, b) => state[a] <= state[b] ? a : b);
  return state[lowest] < 40 ? lowest : null;
}
export function isPetStopped(state: GameState): boolean {
  return [state.hunger, state.joy, state.energy].some((value) => value < 20);
}
export function isGameOver(state: GameState): boolean {
  return [state.hunger, state.joy, state.energy].filter((value) => value < 20).length >= 2;
}
export function ageNeeds(state: GameState): void {
  state.hunger = cap(state.hunger - 2);
  state.joy = cap(state.joy - 2);
  state.energy = cap(state.energy - 2);
}
export const needMessages: Record<Need, string> = {
  hunger: "Животик урчит… Давай перекусим!",
  joy: "На лужайке скучно одному. Поиграем?",
  energy: "Глазки слипаются… Мне бы поспать.",
};
