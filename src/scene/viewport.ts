import { WORLD, type Point } from "./world";

export function cameraScale(width: number, height: number): number {
  return Math.max(Math.sqrt(width * height) / 240, width / WORLD.width, height / WORLD.height);
}

export function clampCamera(camera: Point, width: number, height: number): Point {
  const scale = cameraScale(width, height);
  const halfWidth = width / (2 * scale);
  const halfHeight = height / (2 * scale);
  return {
    x: Math.max(halfWidth, Math.min(WORLD.width - halfWidth, camera.x)),
    y: Math.max(halfHeight, Math.min(WORLD.height - halfHeight, camera.y)),
  };
}

export function cameraPointerToWorld(
  point: Point,
  box: { left: number; top: number; width: number; height: number },
  camera: Point,
): Point | null {
  if (!box.width || !box.height) return null;
  const scale = cameraScale(box.width, box.height);
  const x = camera.x + (point.x - box.left - box.width / 2) / scale;
  const y = camera.y + (point.y - box.top - box.height / 2) / scale;
  if (x < 0 || y < 0 || x > WORLD.width || y > WORLD.height) return null;
  return { x, y };
}
