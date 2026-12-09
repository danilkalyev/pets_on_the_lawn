
import { fruitRegions } from "../../src/domain/orchard";

import assert from "node:assert/strict";

import { createGame, pickFruit } from "../../src/domain/game";
import { parseSave } from "../../src/data/storage";

import { fruits } from "../../src/scene/world";
const harvest = createGame("Кошка", "Друг");
harvest.place = "garden";
harvest.season = "autumn";
harvest.quests.mandarins = "active";
pickFruit(harvest, fruits.length - 1);
assert.equal(harvest.inventory.mandarin, 1);
assert.deepEqual(parseSave(harvest), harvest);
for (const [x, y, w, h] of fruitRegions)
  assert.ok(x >= 0 && y >= 0 && x + w <= 1312 && y + h <= 1199);

console.log("PASS: integration/harvest.test.ts");
