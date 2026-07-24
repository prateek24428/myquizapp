"use client";

import * as React from "react";
import { Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";

type ThemeChoice = "light" | "dark";

const STORAGE_KEY = "theme";

function applyTheme(theme: ThemeChoice) {
  const root = document.documentElement;
  const isDark = theme === "dark";

  root.classList.toggle("dark", isDark);
  root.style.colorScheme = isDark ? "dark" : "light";
}

export function ThemeToggle() {
  const [open, setOpen] = React.useState(false);
  const [theme, setTheme] = React.useState<ThemeChoice>("light");

  React.useEffect(() => {
    const storedTheme = window.localStorage.getItem(STORAGE_KEY) as ThemeChoice | null;
    const initialTheme: ThemeChoice =
      storedTheme === "dark" ? "dark" : "light";

    setTheme(initialTheme);
    applyTheme(initialTheme);
  }, []);

  const selectTheme = (nextTheme: ThemeChoice) => {
    window.localStorage.setItem(STORAGE_KEY, nextTheme);
    setTheme(nextTheme);
    applyTheme(nextTheme);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Toggle theme"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted"
      >
        <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      </button>

      {open ? (
        <div className="absolute right-0 top-full z-50 mt-2 w-32 overflow-hidden rounded-lg border bg-white p-1 shadow-md dark:bg-gray-900">
          <button
            type="button"
            onClick={() => selectTheme("light")}
            className={cn(
              "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-left hover:bg-muted"
            )}
          >
            <Sun className="h-4 w-4" />
            Light
          </button>

          <button
            type="button"
            onClick={() => selectTheme("dark")}
            className={cn(
              "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-left hover:bg-muted"
            )}
          >
            <Moon className="h-4 w-4" />
            Dark
          </button>

        </div>
      ) : null}
    </div>
  );
}