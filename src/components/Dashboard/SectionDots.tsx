"use client";

import { useEffect, useState } from "react";
import styles from "./ScrollSection.module.css";

type Section = {
  id: string;
  title: string;
};

type Props = {
  sections: Section[];
};

export default function SectionDots({ sections }: Props) {
  const [activeId, setActiveId] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    const container = document.getElementById("dashboard-scroll-container");
    const sectionElements = sections
      .map(({ id }) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null);
    if (!container || sectionElements.length === 0 || !("IntersectionObserver" in window)) {
      return;
    }

    const visibility = new Map<HTMLElement, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibility.set(entry.target as HTMLElement, entry.isIntersecting ? entry.intersectionRatio : 0);
        }

        const mostVisible = sectionElements.reduce<HTMLElement | null>((best, section) => {
          if (!best || (visibility.get(section) ?? 0) > (visibility.get(best) ?? 0)) {
            return section;
          }
          return best;
        }, null);

        if (mostVisible && (visibility.get(mostVisible) ?? 0) > 0) {
          setActiveId(mostVisible.id);
        }
      },
      {
        root: container,
        threshold: [0, 0.15, 0.3, 0.5, 0.75, 1],
      }
    );

    sectionElements.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [sections]);

  const navigateTo = (id: string) => {
    const section = document.getElementById(id);
    if (!section) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <nav aria-label="Dashboard section navigation" className={styles.dots}>
      {sections.map(({ id, title }) => {
        const isActive = activeId === id;
        return (
          <button
            key={id}
            type="button"
            aria-label={`Go to ${title}`}
            aria-current={isActive ? "location" : undefined}
            onClick={() => navigateTo(id)}
            className={`${styles.dot} rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-background`}
          />
        );
      })}
    </nav>
  );
}
