import { useEffect, useRef, useState } from "react";
import { ageNeeds, isGameOver, petNeed, needMessages, openOopGift, createGame, itemNames, talk, type Catalog, type NpcId, type GameState, type Item, type PetKind } from "../domain/game";
import { loadCatalog, readSave, writeSave } from "../data/storage";
import { artImage, loadArt } from "../render/art";
import { optionalEmotion, requiredArt } from "../render/requiredArt";
import { meadowItem, type MeadowItemId } from "../domain/meadowItems";
import type { Interaction } from "../scene/Scene";
type Panel =
  | "world"
  | "select"
  | "dialogue"
  | "bag"
  | "tasks"
  | "shop"
  | "post"
  | "help"
  | "gift"
  | "meadowItem";
export function useGame() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [state, setState] = useState<GameState | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [unsaved, setUnsaved] = useState(false);
  const [panel, setPanel] = useState<Panel>("select");
  const [message, setMessage] = useState("");
  const [selectedItem, setSelectedItem] = useState<MeadowItemId | null>(null);
  const [speaker, setSpeaker] = useState<NpcId | null>(null);
  const [toast, setToast] = useState("");
  const [pet, setPet] = useState<PetKind>("Кошка");
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [reaction, setReaction] = useState("");
  const visits = useRef<Partial<Record<NpcId, number>>>({});
  const pending = useRef(false);
  const activeSeconds = useRef(0);

  async function load() {
    if (pending.current) return;
    pending.current = true;
    setLoading(true);
    setLoadError("");
    try {
      const data = await loadCatalog();
      setCatalog(data);
      try {
        const saved = readSave();
        setState(saved);
        setPanel(saved ? "world" : "select");
        setSaveError("");
      } catch {
        setSaveError("Сохранение не открылось. Оно осталось в браузере.");
      }
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Не удалось загрузить игру.",
      );
    } finally {
      pending.current = false;
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (state && isGameOver(state)) return;
      if (event.key === "Escape" && state) {
        setPanel("world");
        setMessage("");
        setToast("");
      } else if (
        event.target instanceof Element &&
        event.target.closest("input,select,textarea")
      ) {
        return;
      } else if (
        state &&
        !event.repeat &&
        ["KeyB", "KeyJ"].includes(event.code)
      ) {
        event.preventDefault();
        const next = event.code === "KeyB" ? "bag" : "tasks";
        setPanel((current) => (current === next ? "world" : next));
        setToast("");
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [state]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);
  const [artFailure, setArtFailure] = useState<{ key: string; message: string } | null>(null);
  const [artAttempt, setArtAttempt] = useState(0);
  const artIds = requiredArt(state, panel === "select");
  const artKey = artIds.join(",");
  const artReady = artIds.every((id) => !!artImage(id));
  const artError = artFailure?.key === artKey ? artFailure.message : "";
  useEffect(() => {
    if (loading || loadError || saveError || artReady) return;
    let active = true;
    setArtFailure(null);
    void loadArt(artIds).then(() => {
      if (active) setArtAttempt((value) => value + 1);
    }).catch((error: unknown) => {
      if (active) setArtFailure({ key: artKey, message: error instanceof Error ? error.message : "Не удалось загрузить рисунки." });
    });
    return () => { active = false; };
  }, [loading, loadError, saveError, artKey, artReady, artAttempt]);
  const artLoading = !loading && !loadError && !saveError && !artError && !artReady;
  function retryArt() { setArtFailure(null); setArtAttempt((value) => value + 1); }

  const [emotionVersion, setEmotionVersion] = useState(0);
  const emotionId = optionalEmotion(state, panel === "select", reaction);
  useEffect(() => {
    if (loading || loadError || saveError || !emotionId || artImage(emotionId)) return;
    let active = true;
    void loadArt([emotionId]).then(() => {
      if (active) setEmotionVersion((value) => value + 1);
    }).catch(() => {
      // Обычный спрайт остаётся доступным, если эмоция не загрузилась.
    });
    return () => { active = false; };
  }, [loading, loadError, saveError, emotionId]);

  useEffect(() => {
    if (!reaction || !artReady) return;
    const timer = setTimeout(() => setReaction(""), reaction === "rest" ? 7000 : 2400);
    return () => clearTimeout(timer);
  }, [reaction, artReady]);

  useEffect(() => {
    if (!state || panel !== "world" || reaction === "rest" || !artReady || isGameOver(state)) return;
    const timer = setInterval(() => {
      activeSeconds.current += 1;
      if (activeSeconds.current < 60) return;
      activeSeconds.current = 0;
      setState((previous) => {
        if (!previous || isGameOver(previous)) return previous;
        const next = structuredClone(previous);
        ageNeeds(next);
        setUnsaved(!writeSave(next));
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [Boolean(state), panel, reaction, artReady]);

  function update(action: (next: GameState) => string, dialogue = false) {
    if (!state) return false;
    const next = structuredClone(state);
    const text = action(next);
    const changed = JSON.stringify(next) !== JSON.stringify(state);
    if (changed) {
      setState(next);
      setUnsaved(!writeSave(next));
    }
    if (dialogue) {
      setMessage(text);
      setPanel("dialogue");
    } else setToast(text);
    return changed;
  }
  function start() {
    if (state && !confirm("Начать заново? Текущее сохранение будет заменено."))
      return;
    try {
      const next = createGame(pet, name);
      activeSeconds.current = 0;
      visits.current = {};
      setState(next);
      setUnsaved(!writeSave(next));
      setPanel("world");
      setSaveError("");
      setNameError("");
    } catch (error) {
      setNameError(error instanceof Error ? error.message : "Проверь кличку.");
    }
  }
  function interact(id: Interaction) {
    if (!state || !catalog) return;
    if (id === "garden" || id === "exit") {
      update((next) => {
        next.place = id === "garden" ? "garden" : "meadow";
        return "";
      });
      return;
    }
    const item = meadowItem(id);
    if (item) {
      if (state.place !== "meadow" || state.collectedMeadow.includes(item.id)) return;
      setSelectedItem(item.id);
      setToast("");
      setPanel("meadowItem");
      return;
    }
    if (id === "vending") {
      setPanel("shop");
      setToast("");
      return;
    }
    if (id === "mailbox") {
      setPanel("post");
      setToast("");
      return;
    }
    if (id === "oopGift") {
      if (state.season !== "winter") return;
      update((next) => openOopGift(next));
      setPanel("gift");
      return;
    }
    const need = petNeed(state);
    if (need) { setToast(needMessages[need]); return; }
    const npcId = id as NpcId;
    setSpeaker(npcId);
    const visit = visits.current[npcId] ?? 0;
    visits.current[npcId] = visit + 1;
    update((next) => talk(next, catalog, npcId, visit), true);
  }
  function close() {
    setPanel("world");
    setToast("");
  }
  const bagItems = state
    ? (Object.keys(itemNames) as Item[]).filter((id) => state.inventory[id] > 0)
    : [];
  const activeQuests =
    catalog && state
      ? catalog.quests.filter((quest) => state.quests[quest.id] !== "available")
      : [];

  return { catalog, state, setState, loading, loadError, saveError, setSaveError, artLoading, artError, retryArt, emotionVersion,
    unsaved, panel, setPanel, message, selectedItem, speaker, toast, setToast,
    pet, setPet, name, setName, nameError, setNameError, reaction, setReaction,
    load, update, start, interact, close, bagItems, activeQuests };
}
