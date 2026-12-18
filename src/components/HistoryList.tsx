"use client";

import { useMemo, useState } from "react";
import { format } from "date-fns";
import {
  ArrowUpRight,
  CircleHelp,
  CircleX,
  Clock3,
  Search,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Game, GameType } from "@prisma/client";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { PrimaryButton, SurfaceCard } from "@/components/ui/page-chrome";
import HistoryDeleteDialog from "@/components/HistoryDeleteDialog";

type HistoryGame = Pick<
  Game,
  "id" | "topic" | "timeStarted" | "timeEnded" | "gameType" | "isRetry"
> & {
  questions: { isCorrect: boolean | null }[];
};

type Props = {
  games: HistoryGame[];
};

const scoreStyle = (score: number) => {
  if (score >= 80) {
    return {
      className:
        "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200",
      Icon: Trophy,
    };
  }
  if (score >= 50) {
    return {
      className:
        "border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200",
      Icon: CircleHelp,
    };
  }
  return {
    className: "border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-200",
    Icon: CircleX,
  };
};

const formatDuration = (start: Date, end: Date) => {
  const totalSeconds = Math.max(
    0,
    Math.floor((end.getTime() - start.getTime()) / 1000)
  );
  return `${Math.floor(totalSeconds / 60)}m ${totalSeconds % 60}s`;
};

export default function HistoryList({ games }: Props) {
  const router = useRouter();
  const [visibleGames, setVisibleGames] = useState(games);
  const [typeFilter, setTypeFilter] = useState<"all" | GameType>("all");
  const [topicFilter, setTopicFilter] = useState("");

  const filteredGames = useMemo(() => {
    const search = topicFilter.trim().toLowerCase();
    return visibleGames.filter((game) => {
      const matchesType = typeFilter === "all" || game.gameType === typeFilter;
      const matchesTopic = !search || game.topic.toLowerCase().includes(search);
      return matchesType && matchesTopic;
    });
  }, [visibleGames, topicFilter, typeFilter]);

  const deleteGame = async (gameId: string) => {
    const previousGames = visibleGames;
    setVisibleGames((currentGames) =>
      currentGames.filter((game) => game.id !== gameId)
    );

    try {
      const response = await fetch(`/api/history/${encodeURIComponent(gameId)}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to delete this quiz. Try again.");
      }

      toast.success("Quiz deleted");
      router.refresh();
    } catch (error) {
      setVisibleGames(previousGames);
      throw new Error(
        error instanceof Error ? error.message : "Unable to delete this quiz. Try again."
      );
    }
  };

  if (visibleGames.length === 0) {
    return (
      <SurfaceCard className="flex flex-col items-start gap-5 p-6 sm:p-8">
        <div>
          <h2 className="text-xl font-semibold">No quizzes yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your completed quizzes and scores will appear here.
          </p>
        </div>
        <PrimaryButton asChild>
          <Link href="/quiz">
            Take your first quiz
            <ArrowUpRight aria-hidden="true" />
          </Link>
        </PrimaryButton>
      </SurfaceCard>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(15rem,0.65fr)]">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter quizzes by type">
          {(
            [
              ["all", "All"],
              ["mcq", "Multiple choice"],
              ["open_ended", "Open ended"],
            ] as const
          ).map(([type, label]) => (
            <PrimaryButton
              key={type}
              type="button"
              aria-pressed={typeFilter === type}
              className={
                typeFilter === type
                  ? "h-10"
                  : "h-10 border-border bg-background/40 text-foreground hover:border-violet-500/40 hover:bg-muted"
              }
              onClick={() => setTypeFilter(type)}
            >
              {label}
            </PrimaryButton>
          ))}
        </div>
        <label className="relative block">
          <span className="sr-only">Search quiz topics</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={topicFilter}
            onChange={(event) => setTopicFilter(event.target.value)}
            placeholder="Search topics"
            className="h-10 bg-card/70 pl-9"
          />
        </label>
      </div>

      {filteredGames.length === 0 ? (
        <SurfaceCard className="p-6 text-center">
          <p className="font-medium">No quizzes match those filters.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try another type or topic.
          </p>
        </SurfaceCard>
      ) : (
        <div className="space-y-3">
          {filteredGames.map((game) => {
            const totalQuestions = game.questions.length;
            const correctAnswers = game.questions.filter(
              (question) => question.isCorrect
            ).length;
            const score =
              totalQuestions === 0
                ? 0
                : Math.round((correctAnswers / totalQuestions) * 100);
            const style = scoreStyle(score);
            const ScoreIcon = style.Icon;

            return (
              <div key={game.id} className="flex items-center gap-3">
                <Link
                  href={`/statistics/${game.id}`}
                  aria-label={`View ${game.topic} quiz statistics, score ${score}%`}
                  className="block min-w-0 flex-1 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <SurfaceCard
                    clickable
                    className="flex h-full flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
                  >
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold tracking-tight">
                      {game.topic}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {format(game.timeStarted, "PPP 'at' p")}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                      <span className="rounded-full border border-border bg-muted/50 px-2.5 py-1 text-xs font-medium capitalize text-foreground">
                        {game.gameType === "mcq" ? "Multiple choice" : "Open ended"}
                      </span>
                      {game.isRetry ? (
                        <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-800 dark:text-violet-200">
                          Retry
                        </span>
                      ) : null}
                      <span>{correctAnswers}/{totalQuestions} correct</span>
                      {game.timeEnded ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 size={15} aria-hidden="true" />
                          {formatDuration(game.timeStarted, game.timeEnded)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-2 self-start rounded-full border px-3 py-1.5 text-sm font-semibold sm:self-auto ${style.className}`}
                  >
                    <ScoreIcon size={16} aria-hidden="true" />
                    {score}%
                  </span>
                  </SurfaceCard>
                </Link>
                <HistoryDeleteDialog
                  gameId={game.id}
                  topic={game.topic}
                  onDelete={deleteGame}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
