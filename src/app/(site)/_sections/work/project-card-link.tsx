"use client";

import Link from "next/link";
import { type FocusEvent, type PointerEvent, type ReactNode, useRef, useState } from "react";

import styles from "./work-section.module.css";

type ProjectCardLinkProps = {
  href: string;
  labelledBy: string;
  children: ReactNode;
};

type StrokePhase = "idle" | "drawing" | "filled" | "clearing";

export function ProjectCardLink({ href, labelledBy, children }: ProjectCardLinkProps) {
  const [stroke, setStroke] = useState<StrokePhase>("idle");
  const interaction = useRef({ hovered: false, focused: false });

  function updateStroke() {
    const engaged = interaction.current.hovered || interaction.current.focused;
    setStroke((phase) => {
      if (engaged && phase === "idle") return "drawing";
      if (!engaged && phase === "filled") return "clearing";
      return phase;
    });
  }

  function handlePointerBoundary(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType === "touch") return;
    interaction.current.hovered = event.type === "pointerenter";
    updateStroke();
  }

  function handleFocusBoundary(event: FocusEvent<HTMLAnchorElement>) {
    interaction.current.focused =
      event.type === "focus" && event.currentTarget.matches(":focus-visible");
    updateStroke();
  }

  return (
    <Link
      className={styles.card}
      href={href}
      aria-labelledby={labelledBy}
      data-stroke={stroke}
      onPointerEnter={handlePointerBoundary}
      onPointerLeave={handlePointerBoundary}
      onPointerDown={() => {
        setStroke((phase) => (phase === "idle" ? "drawing" : phase));
      }}
      onFocus={handleFocusBoundary}
      onBlur={handleFocusBoundary}
      onAnimationEnd={(event) => {
        if (event.target !== event.currentTarget) return;
        const engaged = interaction.current.hovered || interaction.current.focused;
        setStroke((phase) => {
          if (phase === "drawing") return engaged ? "filled" : "clearing";
          if (phase === "clearing") return engaged ? "drawing" : "idle";
          return phase;
        });
      }}
    >
      {children}
    </Link>
  );
}
