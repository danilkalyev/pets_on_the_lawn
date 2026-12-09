

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createGame, talk } from "../../src/domain/game";
import { parseCatalog } from "../../src/data/storage";

const data = JSON.parse(
  readFileSync("public/game-data.json", "utf8").replace(/^\uFEFF/, ""),
);
const catalog = parseCatalog(data);
// Повторные встречи открывают разные реплики, не меняя прогресс игры.
const chatState = createGame("Кошка", "Друг");
const chatBefore = structuredClone(chatState);
const firstLine = talk(chatState, catalog, "dima", 0);
const secondLine = talk(chatState, catalog, "dima", 1);
assert.notEqual(firstLine, secondLine);
assert.equal(talk(chatState, catalog, "dima", 3), firstLine);
assert.deepEqual(chatState, chatBefore);
const badDialogueCatalog = structuredClone(data);
badDialogueCatalog.npcs[0].dialogues = [""];
assert.throws(() => parseCatalog(badDialogueCatalog));

console.log("PASS: integration/dialogue.test.ts");
