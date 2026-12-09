

import { createNpcs, tickNpcs, objectsWithNpcs } from "../../src/scene/npcs";
import assert from "node:assert/strict";

import { canStand, nearestObject } from "../../src/scene/world";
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

console.log("PASS: unit/npcs.test.ts");
