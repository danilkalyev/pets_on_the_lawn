import assert from "node:assert/strict";
import { collectMeadowItem, createGame, eatMushroom } from "../../src/domain/game";

const pet = createGame("Кошка", "Друг");
pet.place = "garden";
collectMeadowItem(pet, "mushroom1");
assert.deepEqual(pet.collectedMeadow, []);
assert.equal(pet.inventory.mushroom, 0);

pet.place = "meadow";
pet.hunger = 99;
collectMeadowItem(pet, "mushroom1", true);
assert.equal(pet.hunger, 100);
assert.equal(pet.inventory.mushroom, 0);
assert.deepEqual(pet.collectedMeadow, ["mushroom1"]);

const before = structuredClone(pet);
eatMushroom(pet);
assert.deepEqual(pet, before);
collectMeadowItem(pet, "mushroom2", true);
assert.deepEqual(pet, before);
console.log("PASS: unit/meadow-items.test.ts");
