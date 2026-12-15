"use client";

import { formatTimeDelta } from "@/lib/utils";
import { Game, Question } from "@prisma/client";
import { differenceInSeconds } from "date-fns";
import { ChevronRight, Loader2, Timer } from "lucide-react";
import React from "react";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import {
  PageShell,
  PrimaryButton,
  SurfaceCard,
} from "@/components/ui/page-chrome";

type CheckAnswerPayload = {
  questionId: string;
  userAnswer: string;
};

type Props = {
  game: Game & {
    questions: Pick<Question, "id" | "question">[];
  };
};

const OpenEnded = ({ game }: Props) => {
  const router = useRouter();
  const [questionIndex, setQuestionIndex] = React.useState(0);
  const [userAnswer, setUserAnswer] = React.useState("");
  const [isFinishing, setIsFinishing] = React.useState(false);
  const [now, setNow] = React.useState(new Date());
  const safeQuestionIndex = Math.min(
    questionIndex,
    Math.max(game.questions.length - 1, 0)
  );
  const currentQuestion = game.questions[safeQuestionIndex];

  React.useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const { mutate: checkAnswer, isPending: isChecking } = useMutation({
    mutationFn: async () => {
      if (!currentQuestion) {
        throw new Error("Question unavailable.");
      }
      if (!userAnswer.trim()) {
        throw new Error("Please enter an answer first.");
      }

      const payload: CheckAnswerPayload = {
        questionId: currentQuestion.id,
        userAnswer: userAnswer.trim(),
      };
      const response = await axios.post("/api/checkAnswer", payload);
      return response.data;
    },
  });

  const handleNext = React.useCallback(() => {
    if (isFinishing) return;

    checkAnswer(undefined, {
      onSuccess: async () => {
        if (questionIndex === game.questions.length - 1) {
          setIsFinishing(true);
          try {
            await axios.post("/api/endGame", { gameId: game.id });
            router.replace(`/statistics/${game.id}`);
          } catch (error) {
            setIsFinishing(false);
            toast.error(
              axios.isAxiosError<{ error?: string }>(error)
                ? error.response?.data?.error ?? "Unable to finish the quiz."
                : "Unable to finish the quiz."
            );
          }
          return;
        }

        setQuestionIndex((previousIndex) => previousIndex + 1);
        setUserAnswer("");
      },
      onError: (error) => {
        if (axios.isAxiosError<{ details?: string; error?: string }>(error)) {
          const message = error.response?.data?.details ?? error.response?.data?.error;
          toast.error(message ?? "Unable to check the answer.");
          return;
        }

        toast.error(error instanceof Error ? error.message : "Unable to check the answer.");
      },
    });
  }, [checkAnswer, game.id, game.questions.length, isFinishing, questionIndex, router]);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" && !isChecking && !isFinishing) {
        handleNext();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, isChecking, isFinishing]);

  if (!currentQuestion) {
    return (
      <PageShell maxWidth="2xl" centered>
        <SurfaceCard className="w-full p-6">
          <h1 className="text-2xl font-semibold">Question unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This game does not have a question available.
          </p>
        </SurfaceCard>
      </PageShell>
    );
  }

  return (
    <PageShell maxWidth="2xl" centered>
      <div className="w-full space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="text-sm text-muted-foreground">Topic</span>
            <span className="min-w-0 truncate rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-sm font-medium text-violet-900 dark:text-violet-100">
              {game.topic}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2 text-sm tabular-nums text-muted-foreground">
            <Timer size={17} aria-hidden="true" />
            {formatTimeDelta(differenceInSeconds(now, game.timeStarted))}
          </div>
        </div>

        <div className="space-y-2" aria-label="Quiz progress">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-foreground">
              Question {safeQuestionIndex + 1} of {game.questions.length}
            </span>
            <span className="text-muted-foreground">
              {Math.round(((safeQuestionIndex + 1) / game.questions.length) * 100)}%
            </span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Quiz progress"
            aria-valuemin={0}
            aria-valuemax={game.questions.length}
            aria-valuenow={safeQuestionIndex + 1}
          >
            <div
              className="h-full rounded-full bg-violet-600 transition-[width] motion-reduce:transition-none"
              style={{
                width: `${((safeQuestionIndex + 1) / game.questions.length) * 100}%`,
              }}
            />
          </div>
        </div>

        <SurfaceCard className="p-5 sm:p-7">
          <h1 className="text-xl font-semibold leading-relaxed tracking-tight sm:text-2xl">
            {currentQuestion.question}
          </h1>
        </SurfaceCard>

        <SurfaceCard className="space-y-3 p-3 sm:p-4">
          <label htmlFor="open-ended-answer" className="sr-only">
            Your answer
          </label>
          <textarea
            id="open-ended-answer"
            value={userAnswer}
            onChange={(event) => setUserAnswer(event.target.value)}
            placeholder="Write your answer..."
            className="min-h-40 w-full resize-y rounded-xl border border-border bg-background/50 p-4 text-base leading-7 text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500/50"
            disabled={isChecking || isFinishing}
          />
          <div className="flex items-center justify-between gap-3 px-1">
            <span className="text-xs text-muted-foreground">
              Explain your thinking in your own words.
            </span>
            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
              {userAnswer.length} characters
            </span>
          </div>
        </SurfaceCard>

        <div className="flex justify-end">
          <PrimaryButton
            className="h-11 min-w-32"
            onClick={handleNext}
            disabled={isChecking || isFinishing}
          >
            {(isChecking || isFinishing) && (
              <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
            )}
            {safeQuestionIndex === game.questions.length - 1 ? "Finish quiz" : "Next"}
            <ChevronRight aria-hidden="true" />
          </PrimaryButton>
        </div>
      </div>
    </PageShell>
  );
};

export default OpenEnded;
