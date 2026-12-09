import type { Place } from "../domain/game";
import { canStand, WORLD, type Point } from "./world";

const STEP = 8;
const COLS = WORLD.width / STEP;
const ROWS = WORLD.height / STEP;
const pointAt = (id: number): Point => ({
  x: (id % COLS) * STEP + STEP / 2,
  y: Math.floor(id / COLS) * STEP + STEP / 2,
});
export function clearPath(place: Place, a: Point, b: Point) {
  const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 2));
  for (let i = 0; i <= steps; i++)
    if (
      !canStand(
        place,
        a.x + ((b.x - a.x) * i) / steps,
        a.y + ((b.y - a.y) * i) / steps,
      )
    )
      return false;
  return true;
}

export function findPath(place: Place, start: Point, target: Point): Point[] {
  if (clearPath(place, start, target)) return [target];
  // Snap a click on scenery or water to the nearest accessible edge.
  const walkable: number[] = [];
  for (let id = 0; id < COLS * ROWS; id++) {
    const p = pointAt(id);
    if (canStand(place, p.x, p.y)) walkable.push(id);
  }
  const nearest = (point: Point, from?: Point) => {
    let best = -1,
      distance = Infinity;
    for (const id of walkable) {
      const p = pointAt(id),
        candidate = (p.x - point.x) ** 2 + (p.y - point.y) ** 2;
      if (candidate < distance && (!from || clearPath(place, from, p))) {
        best = id;
        distance = candidate;
      }
    }
    return best;
  };
  if (!walkable.length) return [];
  const first = nearest(start, start),
    goal = nearest(target);
  if (first < 0) return [];
  const open = new Set([first]),
    closed = new Set<number>();
  const parent = new Map<number, number>(),
    cost = new Map([[first, 0]]);
  const dest = pointAt(goal);
  const estimate = (id: number) => {
    const p = pointAt(id);
    return (cost.get(id) ?? Infinity) + Math.hypot(p.x - dest.x, p.y - dest.y);
  };
  while (open.size) {
    let node = -1,
      score = Infinity;
    for (const id of open)
      if (estimate(id) < score) {
        node = id;
        score = estimate(id);
      }
    if (node === goal) {
      const path = [pointAt(node)];
      while (parent.has(node)) {
        node = parent.get(node)!;
        path.unshift(pointAt(node));
      }
      const result: Point[] = [];
      let anchor = start,
        index = 0;
      while (index < path.length) {
        let last = index;
        while (
          last + 1 < path.length &&
          clearPath(place, anchor, path[last + 1])
        )
          last++;
        result.push(path[last]);
        anchor = path[last];
        index = last + 1;
      }
      return result;
    }
    open.delete(node);
    closed.add(node);
    const p = pointAt(node),
      column = node % COLS,
      row = Math.floor(node / COLS);
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ]) {
      const nx = column + dx,
        ny = row + dy;
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) continue;
      const next = ny * COLS + nx,
        q = pointAt(next);
      if (closed.has(next) || !clearPath(place, p, q)) continue;
      const distance = cost.get(node)! + Math.hypot(dx, dy) * STEP;
      if (distance < (cost.get(next) ?? Infinity)) {
        cost.set(next, distance);
        parent.set(next, node);
        open.add(next);
      }
    }
  }
  return [];
}
