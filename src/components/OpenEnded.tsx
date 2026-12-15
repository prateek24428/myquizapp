"use client";

import { formatTimeDelta } from "@/lib/utils";
import { Game, Question } from "@prisma/client";
import { differenceInSeconds } from "date-fns";
import { BarChart, ChevronRight, Loader2, Timer } from "lucide-react";
import React from "react";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import { Card, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button, buttonVariants } from "./ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";

type CheckAnswerPayload = {
  questionId: string;
  userAnswer: string;
};

type Props = {
  game: Game & {
    questions: Pick<Question, "id" | "question" | "answer">[];
  };
};

const OpenEnded = ({ game }: Props) => {
  const [questionIndex, setQuestionIndex] = React.useState(0);
  const [userAnswer, setUserAnswer] = React.useState("");
  const [hasEnded, setHasEnded] = React.useState(false);
  const [now, setNow] = React.useState(new Date());
  const safeQuestionIndex = Math.min(
    questionIndex,
    Math.max(game.questions.length - 1, 0)
  );
  const currentQuestion = game.questions[safeQuestionIndex];

  React.useEffect(() => {
    const interval = setInterval(() => {
      if (!hasEnded) {
        setNow(new Date());
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [hasEnded]);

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
      return response.data as {
        percentageSimilarity: number;
        isCorrect: boolean;
      };
    },
  });

  const handleNext = React.useCallback(() => {
    checkAnswer(undefined, {
      onSuccess: async ({ percentageSimilarity, isCorrect }) => {
        if (isCorrect) {
          toast.success(`Correct answer (${percentageSimilarity}%)`, {
            className: "bg-green-600! text-white!",
          });
        } else {
          toast.error(`Answer needs improvement (${percentageSimilarity}%)`, {
            className: "bg-red-600! text-white!",
          });
        }

        if (questionIndex === game.questions.length - 1) {
          try {
            await axios.post("/api/endGame", { gameId: game.id });
          } finally {
            setHasEnded(true);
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
  }, [checkAnswer, game.id, game.questions.length, questionIndex]);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" && !isChecking) {
        handleNext();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleNext, isChecking]);

  if (!currentQuestion) {
    return (
      <div className="flex items-center justify-center min-h-screen px-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>Question unavailable</CardTitle>
            <CardDescription>This game does not have a question available.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (hasEnded) {
    return (
      <div className="absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
        <div className="px-4 py-2 font-semibold text-white bg-green-500 rounded-md whitespace-nowrap">
          You complete in {formatTimeDelta(differenceInSeconds(now, game.timeStarted))}
        </div>
        <Link href={`/statistics/${game.id}`} className={cn(buttonVariants(), "mt-2")}>
          View Statistics
          <BarChart className="w-4 h-4 ml-2" />
        </Link>
      </div>
    );
  }

  return (
    <div className="absolute top-1/2 left-1/2 w-[90vw] max-w-4xl -translate-x-1/2 -translate-y-1/2 md:w-[80vw]">
      <div className="flex flex-row justify-between">
        <div className="flex flex-col">
          <p>
            <span className="mr-2 text-slate-600 dark:text-slate-400">Topic</span>
            <span className="rounded-lg bg-slate-200 px-2 py-2 text-slate-900 dark:bg-slate-800 dark:text-white">{game.topic}</span>
          </p>
          <div className="flex self-start mt-3 text-slate-600 dark:text-slate-400">
            <Timer className="mr-2" />
            {formatTimeDelta(differenceInSeconds(now, game.timeStarted))}
          </div>
        </div>
      </div>

      <Card className="w-full mt-4">
        <CardHeader className="flex flex-row items-center">
          <CardTitle className="mr-5 text-center divide-y divide-zinc-600/50">
            <div>{safeQuestionIndex + 1}</div>
            <div className="text-base text-slate-600 dark:text-slate-400">{game.questions.length}</div>
          </CardTitle>
          <CardDescription className="flex-grow text-lg">{currentQuestion.question}</CardDescription>
        </CardHeader>
      </Card>

      <div className="flex flex-col items-center justify-center w-full mt-4">
        <textarea
          value={userAnswer}
          onChange={(event) => setUserAnswer(event.target.value)}
          placeholder="Write your answer..."
          className="w-full min-h-32 rounded-md border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-ring"
          disabled={isChecking}
        />
        <Button className="mt-4" onClick={handleNext} disabled={isChecking}>
          {isChecking && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Next <ChevronRight className="w-4 h-5 ml-2" />
        </Button>
      </div>
    </div>
  );
};

export default OpenEnded;
