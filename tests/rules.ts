import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  createGame,
  pets,
  care,
  buy,
  eat,
  talk,
  pickFruit,
  sendMail,
  type GameState,
} from "../src/game";
import {
  loadCatalog,
  parseCatalog,
  parseSave,
  writeSave,
  readSave,
  SAVE_KEY,
} from "../src/storage";
import { canStand, nearestObject } from "../src/world";
const data = JSON.parse(
  readFileSync("public/game-data.json", "utf8").replace(/^\uFEFF/, ""),
);
const catalog = parseCatalog(data);
for (const pet of pets) {
  assert.equal(createGame(pet, "  Друг  ").name, "Друг");
}
assert.throws(() => createGame("Кошка", "  "));
assert.throws(() => createGame("Кошка", "а".repeat(25)));
let state = createGame("Кошка", "Мур");
assert.deepEqual(
  [state.hunger, state.joy, state.energy, state.coins],
  [70, 70, 70, 0],
);
for (let i = 0; i < 30; i++) care(state, "play");
assert.equal(state.energy, 10);
assert.ok(state.hunger >= 0);
assert.equal(state.joy, 100);
const before = structuredClone(state);
care(state, "play");
assert.deepEqual(state, before);
for (let i = 0; i < 12; i++) {
  care(state, "rest");
  care(state, "feed");
}
assert.equal(state.energy, 100);
assert.equal(state.hunger, 100);
buy(state, "apple");
assert.equal(state.inventory.apple, 0);
assert.equal(state.coins, 0);
state.coins = 5;
buy(state, "apple");
buy(state, "carrot");
assert.equal(state.coins, 0);
assert.equal(state.inventory.apple, 1);
eat(state, "apple");
assert.equal(state.inventory.apple, 1);
state.hunger = 60;
eat(state, "apple");
eat(state, "carrot");
assert.equal(state.hunger, 100);
assert.equal(state.inventory.carrot, 0);
state = createGame("Ёжик", "Колючий");
state.place = "garden";
pickFruit(state, 0);
assert.equal(state.picked.length, 0);
state.place = "meadow";
talk(state, catalog, "bee");
state.place = "garden";
pickFruit(state, 0);
pickFruit(state, 0);
assert.equal(state.inventory.mandarin, 1);
const restored = parseSave(JSON.parse(JSON.stringify(state)));
assert.deepEqual(restored, state);
pickFruit(state, 1);
pickFruit(state, 2);
pickFruit(state, 3);
assert.equal(state.inventory.mandarin, 3);
state.place = "meadow";
talk(state, catalog, "bee");
assert.equal(state.coins, 5);
talk(state, catalog, "bee");
assert.equal(state.coins, 5);
talk(state, catalog, "byrdych");
sendMail(state, catalog, "dima");
assert.equal(state.inventory.parcel, 1);
assert.equal(state.coins, 5);
sendMail(state, catalog, "bee");
assert.equal(state.coins, 9);
assert.equal(state.inventory.parcel, 0);
sendMail(state, catalog, "bee");
assert.equal(state.coins, 9);
talk(state, catalog, "byrdych");
talk(state, catalog, "bee");
talk(state, catalog, "bee");
assert.equal(state.inventory.fish, 1);
talk(state, catalog, "byrdych");
assert.equal(state.coins, 12);
talk(state, catalog, "byrdych");
assert.equal(state.coins, 12);
assert.equal(state.inventory.fish, 0);
for (const season of ["spring", "summer", "autumn", "winter"] as const) {
  state.season = season;
  assert.equal(parseSave(state).quests.mail, "completed");
}
assert.throws(() => parseSave({ ...state, coins: -1 }));
assert.throws(() => parseSave({ ...state, energy: 101 }));
assert.throws(() => parseSave({ ...state, picked: [0, 0] }));
assert.throws(() => parseCatalog({ ...data, npcs: [data.npcs[0]] }));
assert.throws(() =>
  parseCatalog({
    ...data,
    quests: data.quests.map((q: Record<string, unknown>) => ({
      ...q,
      reward: -1,
    })),
  }),
);
assert.equal(canStand("meadow", 400, 200), false);
assert.equal(canStand("meadow", 246, 246), true);
assert.equal(nearestObject("meadow", { x: 200, y: 127 })?.id, "bee");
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
globalThis.fetch = async () => new Response("", { status: 503 });
await assert.rejects(loadCatalog());
globalThis.fetch = async () => new Response("{bad", { status: 200 });
await assert.rejects(loadCatalog());
globalThis.fetch = async () =>
  new Response(JSON.stringify({ ...data, npcs: [] }), { status: 200 });
await assert.rejects(loadCatalog());
globalThis.fetch = async () =>
  new Response(JSON.stringify(data), { status: 200 });
assert.equal((await loadCatalog()).quests.length, 3);
globalThis.fetch = originalFetch;
console.log(
  "PASS: care, purchases, all quests, duplicate rewards, catalog errors/retry, saves, seasons and movement bounds",
);
