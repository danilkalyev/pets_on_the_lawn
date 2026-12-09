import type { GameState } from "./game";
import { drawMeadowArt } from "./art";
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
  const x = 394,
    y = 244;
  ctx.fillStyle = state.oopGiftOpened ? "#a48153" : "#ad4341";
  ctx.fillRect(x, y, 17, 14);
  ctx.fillStyle = "#edc56b";
  ctx.fillRect(x + 7, y, 3, 14);
  ctx.fillRect(x, y + 3, 17, 2);
  ctx.fillStyle = "#fae1a1";
  ctx.fillRect(x + 4, y - 3, 4, 3);
  ctx.fillRect(x + 10, y - 3, 4, 3);
  ctx.fillStyle = "#634126";
  ctx.fillRect(x + 4, y + 7, 9, 4);
  ctx.fillStyle = "#ead6a1";
  ctx.font = "3px monospace";
  ctx.textAlign = "center";
  ctx.fillText("ООП", x + 8, y + 10);
}
