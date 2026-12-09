import { actorSheets, actorSize } from "../src/art";
import { fruitApproach, fruitAt, fruitRegions } from "../src/orchard";
import { createNpcs, tickNpcs, objectsWithNpcs } from "../src/npcs";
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
  openOopGift,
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
import { pointerToWorld } from "../src/viewport";
import { findPath, clearPath } from "../src/navigation";
import {
  WORLD,
  FRAME,
  objects,
  fruits,
  spawn,
  canStand,
  nearestObject,
  type Point,
} from "../src/world";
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
  [state.hunger, state.joy, state.energy, state.caps],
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
assert.equal(state.caps, 0);
state.caps = 5;
buy(state, "apple");
buy(state, "carrot");
assert.equal(state.caps, 0);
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
assert.equal(state.caps, 5);
talk(state, catalog, "bee");
assert.equal(state.caps, 5);
talk(state, catalog, "byrdych");
sendMail(state, catalog, "dima");
assert.equal(state.inventory.parcel, 1);
assert.equal(state.caps, 5);
sendMail(state, catalog, "bee");
assert.equal(state.caps, 9);
assert.equal(state.inventory.parcel, 0);
sendMail(state, catalog, "bee");
assert.equal(state.caps, 9);
talk(state, catalog, "byrdych");
talk(state, catalog, "bee");
talk(state, catalog, "bee");
assert.equal(state.inventory.fish, 1);
talk(state, catalog, "byrdych");
assert.equal(state.caps, 12);
talk(state, catalog, "byrdych");
assert.equal(state.caps, 12);
assert.equal(state.inventory.fish, 0);
for (const season of ["spring", "summer", "autumn", "winter"] as const) {
  state.season = season;
  assert.equal(parseSave(state).quests.mail, "completed");
}
assert.throws(() => parseSave({ ...state, caps: -1 }));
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
assert.equal(canStand("meadow", 380, 350), false);
assert.equal(canStand("meadow", 246, 246), true);
assert.equal(canStand("garden", 165, 350), true);
assert.equal(canStand("garden", 165, 325), false);
assert.equal(nearestObject("meadow", { x: 255, y: 187 })?.id, "bee");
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

// Every edge of the whole map maps correctly at desktop and mobile CSS sizes.
assert.equal(FRAME.width / FRAME.height, WORLD.width / WORLD.height);
for (const size of [320, 600, 960]) {
  const box = { left: 11, top: 39, width: size, height: size };
  assert.deepEqual(pointerToWorld({ x: box.left, y: box.top }, box), {
    x: 0,
    y: 0,
  });
  assert.deepEqual(
    pointerToWorld({ x: box.left + size, y: box.top + size }, box),
    { x: WORLD.width, y: WORLD.height },
  );
  assert.deepEqual(
    pointerToWorld({ x: box.left + size / 2, y: box.top + size / 2 }, box),
    { x: 240, y: 240 },
  );
  assert.equal(pointerToWorld({ x: 0, y: 0 }, box), null);
}
// Click-to-walk reaches all interactions and fruits without cutting through scenery.
const validatePath = (
  place: "meadow" | "garden",
  start: Point,
  target: Point,
  radius: number,
) => {
  const path = findPath(place, start, target);
  assert.ok(path.length, `${place}: no path to ${JSON.stringify(target)}`);
  let previous = start;
  for (const point of path) {
    assert.ok(clearPath(place, previous, point), "path crosses an obstacle");
    previous = point;
  }
  assert.ok(
    Math.hypot(previous.x - target.x, previous.y - target.y) <= radius,
    "destination outside interaction radius",
  );
};
for (const place of ["meadow", "garden"] as const)
  for (const obj of objects[place])
    validatePath(place, spawn[place], obj, obj.radius);
fruits.forEach((fruit, index) => {
  assert.equal(fruitAt(fruit, []), index, "wrong original fruit hit");
  assert.notEqual(
    fruitAt(fruit, [index]),
    index,
    "picked fruit is clickable again",
  );
  validatePath("garden", spawn.garden, fruitApproach(index), 5);
});
validatePath("meadow", { x: 260, y: 340 }, { x: 440, y: 430 }, 10);
validatePath("garden", { x: 100, y: 170 }, { x: 250, y: 170 }, 10);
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
console.log(
  "PASS: full-map viewport, scaled pointers, obstacle navigation, legacy currency and OOP gift",
);

