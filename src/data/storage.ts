import {
  pets,
  seasons,
  type Catalog,
  type GameState,
  type NpcId,
  type QuestId,
} from "../domain/game";
import { fruits } from "../domain/orchard";
import { meadowItem } from "../domain/meadowItems";
export const SAVE_KEY = "animals-on-the-lawn:v1";
const npcIds: NpcId[] = ["bee", "byrdych", "dima", "danya", "nastya"];
const questIds: QuestId[] = ["mandarins", "mail", "fish"];
const object = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);
const text = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0 && value.length <= 500;
const integer = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" &&
  Number.isSafeInteger(value) &&
  value >= min &&
  value <= max;
export function parseCatalog(value: unknown): Catalog {
  const invalid = () => new Error("Каталог игры повреждён.");
  if (
    !object(value) ||
    !Array.isArray(value.npcs) ||
    !Array.isArray(value.quests) ||
    value.npcs.length !== 5 ||
    value.quests.length !== 3
  )
    throw invalid();
  const npcs = value.npcs.map((entry) => {
    if (
      !object(entry) ||
      !npcIds.includes(entry.id as NpcId) ||
      !text(entry.name) ||
      !text(entry.dialogue) ||
      (entry.dialogues !== undefined &&
        (!Array.isArray(entry.dialogues) || !entry.dialogues.every(text)))
    )
      throw invalid();
    return {
      id: entry.id as NpcId,
      name: entry.name,
      dialogue: entry.dialogue,
      dialogues: entry.dialogues as string[] | undefined,
    };
  });
  if (new Set(npcs.map((npc) => npc.id)).size !== 5) throw invalid();
  const quests = value.quests.map((entry) => {
    if (
      !object(entry) ||
      !questIds.includes(entry.id as QuestId) ||
      !npcIds.includes(entry.owner as NpcId) ||
      !text(entry.title) ||
      !text(entry.goal) ||
      !integer(entry.reward, 1, 1000)
    )
      throw invalid();
    if (entry.owner !== (entry.id === "mandarins" ? "bee" : "byrdych"))
      throw invalid();
    return {
      id: entry.id as QuestId,
      owner: entry.owner as NpcId,
      title: entry.title,
      goal: entry.goal,
      reward: entry.reward,
    };
  });
  if (new Set(quests.map((quest) => quest.id)).size !== 3) throw invalid();
  return { npcs, quests };
}
export async function loadCatalog(): Promise<Catalog> {
  const filename = new URLSearchParams(location.search).has("fail")
    ? "missing-game-data.json"
    : "game-data.json";
  let response: Response;
  try {
    response = await fetch(`${import.meta.env.BASE_URL}${filename}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    throw new Error("Не удалось загрузить данные игры. Проверь соединение и попробуй ещё раз.");
  }
  if (!response.ok)
    throw new Error(`Не загрузились данные игры (${response.status}).`);
  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error("Не удалось прочитать данные игры. Попробуй ещё раз.");
  }
  return parseCatalog(data);
}
export function parseSave(value: unknown): GameState {
  // Сохранения первой версии содержали coins вместо caps.
  if (object(value)) {
    const migrated: Record<string, unknown> = {
      ...value,
      caps: value.caps ?? value.coins,
      oopGiftOpened: value.oopGiftOpened ?? false,
      collectedMeadow: value.collectedMeadow ?? [],
      inventory: object(value.inventory)
        ? {
            ...value.inventory,
            chatgpt_plus: value.inventory.chatgpt_plus ?? 0,
            mushroom: value.inventory.mushroom ?? 0,
            stump: value.inventory.stump ?? 0,
            flowers: value.inventory.flowers ?? 0,
            fir: value.inventory.fir ?? 0,
          }
        : value.inventory,
    };
    delete migrated.coins;
    value = migrated;
  }
  const invalid = () =>
    new Error("Сохранение повреждено. Можно начать заново.");
  if (
    !object(value) ||
    value.version !== 1 ||
    typeof value.oopGiftOpened !== "boolean" ||
    !pets.includes(value.pet as (typeof pets)[number]) ||
    !text(value.name) ||
    value.name.trim().length > 24 ||
    value.name !== value.name.trim()
  )
    throw invalid();
  if (
    !["hunger", "joy", "energy"].every((key) => integer(value[key], 0, 100)) ||
    !integer(value.caps, 0, 1000000000) ||
    (typeof value.place !== "string" || !["meadow", "garden"].includes(value.place)) ||
    (typeof value.season !== "string" || !Object.keys(seasons).includes(value.season))
  )
    throw invalid();
  const bag = value.inventory,
    quests = value.quests;
  if (
    !object(bag) ||
    !object(quests) ||
    !integer(bag.chatgpt_plus, 0, 1) ||
    !["apple", "carrot", "mandarin", "parcel", "fish", "mushroom", "stump", "flowers", "fir"].every((key) =>
      integer(
        bag[key],
        0,
        key === "parcel" || key === "fish"
          ? 1
          : key === "mandarin"
            ? 3
            : 1000000,
      ),
    )
  )
    throw invalid();
  if (
    !questIds.every((id) =>
      typeof quests[id] === "string" &&
      ["available", "active", "completed"].includes(quests[id]),
    )
  )
    throw invalid();
  if (
    !Array.isArray(value.picked) ||
    value.picked.length > 3 ||
    !value.picked.every((id) => integer(id, 0, fruits.length - 1)) ||
    new Set(value.picked).size !== value.picked.length
  )
    throw invalid();
  if (
    quests.mandarins === "available" &&
    (value.picked.length !== 0 || bag.mandarin !== 0)
  )
    throw invalid();
  if (quests.mandarins === "active" && bag.mandarin !== value.picked.length)
    throw invalid();
  if (
    quests.mandarins === "completed" &&
    (bag.mandarin !== 0 || value.picked.length !== 3)
  )
    throw invalid();
  if (!Array.isArray(value.collectedMeadow) ||
    !value.collectedMeadow.every((id) => typeof id === "string" && !!meadowItem(id)) ||
    new Set(value.collectedMeadow).size !== value.collectedMeadow.length) throw invalid();
  if (bag.parcel !== (quests.mail === "active" ? 1 : 0)) throw invalid();
  if (quests.fish !== "available" && quests.mail !== "completed")
    throw invalid();
  if (quests.fish !== "active" && bag.fish !== 0) throw invalid();
  return structuredClone(value) as unknown as GameState;
}
export function readSave(): GameState | null {
  const raw = localStorage.getItem(SAVE_KEY);
  if (raw === null) return null;
  return parseSave(JSON.parse(raw));
}
export function writeSave(state: GameState): boolean {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
