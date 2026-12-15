"use client";

import { LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import { SecondaryButton } from "@/components/ui/page-chrome";

export default function ProfileSignOutButton() {
  const handleSignOut = () => {
    signOut().catch((error) => {
      console.error("Sign out failed:", error);
    });
  };

  return (
    <SecondaryButton
      type="button"
      onClick={handleSignOut}
      className="border-border text-foreground hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive focus-visible:ring-destructive/40"
    >
      <LogOut aria-hidden="true" />
      Sign out
    </SecondaryButton>
  );
}
