type Paint = (
  color: string,
  x: number,
  y: number,
  w: number,
  h: number,
) => void;
const ink = "#4b3529",
  shade = "#6c4930",
  wood = "#ad773f",
  light = "#d5a160",
  edge = "#e7bd7d";

export function drawGardenProps(ctx: CanvasRenderingContext2D) {
  const r: Paint = (c, x, y, w, h) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  // Stone-lined irrigation ditch. Irregular grass edges soften its silhouette.
  r("#8b8b65", 151, 91, 32, 279);
  r("#b8b38a", 153, 92, 28, 277);
  r("#6eaaa0", 157, 94, 20, 272);
  r("#447e80", 157, 94, 3, 272);
  r("#92c4b1", 173, 94, 3, 272);
  for (let y = 94; y < 368; y += 13) {
    r("#686e51", 151, y, 4, 1);
    r("#e1d4a0", 153, y + 1, 3, 2);
    r("#727b59", 180, y + 6, 3, 1);
    r("#8b9b4b", 149, y + 8, 3, 4);
  }
  for (let y = 104; y < 364; y += 25) {
    r("#c0dfc0", 162, y, 8, 1);
    r("#4d8c8a", 166, y + 12, 7, 1);
  }
  // Horizontal bridge, with separate deck planks, end grain and iron fasteners.
  r("#5b634140", 139, 343, 56, 30);
  r(ink, 140, 336, 52, 29);
  for (let x = 143, i = 0; x < 190; x += 7, i++) {
    r(i % 2 ? wood : "#b98249", x, 338, 6, 24);
    r(light, x, 338, 6, 2);
    r(shade, x + 5, 340, 1, 22);
    r("#996333", x + 2, 344 + (i % 3) * 3, 1, 9);
    r("#c99555", x + 3, 354 - (i % 2) * 4, 2, 1);
    r("#535147", x + 2, 340, 1, 1);
    r("#535147", x + 2, 359, 1, 1);
  }
  r(shade, 138, 334, 56, 4);
  r(light, 139, 333, 54, 2);
  r(ink, 138, 363, 56, 3);
  r(wood, 140, 362, 52, 2);
  for (const x of [138, 190])
    for (const y of [329, 357]) {
      r(ink, x, y, 5, 11);
      r(wood, x + 1, y + 1, 3, 9);
      r(edge, x + 1, y, 3, 2);
    }
  // Packing bench: splayed legs, braces and three independent top boards.
  r("#777d493f", 326, 398, 90, 4);
  r(ink, 329, 374, 6, 24);
  r(shade, 330, 375, 4, 22);
  r(light, 330, 376, 1, 20);
  r(ink, 405, 374, 6, 24);
  r(wood, 406, 375, 3, 22);
  for (let i = 0; i < 11; i++) {
    r(shade, 333 + i * 2, 378 + i, 3, 3);
    r(wood, 402 - i * 2, 378 + i, 3, 3);
  }
  r(shade, 333, 392, 74, 3);
  r(ink, 322, 366, 94, 13);
  r(wood, 323, 367, 92, 10);
  for (let i = 0; i < 3; i++) {
    r(i % 2 ? "#bd8a4a" : "#c99757", 324, 367 + i * 3, 90, 2);
    r(edge, 325, 367 + i * 3, 88, 1);
  }
  for (const x of [330, 353, 381, 405]) {
    r(shade, x, 371, 9, 1);
    r(light, x + 3, 373, 13, 1);
  }
  r(shade, 323, 376, 92, 2);
  r(light, 324, 376, 91, 1);
  for (const x of [331, 358, 385]) {
    r(ink, x, 351, 22, 16);
    r("#b77f3f", x + 1, 352, 20, 14);
    r(edge, x + 1, 352, 20, 2);
    r(shade, x + 1, 359, 20, 1);
    r(light, x + 3, 354, 2, 11);
    r(light, x + 16, 354, 2, 11);
    for (let i = 0; i < 3; i++) {
      r("#8b4e25", x + 4 + i * 5, 348 - (i % 2) * 2, 5, 5);
      r("#e7a240", x + 4 + i * 5, 347 - (i % 2) * 2, 4, 4);
      r("#71843e", x + 6 + i * 5, 346 - (i % 2) * 2, 2, 1);
    }
  }
  // Open garden gate instead of the flat brown placeholder sign.
  r("#85884f45", 27, 409, 55, 6);
  for (const x of [28, 72]) {
    r(ink, x, 365, 9, 47);
    r("#9a8058", x + 1, 366, 7, 45);
    r("#d2ba84", x + 1, 367, 4, 43);
    for (let y = 374; y < 410; y += 9) {
      r(shade, x + 1, y, 7, 1);
      r(edge, x + 1, y + 1, 5, 1);
    }
    r(ink, x - 2, 362, 13, 5);
    r(light, x - 1, 363, 11, 3);
    r(edge, x, 362, 8, 1);
  }
  r(ink, 29, 359, 50, 5);
  r(wood, 30, 360, 48, 3);
  r(edge, 32, 360, 43, 1);
  for (const x of [33, 65]) {
    r(ink, x, 377, 9, 30);
    r(wood, x + 1, 378, 7, 28);
    r(light, x + 2, 378, 2, 25);
    r(shade, x + 6, 378, 1, 28);
    r("#4f5344", x, 384, 4, 2);
    r("#e6c893", x + 4, 390, 2, 2);
    r(shade, x + 1, 400, 7, 2);
  }
  r("#847c59", 35, 410, 39, 3);
  r("#d5c090", 37, 410, 35, 1);
  for (const [x, y] of [
    [29, 358],
    [37, 359],
    [67, 358],
    [74, 359],
    [27, 401],
    [77, 402],
  ]) {
    r("#586d35", x, y, 6, 4);
    r("#8a9e44", x + 1, y - 2, 4, 3);
    r("#b2b755", x + 2, y - 2, 2, 1);
  }
  for (const [x, y] of [
    [34, 358],
    [71, 357],
    [26, 405],
  ]) {
    r("#fff0c1", x - 1, y, 5, 2);
    r("#fff0c1", x + 1, y - 2, 1, 6);
    r("#d2a140", x + 1, y, 1, 2);
  }
}
