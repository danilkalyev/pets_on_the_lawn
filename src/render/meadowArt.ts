import type { MeadowKind } from "../domain/meadowItems";

export const meadowCrops: Record<MeadowKind, [number, number, number, number]> = {
  mushroom: [10, 245, 390, 390],
  stump: [405, 240, 490, 400],
  flowers: [900, 240, 370, 390],
  fir: [1685, 15, 480, 650],
};
