type Kind =
  | "apple"
  | "carrot"
  | "mandarin"
  | "parcel"
  | "fish"
  | "meadow"
  | "garden"
  | "bag"
  | "tasks"
  | "friends"
  | "coin"
  | "heart"
  | "play"
  | "rest";
type Pixel = [string, number, number, number, number];

export function GameIcon({ kind }: { kind: Kind }) {
  const pixels: Pixel[] = [];
  const r = (c: string, x: number, y: number, w: number, h: number) =>
    pixels.push([c, x, y, w, h]);
  const ink = "#514d4d",
    cream = "#ead3a1",
    red = "#b95751",
    green = "#537e68";
  if (kind === "coin") {
    r("#ad7e3e", 4, 3, 16, 18);
    r("#e6bb65", 3, 5, 18, 14);
    r("#f4d28a", 6, 5, 12, 2);
    r("#ad7e3e", 11, 8, 2, 9);
    r("#ad7e3e", 9, 10, 6, 2);
  } else if (kind === "heart") {
    r("#a54e54", 3, 5, 7, 9);
    r("#a54e54", 14, 5, 7, 9);
    r("#d58380", 5, 4, 5, 5);
    r("#d58380", 14, 4, 5, 5);
    r("#be646b", 6, 9, 12, 8);
    r("#be646b", 9, 16, 6, 4);
    r("#be646b", 11, 20, 2, 2);
  } else if (kind === "apple") {
    r("#a3554e", 5, 8, 15, 12);
    r("#c76d56", 4, 9, 16, 9);
    r("#e39a71", 7, 9, 4, 4);
    r("#73905e", 12, 3, 5, 4);
  } else if (kind === "carrot") {
    r("#d3924b", 7, 8, 10, 5);
    r("#c88142", 8, 13, 7, 5);
    r("#c88142", 9, 18, 4, 3);
    r("#66885b", 10, 3, 3, 5);
    r("#66885b", 15, 4, 3, 5);
  } else if (kind === "play") {
    r(ink, 5, 5, 14, 14);
    r("#e2d7ad", 4, 8, 16, 8);
    r("#e2d7ad", 8, 4, 8, 16);
    r("#8f9b85", 9, 8, 6, 6);
  } else if (kind === "rest") {
    r("#b9c9b8", 8, 3, 7, 3);
    r("#b9c9b8", 5, 6, 5, 12);
    r("#b9c9b8", 8, 18, 11, 3);
    r("#b9c9b8", 15, 15, 5, 3);
  } else if (kind === "fish") {
    r("#698b87", 4, 8, 13, 9);
    r("#91b1a3", 5, 9, 10, 3);
    r("#4b706e", 17, 6, 5, 12);
    r("#293d40", 5, 10, 2, 2);
    r("#c1d3b6", 8, 14, 7, 2);
  } else if (kind === "parcel") {
    r(ink, 3, 8, 18, 14);
    r(red, 4, 9, 16, 12);
    r(cream, 10, 8, 4, 14);
    r(cream, 3, 12, 18, 3);
    r("#e9c987", 7, 4, 4, 4);
    r("#e9c987", 14, 4, 4, 4);
  } else if (kind === "mandarin") {
    r("#be682f", 5, 7, 15, 14);
    r("#eb9c41", 4, 8, 16, 11);
    r("#f8c369", 6, 8, 6, 3);
    r(green, 12, 3, 6, 4);
  } else if (kind === "bag") {
    r(ink, 7, 2, 10, 5);
    r("#c6ac76", 8, 3, 8, 3);
    r(ink, 4, 7, 16, 16);
    r("#bda26f", 5, 6, 14, 15);
    r("#dac28c", 6, 7, 12, 5);
    r("#8e7554", 7, 13, 10, 7);
    r("#e5d7af", 11, 12, 2, 4);
  } else if (kind === "tasks") {
    r(ink, 5, 3, 15, 19);
    r("#e4d7b4", 4, 2, 14, 18);
    r("#ad9b77", 8, 6, 7, 1);
    r("#ad9b77", 8, 10, 7, 1);
    r("#ad9b77", 8, 14, 5, 1);
    r("#8c7560", 3, 2, 2, 18);
  } else if (kind === "friends") {
    r(ink, 7, 4, 10, 11);
    r("#cfa184", 8, 5, 8, 8);
    r("#7d9d89", 5, 15, 14, 7);
    r("#655246", 7, 4, 10, 3);
    r("#eee2be", 10, 15, 4, 6);
  } else if (kind === "garden") {
    r("#745a47", 11, 13, 3, 10);
    r(green, 5, 4, 14, 13);
    r("#79a276", 7, 2, 10, 7);
    r("#ebaa4d", 7, 7, 3, 3);
    r("#ebaa4d", 14, 11, 3, 3);
  } else if (kind === "meadow") {
    r("#745d49", 11, 18, 3, 5);
    r(green, 3, 16, 18, 4);
    r(green, 6, 10, 12, 7);
    r("#6b957b", 9, 3, 6, 9);
    r("#e4efdf", 8, 11, 7, 2);
    r("#e4efdf", 5, 17, 14, 2);
  } else {
    r("#735b4c", 3, 8, 18, 15);
    r("#859178", 4, 9, 16, 12);
    r("#e1e4ce", 2, 5, 20, 4);
    r("#cfb78a", 6, 12, 4, 5);
    r("#cfb78a", 15, 12, 4, 5);
    r("#615446", 10, 15, 4, 8);
  }
  return (
    <svg
      className="game-icon"
      viewBox="0 0 24 24"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {pixels.map(([fill, x, y, width, height], i) => (
        <rect key={i} {...{ fill, x, y, width, height }} />
      ))}
    </svg>
  );
}
