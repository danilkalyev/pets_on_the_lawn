
import { fruitApproach, fruitAt } from "../../src/domain/orchard";

import assert from "node:assert/strict";

import { cameraPointerToWorld, cameraScale, clampCamera } from "../../src/scene/viewport";
import { findPath, clearPath } from "../../src/scene/navigation";
import { WORLD, objects, fruits, spawn, arrival, canStand, nearestObject, type Point } from "../../src/scene/world";
assert.equal(canStand("meadow", 380, 350), false);
assert.equal(canStand("meadow", 246, 246), true);
assert.equal(canStand("garden", 165, 350), true);
assert.equal(canStand("garden", 165, 325), true);
assert.equal(nearestObject("meadow", { x: 255, y: 187 })?.id, "bee");
for (const [place, portal] of [["meadow", "garden"], ["garden", "exit"]] as const) {
  const point = arrival[place];
  assert.equal(canStand(place, point.x, point.y), true);
  assert.equal(nearestObject(place, point)?.id, portal);
}

// Camera coordinates use the same scale as rendering on wide and narrow windows.
for (const box of [{ left: 10, top: 20, width: 1280, height: 720 }, { left: 10, top: 20, width: 390, height: 844 }]) {
  const camera = { x: 240, y: 240 };
  const scale = cameraScale(box.width, box.height);
  assert.deepEqual(cameraPointerToWorld({ x: box.left + box.width / 2, y: box.top + box.height / 2 }, box, camera), camera);
  assert.deepEqual(cameraPointerToWorld({ x: box.left + box.width / 2 + 20 * scale, y: box.top + box.height / 2 - 10 * scale }, box, camera), { x: 260, y: 230 });
}
assert.equal(cameraPointerToWorld({ x: 0, y: 0 }, { left: 0, top: 0, width: 1280, height: 720 }, { x: 0, y: 0 }), null);
// The visible rectangle stays within the map at every edge, including extreme aspect ratios.
for (const box of [{ width: 1280, height: 720 }, { width: 390, height: 844 }, { width: 3000, height: 200 }, { width: 200, height: 3000 }]) {
  const scale = cameraScale(box.width, box.height);
  const halfWidth = box.width / (2 * scale);
  const halfHeight = box.height / (2 * scale);
  for (const target of [{ x: 0, y: 0 }, { x: 480, y: 0 }, { x: 0, y: 480 }, { x: 480, y: 480 }]) {
    const camera = clampCamera(target, box.width, box.height);
    assert.ok(camera.x - halfWidth >= -1e-9 && camera.x + halfWidth <= WORLD.width + 1e-9);
    assert.ok(camera.y - halfHeight >= -1e-9 && camera.y + halfHeight <= WORLD.height + 1e-9);
  }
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

console.log("PASS: unit/world.test.ts");
