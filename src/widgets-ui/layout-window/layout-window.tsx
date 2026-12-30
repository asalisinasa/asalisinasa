import type { ReactNode } from "react";

import { FooterWindow } from "./footer-window";
import { HeaderWindow } from "./header-window";
import { InteractiveWindow } from "./interactive-window";
import { MainWindow } from "./main-window";

import styles from "./layout-window.module.css";

interface LayoutWindowProps {
  children: ReactNode;
  draggable?: boolean;
  tilt?: boolean;
  shakeInertia?: boolean;
  restoreOnDrag?: boolean;
  overlayRoute?: string;
}

function LayoutWindowRoot({
  draggable,
  children,
  ...options
}: LayoutWindowProps) {
  if (draggable) {
    return <InteractiveWindow {...options}>{children}</InteractiveWindow>;
  }

  return (
    <div className={styles.layoutWindow} aria-label="Layout window resume card">
      {children}
    </div>
  );
}

export const LayoutWindow = Object.assign(LayoutWindowRoot, {
  Header: HeaderWindow,
  Main: MainWindow,
  Footer: FooterWindow
});
