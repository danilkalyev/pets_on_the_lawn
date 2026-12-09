import { useEffect, useRef } from "react";
import { drawActorArt, drawEmotion } from "../render/art";
import type { PetKind } from "../domain/game";
export function SadPet({ pet, emotionVersion }: { pet: PetKind; emotionVersion: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 320, 320);
    if (!drawEmotion(ctx, pet, 5, 160, 300, 300)) drawActorArt(ctx, pet, 160, 300, 8.5);
  }, [pet, emotionVersion]);
  return <canvas ref={canvas} width={320} height={320} aria-label={`${pet} плачет`} />;
}
