import type { Character } from "./game";
type Block = [string, number, number, number, number];
const ink = "#403d48",
  snow = "#f5fbfa";
export function characterPixels(who: Character): Block[] {
  const blocks: Block[] = [];
  const r = (color: string, x: number, y: number, w: number, h: number) =>
    blocks.push([color, x, y, w, h]);
  r("#a3b8b8", 5, 36, 26, 2);
  if (who === "Настя" || who === "Дима" || who === "Даня") {
    const hair =
      who === "Настя" ? "#6c4e3e" : who === "Дима" ? "#4c4540" : "#795c42";
    const coat =
      who === "Настя" ? "#84657b" : who === "Дима" ? "#536b73" : "#a18652";
    r("#484b4b", 11, 30, 6, 6);
    r("#484b4b", 20, 30, 6, 6);
    r("#383c3c", 10, 35, 8, 2);
    r("#383c3c", 20, 35, 8, 2);
    r("#454d4a", 7, 18, 24, 14);
    r(coat, 9, 19, 20, 13);
    r(coat, 6, 20, 4, 10);
    r(coat, 28, 20, 3, 10);
    r("#d6b08d", 6, 29, 4, 3);
    r("#d6b08d", 28, 29, 3, 3);
    r("#49554e", 17, 23, 1, 8);
    r("#c8b78b", 18, 24, 1, 1);
    r("#c8b78b", 18, 28, 1, 1);
    r(hair, 10, 3, 17, 17);
    r("#ddb48e", 12, 7, 13, 13);
    r("#edc7a2", 13, 8, 11, 8);
    r(hair, 11, 4, 15, 5);
    r(hair, 10, 8, 3, 6);
    r("#393c3b", 14, 12, 2, 2);
    r("#393c3b", 22, 12, 2, 2);
    r("#c19077", 19, 14, 2, 2);
    r("#9f7663", 17, 18, 5, 1);
    if (who === "Настя") {
      r(hair, 25, 7, 4, 18);
      r("#9a7652", 26, 14, 2, 9);
      r(hair, 10, 10, 2, 8);
      r("#cfaa74", 27, 23, 2, 2);
      r("#af7c6d", 12, 20, 14, 3);
      r("#af7c6d", 23, 23, 3, 6);
    }
    if (who === "Дима") {
      r("#697778", 10, 2, 17, 5);
      r("#95a49c", 9, 6, 19, 3);
      r("#62534a", 14, 17, 11, 3);
      r("#b9bca1", 12, 20, 14, 2);
      r("#404e52", 9, 29, 20, 3);
    }
    if (who === "Даня") {
      r(hair, 12, 1, 12, 6);
      r(hair, 23, 5, 5, 6);
      r("#b9ab81", 9, 21, 5, 6);
      r("#b9ab81", 23, 21, 4, 6);
      r("#534c3e", 19, 20, 2, 12);
      r("#c0a76e", 11, 30, 16, 2);
    }
    return blocks;
  }
  if (who === "Кошка") {
    r("#9b6a45", 26, 25, 6, 7);
    r("#c59a62", 29, 20, 4, 9);
    r("#483f38", 8, 20, 20, 15);
    r("#c49a62", 9, 20, 18, 14);
    r("#e6c18a", 13, 23, 10, 10);
    r("#4d443d", 5, 6, 8, 14);
    r("#4d443d", 23, 5, 8, 13);
    r("#ceaa73", 7, 7, 4, 9);
    r("#c5a06d", 25, 6, 4, 9);
    r("#aa7e68", 8, 9, 2, 5);
    r("#aa7e68", 26, 9, 2, 4);
    r("#51483e", 5, 13, 26, 12);
    r("#d4ad77", 7, 13, 22, 10);
    r("#e4c795", 10, 20, 16, 5);
    r("#795d41", 17, 14, 2, 4);
    r("#795d41", 13, 14, 2, 3);
    r("#795d41", 21, 14, 2, 3);
    r("#3a443d", 10, 18, 3, 2);
    r("#3a443d", 24, 18, 3, 2);
    r("#a77c6b", 17, 22, 3, 2);
    r("#7e6a51", 4, 22, 6, 1);
    r("#7e6a51", 27, 22, 6, 1);
    r("#e4c491", 10, 32, 5, 4);
    r("#e4c491", 22, 32, 5, 4);
  } else if (who === "Собачка") {
    r("#53463c", 8, 18, 20, 17);
    r("#ad8c68", 9, 19, 18, 15);
    r("#dcc4a1", 13, 24, 10, 9);
    r("#75614b", 26, 22, 6, 3);
    r("#75614b", 30, 19, 3, 6);
    r("#51483d", 6, 8, 24, 17);
    r("#b19470", 8, 8, 20, 15);
    r("#6c5744", 4, 8, 6, 18);
    r("#6c5744", 26, 8, 6, 17);
    r("#8f7353", 5, 10, 3, 12);
    r("#8f7353", 29, 10, 2, 12);
    r("#755d46", 9, 10, 7, 7);
    r("#303b39", 11, 14, 2, 3);
    r("#303b39", 23, 14, 2, 3);
    r("#ddc9aa", 13, 19, 13, 6);
    r("#3f423a", 17, 19, 7, 3);
    r("#c5aa82", 10, 32, 5, 4);
    r("#c5aa82", 22, 32, 5, 4);
  } else if (who === "Поросёнок") {
    r("#785e5c", 8, 18, 21, 17);
    r("#cc9e96", 9, 18, 19, 16);
    r("#e1b5a5", 12, 21, 13, 11);
    r("#ac7978", 28, 25, 4, 6);
    r("#d6aaa1", 30, 24, 3, 3);
    r("#886662", 7, 4, 7, 12);
    r("#886662", 24, 4, 7, 12);
    r("#d7a9a0", 9, 6, 4, 9);
    r("#d7a9a0", 26, 6, 3, 9);
    r("#805f5b", 5, 12, 27, 13);
    r("#dfb2a7", 7, 11, 23, 13);
    r("#554641", 10, 16, 2, 3);
    r("#554641", 25, 16, 2, 3);
    r("#bf8e87", 14, 19, 10, 6);
    r("#855953", 16, 21, 2, 2);
    r("#855953", 21, 21, 2, 2);
    r("#745a51", 11, 32, 5, 4);
    r("#745a51", 22, 32, 5, 4);
  } else {
    r("#493f37", 4, 14, 28, 19);
    r("#715f49", 6, 11, 24, 22);
    for (const [x, y] of [
      [4, 15],
      [7, 10],
      [11, 7],
      [16, 5],
      [21, 7],
      [26, 10],
      [29, 15],
      [4, 24],
      [28, 24],
    ]) {
      r("#4d443a", x, y, 4, 7);
      r("#9a8766", x + 1, y + 1, 1, 3);
    }
    r("#ac9675", 10, 18, 18, 15);
    r("#ccb391", 12, 19, 14, 12);
    r("#d7be9a", 15, 24, 13, 6);
    r("#323932", 15, 21, 2, 3);
    r("#323932", 24, 22, 2, 2);
    r("#383d33", 25, 26, 5, 3);
    r("#755b44", 10, 32, 5, 4);
    r("#755b44", 22, 32, 5, 4);
  }
  return blocks;
}
export function Avatar({ who }: { who: Character }) {
  return (
    <svg
      className="character-art"
      viewBox="0 0 36 40"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {characterPixels(who).map(([fill, x, y, width, height], i) => (
        <rect key={i} {...{ fill, x, y, width, height }} />
      ))}
    </svg>
  );
}
const byrdychPaths = [
  {
    color: "#374d53",
    path: "M53 12h8V5h6v9h5v5h-8v22h-7v9h-5V38H32V14zM65 24h7v-7h5v-6h4v32h-5v-5h-7z",
  },
  { color: "#718d88", path: "M29 15h29v4h9v18h-7v6H29v-5H19V23h10z" },
  { color: "#9fb0a1", path: "M32 17h21v3h9v6H29v-6h3z" },
  { color: "#5b7772", path: "M29 32h37v5h-8v5H32zM44 34h6v10h6v5h-6v-4h-6z" },
  { color: "#555348", path: "M15 13h16v4h6v9h-6v12H12v-4H6V23h5v-7h4z" },
  { color: "#a49d83", path: "M13 18h16v3h4v10h-8v5H11v-4H7v-7h6z" },
  { color: "#c6bfa3", path: "M10 26h12v-6h7v8h-5v5H11z" },
  { color: "#6b6251", path: "M28 16h6v5h2v13h-6v-4h-3V19z" },
  { color: "#d5d0b4", path: "M5 28h16v7h-5v2H8v-3H4z" },
  { color: "#303c3c", path: "M3 28h7v5H5v-1H3zM20 22h5v4h-5zM11 35h10v2H11z" },
  { color: "#f4f3dc", path: "M21 22h2v2h-2zM11 29h3v1h-3z" },
  { color: "#d0e7e5", path: "M10 44h30v1H10zM53 45h18v1H53z" },
];
const beePaths = [
  {
    color: "#b1c9d1",
    path: "M23 22H12v-4H6v-5H3V7h12v4h8v6h6v7zm9-5V9h8V4h15V1h12v6h-6v6H46v5H36z",
  },
  {
    color: "#edf8f3",
    path: "M23 18H14v-4H9V9h5v4h8v3h6v5h-5zm13-6h7V8h12V5h7v2h-7v4H43v4h-7z",
  },
  { color: "#56473e", path: "M13 24h7v-6h25v3h8v20h-8v5H20v-5h-9V29h2z" },
  { color: "#bf9654", path: "M15 25h34v15H20v-3h-5z" },
  { color: "#f0c572", path: "M20 22h6v19h-6zm14 1h6v18h-6z" },
  { color: "#766046", path: "M21 44h5v5h-5zm17 0h5v5h-5z" },
  { color: "#55463b", path: "M43 17h7v-5h7v5h5v-5h6v6h5v18h-5v5H49v-3h-6z" },
  { color: "#aa8256", path: "M48 19h20v16H49z" },
  { color: "#d0ac72", path: "M49 22h17v9H49z" },
  { color: "#e2c38f", path: "M52 29h12v8H52z" },
  {
    color: "#302f2e",
    path: "M51 24h3v4h-3zm12 0h3v4h-3zm-7 6h6v3h-6zm1 5h4v2h-4z",
  },
  { color: "#fff7de", path: "M51 24h1v1h-1zm12 0h1v1h-1z" },
];
export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  who: Character,
  x: number,
  y: number,
  scale: number,
  step = 0,
) {
  const left = Math.round(x - 18 * scale),
    top = Math.round(y - 38 * scale);
  for (const [color, px, py, w, h] of characterPixels(who)) {
    const offsetY = py >= 31 ? py + step : py;
    ctx.fillStyle = color;
    const x1 = Math.round(px * scale),
      y1 = Math.round(offsetY * scale);
    ctx.fillRect(
      left + x1,
      top + y1,
      Math.max(1, Math.round((px + w) * scale) - x1),
      Math.max(1, Math.round((offsetY + h) * scale) - y1),
    );
  }
}
export function drawCreature(
  ctx: CanvasRenderingContext2D,
  kind: "bee" | "byrdych",
  x: number,
  y: number,
) {
  ctx.save();
  ctx.translate(Math.round(x - (kind === "bee" ? 38 : 41)), Math.round(y - 45));
  for (const part of kind === "bee" ? beePaths : byrdychPaths) {
    ctx.fillStyle = part.color;
    ctx.fill(new Path2D(part.path));
  }
  if (kind === "byrdych") {
    for (let row = 0; row < 4; row++)
      for (let col = 0; col < 5; col++) {
        ctx.fillStyle = row % 2 ? "#b5c0a9" : "#526f69";
        ctx.fillRect(34 + col * 5 + (row % 2) * 2, 22 + row * 4, 2, 2);
      }
  }
  ctx.restore();
}
