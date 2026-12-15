"use client";

import React from "react";
import { signIn } from "next-auth/react";

import { Button } from "./ui/button";

type Props = {
  text: string;
  className?: string;
};

const SignInButton = ({ text, className }: Props) => {
  return (
    <Button
      type="button"
      className={`h-12 gap-3 rounded-xl bg-violet-600 px-6 text-base font-semibold text-white shadow-lg shadow-violet-950/30 transition-all hover:bg-violet-500 focus-visible:border-violet-300 focus-visible:ring-violet-300/60 active:scale-[0.98] active:bg-violet-700 motion-reduce:transition-none ${className ?? ""}`}
      onClick={() => {
        signIn("google", {
          callbackUrl: "/",
          prompt: "select_account",
        }).catch(console.error);
      }}
    >
      <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94a11.05 11.05 0 0 1-4.8 7.24l7.73 5.99c4.51-4.17 7.11-10.31 7.11-17.7Z" />
        <path fill="#FBBC05" d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.99 23.99 0 0 0 0 21.56l7.98-6.19Z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-5.99c-2.15 1.45-4.9 2.29-8.17 2.29-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z" />
      </svg>
      {text}
    </Button>
  );
};

export default SignInButton;