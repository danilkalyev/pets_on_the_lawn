import type { GameState } from "../domain/game";
import { artImage, type ArtId } from "./art";
import { orchardTrees } from "../domain/orchard";
import { drawOrchardTree } from "./treeArt";

const backgrounds: Record<GameState["season"], ArtId> = {
  spring: "gardenSpring",
  summer: "gardenSummer",
  autumn: "gardenAutumn",
  winter: "gardenWinter",
};

export function drawGarden(ctx: CanvasRenderingContext2D, state: GameState) {
  const image = artImage(backgrounds[state.season]);
  if (!image) return;
  ctx.imageSmoothingEnabled = false;
  // The map uses square coordinates, so use the central square of the wide image.
  const size = Math.min(image.width, image.height);
  ctx.drawImage(image, (image.width - size) / 2, (image.height - size) / 2, size, size, 0, 0, 480, 480);
  orchardTrees.forEach((_, index) => drawOrchardTree(ctx, index, state.picked, state.season));
}
