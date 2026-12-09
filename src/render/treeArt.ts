import { artImage } from "./art";
import type { Season } from "../domain/game";
import { fruits, fruitRegions, orchardTrees } from "../domain/orchard";
const cache = new Map<string, HTMLCanvasElement>();
const masks = new Map<number, Int16Array>();
export function drawOrchardTree(
  ctx: CanvasRenderingContext2D,
  index: number,
  picked: number[],
  season: Season,
) {
  const tree = orchardTrees[index];
  if (season === "spring" || season === "summer") {
    const seasonalTree = artImage(season === "spring" ? "treeSpring" : "treeSummer");
    if (seasonalTree) ctx.drawImage(seasonalTree, tree.x, tree.y, tree.width, tree.height);
    return;
  }
  const original = artImage("tree"),
    leaves = artImage("harvestedTree");
  if (!original || !leaves) return;
  const removed = picked
    .filter((id) => fruits[id]?.tree === index)
    .sort((a, b) => a - b);
  const key = `${index}:${removed.join(",")}`;
  let layer = cache.get(key);
  if (!layer) {
    layer = document.createElement("canvas");
    layer.width = tree.width;
    layer.height = tree.height;
    const paint = layer.getContext("2d")!;
    paint.imageSmoothingEnabled = false;
    paint.drawImage(original, 0, 0, tree.width, tree.height);
    let owners = masks.get(index);
    if (!owners) {
      owners = new Int16Array(tree.width * tree.height).fill(-1);
      const pixels = paint.getImageData(0, 0, tree.width, tree.height).data;
      for (let y = 0; y < tree.height; y++)
        for (let x = 0; x < tree.width; x++) {
          const offset = (y * tree.width + x) * 4,
            red = pixels[offset],
            green = pixels[offset + 1],
            blue = pixels[offset + 2];
          if (
            pixels[offset + 3] < 64 ||
            red < 70 ||
            red < green * 1.22 ||
            green < blue * 1.35
          )
            continue;
          let closest = -1,
            distance = 1.35;
          fruitRegions.forEach(([fx, fy, fw, fh], region) => {
            const dx =
              (x + 0.5 - ((fx + fw / 2) / 1312) * tree.width) /
              (((fw / 1312) * tree.width) / 2);
            const dy =
              (y + 0.5 - ((fy + fh / 2) / 1199) * tree.height) /
              (((fh / 1199) * tree.height) / 2);
            const next = dx * dx + dy * dy;
            if (next < distance) {
              closest = region;
              distance = next;
            }
          });
          owners[y * tree.width + x] = closest;
        }
      masks.set(index, owners);
    }
    for (const id of removed) {
      const region = fruits[id].region,
        mask = new Uint8Array(tree.width * tree.height);
      for (let y = 1; y < tree.height - 1; y++)
        for (let x = 1; x < tree.width - 1; x++)
          if (owners[y * tree.width + x] === region) {
            for (let dy = -1; dy <= 1; dy++)
              for (let dx = -1; dx <= 1; dx++) {
                const at = (y + dy) * tree.width + x + dx;
                // Keep the pixels belonging to touching, unpicked oranges intact.
                if (owners[at] === -1 || owners[at] === region) mask[at] = 1;
              }
          }
      for (let y = 0; y < tree.height; y++)
        for (let x = 0; x < tree.width; x++)
          if (mask[y * tree.width + x]) {
            const start = x;
            while (x + 1 < tree.width && mask[y * tree.width + x + 1]) x++;
            const width = x - start + 1;
            paint.clearRect(start, y, width, 1);
            paint.drawImage(
              leaves,
              (start / tree.width) * leaves.width,
              (y / tree.height) * leaves.height,
              (width / tree.width) * leaves.width,
              leaves.height / tree.height,
              start,
              y,
              width,
              1,
            );
          }
    }
    if (cache.size > 48) cache.clear();
    cache.set(key, layer);
  }
  ctx.drawImage(layer, tree.x, tree.y);
}
