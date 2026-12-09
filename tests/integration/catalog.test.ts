

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { parseCatalog } from "../../src/data/storage";

const data = JSON.parse(
  readFileSync("public/game-data.json", "utf8").replace(/^\uFEFF/, ""),
);
const catalog = parseCatalog(data);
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

console.log("PASS: integration/catalog.test.ts");
