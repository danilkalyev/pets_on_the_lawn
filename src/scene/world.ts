import type { NpcId, Place } from "../domain/game";
import { meadowItems, type MeadowItemId } from "../domain/meadowItems";
export const WORLD = { width: 480, height: 480 };
export const FRAME = { width: 960, height: 960 };
export interface Point {
  x: number;
  y: number;
}
export interface WorldObject extends Point {
  id: NpcId | MeadowItemId | "mailbox" | "vending" | "garden" | "exit" | "oopGift";
  label: string;
  radius: number;
  w: number;
  h: number;
  visual?: Point;
}
export { fruits, orchardTrees } from "../domain/orchard";
export const objects: Record<Place, WorldObject[]> = {
  meadow: [
    ...meadowItems.map((item) => ({ ...item, radius: 24 })),
    { id: "bee", label: "Пчела-Лев", x: 255, y: 187, radius: 30, w: 24, h: 20 },
    {
      id: "byrdych",
      label: "Бырдыч",
      x: 272,
      y: 344,
      visual: { x: 326, y: 351 },
      radius: 34,
      w: 40,
      h: 30,
    },
    { id: "dima", label: "Дима", x: 159, y: 247, radius: 28, w: 26, h: 42 },
    { id: "danya", label: "Даня", x: 281, y: 226, radius: 28, w: 26, h: 42 },
    { id: "nastya", label: "Настя", x: 318, y: 253, radius: 28, w: 26, h: 42 },
    {
      id: "mailbox",
      label: "Почтовый ящик",
      x: 43,
      y: 308,
      radius: 30,
      w: 27,
      h: 56,
    },
    {
      id: "vending",
      label: "Автомат «Топтыжка»",
      x: 50,
      y: 235,
      radius: 35,
      w: 66,
      h: 108,
    },
    {
      id: "garden",
      label: "Мандариновый сад",
      x: 241,
      y: 120,
      radius: 29,
      w: 50,
      h: 38,
    },
    {
      id: "oopGift",
      label: "Подарок для команды",
      x: 426,
      y: 273,
      radius: 25,
      w: 23,
      h: 20,
    },
  ],
  garden: [
    { id: "danya", label: "Даня", x: 291, y: 362, radius: 28, w: 26, h: 42 },
    {
      id: "exit",
      label: "Обратно на поляну",
      x: 240,
      y: 435,
      radius: 28,
      w: 48,
      h: 51,
    },
  ],
};
export const spawn: Record<Place, Point> = {
  meadow: { x: 236, y: 323 },
  garden: { x: 240, y: 400 },
};
export const arrival: Record<Place, Point> = {
  meadow: { x: 241, y: 145 },
  garden: { x: 240, y: 410 },
};
export const visualPoint = (obj: WorldObject): Point => obj.visual ?? obj;
export function nearestObject(
  place: Place,
  point: Point,
  entries: readonly WorldObject[] = objects[place],
): WorldObject | undefined {
  let closest: WorldObject | undefined,
    distance = Infinity;
  for (const obj of entries) {
    const next = Math.hypot(obj.x - point.x, obj.y - point.y);
    if (next <= obj.radius && next < distance) {
      closest = obj;
      distance = next;
    }
  }
  return closest;
}
export function canStand(place: Place, x: number, y: number): boolean {
  if (x < 22 || x > 458 || y < 115 || y > 454) return false;
  if (place === "meadow") {
    const pond = ((x - 391) / 113) ** 2 + ((y - 346) / 65) ** 2;
    if (pond < 1) return false;
    if (x > 350 && y < 244 && y > 146) return false;
    if (x < 104 && y > 350) return false;
    if (x < 80 && y > 146 && y < 236) return false;
  }
  return true;
}
