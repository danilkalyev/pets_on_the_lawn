import assert from "node:assert/strict";
import { createGame } from "../../src/domain/game";
import { artImage, loadArt } from "../../src/render/art";
import { optionalEmotion, requiredArt } from "../../src/render/requiredArt";
import { drawActors } from "../../src/scene/drawActors";

const player = createGame("Ёжик", "Друг");
assert.deepEqual(requiredArt(null, true), ["cat", "dog", "hedgehog", "piglet"]);
const meadow = requiredArt(player, false);
assert.ok(meadow.includes("summer"));
assert.ok(!meadow.includes("winter") && !meadow.includes("gardenSummer"));
assert.ok(!meadow.includes("vending") && !meadow.includes("hedgehogEmotions"));
assert.equal(optionalEmotion(player, false, "feed"), "hedgehogEmotions");
assert.ok(!requiredArt(player, false).includes("hedgehogEmotions"));
player.place = "garden";
player.season = "winter";
const garden = requiredArt(player, false);
assert.ok(garden.includes("gardenWinter") && garden.includes("tree") && garden.includes("harvestedTree"));
assert.ok(!garden.includes("summer") && !garden.includes("gardenSpring"));
player.hunger = 19;
player.energy = 19;
assert.deepEqual(requiredArt(player, false), ["hedgehog"]);
assert.equal(optionalEmotion(player, false, ""), "hedgehogEmotions");

let count = 0;
let fail = true;
class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  set src(_url: string) {
    count++;
    queueMicrotask(() => fail ? this.onerror?.() : this.onload?.());
  }
}
Object.defineProperty(globalThis, "Image", { configurable: true, value: FakeImage });
await assert.rejects(loadArt(["cat"]), /Не удалось загрузить рисунок/);
assert.equal(artImage("cat"), undefined);
fail = false;
await Promise.all([loadArt(["cat"]), loadArt(["cat"])]);
assert.equal(count, 2, "ошибка повторяется, одновременные запросы не дублируются");
assert.ok(artImage("cat"));
await loadArt(["cat"]);
assert.equal(count, 2, "загруженный рисунок используется из кеша");
// При недоступной эмоции используется обычный спрайт, без потери героя.
fail = true;
await assert.rejects(loadArt(["catEmotions"]));
const cat = createGame("Кошка", "Друг");
const drawn: unknown[] = [];
const ctx = {
  fillRect() {}, save() {}, restore() {},
  drawImage(image: unknown) { drawn.push(image); },
} as unknown as CanvasRenderingContext2D;
drawActors(ctx, { state: cat, reaction: "feed", need: null, point: { x: 100, y: 100 },
  agents: [], objects: [], moving: false, facing: 1, walked: 0, bounce: 0, time: 0 });
assert.deepEqual(drawn, [artImage("cat")]);
assert.ok(!requiredArt(cat, false).includes("catEmotions"));
console.log("PASS: integration/art-loading.test.ts");