// Asset frames stay inside their supplied sprite sheets.
for (const [who, sheet] of Object.entries(actorSheets)) {
  const size = who === "Дима" ? [1315, 1197] : [1254, 1254];
  for (const frame of [
    sheet.idle,
    ...sheet.walk,
    ...(sheet.rest ? [sheet.rest] : []),
    ...(sheet.play ? [sheet.play] : []),
  ]) {
    assert.ok(
      frame[0] >= 0 &&
        frame[1] >= 0 &&
        frame[0] + frame[2] <= size[0] &&
        frame[1] + frame[3] <= size[1],
      who + " frame outside atlas",
    );
  }
}
console.log("PASS: animation frame bounds for all seven characters");

const subscription = createGame("Кошка", "Друг");
subscription.caps = 998;
const beforePurchase = structuredClone(subscription);
buy(subscription, "chatgpt_plus");
assert.deepEqual(subscription, beforePurchase);
subscription.caps = 1000;
buy(subscription, "chatgpt_plus");
assert.equal(subscription.caps, 1);
assert.equal(subscription.inventory.chatgpt_plus, 1);
const bought = structuredClone(subscription);
buy(subscription, "chatgpt_plus");
assert.deepEqual(subscription, bought);
assert.deepEqual(parseSave(subscription), subscription);
assert.throws(() =>
  parseSave({
    ...subscription,
    inventory: { ...subscription.inventory, chatgpt_plus: 2 },
  }),
);
const olderSave = structuredClone(subscription) as unknown as Record<
  string,
  any
>;
delete olderSave.inventory.chatgpt_plus;
assert.equal(parseSave(olderSave).inventory.chatgpt_plus, 0);
for (const who of Object.keys(actorSheets) as (keyof typeof actorSheets)[]) {
  const expected = actorSize(who, 0.85).height;
  for (let frame = 0; frame < 4; frame++)
    assert.equal(
      actorSize(who, 0.85, frame).height,
      expected,
      `${who} shrinks on walk frame ${frame}`,
    );
}
const harvest = createGame("Кошка", "Друг");
harvest.place = "garden";
harvest.quests.mandarins = "active";
pickFruit(harvest, fruits.length - 1);
assert.equal(harvest.inventory.mandarin, 1);
assert.deepEqual(parseSave(harvest), harvest);
for (const [x, y, w, h] of fruitRegions)
  assert.ok(x >= 0 && y >= 0 && x + w <= 1312 && y + h <= 1199);
for (const place of ["meadow", "garden"] as const) {
  const agents = createNpcs(place),
    initial = agents.map((agent) => ({
      ...agent.object,
      ...(agent.object.visual ? { visual: { ...agent.object.visual } } : {}),
    }));
  const moved = new Set<string>();
  for (let frame = 0; frame < 7200; frame++) {
    tickNpcs(agents, place, 1 / 60, { x: 450, y: 450 });
    agents.forEach((agent, index) => {
      assert.ok(canStand(place, agent.object.x, agent.object.y));
      const current = agent.object.visual ?? agent.object,
        start = initial[index].visual ?? initial[index];
      if (Math.hypot(current.x - start.x, current.y - start.y) > 5)
        moved.add(agent.object.id);
    });
  }
  assert.equal(moved.size, agents.length, "some NPCs never move");
  const frozen = structuredClone(agents);
  tickNpcs(agents, place, 0.04, { x: 450, y: 450 }, undefined, true);
  agents.forEach((agent, index) =>
    assert.deepEqual(agent.object, frozen[index].object),
  );
  const target = agents[0],
    saved = structuredClone(target.object);
  tickNpcs(agents, place, 0.04, { x: 450, y: 450 }, target.object.id);
  assert.deepEqual(target.object, saved);
  assert.equal(
    nearestObject(place, target.object, objectsWithNpcs(place, agents))?.id,
    target.object.id,
  );
}
console.log(
  "PASS: 999-cap subscription, legacy inventory, original fruit hitboxes, stable walk sizes and NPC patrols/pause/interactions",
);
