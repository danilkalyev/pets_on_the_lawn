import type { Character, Season } from "../domain/game";
export const artFiles = {
  summer: "locations/meadow/meadow-summer.png",
  spring: "locations/meadow/meadow-spring.png",
  winter: "locations/meadow/meadow-winter.png",
  autumn: "locations/meadow/meadow-autumn.png",
  cat: "characters/cat/cat.png",
  dog: "characters/dog/dog.png",
  hedgehog: "characters/hedgehog/hedgehog.png",
  piglet: "characters/piglet/piglet.png",
  dima: "characters/dima/dima.png",
  danya: "characters/danya/danya.png",
  nastya: "characters/nastya/nastya.png",
  bee: "creatures/bee-lion/bee-lion.png",
  byrdych: "creatures/byrdych/byrdych.png",
  tree: "objects/mandarin-tree/mandarin-tree.png",
  harvestedTree: "objects/mandarin-tree/mandarin-tree-harvested.png",
  gardenSpring: "locations/mandarin-garden/garden-spring.png",
  gardenSummer: "locations/mandarin-garden/garden-summer.png",
  gardenAutumn: "locations/mandarin-garden/garden-autumn.png",
  gardenWinter: "locations/mandarin-garden/garden-winter.png",
  treeSpring: "objects/mandarin-tree/mandarin-tree-spring.png",
  treeSummer: "objects/mandarin-tree/mandarin-tree-summer.png",
  items: "objects/inventory-items/items.png",
  meadowObjects: "objects/meadow-props/meadow-objects.png",
  vending: "objects/vending-machine/vending.png",
  oopGift: "objects/winter-gift/oop-gift.png",
  catEmotions: "characters/cat/cat-emotions.png",
  dogEmotions: "characters/dog/dog-emotions.png",
  hedgehogEmotions: "characters/hedgehog/hedgehog-emotions.png",
  pigletEmotions: "characters/piglet/piglet-emotions.png",
} as const;
export type ArtId = keyof typeof artFiles;
const images = new Map<ArtId, HTMLImageElement>();
export const artUrl = (id: ArtId) =>
  `${import.meta.env.BASE_URL}art/${artFiles[id]}`;
export function artImage(id: ArtId) {
  return images.get(id);
}

