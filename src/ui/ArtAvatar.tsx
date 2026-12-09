import { useEffect, useRef } from "react";
import type { Character } from "../domain/game";
import { actorSheets, actorFrame, artImage, drawCreatureArt } from "../render/art";
export function CreatureAvatar({ kind }: { kind: "bee" | "byrdych" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 96, 80);
    drawCreatureArt(ctx, kind, 48, 69, 1);
  }, [kind]);
  return (
    <canvas
      className="character-art"
      ref={ref}
      width="96"
      height="80"
      aria-hidden="true"
    />
  );
}
export function ArtAvatar({ who }: { who: Character }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d"),
      image = artImage(actorSheets[who].id);
    if (!ctx || !image) return;
    ctx.clearRect(0, 0, 64, 80);
    ctx.imageSmoothingEnabled = false;
    const crop = actorFrame(who),
      height = 68,
      width = Math.round((height * crop[2]) / crop[3]);
    ctx.drawImage(
      image,
      ...crop,
      Math.round((64 - width) / 2),
      6,
      width,
      height,
    );
  }, [who]);
  return (
    <canvas
      className="character-art"
      ref={canvas}
      width="64"
      height="80"
      aria-hidden="true"
    />
  );
}
