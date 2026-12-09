import type { RefObject } from "react";
import type { GameState } from "../domain/game";
import { visualPoint, WORLD, type WorldObject } from "./world";
import type { Interaction } from "./Scene";

interface Props {
  state: GameState; paused: boolean; hoverObject: WorldObject | null;
  hoverPlayer: boolean; nearby: WorldObject | null;
  objectTooltip: RefObject<HTMLDivElement | null>; tooltip: RefObject<HTMLDivElement | null>;
  onInteract: (id: Interaction) => void;
  onMoveStart: (key: string) => void; onMoveEnd: (key: string) => void;
}
export function SceneOverlay({ state, paused, hoverObject, hoverPlayer, nearby, objectTooltip, tooltip, onInteract, onMoveStart, onMoveEnd }: Props) {
  return (
    <>
      {hoverObject && !paused && (
        <div
          ref={objectTooltip}
          className="object-label"
          style={{
            left: `${Math.max(13, Math.min(87, (visualPoint(hoverObject).x / WORLD.width) * 100))}%`,
            top: `${Math.max(9, ((visualPoint(hoverObject).y - hoverObject.h - 8) / WORLD.height) * 100)}%`,
          }}
        >
          {hoverObject.label}
        </div>
      )}
      <div
        ref={tooltip}
        className={"player-card" + (hoverPlayer && !paused ? " visible" : "")}
      >
        <b>{state.name}</b>
        <small>{state.pet}</small>
        {[
          { label: "Сытость", value: state.hunger },
          { label: "Радость", value: state.joy },
          { label: "Энергия", value: state.energy },
        ].map((stat) => (
          <label key={stat.label}>
            <span>
              {stat.label}
              <b>{stat.value}</b>
            </span>
            <meter min="0" max="100" value={stat.value} />
          </label>
        ))}
      </div>
      {nearby && !paused && (
        <button className="interaction" onClick={() => onInteract(nearby.id)}>
          <kbd>E</kbd>
          {nearby.label}
        </button>
      )}
      {state.place === "garden" && state.season !== "autumn" && state.season !== "winter" && !paused && (
        <div className="harvest-hint" role="status">Мандарины созревают осенью и зимой. Выбери сезон сверху.</div>
      )}
      <div className="touch-pad" aria-label="Управление движением">
        {[
          ["ArrowUp", "Вверх", "↑"],
          ["ArrowLeft", "Влево", "←"],
          ["ArrowDown", "Вниз", "↓"],
          ["ArrowRight", "Вправо", "→"],
        ].map(([key, label, glyph]) => (
          <button
            key={key}
            aria-label={label}
            disabled={paused}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              onMoveStart(key);
            }}
            onPointerUp={() => onMoveEnd(key)}
            onPointerCancel={() => onMoveEnd(key)}
          >
            {glyph}
          </button>
        ))}
      </div>
    </>
  );
}
