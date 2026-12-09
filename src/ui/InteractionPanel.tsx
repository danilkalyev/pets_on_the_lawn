import { useEffect, useRef, useState } from "react";
import type { Catalog, GameState, NpcId } from "../domain/game";
import { foods, PLUS_PRICE, type ProductId } from "../domain/game";
import { GameIcon } from "./GameIcon";
import { Avatar } from "../render/sprites";
import { artUrl } from "../render/art";
import { CreatureAvatar } from "./ArtAvatar";

export function VendingMenu({
  state,
  onBuy,
}: {
  state: GameState;
  onBuy: (id: ProductId) => void;
}) {
  return (
    <div className="vending-menu">
      <div className="vending-layout">
        <div className="machine-illustration">
          <img src={artUrl("vending")} alt="Красный торговый автомат" />
        </div>
        <div className="vending-catalog">
          <p className="shop-balance">
            <GameIcon kind="cap" />У тебя <b>{state.caps}</b> крышек
          </p>
          <div className="machine-window">
            {foods.map((food) => (
              <button
                className="machine-product"
                key={food.id}
                onClick={() => onBuy(food.id)}
                disabled={state.caps < food.price}
                aria-label={`Купить ${food.name} за ${food.price} крышки`}
              >
                <GameIcon kind={food.id} />
                <span>
                  <b>{food.name}</b>
                  <small>Сытость +{food.satiety}</small>
                </span>
                <span className="price-tag">{food.price} крышки</span>
              </button>
            ))}
            <button
              className="machine-product plus-product"
              onClick={() => onBuy("chatgpt_plus")}
              disabled={
                state.caps < PLUS_PRICE || !!state.inventory.chatgpt_plus
              }
              aria-label="Пасхалка: игровая подписка ChatGPT Plus за 999 крышек"
            >
              <span className="plus-token" aria-hidden="true">
                +
              </span>
              <span>
                <b>ChatGPT Plus</b>
                <small>
                  {state.inventory.chatgpt_plus
                    ? "Куплено"
                    : "Пасхалка: в текущей игре 999 крышек не заработать"}
                </small>
              </span>
              <span className="price-tag">999 крышек</span>
            </button>
          </div>
          <p className="shop-note">Покупки попадут в портфель.</p>
        </div>
      </div>
    </div>
  );
}
export function MailMenu({
  catalog,
  state,
  onSend,
}: {
  catalog: Catalog;
  state: GameState;
  onSend: (id: NpcId) => void;
}) {
  const [recipient, setRecipient] = useState<NpcId>("bee");
  return (
    <div className="mail-menu">
      <div className="envelope">
        <span className="postmark">
          ЛЕСНАЯ
          <br />
          ПОЧТА
        </span>
        <span className="stamp">ЛП</span>
        <p className="envelope-from">Отправитель: {state.name}</p>
        <label htmlFor="recipient">Кому</label>
        <select
          id="recipient"
          value={recipient}
          onChange={(event) => setRecipient(event.target.value as NpcId)}
        >
          {catalog.npcs.map((npc) => (
            <option key={npc.id} value={npc.id}>
              {npc.name}
            </option>
          ))}
        </select>
        <small>
          {state.inventory.parcel
            ? "Посылка готова к отправке"
            : "Посылки в портфеле нет"}
        </small>
      </div>
      <button
        className="primary post-send"
        disabled={!state.inventory.parcel}
        onClick={() => onSend(recipient)}
      >
        Опустить в ящик
      </button>
    </div>
  );
}
export function Dialogue({
  message,
  speaker,
}: {
  message: string;
  speaker: NpcId | null;
}) {
  const [length, setLength] = useState(0);
  const typing = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    setLength(0);
    let shown = 0;
    const timer = setInterval(() => {
      shown = Math.min(message.length, shown + 3);
      setLength(shown);
      if (shown === message.length) clearInterval(timer);
    }, 23);
    typing.current = timer;
    return () => clearInterval(timer);
  }, [message]);
  const split = message.indexOf(":");
  const who = split >= 0 ? message.slice(0, split) : "Подарок";
  const text = split >= 0 ? message.slice(split + 1).trim() : message;
  const team =
    speaker === "dima"
      ? "Дима"
      : speaker === "danya"
        ? "Даня"
        : speaker === "nastya"
          ? "Настя"
          : null;
  return (
    <div
      className="talk-card"
      onClick={() => {
        if (typing.current) clearInterval(typing.current);
        setLength(message.length);
      }}
    >
      {(team || speaker === "bee" || speaker === "byrdych") && (
        <div className="talk-portrait">
          {team ? (
            <Avatar who={team} />
          ) : (
            <CreatureAvatar kind={speaker as "bee" | "byrdych"} />
          )}
        </div>
      )}
      <div className="talk-text">
        <h3>{who}</h3>
        <p>
          {text.slice(0, length)}
          {length < text.length && <span className="typing-caret" />}
        </p>
      </div>
    </div>
  );
}
export function OopCertificate() {
  return (
    <article className="oop-certificate">
      <small>НОВОГОДНИЙ ПОДАРОК</small>
      <h3>АВТОМАТ</h3>
      <p>
        Объектно-ориентированное
        <br />
        программирование
      </p>
      <div className="certificate-semester">3-й семестр</div>
      <ul>
        <li>Даня</li>
        <li>Дима</li>
        <li>Настя</li>
      </ul>
      <span className="certificate-seal">ВСЕМ ОЦЕНКА</span>
      <p className="certificate-signature">Ирина Викторовна Тюжина</p>
    </article>
  );
}
