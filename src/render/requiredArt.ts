import { isGameOver, petNeed, type GameState } from "../domain/game";
import { actorSheets, emotionArt, type ArtId } from "./art";

const selectionArt: ArtId[] = ["cat", "dog", "hedgehog", "piglet"];
const gardenBackground: Record<GameState["season"], ArtId> = {
  spring: "gardenSpring", summer: "gardenSummer", autumn: "gardenAutumn", winter: "gardenWinter",
};

export function requiredArt(state: GameState | null, selection: boolean): ArtId[] {
  if (state && isGameOver(state)) return [actorSheets[state.pet].id];
  if (!state || selection) return selectionArt;
  const ids: ArtId[] = [actorSheets[state.pet].id];
  if (state.place === "meadow") {
    ids.push(state.season, "dima", "danya", "nastya", "bee", "byrdych", "meadowObjects");
    if (state.season === "winter") ids.push("oopGift");
  } else {
    ids.push(gardenBackground[state.season], "danya");
    if (state.season === "spring") ids.push("treeSpring");
    else if (state.season === "summer") ids.push("treeSummer");
    else ids.push("tree", "harvestedTree");
  }
  return ids;
}

export function optionalEmotion(state: GameState | null, selection: boolean, reaction: string): ArtId | null {
  if (!state || (selection && !isGameOver(state))) return null;
  if (isGameOver(state) || petNeed(state) || reaction === "feed" || reaction === "play") {
    return emotionArt[state.pet];
  }
  return null;
}
