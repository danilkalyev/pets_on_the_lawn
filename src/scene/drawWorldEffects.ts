import type { GameState } from "../domain/game";
import { visualPoint, WORLD, type WorldObject } from "./world";

export function drawWorldEffects(ctx: CanvasRenderingContext2D, state: GameState, objects: WorldObject[], t: number, reduced: boolean) {
      if (state.place === "meadow")
        for (const id of ["bee", "byrdych"] as const) {
          const wants =
            id === "bee"
              ? state.quests.mandarins !== "completed" ||
                state.quests.fish === "active"
              : state.quests.mail !== "completed" ||
                state.quests.fish === "active";
          if (wants) {
            const p = visualPoint(
              objects.find((item) => item.id === id)!,
            );
            const y = p.y - (id === "bee" ? 22 : 32);
            ctx.fillStyle = "#62472c";
            ctx.fillRect(p.x - 2, y - 2, 5, 9);
            ctx.fillStyle = "#ffe49a";
            ctx.fillRect(p.x, y, 1, 3);
            ctx.fillRect(p.x, y + 5, 1, 1);
          }
        }
      if (
        state.season === "winter" &&
        !reduced &&
        state.place === "meadow"
      ) {
        ctx.fillStyle = "#fffcf4";
        for (let i = 0; i < 38; i++)
          ctx.fillRect(
            Math.floor(
              (i * 47 + t * (i % 2 ? 3 : -2) + WORLD.width) % WORLD.width,
            ),
            Math.floor((i * 71 + t * (9 + (i % 3))) % WORLD.height),
            i % 3 === 0 ? 2 : 1,
            1,
          );
      }
}
