import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  buy,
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
  type GameState,
  type Item,
  type PetKind,
  type Season,
} from "./game";
import { loadCatalog, readSave, writeSave } from "./storage";
import { Avatar, Scene, type Interaction } from "./Scene";
import { GameIcon } from "./GameIcon";
import "./style.css";

type Panel =
  "world" | "select" | "dialogue" | "bag" | "tasks" | "shop" | "post" | "help";
function App() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [state, setState] = useState<GameState | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [unsaved, setUnsaved] = useState(false);
  const [panel, setPanel] = useState<Panel>("select");
  const [message, setMessage] = useState("");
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
    if (!state) return;
    const next = structuredClone(state);
    const text = action(next);
    setState(next);
    setUnsaved(!writeSave(next));
    if (dialogue) {
      setMessage(text);
      setPanel("dialogue");
    } else setToast(text);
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
                  <div className="meters">
                    {[
                      { label: "Сытость", value: state.hunger },
                      { label: "Радость", value: state.joy },
                      { label: "Энергия", value: state.energy },
                    ].map((stat) => (
                      <span
                        className="status-meter"
                        key={stat.label}
                        title={stat.label + ": " + stat.value}
                      >
                        <span>
                          {stat.label} {stat.value}
                        </span>
                        <meter
                          min="0"
                          max="100"
                          value={stat.value}
                          aria-label={stat.label}
                        >
                          {stat.value}
                        </meter>
                      </span>
                    ))}
                  </div>
                  <div className="hud-right">
                    <span aria-label={`Монеты: ${state.coins}`}>
                      <GameIcon kind="coin" />
                      {state.coins}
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
                {toast && (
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
                  <span className="pet-name">{state.name}</span>
                  {(["feed", "play", "rest"] as const).map((action, index) => (
                    <button
                      key={action}
                      disabled={panel !== "world"}
                      onClick={() => {
                        update((next) => care(next, action));
                        setReaction(action);
                      }}
                    >
                      {["Перекус", "Играть", "Отдых"][index]}
                    </button>
                  ))}
                </div>
                {panel !== "world" && (
                  <div className="overlay">
                    <section className={`modal panel-${panel}`}>
                      <header>
                        <h2>
                          {
                            {
                              dialogue: "Разговор",
                              bag: "Портфель",
                              tasks: "Дела",
                              shop: "Автомат с едой",
                              post: "Почта",
                              help: "Управление",
                              select: "",
                              world: "",
                            }[panel]
                          }
                        </h2>
                        <button
                          className="close"
                          aria-label="Закрыть"
                          onClick={close}
                        >
                          ×
                        </button>
                      </header>
                      {panel === "help" && (
                        <div className="key-guide">
                          <p>
                            <kbd>W A S D</kbd> или стрелки — идти
                          </p>
                          <p>
                            <kbd>E</kbd> — говорить и пользоваться предметами
                          </p>
                          <p>
                            <kbd>Esc</kbd> — закрыть окно
                          </p>
                          <p>Мандарины собираются нажатием.</p>
                        </div>
                      )}
                      {panel === "dialogue" && (
                        <>
                          <p className="npc-dialogue">{message}</p>
                          <button className="primary" onClick={close}>
                            Ладно
                          </button>
                        </>
                      )}
                      {panel === "bag" && (
                        <div className="goods">
                          {bagItems.length === 0 && (
                            <p className="empty-bag">Пусто.</p>
                          )}
                          {bagItems.map((id) => (
                            <div className="goods-row" key={id}>
                              <GameIcon kind={id} />
                              <span>
                                <b>{itemNames[id]}</b>
                                <small>× {state.inventory[id]}</small>
                              </span>
                              {(id === "apple" || id === "carrot") && (
                                <button
                                  onClick={() =>
                                    update((next) => eat(next, id))
                                  }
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
                            <p>Пока никаких дел.</p>
                          ) : (
                            activeQuests.map((quest) => (
                              <article key={quest.id}>
                                <h3>
                                  {quest.title}
                                  <span>{quest.reward} мон.</span>
                                </h3>
                                <p>{questProgress(state, quest.id)}</p>
                              </article>
                            ))
                          )}
                        </div>
                      )}
                      {panel === "shop" && (
                        <div className="goods">
                          {foods.map((food) => (
                            <div className="goods-row" key={food.id}>
                              <GameIcon kind={food.id} />
                              <span>
                                <b>{food.name}</b>
                                <small>Сытость +{food.satiety}</small>
                              </span>
                              <button
                                onClick={() =>
                                  update((next) => buy(next, food.id))
                                }
                              >
                                {food.price}
                                <GameIcon kind="coin" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      {panel === "post" && (
                        <>
                          <p className="modal-info">Кому посылка?</p>
                          <div className="recipients">
                            {catalog.npcs.map((npc) => (
                              <button
                                key={npc.id}
                                onClick={() =>
                                  update((next) =>
                                    sendMail(next, catalog, npc.id),
                                  )
                                }
                              >
                                {npc.name}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                      {toast && (
                        <p className="modal-message" role="status">
                          {toast}
                        </p>
                      )}
                    </section>
                  </div>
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
                  onClick={() => {
                    setPanel("bag");
                    setToast("");
                  }}
                >
                  Портфель
                </button>
                <button
                  onClick={() => {
                    setPanel("tasks");
                    setToast("");
                  }}
                >
                  Дела
                </button>
                <button onClick={() => setPanel("select")}>Новая игра</button>
              </div>
              <button className="help-button" onClick={() => setPanel("help")}>
                Управление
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
