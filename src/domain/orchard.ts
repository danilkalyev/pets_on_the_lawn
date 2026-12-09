export const orchardTrees = [
  { x: 5, y: 105, width: 137, height: 135 },
  { x: 333, y: 105, width: 140, height: 132 },
  { x: 18, y: 245, width: 143, height: 137 },
];
// Rectangles enclose the actual oranges in the original 1312 × 1199 tree PNG.
export const fruitRegions: [number, number, number, number][] = [
  [626, 182, 154, 124],
  [308, 342, 159, 124],
  [854, 360, 158, 138],
  [163, 517, 152, 130],
  [584, 473, 151, 121],
  [1000, 546, 153, 132],
  [253, 700, 140, 122],
  [348, 642, 155, 122],
  [828, 708, 153, 133],
  [659, 1047, 114, 94],
  [739, 1017, 115, 98],
];
const makeFruit = (treeIndex: number, region: number) => {
  const tree = orchardTrees[treeIndex],
    [x, y, w, h] = fruitRegions[region];
  return {
    tree: treeIndex,
    region,
    x: tree.x + ((x + w / 2) / 1312) * tree.width,
    y: tree.y + ((y + h / 2) / 1199) * tree.height,
    rx: ((w / 1312) * tree.width) / 2,
    ry: ((h / 1199) * tree.height) / 2,
  };
};
// The first six IDs keep older saves assigned to the same trees.
export const fruits = [
  ...orchardTrees.flatMap((_, tree) => [
    makeFruit(tree, 7),
    makeFruit(tree, 0),
  ]),
  ...orchardTrees.flatMap((_, tree) =>
    fruitRegions.flatMap((_, region) =>
      region === 7 || region === 0 ? [] : [makeFruit(tree, region)],
    ),
  ),
];
export function fruitAt(point: { x: number; y: number }, picked: number[]) {
  let closest = -1,
    distance = 1.25;
  fruits.forEach((fruit, index) => {
    const next =
      ((point.x - fruit.x) / Math.max(8, fruit.rx)) ** 2 +
      ((point.y - fruit.y) / Math.max(8, fruit.ry)) ** 2;
    if (!picked.includes(index) && next < distance) {
      distance = next;
      closest = index;
    }
  });
  return closest;
}
export function fruitApproach(index: number) {
  const tree = orchardTrees[fruits[index].tree];
  return { x: tree.x + tree.width / 2, y: tree.y + tree.height + 5 };
}
