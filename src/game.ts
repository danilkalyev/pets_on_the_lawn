export const pets = ["Кошка", "Собачка", "Ёжик", "Поросёнок"] as const;
export const characters = [...pets, "Дима", "Даня", "Настя"] as const;
export type PetKind = (typeof pets)[number];
export type Character = (typeof characters)[number];
export type Place = "meadow" | "garden";
export type Season = "spring" | "summer" | "autumn" | "winter";
export type NpcId = "bee" | "byrdych" | "dima" | "danya" | "nastya";
export type QuestId = "mandarins" | "mail" | "fish";
export type QuestStatus = "available" | "active" | "completed";
export type Food = "apple" | "carrot";
export type ProductId = Food | "chatgpt_plus";
export type Item = ProductId | "mandarin" | "parcel" | "fish";
export interface Npc {
  id: NpcId;
  name: string;
  dialogue: string;
}
export interface Quest {
  id: QuestId;
  title: string;
  owner: NpcId;
  goal: string;
  reward: number;
}
export interface Catalog {
  npcs: Npc[];
  quests: Quest[];
}
export interface GameState {
  version: 1;
  oopGiftOpened: boolean;
  pet: PetKind;
  name: string;
  hunger: number;
  joy: number;
  energy: number;
  place: Place;
  season: Season;
  caps: number;
  inventory: Record<Item, number>;
  quests: Record<QuestId, QuestStatus>;
  picked: number[];
}
export const seasons: Record<Season, string> = {
  spring: "Весна",
  summer: "Лето",
  autumn: "Осень",
  winter: "Зима",
};
export const places: Record<Place, string> = {
  meadow: "Лесная поляна",
  garden: "Мандариновый сад",
};
export const foods: {
  id: Food;
  name: string;
  price: number;
  satiety: number;
}[] = [
  { id: "apple", name: "Яблоко", price: 2, satiety: 20 },
  { id: "carrot", name: "Морковь", price: 3, satiety: 30 },
];
export const itemNames: Record<Item, string> = {
  chatgpt_plus: "ChatGPT Plus",
  apple: "Яблоко",
  carrot: "Морковь",
  mandarin: "Мандарины",
  parcel: "Посылка",
  fish: "Рыба",
};
export function createGame(pet: PetKind, name: string): GameState {
  const trimmed = name.trim();
  if (!pets.includes(pet) || !trimmed || trimmed.length > 24)
    throw new Error("Кличка должна содержать от 1 до 24 символов.");
  return {
    version: 1,
    oopGiftOpened: false,
    pet,
    name: trimmed,
    hunger: 70,
    joy: 70,
    energy: 70,
    place: "meadow",
    season: "summer",
    caps: 0,
    inventory: {
      apple: 0,
      carrot: 0,
      mandarin: 0,
      parcel: 0,
      fish: 0,
      chatgpt_plus: 0,
    },
    quests: { mandarins: "available", mail: "available", fish: "available" },
    picked: [],
  };
}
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
function complete(state: GameState, catalog: Catalog, id: QuestId): void {
  // Предметы и награда меняются в одном состоянии; повторная сдача ничего не выдаёт.
  if (state.quests[id] !== "active") return;
  state.quests[id] = "completed";
  state.caps += catalog.quests.find((quest) => quest.id === id)!.reward;
}
export function talk(state: GameState, catalog: Catalog, id: NpcId): string {
  const npc = catalog.npcs.find((npc) => npc.id === id)!;
  if (id === "bee") {
    if (state.quests.fish === "active" && state.inventory.fish === 0) {
      state.inventory.fish = 1;
      return "Пчела-Лев: «Вот рыба Бырдыча. Донеси, пока не оттаяла». ";
    }
    if (state.quests.mandarins === "available") {
      state.quests.mandarins = "active";
      return "Пчела-Лев: «Принесёшь три мандарина из сада? За мной пять крышек». ";
    }
    if (state.quests.mandarins === "active") {
      if (state.inventory.mandarin < 3)
        return `Пчела-Лев: «Пока ${state.inventory.mandarin} из трёх. Я подожду».`;
      state.inventory.mandarin = 0;
      complete(state, catalog, "mandarins");
      return "Пчела-Лев: «Спасибо! Держи пять крышек». ";
    }
  }
  if (id === "byrdych") {
    if (state.quests.mail === "available") {
      state.quests.mail = "active";
      state.inventory.parcel = 1;
      return "Бырдыч: «Отправь эту посылку Пчеле-Льву. Ящик у входа». ";
    }
    if (state.quests.mail === "active")
      return "Бырдыч: «Посылка для Пчелы-Льва. Не перепутай». ";
    if (state.quests.fish === "available") {
      state.quests.fish = "active";
      return "Бырдыч: «Моя рыба у Пчелы-Льва. Забери её, пожалуйста». ";
    }
    if (state.quests.fish === "active") {
      if (!state.inventory.fish)
        return "Бырдыч: «Пчела-Лев ждёт тебя с рыбой». ";
      state.inventory.fish = 0;
      complete(state, catalog, "fish");
      return "Бырдыч: «Вот она! Три крышки твои». ";
    }
  }
  return `${npc.name}: «${npc.dialogue}»`;
}
export function pickFruit(state: GameState, index: number): string {
  if (state.place !== "garden" || state.quests.mandarins !== "active")
    return "Сейчас мандарины не нужны.";
  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= fruits.length ||
    state.picked.includes(index)
  )
    return "Этот уже собран.";
  if (state.inventory.mandarin >= 3) return "Трёх хватит.";
  state.picked.push(index);
  state.inventory.mandarin++;
  return `${state.inventory.mandarin} из 3.`;
}
export function sendMail(
  state: GameState,
  catalog: Catalog,
  recipient: NpcId,
): string {
  if (state.quests.mail !== "active" || state.inventory.parcel !== 1)
    return "Отправлять нечего.";
  if (recipient !== "bee") return "Не тот адресат. Посылка осталась у тебя.";
  state.inventory.parcel = 0;
  complete(state, catalog, "mail");
  return "Отправлено. В награду — четыре крышки.";
}
export function questProgress(state: GameState, id: QuestId): string {
  if (state.quests[id] === "completed") return "Выполнено";
  if (state.quests[id] === "available") return "Ещё не взято";
  if (id === "mandarins")
    return state.inventory.mandarin < 3
      ? `Сад: ${state.inventory.mandarin} из 3 мандаринов`
      : "Вернуться к Пчеле-Льву";
  if (id === "mail") return "Отправить посылку Пчеле-Льву через ящик";
  return state.inventory.fish
    ? "Вернуть рыбу Бырдычу"
    : "Забрать рыбу у Пчелы-Льва";
}

export function openOopGift(state: GameState): string {
  if (state.oopGiftOpened)
    return "Подарок уже открыт. Дима, Даня и Настя получили автомат.";
  state.oopGiftOpened = true;
  return "Дане, Диме и Насте — автомат по ООП за 3-й семестр. С Новым годом!";
}
import { fruits } from "./orchard";
