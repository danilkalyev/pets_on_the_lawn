import type { Character } from "./game";
import { drawActorArt, drawCreatureArt } from "./art";
export { ArtAvatar as Avatar } from "./ArtAvatar";
export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  who: Character,
  x: number,
  y: number,
  scale: number,
  step = -1,
  pose = "idle",
) {
  drawActorArt(ctx, who, x, y, scale, step, pose);
}
export function drawCreature(
  ctx: CanvasRenderingContext2D,
  kind: "bee" | "byrdych",
  x: number,
  y: number,
  scale = 1,
) {
  drawCreatureArt(ctx, kind, x, y, scale);
}
