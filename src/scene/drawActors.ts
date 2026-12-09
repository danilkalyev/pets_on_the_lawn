import { isPetStopped, needMessages, type Character, type GameState, type Need, type NpcId } from "../domain/game";
import { artImage, drawEmotion } from "../render/art";
import { meadowItem } from "../domain/meadowItems";
import { meadowCrops } from "../render/meadowArt";
import { drawCharacter, drawCreature } from "../render/sprites";
import { visualPoint, type Point, type WorldObject } from "./world";
import type { NpcAgent } from "./npcs";

const team: Partial<Record<NpcId, Character>> = {
  dima: "Дима",
  danya: "Даня",
  nastya: "Настя",
};
interface ActorFrame {
  state: GameState; reaction: string; need: Need | null; point: Point;
  agents: NpcAgent[]; objects: WorldObject[];
  moving: boolean; facing: number; walked: number; bounce: number; time: number;
}
export function drawActors(ctx: CanvasRenderingContext2D, frame: ActorFrame) {
  const { state, reaction, need, point, agents, objects, moving, facing, walked, bounce, time: t } = frame;
      const actors: { y: number; draw: () => void }[] = [];
      for (const agent of agents) {
        const obj = agent.object;
        const p = visualPoint(obj);
        if (obj.id === "bee")
          actors.push({
            y: p.y,
            draw: () =>
              drawCreature(
                ctx,
                "bee",
                p.x,
                p.y + Math.round(Math.sin(t * 6) * 2),
                0.36,
              ),
          });
        else if (obj.id === "byrdych")
          actors.push({
            y: p.y,
            draw: () => {
              ctx.fillStyle = "#d8efdf";
              ctx.fillRect(p.x - 19, p.y + 2, 30, 1);
              drawCreature(ctx, "byrdych", p.x, p.y, 0.55);
            },
          });
        else if (obj.id in team)
          actors.push({
            y: p.y,
            draw: () => {
              ctx.save();
              if (agent.moving && agent.facing < 0) {
                ctx.translate(Math.round(p.x) * 2, 0);
                ctx.scale(-1, 1);
              }
              drawCharacter(
                ctx,
                team[obj.id as NpcId]!,
                Math.round(p.x),
                Math.round(p.y),
                1.05,
                agent.moving ? Math.floor(agent.walked / 5) % 4 : -1,
              );
              ctx.restore();
            },
          });
      }
      const objectImage = artImage("meadowObjects");
      if (objectImage && state.place === "meadow") {
        for (const object of objects) {
          const item = meadowItem(object.id);
          if (!item) continue;
          actors.push({ y: item.y, draw: () => {
            ctx.drawImage(objectImage, ...meadowCrops[item.kind], item.x - item.w / 2, item.y - item.h, item.w, item.h);
          } });
        }
      }
      actors.push({
        y: point.y,
        draw: () => {
          ctx.fillStyle = "#55462c35";
          ctx.fillRect(Math.round(point.x) - 7, Math.round(point.y), 14, 2);
          ctx.fillStyle = "#fff5cd";
          ctx.fillRect(Math.round(point.x) - 2, Math.round(point.y) + 3, 5, 1);
          ctx.save();
          if (facing < 0 && moving) {
            ctx.translate(Math.round(point.x) * 2, 0);
            ctx.scale(-1, 1);
          }
          const emotion = reaction === "feed" ? 3 : reaction === "play" ? 4 : need === "hunger" ? 0 : need === "energy" ? 1 : need === "joy" ? 2 : -1;
          const drawnEmotion = emotion >= 0 && reaction !== "rest" &&
            drawEmotion(ctx, state.pet, emotion, Math.round(point.x), Math.round(point.y - bounce) + 2, 38);
          if (!drawnEmotion) drawCharacter(
            ctx,
            state.pet,
            Math.round(point.x),
            Math.round(point.y - bounce),
            1.05,
            moving ? Math.floor(walked / 5) % 4 : -1,
            reaction,
          );
          ctx.restore();
        },
      });
      actors.sort((a, b) => a.y - b.y).forEach((actor) => actor.draw());
      if (reaction === "rest") {
        ctx.fillStyle = "#55718d";
        ctx.font = "bold 7px sans-serif";
        ctx.fillText("Z", point.x + 9, point.y - 30 - (t * 4 % 7));
        ctx.fillText("z", point.x + 15, point.y - 37 - (t * 4 % 7));
      }
      if (need && isPetStopped(state) && !reaction) {
        ctx.font = "5px sans-serif";
        ctx.textAlign = "center";
        const text = needMessages[need];
        const width = ctx.measureText(text).width + 8;
        ctx.fillStyle = "#fff4d9";
        ctx.fillRect(point.x - width / 2, point.y - 49, width, 11);
        ctx.fillStyle = "#68452f";
        ctx.fillText(text, point.x, point.y - 42);
        ctx.textAlign = "start";
      }
}
