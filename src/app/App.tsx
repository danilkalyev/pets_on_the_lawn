import { care, isGameOver, pets, pickFruit, places, seasons, type Season } from "../domain/game";
import { Avatar, Scene } from "../scene/Scene";
import { GameIcon } from "../ui/GameIcon";
import { useGame } from "./useGame";
import { SadPet } from "../ui/SadPet";
import { GamePanels } from "./GamePanels";

export function App() {
  const game = useGame();
  const { catalog, state, setState, loading, loadError, saveError, setSaveError, artLoading, artError, retryArt, emotionVersion,
    unsaved, panel, setPanel, toast, setToast,
    pet, setPet, name, setName, nameError, setNameError, reaction, setReaction,
    load, update, start, interact, close, bagItems, activeQuests } = game;
  const replaceScreenForArt = !state || panel === "select" || isGameOver(state);
  return (
    <main className="desktop">
      <section className="device" aria-label="Животные на лужайке">
        <div className="device-top">
          <span className="device-name">ЛУЖАЙКА</span>
          <span className="device-light" />
        </div>
        <div className="screen">
          {loading || (artLoading && replaceScreenForArt) ? (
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
          ) : artError && replaceScreenForArt ? (
            <div className="load-screen">
              <h1>Рисунки не загрузились</h1>
              <p role="alert">{artError}</p>
              <button className="primary" onClick={retryArt}>Повторить</button>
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
          ) : state && isGameOver(state) ? (
            <div className="load-screen game-over" role="alert">
              <SadPet pet={state.pet} emotionVersion={emotionVersion} />
              <h1>Ты совсем перестал следить за зверьком и он на тебя обиделся.</h1>
              <p>Давай начнём сначала и позаботимся о нём.</p>
              <button className="primary" onClick={() => { setState(null); setPanel("select"); setReaction(""); }}>Начать новую игру</button>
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
                  paused={panel !== "world" || artLoading || !!artError}
                  assetsReady={!artLoading && !artError}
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
                <details className="actions-menu">
                  <summary>Действия</summary>
                <div className="care-bar">
                  <span className="pet-name">
                    <b>{state.name}</b>
                    <small>{state.pet}</small>
                  </span>
                  {(["feed", "play", "rest"] as const).map((action, index) => (
                    <button
                      key={action}
                      aria-label={["Перекус", "Играть", "Отдых"][index]}
                      disabled={panel !== "world" || reaction === "rest"}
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
                </details>
                <GamePanels game={game} state={state} catalog={catalog} />
                {(artLoading || artError) && (
                  <div className="art-loading-overlay" role={artError ? "alert" : "status"}>
                    {artError ? <><p>{artError}</p><button className="primary" onClick={retryArt}>Повторить</button></> : "Загружаем рисунки…"}
                  </div>
                )}
              </>
            )
          )}
        </div>
        <footer>
          {state &&
          panel !== "select" &&
          !isGameOver(state) &&
          !loading &&
          !loadError &&
          !saveError ? (
            <>
              <details className="compact-menu"><summary>Меню</summary>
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
                Управление
              </button>
              </details>
            </>
          ) : (
            <div className="control-caption"></div>
          )}
        </footer>
      </section>
    </main>
  );
}
