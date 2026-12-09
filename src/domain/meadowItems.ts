export type MeadowKind = "mushroom" | "stump" | "flowers" | "fir";
export const meadowItems = [
  { id: "mushroom1", kind: "mushroom", label: "Гриб", x: 120, y: 394, w: 19, h: 19 },
  { id: "mushroom2", kind: "mushroom", label: "Гриб", x: 180, y: 438, w: 19, h: 19 },
  { id: "stump1", kind: "stump", label: "Пенёк", x: 315, y: 440, w: 24, h: 20 },
  { id: "flowers1", kind: "flowers", label: "Цветы", x: 100, y: 270, w: 19, h: 19 },
  { id: "flowers2", kind: "flowers", label: "Цветы", x: 330, y: 155, w: 19, h: 19 },
  { id: "fir1", kind: "fir", label: "Ёлка", x: 135, y: 170, w: 25, h: 34 },
] as const;
export type MeadowItemId = (typeof meadowItems)[number]["id"];
export function meadowItem(id: string) {
  return meadowItems.find((item) => item.id === id);
}
