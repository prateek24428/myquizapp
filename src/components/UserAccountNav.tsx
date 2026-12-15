"use client"

import type { User } from 'next-auth'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { signOut } from 'next-auth/react';
import {LogOut, Moon, Sun} from 'lucide-react';
import UserAvatar from './UserAvatar';

type Props = {
  user: Pick<User, "name" | "image" | "email">
}

const UserAccountNav = ({user}: Props) => {
  const toggleTheme = () => {
    const root = document.documentElement;
    const nextTheme = root.classList.contains("dark") ? "light" : "dark";
    root.classList.toggle("dark", nextTheme === "dark");
    root.style.colorScheme = nextTheme;
    window.localStorage.setItem("theme", nextTheme);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Open account menu${user.name ? ` for ${user.name}` : ""}`}
          className="inline-flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <UserAvatar user={user} />
        </button>
      </DropdownMenuTrigger>
    <DropdownMenuContent
      className="account-menu w-64 border-slate-200 bg-white text-slate-950 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      align="end"
    >
      <div className="flex items-center justify-start gap-2 p-2">
        <div className="flex min-w-0 flex-col space-y-1 leading-none">
          {user.name && <p className="font-medium text-slate-950 dark:text-slate-100">{user.name}</p>}
          {user.email && (
            <p className="w-full break-words text-sm text-slate-700 dark:text-slate-300">
              {user.email}
            </p>
          )}
        </div>
      </div>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={toggleTheme} className="cursor-pointer">
        <Sun className="dark:hidden" aria-hidden="true" />
        <Moon className="hidden dark:block" aria-hidden="true" />
        <span>Theme</span>
      </DropdownMenuItem>
      <DropdownMenuItem
        onSelect={() => {
          signOut().catch((error) => {
            console.error("Sign out failed:", error);
          });
        }}
        className="cursor-pointer text-red-600 focus:text-red-700 dark:text-red-400 dark:focus:text-red-300"
      >
        <LogOut aria-hidden="true" />
        Sign out
      </DropdownMenuItem>

    </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default UserAccountNav