"use client";

import { BrainCircuit, Home, Moon, Sun, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import SignInButton from "./SignInButton";
import UserAccountNav from "./UserAccountNav";

const STORAGE_KEY = "theme";

const applyTheme = (theme: "light" | "dark") => {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  window.localStorage.setItem(STORAGE_KEY, theme);
};

const ThemeToggleButton = () => (
  <button
    type="button"
    aria-label="Toggle theme"
    onClick={() => {
      const nextTheme = document.documentElement.classList.contains("dark")
        ? "light"
        : "dark";
      applyTheme(nextTheme);
    }}
    className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-900/5 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 motion-reduce:transition-none dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white dark:focus-visible:ring-violet-400 sm:px-3 sm:text-sm"
  >
    <Sun size={15} className="dark:hidden" aria-hidden="true" />
    <Moon size={15} className="hidden dark:block" aria-hidden="true" />
    <span className="hidden sm:inline">Theme</span>
  </button>
);

type Props = {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  } | null;
};

const NavbarPill = ({ user }: Props) => {
  const pathname = usePathname();

  useEffect(() => {
    const storedTheme = window.localStorage.getItem(STORAGE_KEY);
    applyTheme(storedTheme === "light" ? "light" : "dark");
  }, []);

  const isActive = (href: string) => {
    if (href === "/") {
      return (
        pathname === "/" ||
        pathname === "/dashboard" ||
        pathname === "/history" ||
        pathname.startsWith("/statistics/")
      );
    }
    if (href === "/quiz") {
      return pathname === "/quiz" || pathname.startsWith("/play/");
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };
  const linkClass = (active: boolean) =>
    `inline-flex min-h-10 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 motion-reduce:transition-none sm:px-3 sm:text-sm ${
      active
        ? "bg-violet-500/15 text-violet-900 ring-1 ring-inset ring-violet-500/40 dark:text-violet-100 dark:ring-violet-400/40"
        : "text-slate-700 hover:bg-slate-900/5 hover:text-slate-950 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
    }`;

  return (
    <div className="flex min-w-0 items-center justify-end gap-1 sm:gap-3">
      <nav aria-label="Main navigation" className="flex min-w-0 items-center gap-1 sm:gap-2">
        <Link href="/" aria-current={isActive("/") ? "page" : undefined} className={linkClass(isActive("/"))}>
          <Home size={15} aria-hidden="true" />
          Home
        </Link>
        {user ? (
          <>
            <Link
              href="/quiz"
              aria-label="Quiz Me"
              aria-current={isActive("/quiz") ? "page" : undefined}
              className={linkClass(isActive("/quiz"))}
            >
              <BrainCircuit size={15} aria-hidden="true" />
              <span className="hidden sm:inline">Quiz Me</span>
            </Link>
            <Link
              href="/profile"
              aria-label="Profile"
              aria-current={isActive("/profile") ? "page" : undefined}
              className={linkClass(isActive("/profile"))}
            >
              <User size={15} aria-hidden="true" />
              <span className="hidden sm:inline">Profile</span>
            </Link>
          </>
        ) : null}
      </nav>
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        <ThemeToggleButton />
        {user ? (
          <UserAccountNav user={user} />
        ) : (
          <SignInButton
            text="Sign in"
            className="h-9 rounded-full bg-violet-600 px-3 text-xs text-white shadow-lg shadow-violet-950/30 hover:bg-violet-500 focus-visible:border-violet-300 focus-visible:ring-violet-300/60 active:bg-violet-700 sm:px-4 sm:text-sm"
          />
        )}
      </div>
    </div>
  );
};

export default NavbarPill;
