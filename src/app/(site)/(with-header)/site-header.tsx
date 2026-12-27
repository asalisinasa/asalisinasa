"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { ThemeToggle } from "@/ui/theme";

import styles from "./site-layout.module.css";

const minScrollDistance = 6;

function getScrollY() {
  const maxScrollY = document.documentElement.scrollHeight - window.innerHeight;
  return Math.max(0, Math.min(window.scrollY, maxScrollY));
}

export function SiteHeader({ showHome }: { showHome: boolean }) {
  const headerRef = useRef<HTMLElement>(null);
  const [isPastHeader, setIsPastHeader] = useState(false);
  const [isPinned, setIsPinned] = useState(false);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    let previousScrollY = getScrollY();
    let pinned = false;
    let pastHeader = previousScrollY >= header.offsetHeight;
    setIsPastHeader(pastHeader);

    const handleScroll = () => {
      const scrollY = getScrollY();
      const distance = scrollY - previousScrollY;
      const nextPastHeader = scrollY >= header.offsetHeight;
      const crossedHeader = nextPastHeader !== pastHeader;

      if (crossedHeader) {
        pastHeader = nextPastHeader;
        setIsPastHeader(pastHeader);
      }

      if (nextPastHeader && !crossedHeader && Math.abs(distance) < minScrollDistance) return;

      previousScrollY = scrollY;
      const nextPinned = scrollY > 0 && distance < 0 && (nextPastHeader || crossedHeader || pinned);

      if (nextPinned !== pinned) {
        pinned = nextPinned;
        setIsPinned(pinned);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      ref={headerRef}
      className={styles.navigation}
      data-past-header={isPastHeader}
      data-pinned={isPinned}
    >
      <div className={styles.navigationContent}>
        {showHome && (
          <Link className={styles.homeLink} href="/" aria-label="Home">
            <svg
              width="36"
              height="36"
              viewBox="0 0 306 306"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M305.836 145.934C305.942 148.276 306 150.632 306 153C306 235.642 240.478 302.978 158.549 305.898C193.141 214.506 245.675 168.796 305.836 145.934Z" />
              <path d="M4.34082 116.664C55.7552 118.765 101.113 128.596 121.453 157.418C152.466 201.364 123.414 263.018 102.156 297.349C42.6499 276.389 0 219.675 0 153C0 140.48 1.50391 128.311 4.34082 116.664Z" />
              <path d="M153 0C213.469 0 265.743 35.0811 290.585 86H15.415C40.2575 35.0811 92.5306 0 153 0Z" />
            </svg>
          </Link>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}
