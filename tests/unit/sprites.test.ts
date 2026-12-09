import { actorSheets, actorSize } from "../../src/render/art";

import assert from "node:assert/strict";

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

for (const who of Object.keys(actorSheets) as (keyof typeof actorSheets)[]) {
  const expected = actorSize(who, 0.85).height;
  for (let frame = 0; frame < 4; frame++)
    assert.equal(
      actorSize(who, 0.85, frame).height,
      expected,
      `${who} shrinks on walk frame ${frame}`,
    );
}

console.log("PASS: unit/sprites.test.ts");
