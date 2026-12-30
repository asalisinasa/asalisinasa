"use client";

import {
  type KeyboardEvent,
  type ReactNode,
  use,
  useRef,
  useState
} from "react";

import { WindowContext, type WindowControls } from "./window-context";

import styles from "./layout-window.module.css";

const directions = [
  { key: "ArrowLeft", label: "Move left", x: -1, y: 0, angle: 180 },
  { key: "ArrowUp", label: "Move up", x: 0, y: -1, angle: -90 },
  { key: "ArrowDown", label: "Move down", x: 0, y: 1, angle: 90 },
  { key: "ArrowRight", label: "Move right", x: 1, y: 0, angle: 0 }
];

function MoveWindow({ controls }: { controls: WindowControls }) {
  const [moving, setMoving] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  function finish(cancel: boolean) {
    controls.finishMove(cancel);
    setMoving(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function handleKey(event: KeyboardEvent) {
    const direction = directions.find(({ key }) => key === event.key);
    if (direction) {
      const step = event.shiftKey ? 50 : 10;
      controls.moveBy(direction.x * step, direction.y * step);
    } else if (event.key === "Escape") {
      finish(true);
    } else if (event.key === "Enter" && event.target === trigger.current) {
      finish(false);
    } else {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div
      className={styles.mover}
      onKeyDown={moving ? handleKey : undefined}
      onBlur={(event) => {
        if (moving && !event.currentTarget.contains(event.relatedTarget)) {
          controls.finishMove(false);
          setMoving(false);
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        className={styles.moveTrigger}
        aria-expanded={moving}
        aria-label="Move window"
        title="Move window"
        onClick={() => {
          if (moving) return finish(false);
          controls.startMove();
          setMoving(true);
        }}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M1 8h14M8 1v14M5.5 3.5 8 1l2.5 2.5M5.5 12.5 8 15l2.5-2.5M3.5 5.5 1 8l2.5 2.5M12.5 5.5 15 8l-2.5 2.5" />
        </svg>
      </button>
      {moving && (
        <div
          className={styles.moveActions}
          role="group"
          aria-label="Move window"
        >
          {directions.map(({ key, label, angle, x, y }) => (
            <button
              type="button"
              key={key}
              aria-label={label}
              title={label}
              onClick={() => controls.moveBy(x * 10, y * 10)}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path
                  transform={`rotate(${angle} 8 8)`}
                  d="M2 8h12M9 3l5 5-5 5"
                />
              </svg>
            </button>
          ))}
          <button
            type="button"
            aria-label="Confirm move"
            title="Confirm move"
            onClick={() => finish(false)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m2 8 4 4 8-8" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Cancel move"
            title="Cancel move"
            onClick={() => finish(true)}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="m3 3 10 10M13 3 3 13" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}

function WindowButtons({ controls }: { controls: WindowControls }) {
  const minimized = controls.mode === "minimized";
  const maximized = controls.mode === "maximized";
  const buttons = [
    {
      label: "Reset window",
      color: styles.dotPink,
      action: controls.reset,
      path: "M3 5.5a3 3 0 1 1 .8 2.5M3 3.3v2.25h2.25"
    },
    {
      label: controls.docked
        ? "Restore profile window"
        : minimized
          ? "Restore window"
          : "Minimize window",
      color: styles.dotSand,
      action: controls.minimize,
      path: minimized ? "M3.3 6h5.4M6 3.3v5.4" : "M3.3 6h5.4",
      dockLabel: controls.docked ? "Profile" : undefined
    },
    {
      label: maximized ? "Restore window" : "Maximize window",
      color: styles.dotGreen,
      action: controls.maximize,
      path: maximized
        ? "M6.6 3v2.4H9M3 6.6h2.4V9"
        : "M6.3 3.4h2.3v2.3M3.4 6.3v2.3h2.3"
    }
  ];

  return (
    <div className={styles.controls}>
      {buttons.map(({ label, color, action, path, dockLabel }) => (
        <button
          key={color}
          type="button"
          title={label}
          aria-label={label}
          onClick={action}
        >
          <svg
            className={`${styles.dot} ${color}`}
            viewBox="0 0 12 12"
            aria-hidden="true"
          >
            <path d={path} />
          </svg>
          {dockLabel && <span className={styles.restoreLabel}>{dockLabel}</span>}
        </button>
      ))}
    </div>
  );
}

export function HeaderWindow({
  navigation,
  children
}: {
  navigation?: ReactNode;
  children?: ReactNode;
}) {
  const controls = use(WindowContext);

  return (
    <header className={styles.bar} data-window-bar={controls ? "" : undefined}>
      {controls ? (
        <>
          <div
            className={styles.handle}
            data-draggable={controls.canDrag || undefined}
            onPointerDown={
              controls.canDrag ? controls.onPointerDown : undefined
            }
            onDoubleClick={controls.onDoubleClick}
            aria-hidden="true"
          />
          <WindowButtons controls={controls} />
        </>
      ) : (
        <div className={styles.dots} aria-hidden="true">
          <span className={`${styles.dot} ${styles.dotPink}`} />
          <span className={`${styles.dot} ${styles.dotSand}`} />
          <span className={`${styles.dot} ${styles.dotGreen}`} />
        </div>
      )}
      {!controls?.docked && navigation}
      {controls?.canDrag && controls.mode !== "maximized" && (
        <MoveWindow controls={controls} />
      )}
      {!controls?.docked && <div className={styles.actions}>{children}</div>}
    </header>
  );
}
