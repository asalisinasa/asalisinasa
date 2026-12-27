"use client";

import {
  animate,
  domMin,
  LazyMotion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity
} from "motion/react";
import { div as MotionDiv } from "motion/react-m";
import {
  type PointerEvent,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState
} from "react";
import { flushSync } from "react-dom";

import { WindowContext, type WindowMode } from "./window-context";
import {
  center,
  constrain,
  createShakeTracker,
  measureWindow,
  type Point,
  releaseTarget,
  resist,
  shakeReleaseVelocity,
  type WindowBounds
} from "./window-geometry";

import sizes from "./interactive-window.module.css";
import styles from "./layout-window.module.css";

interface InteractiveWindowProps {
  children: ReactNode;
  tilt?: boolean;
  shakeInertia?: boolean;
  restoreOnDrag?: boolean;
}

interface Drag {
  id: number;
  start: Point;
  origin: Point;
  active: boolean;
  fromMaximized: boolean;
  shake: ReturnType<typeof createShakeTracker> | undefined;
}

interface ModeChange {
  from: WindowMode;
  position: Point;
  size: WindowBounds;
  reset: boolean;
}

const spring = {
  type: "spring",
  stiffness: 440,
  damping: 42,
  velocity: 0
} as const;

export function InteractiveWindow({
  children,
  tilt = true,
  shakeInertia = true,
  restoreOnDrag = true
}: InteractiveWindowProps) {
  const root = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<WindowMode>("normal");
  const [enabled, setEnabled] = useState(false);
  const [hasRoom, setHasRoom] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [reduced, setReduced] = useState(false);

  const bounds = useRef<WindowBounds>({ width: 0, height: 0, limit: center });
  const drag = useRef<Drag | null>(null);
  const lastDrag = useRef(-Infinity);
  const beforeMove = useRef(center);
  const normalPosition = useRef(center);
  const pending = useRef<ModeChange | null>(null);
  const resizeAnimations = useRef<Animation[]>([]);
  const scrollTop = useRef<number | null>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const glowX = useMotionValue(0);
  const glowY = useMotionValue(0);
  const backgroundX = useSpring(glowX, spring);
  const backgroundY = useSpring(glowY, spring);
  const pointerX = useMotionValue(0);
  const horizontalSpeed = useVelocity(pointerX);
  const angle = useTransform(horizontalSpeed, [-1400, 0, 1400], [-1, 0, 1]);
  const rotate = useSpring(angle, { stiffness: 320, damping: 32 });

  const canDrag =
    (hasRoom || mode === "minimized") &&
    (mode !== "maximized" || restoreOnDrag);

  function position(): Point {
    return { x: x.get(), y: y.get() };
  }

  function place(point: Point, smooth = false) {
    const target = constrain(point, bounds.current.limit);
    if (smooth && !reduced) {
      animate(x, target.x, spring);
      animate(y, target.y, spring);
    } else {
      x.jump(target.x);
      y.jump(target.y);
    }
  }

  function stopDrag() {
    drag.current = null;
    setDragging(false);
    glowX.set(0);
    glowY.set(0);
  }

  function stopResize() {
    for (const animation of resizeAnimations.current) animation.cancel();
    resizeAnimations.current = [];
  }

  function changeMode(to: WindowMode, reset = false) {
    stopDrag();
    stopResize();
    if (to === mode) {
      if (reset) place(center, true);
      return;
    }
    const size = bounds.current;
    const point = constrain(position(), size.limit);
    if (mode === "normal") normalPosition.current = point;
    if (to === "minimized") {
      scrollTop.current = root.current?.querySelector("main")?.scrollTop ?? 0;
    }
    pending.current = { from: mode, size, position: point, reset };
    setMode(to);
  }

  function maximize() {
    changeMode(mode === "maximized" ? "normal" : "maximized");
  }

  const measure = useEffectEvent(
    (reduceMotion: boolean, viewportChanged = false) => {
      const node = root.current;
      if (viewportChanged) {
        stopResize();
        stopDrag();
      }
      if (!node || resizeAnimations.current[0]?.playState === "running") return;
      const active = window.innerWidth >= 768;
      setEnabled(active);
      const size = measureWindow(node);
      bounds.current = size;
      if (mode === "normal") {
        setHasRoom(
          window.innerWidth >= 1120 ||
            Math.max(size.limit.x, size.limit.y) >= 32
        );
      }
      const change = pending.current;
      pending.current = null;
      const main = node.querySelector("main");
      if (main && mode !== "minimized" && scrollTop.current !== null) {
        main.scrollTop = scrollTop.current;
        scrollTop.current = null;
      }
      if (!active) {
        stopDrag();
        setMode("normal");
        place(center);
        return;
      }
      if (!change) {
        if (!drag.current) place(position());
        return;
      }

      let target = center;
      if (mode !== "maximized" && !change.reset) {
        target =
          change.from === "maximized" && mode === "normal"
            ? normalPosition.current
            : {
                x: change.position.x,
                y: change.position.y + (size.height - change.size.height) / 2
              };
      }
      place(target);

      if (reduceMotion) return;
      // The frame clips the content. Keep its text at a fixed width throughout
      // the transition so wrapping is resolved only once per mode change.
      const duration = 300;
      const compact = mode === "minimized";
      const contentWidth = compact ? change.size.width : size.width;
      const width = `${contentWidth - 2 * node.clientLeft}px`;
      const frame = (box: WindowBounds, point: Point) => ({
        width: `${box.width}px`,
        height: `${box.height}px`,
        flexShrink: "0",
        maxHeight: "none",
        transform: `translate(${point.x}px, ${point.y}px)`
      });
      const animation = node.animate(
        [frame(change.size, change.position), frame(size, position())],
        {
          duration,
          easing: compact
            ? "cubic-bezier(.22,1,.4,1.08)"
            : "cubic-bezier(.22,1,.36,1)"
        }
      );
      resizeAnimations.current = [animation];
      if (main) {
        resizeAnimations.current.push(
          main.animate({ width: [width, width] }, duration)
        );
      }
    }
  );

  useLayoutEffect(() => {
    const node = root.current;
    if (!node) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => {
      setReduced(media.matches);
      measure(media.matches);
    };
    updateMotion();
    media.addEventListener("change", updateMotion);

    const refresh = () => measure(media.matches);
    const onResize = () => measure(media.matches, true);

    const observer = new ResizeObserver(refresh);
    observer.observe(node);
    window.addEventListener("resize", onResize);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      media.removeEventListener("change", updateMotion);
      stopResize();
    };
  }, [mode]);

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (!canDrag || !event.isPrimary || event.button !== 0 || drag.current)
      return;
    stopResize();
    x.stop();
    y.stop();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      origin: position(),
      active: false,
      fromMaximized: mode === "maximized",
      shake:
        shakeInertia && !reduced
          ? createShakeTracker(
              { x: event.clientX, y: event.clientY },
              performance.now()
            )
          : undefined
    };
  }

  function onPointerMove(event: PointerEvent) {
    const session = drag.current;
    if (!session || event.pointerId !== session.id) return;
    const dx = event.clientX - session.start.x;
    const dy = event.clientY - session.start.y;
    if (!session.active) {
      if (Math.hypot(dx, dy) < 5) return;
      session.active = true;
      setDragging(true);
      if (session.fromMaximized) {
        // The restored size depends on the content and may have changed since maximizing.
        const full = bounds.current;
        flushSync(() => setMode("normal"));
        const size = bounds.current;
        session.origin = {
          x: (session.start.x / full.width - 0.5) * (full.width - size.width),
          y: (size.height - full.height) / 2
        };
        x.jump(session.origin.x);
        y.jump(session.origin.y);
      }
      pointerX.jump(session.start.x);
    }
    session.shake?.move(
      { x: event.clientX, y: event.clientY },
      performance.now()
    );
    const point = { x: session.origin.x + dx, y: session.origin.y + dy };
    const { limit } = bounds.current;
    const next = reduced ? constrain(point, limit) : resist(point, limit);
    x.set(next.x);
    y.set(next.y);
    if (!reduced) {
      if (tilt) pointerX.set(event.clientX);
      glowX.set(-8 * Math.tanh(dx / 180));
      glowY.set(-8 * Math.tanh(dy / 180));
    }
  }

  function endDrag(cancel: boolean) {
    const session = drag.current;
    if (!session) return;
    stopDrag();
    if (!session.active) {
      place(position());
      return;
    }
    lastDrag.current = performance.now();
    if (cancel && session.fromMaximized) {
      place(center);
      setMode("maximized");
      return;
    }
    const shake =
      !cancel && !reduced && shakeInertia
        ? session.shake?.release(performance.now())
        : undefined;
    if (shake) {
      const point = position();
      const { limit } = bounds.current;
      const target = releaseTarget(point, center, limit);
      for (const [axis, value] of [
        ["x", x],
        ["y", y]
      ] as const) {
        const velocity = shakeReleaseVelocity(
          shake[axis],
          point[axis],
          target[axis],
          limit[axis]
        );
        animate(
          value,
          target[axis],
          velocity
            ? { ...spring, damping: 11, velocity, restDelta: 0.1, restSpeed: 2 }
            : spring
        );
      }
      return;
    }
    const velocity = reduced
      ? center
      : { x: x.getVelocity(), y: y.getVelocity() };
    place(
      cancel
        ? session.origin
        : releaseTarget(position(), velocity, bounds.current.limit),
      true
    );
  }

  const onEscape = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    if (drag.current) endDrag(true);
    else if (mode === "maximized") maximize();
  });

  useEffect(() => {
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, []);

  const controls = enabled
    ? {
        mode,
        canDrag,
        onPointerDown,
        onDoubleClick() {
          if (performance.now() - lastDrag.current > 350) maximize();
        },
        reset: () => changeMode("normal", true),
        minimize: () =>
          changeMode(mode === "minimized" ? "normal" : "minimized"),
        maximize,
        startMove() {
          place(position());
          beforeMove.current = position();
        },
        moveBy(dx: number, dy: number) {
          place({ x: x.get() + dx, y: y.get() + dy });
        },
        finishMove(cancel: boolean) {
          if (cancel) place(beforeMove.current);
        }
      }
    : null;

  return (
    <LazyMotion features={domMin}>
      <WindowContext value={controls}>
        <MotionDiv
          aria-hidden="true"
          className={styles.glow}
          style={{ x: reduced ? 0 : backgroundX, y: reduced ? 0 : backgroundY }}
        />
        <MotionDiv
          ref={root}
          className={`${styles.layoutWindow} ${sizes.window}`}
          aria-label="Layout window resume card"
          data-mode={mode}
          data-dragging={dragging || undefined}
          data-interactive=""
          style={{ x, y, rotate: tilt && !reduced ? rotate : 0 }}
          animate={{ scale: dragging && !reduced ? 1.005 : 1 }}
          transition={{ duration: reduced ? 0 : 0.14 }}
          onPointerMove={onPointerMove}
          onPointerUp={(event) => {
            if (event.pointerId === drag.current?.id) endDrag(false);
          }}
          onPointerCancel={(event) => {
            if (event.pointerId === drag.current?.id) endDrag(true);
          }}
          onLostPointerCapture={(event) => {
            if (event.pointerId === drag.current?.id) endDrag(true);
          }}
        >
          {children}
        </MotionDiv>
      </WindowContext>
    </LazyMotion>
  );
}
