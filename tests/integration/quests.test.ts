

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createGame, talk, pickFruit, sendMail } from "../../src/domain/game";
import { parseCatalog, parseSave } from "../../src/data/storage";

const data = JSON.parse(
  readFileSync("public/game-data.json", "utf8").replace(/^\uFEFF/, ""),
);
const catalog = parseCatalog(data);
let state;
state = createGame("Ёжик", "Колючий");
state.place = "garden";
pickFruit(state, 0);
assert.equal(state.picked.length, 0);
state.place = "meadow";
talk(state, catalog, "bee");
state.place = "garden";
for (const season of ["spring", "summer"] as const) {
  state.season = season;
  assert.match(pickFruit(state, 0), /осенью и зимой/);
  assert.equal(state.picked.length, 0);
  assert.equal(state.inventory.mandarin, 0);
}
state.season = "winter";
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

console.log("PASS: integration/quests.test.ts");
