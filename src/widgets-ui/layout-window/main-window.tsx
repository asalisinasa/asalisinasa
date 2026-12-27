"use client";

import { type ReactNode, use, useRef } from "react";

import { useForwardDocumentScroll } from "./use-forward-document-scroll";
import { WindowContext } from "./window-context";

import styles from "./layout-window.module.css";

export function MainWindow({ children }: { children: ReactNode }) {
  const scrollerRef = useRef<HTMLElement>(null);
  const minimized = use(WindowContext)?.mode === "minimized";
  useForwardDocumentScroll(scrollerRef, minimized);

  return (
    <main ref={scrollerRef} className={styles.body} inert={minimized}>
      {children}
    </main>
  );
}
