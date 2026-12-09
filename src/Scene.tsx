import { useEffect, useRef, useState } from "react";
import type { Character, GameState, NpcId } from "./game";
import { drawBackground } from "./background";
import { drawCharacter, drawCreature } from "./sprites";
import {
  canStand,
  nearestObject,
  objects,
  spawn,
  type Point,
  type WorldObject,
  visualPoint,
  WORLD,
  FRAME,
} from "./world";
import { pointerToWorld } from "./viewport";
import { findPath } from "./navigation";
import { fruitAt as hitFruit, fruitApproach } from "./orchard";
import { createNpcs, objectsWithNpcs, tickNpcs, type NpcAgent } from "./npcs";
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
const team: Partial<Record<NpcId, Character>> = {
  dima: "Дима",
  danya: "Даня",
  nastya: "Настя",
};
type Destination = { path: Point[]; interaction?: Interaction; fruit?: number };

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
  const destination = useRef<Destination | null>(null);
  const facing = useRef(1),
    tooltip = useRef<HTMLDivElement>(null);
  const keys = useRef(new Set<string>());
  const agents = useRef<NpcAgent[]>([]);
  const sceneObjects = useRef<WorldObject[]>(objects[state.place]);
  const objectTooltip = useRef<HTMLDivElement>(null);
  const hovered = useRef<WorldObject | null>(null);
  const live = useRef({ state, paused, reaction, onInteract, onPick, onHint });
  live.current = { state, paused, reaction, onInteract, onPick, onHint };
  const [hoverPlayer, setHoverPlayer] = useState(false);
  const [hoverObject, setHoverObject] = useState<WorldObject | null>(null);
  const [nearby, setNearby] = useState<WorldObject | null>(null);
  const portal = objects[state.place].find(
    (obj) => obj.id === "garden" || obj.id === "exit",
  )!;
  useEffect(() => {
    const layer = document.createElement("canvas");
    layer.width = WORLD.width;
    layer.height = WORLD.height;
    const ctx = layer.getContext("2d");
    if (ctx) drawBackground(ctx, state);
    background.current = layer;
  }, [state.place, state.season, state.picked.join(","), state.oopGiftOpened]);
  useEffect(() => {
    if (paused) {
      keys.current.clear();
      destination.current = null;
    }
  }, [paused]);
  function walkTo(point: Point, interaction?: Interaction, fruit?: number) {
    if (paused) return;
    const obj = sceneObjects.current.find((item) => item.id === interaction);
    if (
      obj &&
      Math.hypot(obj.x - position.current.x, obj.y - position.current.y) <=
        obj.radius
    ) {
      onInteract(obj.id);
      return;
    }
    const path = findPath(state.place, position.current, point);
    if (!path.length) {
      onHint("Туда не пройти.");
      return;
    }
    destination.current = { path, interaction, fruit };
    setHoverPlayer(false);
    canvas.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    position.current = { ...spawn[state.place] };
    agents.current = createNpcs(state.place);
    sceneObjects.current = objectsWithNpcs(state.place, agents.current);
    hovered.current = null;
    destination.current = null;
    facing.current = 1;
    setHoverPlayer(false);
    setHoverObject(null);
    setNearby(null);
    keys.current.clear();
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    let frame = 0,
      last = performance.now(),
      walked = 0,
      nearId = "";
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const down = (event: KeyboardEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest("input,select,textarea,[role=dialog]")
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
        ].includes(event.code)
      )
        event.preventDefault();
      if (event.code === "KeyE" && !event.repeat) {
        const target = nearestObject(
          live.current.state.place,
          position.current,
          sceneObjects.current,
        );
        if (target) {
          destination.current = null;
          live.current.onInteract(target.id);
        }
      } else keys.current.add(event.code);
    };
    const up = (event: KeyboardEvent) => keys.current.delete(event.code);
    const blur = () => {
      keys.current.clear();
      destination.current = null;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    const render = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const current = live.current,
        point = position.current;
      tickNpcs(
        agents.current,
        current.state.place,
        dt,
        point,
        destination.current?.interaction,
        current.paused,
      );
      let dx = 0,
        dy = 0;
      if (!current.paused) {
        dx =
          Number(keys.current.has("KeyD") || keys.current.has("ArrowRight")) -
          Number(keys.current.has("KeyA") || keys.current.has("ArrowLeft"));
        dy =
          Number(keys.current.has("KeyS") || keys.current.has("ArrowDown")) -
          Number(keys.current.has("KeyW") || keys.current.has("ArrowUp"));
        if (dx || dy) destination.current = null;
        const route = destination.current;
        if (route?.path.length && !dx && !dy) {
          const next = route.path[0],
            distance = Math.hypot(next.x - point.x, next.y - point.y);
          if (distance <= 76 * dt) {
            point.x = next.x;
            point.y = next.y;
            route.path.shift();
          } else {
            dx = (next.x - point.x) / distance;
            dy = (next.y - point.y) / distance;
          }
        }
        const length = Math.hypot(dx, dy) || 1,
          previous = { ...point };
        const x = point.x + (dx / length) * 76 * dt,
          y = point.y + (dy / length) * 76 * dt;
        if (canStand(current.state.place, x, point.y)) point.x = x;
        if (canStand(current.state.place, point.x, y)) point.y = y;
        walked += Math.hypot(point.x - previous.x, point.y - previous.y);
        if (dx) facing.current = dx < 0 ? -1 : 1;
        if (route) {
          const obj = sceneObjects.current.find(
            (item) => item.id === route.interaction,
          );
          if (
            obj &&
            Math.hypot(obj.x - point.x, obj.y - point.y) <= obj.radius - 3
          ) {
            destination.current = null;
            current.onInteract(obj.id);
          } else if (!route.path.length) {
            destination.current = null;
            if (
              obj &&
              Math.hypot(obj.x - point.x, obj.y - point.y) <= obj.radius
            )
              current.onInteract(obj.id);
            else if (route.fruit !== undefined) current.onPick(route.fruit);
          }
        }
      }
      ctx.clearRect(0, 0, FRAME.width, FRAME.height);
      ctx.save();
      ctx.scale(FRAME.width / WORLD.width, FRAME.height / WORLD.height);
      if (background.current) ctx.drawImage(background.current, 0, 0);
      const t = reduced ? 0 : now / 1000,
        route = destination.current;
      if (route?.path.length) {
        const end = route.path[route.path.length - 1];
        ctx.strokeStyle = "#fff6d5";
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(end.x) - 3, Math.round(end.y) - 1, 6, 3);
      }
      const moving = !!(dx || dy);
      const bounce = reduced
        ? 0
        : current.reaction === "play"
          ? Math.abs(Math.sin(t * 10)) * 3
          : moving
            ? Math.abs(Math.sin(walked * 0.6))
            : 0;
      const actors: { y: number; draw: () => void }[] = [];
      for (const agent of agents.current) {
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
                0.29,
              ),
          });
        else if (obj.id === "byrdych")
          actors.push({
            y: p.y,
            draw: () => {
              ctx.fillStyle = "#d8efdf";
              ctx.fillRect(p.x - 19, p.y + 2, 30, 1);
              drawCreature(ctx, "byrdych", p.x, p.y, 0.46);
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
                0.85,
                agent.moving ? Math.floor(agent.walked / 5) % 4 : -1,
              );
              ctx.restore();
            },
          });
      }
      actors.push({
        y: point.y,
        draw: () => {
          ctx.fillStyle = "#55462c35";
          ctx.fillRect(Math.round(point.x) - 7, Math.round(point.y), 14, 2);
          ctx.fillStyle = "#fff5cd";
          ctx.fillRect(Math.round(point.x) - 2, Math.round(point.y) + 3, 5, 1);
          ctx.save();
          if (facing.current < 0 && moving) {
            ctx.translate(Math.round(point.x) * 2, 0);
            ctx.scale(-1, 1);
          }
          drawCharacter(
            ctx,
            current.state.pet,
            Math.round(point.x),
            Math.round(point.y - bounce),
            0.85,
            moving ? Math.floor(walked / 5) % 4 : -1,
            current.reaction,
          );
          ctx.restore();
        },
      });
      actors.sort((a, b) => a.y - b.y).forEach((actor) => actor.draw());
      if (current.reaction) {
        ctx.fillStyle =
          current.reaction === "feed"
            ? "#edac53"
            : current.reaction === "rest"
              ? "#80a3bb"
              : "#b94b60";
        ctx.fillRect(
          Math.round(point.x + 7),
          Math.round(point.y - 28 - bounce),
          3,
          3,
        );
      }
      if (current.state.place === "meadow")
        for (const id of ["bee", "byrdych"] as const) {
          const wants =
            id === "bee"
              ? current.state.quests.mandarins !== "completed" ||
                current.state.quests.fish === "active"
              : current.state.quests.mail !== "completed" ||
                current.state.quests.fish === "active";
          if (wants) {
            const p = visualPoint(
              sceneObjects.current.find((item) => item.id === id)!,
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
        current.state.season === "winter" &&
        !reduced &&
        current.state.place === "meadow"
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
      const target = current.paused
        ? undefined
        : nearestObject(current.state.place, point, sceneObjects.current);
      if ((target?.id ?? "") !== nearId) {
        nearId = target?.id ?? "";
        setNearby(target ?? null);
      }
      if (target) {
        const p = visualPoint(target);
        ctx.fillStyle = "#fae3a0";
        ctx.fillRect(Math.round(p.x) - 4, Math.round(p.y) + 4, 9, 1);
      }
      ctx.restore();
      if (tooltip.current) {
        tooltip.current.style.left = `${Math.max(20, Math.min(80, (point.x / WORLD.width) * 100))}%`;
        tooltip.current.style.top = `${Math.min(88, Math.max(40, ((point.y - 30) / WORLD.height) * 100))}%`;
      }
      if (hovered.current && objectTooltip.current) {
        const obj = hovered.current,
          p = visualPoint(obj);
        objectTooltip.current.style.left = `${Math.max(13, Math.min(87, (p.x / WORLD.width) * 100))}%`;
        objectTooltip.current.style.top = `${Math.max(9, ((p.y - obj.h - 8) / WORLD.height) * 100)}%`;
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
  function objectAt(point: Point) {
    return [...sceneObjects.current].reverse().find((obj) => {
      const p = visualPoint(obj);
      return (
        Math.abs(point.x - p.x) < obj.w / 2 + 5 &&
        point.y > p.y - obj.h - 4 &&
        point.y < p.y + 7
      );
    });
  }
  const isPlayer = (p: Point) =>
    Math.abs(p.x - position.current.x) < 12 &&
    p.y < position.current.y + 3 &&
    p.y > position.current.y - 31;
  function fruitAt(p: Point) {
    if (state.place !== "garden") return -1;
    return hitFruit(p, state.picked);
  }
  return (
    <div className={`scene season-${state.season}`}>
      <canvas
        ref={canvas}
        width={FRAME.width}
        height={FRAME.height}
        tabIndex={0}
        role="application"
        aria-label={`${state.place === "meadow" ? "Лесная поляна" : "Мандариновый сад"}. Щёлкни, чтобы идти. WASD или стрелки — движение, E — взаимодействие.`}
        onClick={(event) => {
          if (paused) return;
          const p = pointerToWorld(
            { x: event.clientX, y: event.clientY },
            event.currentTarget.getBoundingClientRect(),
          );
          if (!p) return;
          if (isPlayer(p)) {
            setHoverPlayer((value) => !value);
            return;
          }
          const obj = objectAt(p);
          if (obj) {
            walkTo(obj, obj.id);
            return;
          }
          if (state.place === "garden") {
            const index = fruitAt(p);
            if (index >= 0) {
              if (!state.picked.includes(index))
                walkTo(fruitApproach(index), undefined, index);
              return;
            }
          }
          walkTo(p);
        }}
        onMouseLeave={() => {
          setHoverPlayer(false);
          setHoverObject(null);
          hovered.current = null;
        }}
        onMouseMove={(event) => {
          const p = pointerToWorld(
            { x: event.clientX, y: event.clientY },
            event.currentTarget.getBoundingClientRect(),
          );
          const player = !!p && isPlayer(p);
          setHoverPlayer(player);
          const obj = p && !player ? (objectAt(p) ?? null) : null;
          hovered.current = obj;
          setHoverObject((previous) =>
            previous?.id === obj?.id ? previous : obj,
          );
          event.currentTarget.style.cursor =
            player || obj || (p && fruitAt(p) >= 0) ? "pointer" : "crosshair";
        }}
      />
      <button
        className={`world-exit ${state.place === "garden" ? "return-exit" : ""}`}
        hidden={nearby?.id === portal.id}
        disabled={paused}
        onClick={() => walkTo(portal, portal.id)}
      >
        {state.place === "meadow" ? "Мандариновый сад" : "Лесная поляна"}
        <span aria-hidden="true">›</span>
      </button>
      {hoverObject && !paused && (
        <div
          ref={objectTooltip}
          className="object-label"
          style={{
            left: `${Math.max(13, Math.min(87, (visualPoint(hoverObject).x / WORLD.width) * 100))}%`,
            top: `${Math.max(9, ((visualPoint(hoverObject).y - hoverObject.h - 8) / WORLD.height) * 100)}%`,
          }}
        >
          {hoverObject.label}
        </div>
      )}
      <div
        ref={tooltip}
        className={"player-card" + (hoverPlayer && !paused ? " visible" : "")}
      >
        <b>{state.name}</b>
        <small>{state.pet}</small>
        {[
          { label: "Сытость", value: state.hunger },
          { label: "Радость", value: state.joy },
          { label: "Энергия", value: state.energy },
        ].map((stat) => (
          <label key={stat.label}>
            <span>
              {stat.label}
              <b>{stat.value}</b>
            </span>
            <meter min="0" max="100" value={stat.value} />
          </label>
        ))}
      </div>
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
            disabled={paused}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              destination.current = null;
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
