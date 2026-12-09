import { foods, type Food, type GameState, type ProductId } from "./model";
import { meadowItem, type MeadowItemId } from "./meadowItems";
const cap = (value: number) => Math.max(0, Math.min(100, value));
export const PLUS_PRICE = 999;
export function buy(state: GameState, food: ProductId): string {
  if (food === "chatgpt_plus") {
    if (state.inventory.chatgpt_plus) return "ChatGPT Plus уже куплен.";
    if (state.caps < PLUS_PRICE) return "Не хватает крышек.";
    state.caps -= PLUS_PRICE;
    state.inventory.chatgpt_plus = 1;
    return "Игровая подписка ChatGPT Plus в портфеле.";
  }
  const item = foods.find((item) => item.id === food);
  if (!item) return "Такого товара нет.";
  if (state.caps < item.price) return "Не хватает крышек.";
  state.caps -= item.price;
  state.inventory[food]++;
  return `${item.name} в портфеле.`;
}
export function eat(state: GameState, food: Food): string {
  const item = foods.find((item) => item.id === food);
  if (!item || state.inventory[food] < 1) return "Еды нет.";
  if (state.hunger === 100) return "Уже сыт. Оставим на потом.";
  state.inventory[food]--;
  state.hunger = cap(state.hunger + item.satiety);
  return "Вкусно.";
}
export function openOopGift(state: GameState): string {
  if (state.oopGiftOpened)
    return "Подарок уже открыт. Дима, Даня и Настя получили автомат.";
  state.oopGiftOpened = true;
  return "Дане, Диме и Насте — автомат по ООП за 3-й семестр. С Новым годом!";
}
export function collectMeadowItem(state: GameState, id: MeadowItemId, eatNow = false): string {
  const item = meadowItem(id);
  if (!item || state.place !== "meadow" || state.collectedMeadow.includes(id)) return "Предмет уже забрали.";
  if (eatNow && item.kind !== "mushroom") return "Это нельзя съесть.";
  if (eatNow && state.hunger === 100) return "Уже сыт. Гриб останется на месте.";
  state.collectedMeadow.push(id);
  if (eatNow) state.hunger = Math.min(100, state.hunger + 15);
  else state.inventory[item.kind]++;
  return eatNow ? "Вкусный игровой гриб! Сытость +15." : `${item.label} теперь в портфеле.`;
}
export function eatMushroom(state: GameState): string {
  if (!state.inventory.mushroom) return "Грибов в портфеле нет.";
  if (state.hunger === 100) return "Уже сыт. Гриб останется в портфеле.";
  state.inventory.mushroom--;
  state.hunger = Math.min(100, state.hunger + 15);
  return "Вкусный игровой гриб! Сытость +15.";
}
