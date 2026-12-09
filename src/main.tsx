import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  buy,
  openOopGift,
  care,
  createGame,
  eat,
  foods,
  itemNames,
  pets,
  pickFruit,
  places,
  questProgress,
  seasons,
  sendMail,
  talk,
  type Catalog,
  type NpcId,
  type GameState,
  type Item,
  type PetKind,
  type Season,
} from "./game";
import { loadCatalog, readSave, writeSave } from "./storage";
import { Avatar, Scene, type Interaction } from "./Scene";
import { GameIcon } from "./GameIcon";
import {
  VendingMenu,
  MailMenu,
  Dialogue,
  OopCertificate,
} from "./InteractionPanel";
import { loadArt } from "./art";
import { GameDialog } from "./GameDialog";
import "./style.css";

type Panel =
  | "world"
  | "select"
  | "dialogue"
  | "bag"
  | "tasks"
  | "shop"
  | "post"
  | "help"
  | "gift";
function App() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [state, setState] = useState<GameState | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [unsaved, setUnsaved] = useState(false);
  const [panel, setPanel] = useState<Panel>("select");
  const [message, setMessage] = useState("");
  const [speaker, setSpeaker] = useState<NpcId | null>(null);
  const [toast, setToast] = useState("");
  const [pet, setPet] = useState<PetKind>("Кошка");
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [reaction, setReaction] = useState("");
  const pending = useRef(false);

  async function load() {
    if (pending.current) return;
    pending.current = true;
    setLoading(true);
    setLoadError("");
    try {
      const data = await loadCatalog();
      await loadArt();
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
  useEffect(() => {
    if (!reaction) return;
    const timer = setTimeout(() => setReaction(""), 1200);
    return () => clearTimeout(timer);
  }, [reaction]);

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
      update((next) => openOopGift(next));
      setPanel("gift");
      return;
    }
    setSpeaker(id);
    update((next) => talk(next, catalog, id), true);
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

  return (
    <main className="desktop">
      <section className="device" aria-label="Животные на лужайке">
        <div className="device-top">
          <span className="device-name">ЛУЖАЙКА</span>
          <span className="device-light" />
        </div>
        <div className="screen">
          {loading ? (
            <div className="load-screen" role="status">
              Загружаем поляну…
            </div>
          ) : loadError ? (
            <div className="load-screen">
              <h1>Поляна не загрузилась</h1>
              <p role="alert">{loadError}</p>
              <button
                className="primary"
                onClick={() => {
                  const url = new URL(location.href);
                  url.searchParams.delete("fail");
                  history.replaceState(null, "", url);
                  void load();
                }}
              >
                Повторить
              </button>
            </div>
          ) : saveError ? (
            <div className="load-screen">
              <h1>Сохранение повреждено</h1>
              <p role="alert">{saveError}</p>
              <button
                className="primary"
                onClick={() => {
                  setSaveError("");
                  setPanel("select");
                }}
              >
                Начать новую игру
              </button>
            </div>
          ) : panel === "select" ? (
            <form
              className="selection"
              onSubmit={(event) => {
                event.preventDefault();
                start();
              }}
            >
              <div className="selection-content">
                <p className="edition">Животные на лужайке</p>
                <h1>Кем играем?</h1>
                <div className="characters">
                  {pets.map((who) => (
                    <button
                      type="button"
                      key={who}
                      className={
                        pet === who ? "character selected" : "character"
                      }
                      onClick={() => setPet(who)}
                    >
                      <Avatar who={who} />
                      <span>{who}</span>
                    </button>
                  ))}
                </div>
                <label htmlFor="pet-name">Кличка</label>
                <input
                  id="pet-name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setNameError("");
                  }}
                  maxLength={24}
                  placeholder="Как тебя зовут?"
                />
                <p className="form-error" role="alert">
                  {nameError}
                </p>
                <button className="primary start" type="submit">
                  На поляну
                </button>
                {state && (
                  <button type="button" className="text-button" onClick={close}>
                    Продолжить игру
                  </button>
                )}
              </div>
            </form>
          ) : (
            state &&
            catalog && (
              <>
                <header className="hud">
                  <span className="location">{places[state.place]}</span>
                  <div className="hud-right">
                    <span aria-label={`Крышки: ${state.caps}`}>
                      <GameIcon kind="cap" />
                      {state.caps}
                    </span>
                    <select
                      aria-label="Сезон"
                      value={state.season}
                      onChange={(event) =>
                        update((next) => {
                          next.season = event.target.value as Season;
                          return "";
                        })
                      }
                    >
                      {(Object.keys(seasons) as Season[]).map((season) => (
                        <option key={season} value={season}>
                          {seasons[season]}
                        </option>
                      ))}
                    </select>
                  </div>
                </header>
                <Scene
                  state={state}
                  paused={panel !== "world"}
                  reaction={reaction}
                  onInteract={interact}
                  onPick={(index) => update((next) => pickFruit(next, index))}
                  onHint={setToast}
                />
                {toast && panel === "world" && (
                  <div className="toast" role="status">
                    {toast}
                  </div>
                )}
                {unsaved && (
                  <div className="save-warning" role="alert">
                    Прогресс не сохранится: запись в браузере недоступна.
                  </div>
                )}
                <div className="care-bar">
                  <span className="pet-name">
                    <b>{state.name}</b>
                    <small>{state.pet}</small>
                  </span>
                  {(["feed", "play", "rest"] as const).map((action, index) => (
                    <button
                      key={action}
                      disabled={panel !== "world"}
                      onClick={() => {
                        if (update((next) => care(next, action)))
                          setReaction(action);
                      }}
                    >
                      <GameIcon
                        kind={(["apple", "play", "rest"] as const)[index]}
                      />
                      {["Перекус", "Играть", "Отдых"][index]}
                    </button>
                  ))}
                </div>
                {panel !== "world" && (
                  <GameDialog
                    panel={panel}
                    onClose={close}
                    title={
                      {
                        dialogue: "Разговор",
                        bag: "Портфель",
                        tasks: "Дела",
                        shop: "Автомат «Топтыжка»",
                        post: "Почта",
                        help: "Управление",
                        gift: "Подарок под ёлкой",
                        select: "",
                        world: "",
                      }[panel]
                    }
                  >
                    {panel === "help" && (
                      <div className="key-guide">
                        <p>Щёлкни по земле — питомец пойдёт туда сам.</p>
                        <p>
                          <kbd>W A S D</kbd> или стрелки — идти вручную
                        </p>
                        <p>
                          <kbd>E</kbd> — говорить и пользоваться предметами
                        </p>
                        <p>
                          <kbd>Esc</kbd> — закрыть окно
                        </p>
                        <p>
                          <kbd>B</kbd> — портфель · <kbd>J</kbd> — дела
                        </p>
                        <button
                          className="text-button"
                          onClick={() => setPanel("select")}
                        >
                          Начать новую игру
                        </button>
                      </div>
                    )}
                    {panel === "gift" && <OopCertificate />}
                    {panel === "dialogue" && (
                      <>
                        <Dialogue message={message} speaker={speaker} />
                        <button
                          className="primary dialogue-done"
                          onClick={close}
                        >
                          Дальше
                        </button>
                      </>
                    )}
                    {panel === "bag" && (
                      <div className="goods">
                        {bagItems.length === 0 && (
                          <div className="empty-bag">
                            <GameIcon kind="bag" />
                            <p>В портфеле пока пусто</p>
                          </div>
                        )}
                        {bagItems.map((id) => (
                          <div className="goods-row" key={id}>
                            <GameIcon kind={id} />
                            <span>
                              <b>{itemNames[id]}</b>
                              <small>
                                {id === "chatgpt_plus"
                                  ? "Игровая подписка · активна"
                                  : `× ${state.inventory[id]}`}
                              </small>
                            </span>
                            {(id === "apple" || id === "carrot") && (
                              <button
                                onClick={() => update((next) => eat(next, id))}
                              >
                                Съесть
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    {panel === "tasks" && (
                      <div className="notebook">
                        {activeQuests.length === 0 ? (
                          <p className="empty-bag">Пока никаких дел.</p>
                        ) : (
                          activeQuests.map((quest) => (
                            <article
                              key={quest.id}
                              className={
                                state.quests[quest.id] === "completed"
                                  ? "quest-complete"
                                  : ""
                              }
                            >
                              <h3>
                                {quest.title}
                                <span>
                                  {state.quests[quest.id] === "completed"
                                    ? "Готово"
                                    : `${quest.reward} крышки`}
                                </span>
                              </h3>
                              <p>{questProgress(state, quest.id)}</p>
                            </article>
                          ))
                        )}
                      </div>
                    )}
                    {panel === "shop" && (
                      <VendingMenu
                        state={state}
                        onBuy={(id) => update((next) => buy(next, id))}
                      />
                    )}
                    {panel === "post" && (
                      <MailMenu
                        state={state}
                        catalog={catalog}
                        onSend={(id) =>
                          update((next) => sendMail(next, catalog, id))
                        }
                      />
                    )}
                    {toast && (
                      <p className="modal-message" role="status">
                        {toast}
                      </p>
                    )}
                  </GameDialog>
                )}
              </>
            )
          )}
        </div>
        <footer>
          {state &&
          panel !== "select" &&
          !loading &&
          !loadError &&
          !saveError ? (
            <>
              <div className="controls">
                <button
                  aria-pressed={panel === "bag"}
                  onClick={() => {
                    setPanel(panel === "bag" ? "world" : "bag");
                    setToast("");
                  }}
                >
                  <GameIcon kind="bag" />
                  Портфель
                  {bagItems.length > 0 && (
                    <span className="dock-count">
                      {bagItems.reduce(
                        (total, id) => total + state.inventory[id],
                        0,
                      )}
                    </span>
                  )}
                </button>
                <button
                  aria-pressed={panel === "tasks"}
                  onClick={() => {
                    setPanel(panel === "tasks" ? "world" : "tasks");
                    setToast("");
                  }}
                >
                  <GameIcon kind="tasks" />
                  Дела
                  {activeQuests.some(
                    (q) => state.quests[q.id] === "active",
                  ) && (
                    <span className="dock-count">
                      {
                        activeQuests.filter(
                          (q) => state.quests[q.id] === "active",
                        ).length
                      }
                    </span>
                  )}
                </button>
              </div>
              <button className="help-button" onClick={() => setPanel("help")}>
                Меню
              </button>
            </>
          ) : (
            <div className="control-caption"></div>
          )}
        </footer>
      </section>
    </main>
  );
}
createRoot(document.getElementById("app")!).render(<App />);
