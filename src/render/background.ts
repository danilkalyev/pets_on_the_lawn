import type { GameState } from "../domain/game";
import { artImage, drawMeadowArt } from "./art";
import { drawGarden } from "./garden";
export function drawBackground(
  ctx: CanvasRenderingContext2D,
  state: GameState,
) {
  ctx.imageSmoothingEnabled = false;
  if (state.place === "garden") {
    drawGarden(ctx, state);
    return;
  }
  drawMeadowArt(ctx, state.season);
  if (state.season === "winter") {
    const gift = artImage("oopGift");
    if (gift) ctx.drawImage(gift, 413, 251, 26, 26);
  }
}
