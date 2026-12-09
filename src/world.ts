import type { NpcId, Place } from "./game";
export interface Point {
  x: number;
  y: number;
}
export interface WorldObject extends Point {
  id: NpcId | "mailbox" | "vending" | "garden" | "exit";
  label: string;
  radius: number;
  w: number;
  h: number;
}
export const fruits: Point[] = [
  { x: 71, y: 94 },
  { x: 93, y: 108 },
  { x: 205, y: 82 },
  { x: 227, y: 99 },
  { x: 354, y: 96 },
  { x: 375, y: 110 },
];
export const objects: Record<Place, WorldObject[]> = {
  meadow: [
    { id: "bee", label: "Пчела-Лев", x: 200, y: 127, radius: 42, w: 72, h: 44 },
    {
      id: "byrdych",
      label: "Бырдыч",
      x: 346,
      y: 229,
      radius: 48,
      w: 68,
      h: 42,
    },
    { id: "dima", label: "Дима", x: 165, y: 188, radius: 32, w: 28, h: 38 },
    { id: "danya", label: "Даня", x: 87, y: 132, radius: 30, w: 28, h: 38 },
    { id: "nastya", label: "Настя", x: 287, y: 149, radius: 30, w: 28, h: 38 },
    { id: "mailbox", label: "Почта", x: 59, y: 185, radius: 32, w: 24, h: 37 },
    { id: "vending", label: "Еда", x: 400, y: 104, radius: 36, w: 27, h: 43 },
    { id: "garden", label: "В сад", x: 445, y: 123, radius: 28, w: 26, h: 34 },
  ],
  garden: [
    {
      id: "exit",
      label: "На поляну",
      x: 240,
      y: 274,
      radius: 34,
      w: 45,
      h: 25,
    },
  ],
};
export const spawn: Record<Place, Point> = {
  meadow: { x: 246, y: 246 },
  garden: { x: 240, y: 250 },
};
export function nearestObject(
  place: Place,
  point: Point,
): WorldObject | undefined {
  return objects[place]
    .filter((obj) => Math.hypot(obj.x - point.x, obj.y - point.y) <= obj.radius)
    .sort(
      (a, b) =>
        Math.hypot(a.x - point.x, a.y - point.y) -
        Math.hypot(b.x - point.x, b.y - point.y),
    )[0];
}
export function canStand(place: Place, x: number, y: number): boolean {
  if (x < 18 || x > 462 || y < 102 || y > 284) return false;
  if (place === "meadow" && x > 331 && x < 461 && y > 147 && y < 242)
    return false;
  return true;
}
