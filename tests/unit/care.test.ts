

import assert from "node:assert/strict";

import { createGame, petNeed, isPetStopped, isGameOver, ageNeeds, pets, care, buy, eat } from "../../src/domain/game";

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

// Need thresholds are strict and losing requires two critical values.
const needy = createGame("Ёжик", "Друг");
needy.hunger = 40;
assert.equal(petNeed(needy), null);
needy.hunger = 39;
assert.equal(petNeed(needy), "hunger");
assert.equal(isPetStopped(needy), false);
needy.hunger = 19;
assert.equal(isPetStopped(needy), true);
assert.equal(isGameOver(needy), false);
needy.energy = 19;
assert.equal(isGameOver(needy), true);
needy.hunger = 1;
ageNeeds(needy);
assert.equal(needy.hunger, 0);

console.log("PASS: unit/care.test.ts");
