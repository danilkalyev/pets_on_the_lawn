

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createGame, openOopGift } from "../../src/domain/game";
import { loadCatalog, parseSave, writeSave, readSave, SAVE_KEY } from "../../src/data/storage";

const data = JSON.parse(
  readFileSync("public/game-data.json", "utf8").replace(/^\uFEFF/, ""),
);
const state = createGame("Ёжик", "Друг");
assert.throws(() => parseSave({ ...state, place: ["garden"] }));
assert.throws(() => parseSave({ ...state, season: ["winter"] }));
for (const id of ["mandarins", "mail", "fish"] as const) {
  assert.throws(() => parseSave({ ...state, quests: { ...state.quests, [id]: ["completed"] } }));
}

let raw = "";
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: {
    setItem(key: string, value: string) {
      assert.equal(key, SAVE_KEY);
      raw = value;
    },
    getItem() {
      return raw || null;
    },
  },
});
assert.equal(writeSave(state), true);
assert.deepEqual(readSave(), state);
Object.defineProperty(globalThis, "localStorage", {
  configurable: true,
  value: {
    setItem() {
      throw Error("disabled");
    },
    getItem() {
      return "{broken";
    },
  },
});
assert.equal(writeSave(state), false);
assert.throws(readSave);
Object.defineProperty(globalThis, "location", {
  configurable: true,
  value: { search: "" },
});
const originalFetch = globalThis.fetch;
globalThis.fetch = async () =>
  new Response(JSON.stringify(data), { status: 200 });
assert.equal((await loadCatalog()).npcs.length, 5);
globalThis.fetch = async () => { throw new TypeError("Failed to fetch"); };
await assert.rejects(loadCatalog(), /Проверь соединение/);
globalThis.fetch = async () => new Response("", { status: 503 });
await assert.rejects(loadCatalog());
globalThis.fetch = async () => new Response("{bad", { status: 200 });
await assert.rejects(loadCatalog(), /Не удалось прочитать данные игры/);
globalThis.fetch = async () =>
  new Response(JSON.stringify({ ...data, npcs: [] }), { status: 200 });
await assert.rejects(loadCatalog());
globalThis.fetch = async () =>
  new Response(JSON.stringify(data), { status: 200 });
assert.equal((await loadCatalog()).quests.length, 3);
globalThis.fetch = originalFetch;

const legacy: Record<string, unknown> = {
  ...createGame("Кошка", "Друг"),
  coins: 17,
};
delete legacy.caps;
delete legacy.oopGiftOpened;
assert.equal(parseSave(legacy).caps, 17);
assert.equal(parseSave(legacy).oopGiftOpened, false);
const gift = createGame("Собачка", "Друг");
openOopGift(gift);
assert.equal(gift.oopGiftOpened, true);
const giftCopy = structuredClone(gift);
openOopGift(gift);
assert.deepEqual(gift, giftCopy);
assert.equal(parseSave(gift).oopGiftOpened, true);

console.log("PASS: integration/storage.test.ts");
