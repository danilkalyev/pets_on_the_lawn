import { buy, collectMeadowItem, eatMushroom, eat, itemNames, questProgress, sendMail, type Catalog, type GameState } from "../domain/game";
import { meadowItem } from "../domain/meadowItems";
import { GameIcon } from "../ui/GameIcon";
import { GameDialog } from "../ui/GameDialog";
import { VendingMenu, MailMenu, Dialogue, OopCertificate } from "../ui/InteractionPanel";
import type { useGame } from "./useGame";

export function GamePanels({ game, state, catalog }: { game: ReturnType<typeof useGame>; state: GameState; catalog: Catalog }) {
  const { panel, selectedItem, close, setPanel, setReaction, update, message, speaker, bagItems, activeQuests, toast } = game;
  const item = selectedItem ? meadowItem(selectedItem) : undefined;
  if (panel === "world") return null;
  return (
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
          meadowItem: item?.label ?? "Находка",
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
      {panel === "meadowItem" && item && (
        <div className="meadow-item-dialog">
          <GameIcon kind={item.kind} />
          <p>{({ mushroom: "Я гриб!", stump: "Я пенёк!", flowers: "Мы цветы!", fir: "Я ёлка!" } as const)[item.kind]}</p>
          <div className="meadow-item-actions">
            <button className="primary" onClick={() => {
              update((next) => collectMeadowItem(next, item.id));
              close();
            }}>
              Забрать в портфель
            </button>
            {item.kind === "mushroom" && (
              <button onClick={() => {
                if (update((next) => collectMeadowItem(next, item.id, true))) {
                  setPanel("world");
                  setReaction("feed");
                }
              }}>
                Съесть гриб
              </button>
            )}
          </div>
        </div>
      )}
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
              {id === "mushroom" && <button onClick={() => { if (update(eatMushroom)) { setPanel("world"); setReaction("feed"); } }}>Съесть</button>}
              {(id === "apple" || id === "carrot") && (
                <button
                  onClick={() => {
                    if (update((next) => eat(next, id))) { setPanel("world"); setReaction("feed"); }
                  }}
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
  );
}
