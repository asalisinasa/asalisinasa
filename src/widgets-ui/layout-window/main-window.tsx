"use client";

import { type ReactNode, use, useRef } from "react";

import { useForwardDocumentScroll } from "./use-forward-document-scroll";
import { WindowContext } from "./window-context";

import styles from "./layout-window.module.css";

export function MainWindow({
  children,
  overlay = false
}: {
  children: ReactNode;
  overlay?: boolean;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const minimized = use(WindowContext)?.mode === "minimized";
  useForwardDocumentScroll(scrollerRef, minimized || overlay);

  return (
    <div
      ref={scrollerRef}
      role={overlay ? "region" : "main"}
      aria-label={overlay ? "Profile" : undefined}
      className={styles.body}
      data-window-body=""
      inert={minimized}
    >
      {children}
    </div>
  );
}
