import type { GameState } from "./game";
import { orchardTrees } from "./orchard";
import { drawOrchardTree } from "./treeArt";
import { drawGardenProps } from "./gardenProps";
export function drawGarden(ctx: CanvasRenderingContext2D, state: GameState) {
  const r = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  ctx.imageSmoothingEnabled = false;
  r("#b5bd57", 0, 0, 480, 480);
  let seed = 1649;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < 1450; i++) {
    const x = Math.floor(random() * 240) * 2,
      y = Math.floor(random() * 240) * 2;
    r(
      ["#b0b852", "#bdc261", "#b9c15a", "#aeb650"][i % 4],
      x,
      y,
      4 + Math.floor(random() * 8) * 2,
      2 + Math.floor(random() * 4) * 2,
    );
  }
  // Stepped earth paths connect the gate, rows, bridge and packing bench.
  const paths = [
    [
      [53, 407],
      [115, 375],
      [128, 337],
      [123, 236],
      [116, 216],
    ],
    [
      [128, 347],
      [200, 347],
      [257, 326],
      [330, 343],
      [376, 380],
    ],
    [
      [257, 326],
      [309, 270],
      [376, 231],
    ],
  ];
  for (const [color, halfWidth, halfHeight] of [
    ["#a79c56", 12, 10],
    ["#cfb97a", 9, 8],
    ["#ddca90", 6, 5],
  ] as const)
    for (const path of paths)
      for (let i = 1; i < path.length; i++) {
        const [ax, ay] = path[i - 1],
          [bx, by] = path[i],
          steps = Math.ceil(Math.hypot(bx - ax, by - ay) / 2);
        for (let j = 0; j <= steps; j++) {
          const x = Math.round((ax + ((bx - ax) * j) / steps) / 2) * 2,
            y = Math.round((ay + ((by - ay) * j) / steps) / 2) * 2;
          r(
            color,
            x - halfWidth,
            y - halfHeight,
            halfWidth * 2,
            halfHeight * 2,
          );
        }
      }
  for (let i = 0; i < 140; i++) {
    const x = Math.floor(random() * 230) * 2 + 10,
      y = Math.floor(random() * 226) * 2 + 14;
    r("#8b9d47", x, y, 2, 3);
    r("#8b9d47", x - 2, y - 2, 1, 3);
    r("#829741", x + 3, y - 1, 1, 4);
  }
  r("#645839", 22, 42, 436, 8);
  r("#c6ae6e", 22, 42, 436, 3);
  for (let x = 25; x < 458; x += 36) {
    r("#655438", x, 28, 5, 30);
    r("#a68b4c", x + 1, 28, 2, 28);
    r("#d8c895", x - 1, 27, 7, 3);
  }
  drawGardenProps(ctx);
  orchardTrees.forEach((_, index) => drawOrchardTree(ctx, index, state.picked));
  for (const [x, y] of [
    [30, 128],
    [450, 245],
    [82, 428],
  ]) {
    r("#6e894b", x, y, 4, 7);
    r("#dbbd75", x - 1, y - 2, 6, 3);
    r("#647c3d", x + 2, y + 5, 5, 2);
  }
}
