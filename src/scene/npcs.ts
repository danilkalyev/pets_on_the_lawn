import type { NpcId, Place } from "../domain/game";
import {
  canStand,
  objects,
  type Point,
  type WorldObject,
  visualPoint,
} from "./world";

export interface NpcAgent {
  object: WorldObject;
  route: Point[];
  waypoint: number;
  wait: number;
  walked: number;
  facing: number;
  moving: boolean;
  speed: number;
}
const walks: Partial<Record<NpcId, Point[]>> = {
  dima: [
    { x: 159, y: 247 },
    { x: 120, y: 280 },
    { x: 117, y: 320 },
    { x: 193, y: 300 },
  ],
  danya: [
    { x: 281, y: 226 },
    { x: 273, y: 180 },
    { x: 214, y: 160 },
    { x: 214, y: 229 },
  ],
  nastya: [
    { x: 318, y: 253 },
    { x: 298, y: 269 },
    { x: 249, y: 252 },
    { x: 276, y: 236 },
  ],
  bee: [
    { x: 255, y: 187 },
    { x: 286, y: 167 },
    { x: 302, y: 205 },
    { x: 255, y: 223 },
  ],
  byrdych: [
    { x: 326, y: 351 },
    { x: 358, y: 350 },
    { x: 374, y: 365 },
    { x: 344, y: 380 },
  ],
};
export function createNpcs(place: Place): NpcAgent[] {
  return objects[place]
    .filter((obj) => obj.id in walks)
    .map((obj, index) => ({
      object: { ...obj, ...(obj.visual ? { visual: { ...obj.visual } } : {}) },
      route:
        place === "garden"
          ? [
              { x: 291, y: 362 },
              { x: 287, y: 329 },
              { x: 317, y: 322 },
              { x: 298, y: 401 },
            ]
          : walks[obj.id as NpcId]!,
      waypoint: 1,
      wait: 1 + index * 0.65,
      walked: 0,
      facing: 1,
      moving: false,
      speed: obj.id === "bee" ? 22 : obj.id === "byrdych" ? 12 : 14,
    }));
}
export function objectsWithNpcs(place: Place, agents: NpcAgent[]) {
  return objects[place].map(
    (obj) => agents.find((agent) => agent.object.id === obj.id)?.object ?? obj,
  );
}
export function tickNpcs(
  agents: NpcAgent[],
  place: Place,
  dt: number,
  player: Point,
  frozenId?: WorldObject["id"],
  paused = false,
) {
  for (const agent of agents) {
    const obj = agent.object,
      point = visualPoint(obj);
    agent.moving = false;
    if (
      paused ||
      obj.id === frozenId ||
      Math.hypot(obj.x - player.x, obj.y - player.y) < obj.radius + 3
    )
      continue;
    if (agent.wait > 0) {
      agent.wait -= dt;
      continue;
    }
    const target = agent.route[agent.waypoint],
      dx = target.x - point.x,
      dy = target.y - point.y,
      length = Math.hypot(dx, dy);
    if (length < 1) {
      agent.waypoint = (agent.waypoint + 1) % agent.route.length;
      agent.wait = 1.8 + agent.waypoint * 0.4;
      continue;
    }
    const step = Math.min(length, agent.speed * dt),
      x = point.x + (dx / length) * step,
      y = point.y + (dy / length) * step;
    if (obj.id !== "byrdych" && !canStand(place, x, y)) {
      agent.waypoint = (agent.waypoint + 1) % agent.route.length;
      agent.wait = 1;
      continue;
    }
    point.x = x;
    point.y = y;
    agent.walked += step;
    agent.moving = true;
    if (Math.abs(dx) > 0.1) agent.facing = dx < 0 ? -1 : 1;
  }
}
