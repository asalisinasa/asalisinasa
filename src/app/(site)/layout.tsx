import type { ReactNode } from "react";

import { HomeWindow } from "./_components/home-window";

export default function PortfolioLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <HomeWindow />
    </>
  );
}
