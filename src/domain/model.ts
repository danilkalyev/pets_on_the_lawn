import type { MeadowItemId, MeadowKind } from "./meadowItems";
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
export type Item = ProductId | "mandarin" | "parcel" | "fish" | MeadowKind;
export interface Npc {
  id: NpcId;
  name: string;
  dialogue: string;
  dialogues?: string[];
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
  collectedMeadow: MeadowItemId[];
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
  mushroom: "Гриб",
  stump: "Пенёк",
  flowers: "Цветы",
  fir: "Ёлка",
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
      mushroom: 0, stump: 0, flowers: 0, fir: 0,
    },
    quests: { mandarins: "available", mail: "available", fish: "available" },
    picked: [],
    collectedMeadow: [],
  };
}
