"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { Container } from "@/ui/container";
import { LayoutWindow } from "@/widgets-ui/layout-window";

import styles from "./site-window.module.css";

export function SiteWindow({
  header,
  children
}: {
  header: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const overlay = pathname !== "/";

  return (
    <Container className={overlay ? styles.overlay : undefined}>
      <LayoutWindow draggable overlayRoute={overlay ? pathname : undefined}>
        <LayoutWindow.Header>{header}</LayoutWindow.Header>
        <LayoutWindow.Main overlay={overlay}>{children}</LayoutWindow.Main>
      </LayoutWindow>
    </Container>
  );
}
