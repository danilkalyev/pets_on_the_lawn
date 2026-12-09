import { useEffect, useRef, useState } from "react";
import { isPetStopped, petNeed, type GameState } from "../domain/game";
import { drawBackground } from "../render/background";
import { SceneOverlay } from "./SceneOverlay";
import { drawActors } from "./drawActors";
import { drawWorldEffects } from "./drawWorldEffects";
import {
  arrival,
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
import { cameraPointerToWorld, cameraScale, clampCamera } from "./viewport";
import { findPath } from "./navigation";
import { fruitAt as hitFruit, fruitApproach } from "../domain/orchard";
import { createNpcs, objectsWithNpcs, tickNpcs, type NpcAgent } from "./npcs";
export { Avatar } from "../render/sprites";
export type Interaction = WorldObject["id"];
interface Props {
  state: GameState;
  paused: boolean;
  assetsReady: boolean;
  reaction: string;
  onInteract: (id: Interaction) => void;
  onPick: (index: number) => void;
  onHint: (message: string) => void;
}
type Destination = { path: Point[]; interaction?: Interaction; fruit?: number };

export function Scene({
  state,
  paused,
  assetsReady,
  reaction,
  onInteract,
  onPick,
  onHint,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const background = useRef<HTMLCanvasElement | null>(null);
  const previousPlace = useRef(state.place);
  const position = useRef<Point>({ ...spawn[state.place] });
  const camera = useRef<Point>({ ...spawn[state.place] });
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
  useEffect(() => {
    const layer = document.createElement("canvas");
    layer.width = WORLD.width;
    layer.height = WORLD.height;
    const ctx = layer.getContext("2d");
    if (ctx) drawBackground(ctx, state);
    background.current = layer;
  }, [state.place, state.season, state.picked.join(","), state.oopGiftOpened, assetsReady]);
  useEffect(() => {
    sceneObjects.current = objectsWithNpcs(state.place, agents.current).filter(
      (object) => (object.id !== "oopGift" || state.season === "winter") && !state.collectedMeadow.includes(object.id as import("../domain/meadowItems").MeadowItemId),
    );
    if (state.season !== "winter" && destination.current?.interaction === "oopGift") {
      destination.current = null;
    }
    setNearby(null);
    setHoverObject(null);
    hovered.current = null;
  }, [state.place, state.season, state.collectedMeadow.join(",")]);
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
    const start = previousPlace.current === state.place ? spawn[state.place] : arrival[state.place];
    previousPlace.current = state.place;
    position.current = { ...start };
    camera.current = { ...start };
    agents.current = createNpcs(state.place);
    sceneObjects.current = objectsWithNpcs(state.place, agents.current).filter(
      (object) => (object.id !== "oopGift" || state.season === "winter") && !state.collectedMeadow.includes(object.id as import("../domain/meadowItems").MeadowItemId),
    );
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
      if (live.current.paused || live.current.reaction === "rest") return;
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
      const need = petNeed(current.state);
      const stopped = isPetStopped(current.state) || current.reaction === "rest";
      const speed = stopped ? 0 : need ? 42 : 76;
      if (stopped) destination.current = null;
      if (!current.paused && !stopped) {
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
          if (distance <= speed * dt) {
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
        const x = point.x + (dx / length) * speed * dt,
          y = point.y + (dy / length) * speed * dt;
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
      const bounds = canvas.current!.getBoundingClientRect();
      const width = Math.max(1, Math.round(bounds.width));
      const height = Math.max(1, Math.round(bounds.height));
      if (ctx.canvas.width !== width || ctx.canvas.height !== height) {
        ctx.canvas.width = width;
        ctx.canvas.height = height;
      }
      const easing = reduced ? 1 : 1 - Math.exp(-5 * dt);
      const cameraTarget = clampCamera(point, width, height);
      camera.current.x += (cameraTarget.x - camera.current.x) * easing;
      camera.current.y += (cameraTarget.y - camera.current.y) * easing;
      // Clamp after interpolation too, including immediately after a resize.
      camera.current = clampCamera(camera.current, width, height);
      const zoom = cameraScale(width, height);
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = current.state.place === "garden" ? "#b5bd57" : current.state.season === "winter" ? "#d9e6d6" : current.state.season === "autumn" ? "#b89e5c" : "#aab953";
      ctx.fillRect(0, 0, width, height);
      ctx.save();
      ctx.translate(width / 2 - camera.current.x * zoom, height / 2 - camera.current.y * zoom);
      ctx.scale(zoom, zoom);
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
        : current.reaction === "feed"
          ? Math.abs(Math.sin(t * 8))
          : current.reaction === "play"
          ? Math.abs(Math.sin(t * 10)) * 3
          : moving
            ? Math.abs(Math.sin(walked * 0.6))
            : 0;
      drawActors(ctx, { state: current.state, reaction: current.reaction, need, point,
        agents: agents.current, objects: sceneObjects.current,
        moving, facing: facing.current, walked, bounce, time: t });
      drawWorldEffects(ctx, current.state, sceneObjects.current, t, reduced);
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
        tooltip.current.style.left = `${Math.max(10, Math.min(90, (width / 2 + (point.x - camera.current.x) * zoom) / width * 100))}%`;
        tooltip.current.style.top = `${Math.max(10, Math.min(90, (height / 2 + (point.y - 38 - camera.current.y) * zoom) / height * 100))}%`;
      }
      if (hovered.current && objectTooltip.current) {
        const obj = hovered.current,
          p = visualPoint(obj);
        objectTooltip.current.style.left = `${Math.max(10, Math.min(90, (width / 2 + (p.x - camera.current.x) * zoom) / width * 100))}%`;
        objectTooltip.current.style.top = `${Math.max(8, (height / 2 + (p.y - obj.h - camera.current.y) * zoom) / height * 100)}%`;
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
    Math.abs(p.x - position.current.x) < 16 &&
    p.y < position.current.y + 3 &&
    p.y > position.current.y - 42;
  function fruitAt(p: Point) {
    if (state.place !== "garden" || (state.season !== "autumn" && state.season !== "winter")) return -1;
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
          const p = cameraPointerToWorld(
            { x: event.clientX, y: event.clientY },
            event.currentTarget.getBoundingClientRect(),
            camera.current,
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
          const p = cameraPointerToWorld(
            { x: event.clientX, y: event.clientY },
            event.currentTarget.getBoundingClientRect(),
            camera.current,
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
      <SceneOverlay state={state} paused={paused} hoverObject={hoverObject} hoverPlayer={hoverPlayer} nearby={nearby}
        objectTooltip={objectTooltip} tooltip={tooltip} onInteract={onInteract}
        onMoveStart={(key) => { destination.current = null; keys.current.add(key); }}
        onMoveEnd={(key) => keys.current.delete(key)} />
    </div>
  );
}
