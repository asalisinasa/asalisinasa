export interface Point {
  x: number;
  y: number;
}

export interface WindowBounds {
  width: number;
  height: number;
  limit: Point;
}

export const center = { x: 0, y: 0 };

export function measureWindow(
  node: HTMLElement,
  viewportHeight = document.documentElement.clientHeight
): WindowBounds {
  const { offsetWidth: width, offsetHeight: height } = node;
  const { clientWidth } = document.documentElement;
  return {
    width,
    height,
    limit: {
      x: Math.max(0, (clientWidth - width) / 2 - 8),
      y: Math.max(0, (viewportHeight - height) / 2 - 8)
    }
  };
}

function clamp(value: number, limit: number): number {
  return Math.max(-limit, Math.min(value, limit));
}

export function constrain(point: Point, limit: Point): Point {
  return { x: clamp(point.x, limit.x), y: clamp(point.y, limit.y) };
}

// Keep the title bar reachable even if the pointer leaves the viewport.
export function resist(point: Point, limit: Point): Point {
  const edge = constrain(point, limit);
  return {
    x: edge.x + clamp((point.x - edge.x) * 0.18, 72),
    y: edge.y + Math.max(-16, Math.min(72, (point.y - edge.y) * 0.18))
  };
}

export function releaseTarget(
  point: Point,
  velocity: Point,
  limit: Point
): Point {
  const speed = Math.hypot(velocity.x, velocity.y);
  const factor = speed < 150 ? 0 : Math.min(0.04, 40 / speed);
  const target = constrain(
    {
      x: point.x + velocity.x * factor,
      y: point.y + velocity.y * factor
    },
    limit
  );
  return Math.hypot(target.x, target.y) <= 20 ? center : target;
}

export function createShakeTracker(point: Point, time: number) {
  let previous = point;
  let direction = center;
  let interval = 0;
  let lastTurn = -Infinity;
  let turns = 0;

  return {
    move(next: Point, now: number) {
      const dx = next.x - previous.x;
      const dy = next.y - previous.y;
      if (Math.hypot(dx, dy) < 14) return;

      interval = now - time;
      if (now - lastTurn > 320) turns = 0;
      if (interval < 220 && dx * direction.x + dy * direction.y < 0) {
        turns++;
        lastTurn = now;
      }
      direction = { x: dx, y: dy };
      previous = next;
      time = now;
    },
    release(now: number): Point | undefined {
      const fade = 1 - (now - time) / 140;
      if (turns < 3 || now - lastTurn > 260 || fade <= 0) return;
      const distance = Math.hypot(direction.x, direction.y);
      const factor = Math.min(400 / distance, 500 / Math.max(interval, 1));
      return {
        x: direction.x * factor * fade,
        y: direction.y * factor * fade
      };
    }
  };
}

// Bound the energy of the release spring by the space around its target.
export function shakeReleaseVelocity(
  velocity: number,
  position: number,
  target: number,
  limit: number
): number {
  const room = limit - Math.abs(target) - Math.abs(position - target);
  return clamp(velocity, Math.max(0, room) * 20);
}