const pendingImages = new Map<ArtId, Promise<void>>();
export function loadArt(ids: readonly ArtId[]): Promise<void> {
  return Promise.all(ids.map(loadImage)).then(() => undefined);
}
function loadImage(id: ArtId): Promise<void> {
  if (images.has(id)) return Promise.resolve();
  const pending = pendingImages.get(id);
  if (pending) return pending;
  const task = new Promise<void>((resolve, reject) => {
    const image = new Image();
    const timer = setTimeout(() => finish(false), 60000);
    function finish(success: boolean) {
      clearTimeout(timer);
      image.onload = null;
      image.onerror = null;
      if (success) {
        images.set(id, image);
        resolve();
      } else {
        reject(new Error(`Не удалось загрузить рисунок: ${artFiles[id]}. Попробуй ещё раз.`));
      }
    }
    image.onload = () => finish(true);
    image.onerror = () => finish(false);
    image.src = artUrl(id);
  });
  pendingImages.set(id, task);
  void task.then(() => pendingImages.delete(id), () => pendingImages.delete(id));
  return task;
}
export type Crop = [number, number, number, number];
interface ActorSheet {
  id: ArtId;
  idle: Crop;
  walk: Crop[];
  rest?: Crop;
  play?: Crop;
  height: number;
}
export const actorSheets: Record<Character, ActorSheet> = {
  Кошка: {
    id: "cat",
    idle: [440, 75, 170, 250],
    walk: [
      [400, 410, 220, 150],
      [625, 410, 190, 150],
      [825, 410, 195, 150],
      [1020, 410, 220, 150],
    ],
    rest: [695, 1048, 225, 172],
    play: [260, 943, 230, 282],
    height: 27,
  },
  Собачка: {
    id: "dog",
    idle: [398, 85, 195, 242],
    walk: [
      [375, 350, 215, 180],
      [590, 350, 210, 180],
      [800, 350, 215, 180],
      [1015, 350, 230, 180],
    ],
    rest: [340, 1075, 260, 150],
    play: [735, 755, 220, 250],
    height: 28,
  },
  Ёжик: {
    id: "hedgehog",
    idle: [410, 85, 195, 200],
    walk: [
      [385, 330, 210, 180],
      [600, 330, 220, 180],
      [820, 330, 200, 180],
      [1020, 330, 225, 180],
    ],
    rest: [340, 1030, 245, 200],
    play: [510, 755, 215, 210],
    height: 24,
  },
  Поросёнок: {
    id: "piglet",
    idle: [415, 85, 195, 217],
    walk: [
      [395, 345, 210, 170],
      [610, 345, 205, 170],
      [820, 345, 205, 170],
      [1030, 345, 215, 170],
    ],
    rest: [25, 1060, 270, 160],
    play: [510, 740, 215, 230],
    height: 26,
  },
  Даня: {
    id: "danya",
    idle: [355, 45, 165, 280],
    walk: [
      [350, 350, 205, 287],
      [570, 350, 200, 287],
      [780, 350, 225, 287],
      [1010, 350, 225, 287],
    ],
    height: 42,
  },
  Дима: {
    id: "dima",
    idle: [370, 20, 180, 310],
    walk: [
      [385, 345, 225, 280],
      [620, 345, 225, 280],
      [860, 345, 215, 280],
      [1090, 345, 220, 280],
    ],
    height: 42,
  },
  Настя: {
    id: "nastya",
    idle: [350, 20, 158, 290],
    walk: [
      [355, 325, 200, 280],
      [560, 325, 210, 280],
      [780, 325, 220, 280],
      [1010, 325, 230, 280],
    ],
    height: 42,
  },
};
export function actorFrame(who: Character, step = -1, pose = "idle"): Crop {
  const sheet = actorSheets[who];
  if (pose === "rest" && sheet.rest) return sheet.rest;
  if (pose === "play" && sheet.play) return sheet.play;
  return step >= 0 ? sheet.walk[step % sheet.walk.length] : sheet.idle;
}
export function actorSize(
  who: Character,
  scale: number,
  step = -1,
  pose = "idle",
) {
  const crop = actorFrame(who, step, pose),
    height = Math.round((actorSheets[who].height * scale) / 0.85);
  return { height, width: Math.round((crop[2] / crop[3]) * height) };
}
export function drawActorArt(
  ctx: CanvasRenderingContext2D,
  who: Character,
  x: number,
  y: number,
  scale: number,
  step = -1,
  pose = "idle",
): boolean {
  const sheet = actorSheets[who],
    image = images.get(sheet.id);
  if (!image) return false;
  const crop = actorFrame(who, step, pose),
    { height, width } = actorSize(who, scale, step, pose);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    image,
    ...crop,
    Math.round(x - width / 2),
    Math.round(y - height),
    width,
    height,
  );
  return true;
}
export function drawCreatureArt(
  ctx: CanvasRenderingContext2D,
  kind: "bee" | "byrdych",
  x: number,
  y: number,
  scale: number,
): boolean {
  const image = images.get(kind);
  if (!image) return false;
  const crop: Crop =
    kind === "bee" ? [640, 50, 270, 205] : [290, 155, 935, 710];
  const width = Math.max(9, Math.round((kind === "bee" ? 76 : 82) * scale)),
    height = Math.max(7, Math.round((width * crop[3]) / crop[2]));
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    image,
    ...crop,
    Math.round(x - width / 2),
    Math.round(y - height),
    width,
    height,
  );
  return true;
}
export function drawMeadowArt(ctx: CanvasRenderingContext2D, season: Season) {
  const image = images.get(season);
  if (!image) return false;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, 0, 0, 480, 480);
  return true;
}

export const emotionArt: Record<import("../domain/game").PetKind, ArtId> = {
  "Кошка": "catEmotions", "Собачка": "dogEmotions",
  "Ёжик": "hedgehogEmotions", "Поросёнок": "pigletEmotions",
};
export function drawEmotion(ctx: CanvasRenderingContext2D, pet: import("../domain/game").PetKind, index: number, x: number, y: number, size: number) {
  const image = artImage(emotionArt[pet]);
  if (!image) return false;
  const w = image.width / 3, h = image.height / 2;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, (index % 3) * w, Math.floor(index / 3) * h, w, h, x - size / 2, y - size, size, size);
  return true;
}
