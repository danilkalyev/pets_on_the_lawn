import { useEffect, useRef, useState } from "react";
import type { GameState, NpcId } from "./game";
import { drawBackground } from "./background";
import { drawCharacter, drawCreature } from "./sprites";
import {
  canStand,
  fruits,
  nearestObject,
  objects,
  spawn,
  type Point,
  type WorldObject,
} from "./world";
export { Avatar } from "./sprites";
export type Interaction = WorldObject["id"];
interface Props {
  state: GameState;
  paused: boolean;
  reaction: string;
  onInteract: (id: Interaction) => void;
  onPick: (index: number) => void;
  onHint: (message: string) => void;
}
const team: Partial<Record<NpcId, "Дима" | "Даня" | "Настя">> = {
  dima: "Дима",
  danya: "Даня",
  nastya: "Настя",
};
const viewPoint = (obj: WorldObject): Point =>
  obj.id === "byrdych" ? { x: 400, y: 221 } : obj;

export function Scene({
  state,
  paused,
  reaction,
  onInteract,
  onPick,
  onHint,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const background = useRef<HTMLCanvasElement | null>(null);
  const position = useRef<Point>({ ...spawn[state.place] });
  const keys = useRef(new Set<string>());
  const live = useRef({ state, paused, reaction, onInteract, onPick, onHint });
  live.current = { state, paused, reaction, onInteract, onPick, onHint };
  const [nearby, setNearby] = useState<WorldObject | null>(null);
  useEffect(() => {
    const layer = document.createElement("canvas");
    layer.width = 480;
    layer.height = 300;
    const ctx = layer.getContext("2d");
    if (ctx) drawBackground(ctx, state);
    background.current = layer;
  }, [state]);
  useEffect(() => {
    if (paused) keys.current.clear();
  }, [paused]);
  useEffect(() => {
    position.current = { ...spawn[state.place] };
    keys.current.clear();
    setNearby(null);
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    let frame = 0,
      last = performance.now(),
      nearId = "";
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const interact = () => {
      const target = nearestObject(live.current.state.place, position.current);
      if (target) live.current.onInteract(target.id);
    };
    const down = (event: KeyboardEvent) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLSelectElement
      )
        return;
      if (live.current.paused) return;
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "KeyW",
          "KeyA",
          "KeyS",
          "KeyD",
          "KeyE",
          "Space",
        ].includes(event.code)
      )
        event.preventDefault();
      if (event.code === "KeyE" && !event.repeat) interact();
      else keys.current.add(event.code);
    };
    const up = (event: KeyboardEvent) => keys.current.delete(event.code);
    const blur = () => keys.current.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    const render = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const current = live.current;
      let dx = 0,
        dy = 0;
      if (!current.paused) {
        dx =
          Number(keys.current.has("KeyD") || keys.current.has("ArrowRight")) -
          Number(keys.current.has("KeyA") || keys.current.has("ArrowLeft"));
        dy =
          Number(keys.current.has("KeyS") || keys.current.has("ArrowDown")) -
          Number(keys.current.has("KeyW") || keys.current.has("ArrowUp"));
        const length = Math.hypot(dx, dy) || 1;
        const x = position.current.x + (dx / length) * 75 * dt,
          y = position.current.y + (dy / length) * 75 * dt;
        if (canStand(current.state.place, x, position.current.y))
          position.current.x = x;
        if (canStand(current.state.place, position.current.x, y))
          position.current.y = y;
      }
      if (background.current) ctx.drawImage(background.current, 0, 0);
      const t = reduced ? 0 : now / 1000;
      const point = position.current;
      for (const obj of objects[current.state.place]) {
        const art = viewPoint(obj);
        if (obj.id === "bee")
          drawCreature(
            ctx,
            "bee",
            art.x,
            art.y + Math.round(Math.sin(t * 3) * 3),
          );
        else if (obj.id === "byrdych")
          drawCreature(
            ctx,
            "byrdych",
            art.x + Math.round(Math.sin(t) * 3),
            art.y,
          );
        else if (obj.id in team)
          drawCharacter(ctx, team[obj.id as NpcId]!, art.x, art.y, 0.85);
      }
      const bounce =
        current.reaction === "play" ? Math.abs(Math.sin(t * 10)) * 5 : 0;
      drawCharacter(
        ctx,
        current.state.pet,
        point.x,
        point.y - bounce,
        0.85,
        dx || dy ? Math.floor(t * 9) % 2 : 0,
      );
      if (current.reaction) {
        ctx.fillStyle =
          current.reaction === "feed"
            ? "#dca465"
            : current.reaction === "rest"
              ? "#a1bdd0"
              : "#d18b90";
        ctx.fillRect(
          Math.round(point.x + 9),
          Math.round(point.y - 35 - bounce),
          3,
          3,
        );
        ctx.fillRect(
          Math.round(point.x + 13),
          Math.round(point.y - 40 - bounce),
          2,
          2,
        );
      }
      if (current.state.season === "winter") {
        ctx.fillStyle = "#fffcf4";
        for (let i = 0; i < 28; i++) {
          const x = Math.floor((i * 47 + t * (i % 2 ? 3 : -2) + 480) % 480),
            y = Math.floor((i * 71 + t * (9 + (i % 3))) % 300);
          ctx.fillRect(x, y, i % 3 === 0 ? 2 : 1, 1);
        }
      }
      const target = current.paused
        ? undefined
        : nearestObject(current.state.place, point);
      if ((target?.id ?? "") !== nearId) {
        nearId = target?.id ?? "";
        setNearby(target ?? null);
      }
      // A subtle ring marks the nearest stable interaction zone.
      if (target) {
        const p = viewPoint(target);
        ctx.strokeStyle = "#e7c779";
        ctx.lineWidth = 1;
        ctx.strokeRect(
          p.x - target.w / 2 - 2,
          p.y - target.h - 2,
          target.w + 4,
          target.h + 4,
        );
      }
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [state.place]);
  function click(event: React.MouseEvent<HTMLCanvasElement>) {
    if (paused) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const scale = Math.min(rect.width / 480, rect.height / 300);
    const point = {
      x: (event.clientX - rect.left - (rect.width - 480 * scale) / 2) / scale,
      y: (event.clientY - rect.top - (rect.height - 300 * scale) / 2) / scale,
    };
    if (state.place === "garden") {
      const index = fruits.findIndex(
        (fruit) =>
          Math.abs(fruit.x - point.x) < 12 && Math.abs(fruit.y - point.y) < 12,
      );
      if (index >= 0) {
        onPick(index);
        return;
      }
    }
    const obj = objects[state.place].find((obj) => {
      const p = viewPoint(obj);
      return (
        Math.abs(point.x - p.x) < obj.w / 2 + 5 &&
        point.y > p.y - obj.h - 5 &&
        point.y < p.y + 6
      );
    });
    if (obj) {
      if (
        Math.hypot(obj.x - position.current.x, obj.y - position.current.y) <=
        obj.radius
      )
        onInteract(obj.id);
      else onHint("Подойди поближе.");
    }
    canvas.current?.focus();
  }
  return (
    <div className={`scene season-${state.season}`}>
      <canvas
        ref={canvas}
        width="480"
        height="300"
        tabIndex={0}
        role="application"
        aria-label={`${state.place === "meadow" ? "Лесная поляна" : "Мандариновый сад"}. Движение: стрелки или WASD. Взаимодействие: E.`}
        onClick={click}
      />
      {nearby && !paused && (
        <button className="interaction" onClick={() => onInteract(nearby.id)}>
          <kbd>E</kbd>
          {nearby.label}
        </button>
      )}
      <div className="touch-pad" aria-label="Управление движением">
        {[
          ["ArrowUp", "Вверх", "↑"],
          ["ArrowLeft", "Влево", "←"],
          ["ArrowDown", "Вниз", "↓"],
          ["ArrowRight", "Вправо", "→"],
        ].map(([key, label, glyph]) => (
          <button
            key={key}
            aria-label={label}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              keys.current.add(key);
            }}
            onPointerUp={() => keys.current.delete(key)}
            onPointerCancel={() => keys.current.delete(key)}
          >
            {glyph}
          </button>
        ))}
      </div>
    </div>
  );
}
