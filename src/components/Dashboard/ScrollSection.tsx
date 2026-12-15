"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./ScrollSection.module.css";

type Props = {
  id: string;
  eyebrow: string;
  title: ReactNode;
  children: ReactNode;
  headingLevel?: "h1" | "h2";
  headingId?: string;
  titleClassName?: string;
};

export default function ScrollSection({
  id,
  eyebrow,
  title,
  children,
  headingLevel = "h2",
  headingId,
  titleClassName = "",
}: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const container = document.getElementById("dashboard-scroll-container");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!section || !container || reduceMotion || !("IntersectionObserver" in window)) {
      return;
    }

    section.dataset.motionReady = "true";
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          section.dataset.entered = "true";
          observer.unobserve(section);
        }
      },
      { root: container, threshold: 0.15 }
    );
    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  const headingElement = headingLevel;
  const sectionHeadingId = headingId ?? `${id}-heading`;

  return (
    <section
      ref={sectionRef}
      id={id}
      aria-labelledby={sectionHeadingId}
      className={styles.section}
    >
      <div className={styles.content}>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-700 dark:text-slate-300 sm:text-sm">
          {eyebrow}
        </p>
        {headingId ? null : (
          headingElement === "h1" ? (
            <h1 id={sectionHeadingId} className={`mb-5 text-4xl font-semibold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-5xl ${titleClassName}`}>
              {title}
            </h1>
          ) : (
            <h2 id={sectionHeadingId} className={`mb-6 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl lg:text-[2.75rem] ${titleClassName}`}>
              {title}
            </h2>
          )
        )}
        {children}
      </div>
    </section>
  );
}

export { styles as scrollSectionStyles };
