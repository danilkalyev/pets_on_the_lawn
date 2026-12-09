

import assert from "node:assert/strict";

import { createGame, collectMeadowItem, eatMushroom, buy } from "../../src/domain/game";
import { parseSave } from "../../src/data/storage";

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

// Предметы поляны сохраняются, а гриб можно съесть обоими способами.
const foraging = createGame("Ёжик", "Друг");
foraging.hunger = 50;
collectMeadowItem(foraging, "mushroom1");
assert.equal(foraging.inventory.mushroom, 1);
assert.deepEqual(parseSave(foraging).collectedMeadow, ["mushroom1"]);
collectMeadowItem(foraging, "mushroom1");
assert.equal(foraging.inventory.mushroom, 1);
eatMushroom(foraging);
assert.equal(foraging.inventory.mushroom, 0);
assert.equal(foraging.hunger, 65);
collectMeadowItem(foraging, "mushroom2", true);
assert.equal(foraging.hunger, 80);
assert.equal(foraging.inventory.mushroom, 0);
collectMeadowItem(foraging, "stump1", true);
assert.equal(foraging.collectedMeadow.includes("stump1"), false);
foraging.hunger = 100;
const fullPet = createGame("Кошка", "Друг");
fullPet.hunger = 100;
collectMeadowItem(fullPet, "mushroom1", true);
assert.equal(fullPet.collectedMeadow.length, 0);
for (const id of ["stump1", "flowers1", "flowers2", "fir1"] as const) collectMeadowItem(foraging, id);
assert.equal(parseSave(foraging).inventory.flowers, 2);
const legacyMeadow = structuredClone(createGame("Кошка", "Друг")) as unknown as Record<string, unknown>;
delete legacyMeadow.collectedMeadow;
for (const id of ["mushroom", "stump", "flowers", "fir"]) delete (legacyMeadow.inventory as Record<string, unknown>)[id];
assert.deepEqual(parseSave(legacyMeadow).collectedMeadow, []);

console.log("PASS: integration/inventory.test.ts");
