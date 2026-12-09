import { FRAME, WORLD, type Point } from "./world";

// The whole square map is always visible. Only CSS scales the finished screen.
export function pointerToWorld(
  point: Point,
  box: { left: number; top: number; width: number; height: number },
): Point | null {
  if (!box.width || !box.height) return null;
  const scale = Math.min(box.width / FRAME.width, box.height / FRAME.height);
  const x =
    (point.x - box.left - (box.width - FRAME.width * scale) / 2) / scale;
  const y =
    (point.y - box.top - (box.height - FRAME.height * scale) / 2) / scale;
  if (x < 0 || y < 0 || x > FRAME.width || y > FRAME.height) return null;
  return {
    x: (x * WORLD.width) / FRAME.width,
    y: (y * WORLD.height) / FRAME.height,
  };
}
