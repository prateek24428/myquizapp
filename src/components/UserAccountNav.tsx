"use client"

import { User } from 'next-auth'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import React from 'react'
import Link from "next/link";
import { signOut } from 'next-auth/react';
import {LogOut} from 'lucide-react';
import UserAvatar from './UserAvatar';

type Props = {
  user: Pick<User, "name" | "image" | "email">
}

const UserAccountNav = ({user}: Props) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Open account menu"
          className="inline-flex items-center justify-center rounded-full focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        >
          <UserAvatar user={user} />
        </button>
      </DropdownMenuTrigger>
    <DropdownMenuContent className="w-80 bg-white" align="end">
      <div className="flex items-center justify-start gap-2 p-2">
        <div className="flex min-w-0 flex-col space-y-1 leading-none">
          {user.name && <p className="font-medium">{user.name}</p>}
          {user.email && (
            <p className="w-full break-words text-sm text-zinc-700">
              {user.email}
            </p>
          )}
        </div>
      </div>
      <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href='/'>MeowGHOPGHOP</Link>
          </DropdownMenuItem>
      <DropdownMenuItem 
      onClick={(e)=>{
        e.preventDefault();
        signOut().catch(console.error);
      }}
      className="text-red-600 cursor-pointer">
        SignOut
        <LogOut className="w-4 h-4 ml-2"/>
      </DropdownMenuItem>

    </DropdownMenuContent>
    </DropdownMenu>
  )
}

export default UserAccountNav