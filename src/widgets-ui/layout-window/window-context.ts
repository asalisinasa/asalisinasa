"use client";

import { createContext, type PointerEventHandler } from "react";

export type WindowMode = "normal" | "minimized" | "maximized";

export interface WindowControls {
  mode: WindowMode;
  docked: boolean;
  canDrag: boolean;
  onPointerDown: PointerEventHandler<HTMLElement>;
  onDoubleClick: () => void;
  reset: () => void;
  minimize: () => void;
  maximize: () => void;
  startMove: () => void;
  moveBy: (dx: number, dy: number) => void;
  finishMove: (cancel: boolean) => void;
}

export const WindowContext = createContext<WindowControls | null>(null);
