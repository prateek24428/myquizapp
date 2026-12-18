"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Loader2 } from "lucide-react";
import { PrimaryButton, SecondaryButton } from "@/components/ui/page-chrome";

type Props = {
  gameId: string;
  topic: string;
  type: "mcq" | "open_ended";
  difficulty: "easy" | "medium" | "hard" | null;
  amount: number;
  wrongAnswerCount: number;
};

export default function ResultsActions({
  gameId,
  topic,
  type,
  difficulty,
  amount,
  wrongAnswerCount,
}: Props) {
  const router = useRouter();
  const [pendingRetry, setPendingRetry] = useState<"quiz" | "wrong" | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const retryQuiz = async () => {
    setPendingRetry("quiz");
    setErrorMessage(null);
    try {
      const response = await fetch("/api/game", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          type,
          difficulty: difficulty ?? "medium",
          amount,
        }),
      });
      const payload = (await response.json()) as { gameId?: string; error?: string };
      if (!response.ok || !payload.gameId) {
        throw new Error(payload.error ?? "Unable to start a retry. Please try again.");
      }
      router.push(`/play/${type}/${payload.gameId}`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to start a retry. Please try again."
      );
      setPendingRetry(null);
    }
  };

  const retryWrongAnswers = async () => {
    setPendingRetry("wrong");
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/games/${encodeURIComponent(gameId)}/retry-wrong`, {
        method: "POST",
      });
      const payload = (await response.json()) as { gameId?: string; error?: string };
      if (!response.ok || !payload.gameId) {
        throw new Error(payload.error ?? "Unable to create the retry. Please try again.");
      }
      router.push(`/play/${type}/${payload.gameId}`);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Unable to create the retry. Please try again."
      );
      setPendingRetry(null);
    }
  };

  return (
    <div className="space-y-3">
      {difficulty === null ? (
        <p className="text-sm text-muted-foreground" role="note">
          Difficulty was not saved for this older quiz; a retry will use medium difficulty.
        </p>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <PrimaryButton
          type="button"
          onClick={retryQuiz}
          disabled={pendingRetry !== null}
          className="w-full"
        >
          {pendingRetry === "quiz" ? (
            <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
          ) : null}
          Retry quiz
          {pendingRetry !== "quiz" ? <ArrowRight aria-hidden="true" /> : null}
        </PrimaryButton>
        {wrongAnswerCount > 0 ? (
          <SecondaryButton
            type="button"
            onClick={retryWrongAnswers}
            disabled={pendingRetry !== null}
            className="w-full"
          >
            {pendingRetry === "wrong" ? (
              <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : null}
            Retry wrong answers ({wrongAnswerCount})
          </SecondaryButton>
        ) : null}
        <SecondaryButton asChild className="w-full">
          <Link href={`/quiz?topic=${encodeURIComponent(topic)}`}>
            New quiz on this topic
          </Link>
        </SecondaryButton>
        <SecondaryButton asChild className="w-full">
          <Link href="/dashboard">Back to dashboard</Link>
        </SecondaryButton>
      </div>
      {errorMessage ? (
        <p className="text-sm font-medium text-destructive" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
