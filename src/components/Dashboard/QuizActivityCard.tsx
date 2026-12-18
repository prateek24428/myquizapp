"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Flame } from "lucide-react";
import { calculateStreakStats } from "@/lib/streak";

type Props = {
  completedAt: string[];
};

const goalOptions = [1, 3, 5] as const;
type DailyGoal = (typeof goalOptions)[number];
const goalStorageKey = "myquizapp:daily-quiz-goal";

export default function QuizActivityCard({ completedAt }: Props) {
  const [dailyGoal, setDailyGoal] = useState<DailyGoal>(3);
  const [now, setNow] = useState<Date | null>(null);
  const stats = useMemo(
    () => (now ? calculateStreakStats(completedAt, now) : null),
    [completedAt, now]
  );

  useEffect(() => {
    const storageTimer = window.setTimeout(() => {
      setNow(new Date());
      try {
        const savedGoal = Number(window.localStorage.getItem(goalStorageKey));
        if (goalOptions.includes(savedGoal as DailyGoal)) {
          setDailyGoal(savedGoal as DailyGoal);
        }
      } catch {
        // Storage may be unavailable; the default goal remains usable.
      }
    }, 0);
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => {
      window.clearTimeout(storageTimer);
      window.clearInterval(timer);
    };
  }, []);

  const updateGoal = (value: string) => {
    const nextGoal = Number(value);
    if (!goalOptions.includes(nextGoal as DailyGoal)) return;
    setDailyGoal(nextGoal as DailyGoal);
    try {
      window.localStorage.setItem(goalStorageKey, String(nextGoal));
    } catch {
      // Keep the choice for this page session when persistence is unavailable.
    }
  };

  const goalReached = stats !== null && stats.quizzesToday >= dailyGoal;

  return (
    <article className="flex h-full min-h-52 flex-col rounded-2xl border border-slate-200 bg-white/90 p-5 transition-colors hover:border-violet-300 motion-reduce:transition-none dark:border-slate-700/80 dark:bg-slate-950/85 dark:hover:border-violet-400/60">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Flame size={19} className="shrink-0 text-amber-500" aria-hidden="true" />
          <h2 className="font-semibold text-slate-950 dark:text-white">Streak &amp; daily goal</h2>
        </div>
        <label className="flex shrink-0 items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
          <span className="sr-only">Daily quiz goal</span>
          <select
            aria-label="Daily quiz goal"
            value={dailyGoal}
            onChange={(event) => updateGoal(event.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          >
            {goalOptions.map((goal) => (
              <option key={goal} value={goal}>{goal} / day</option>
            ))}
          </select>
        </label>
      </div>
      {stats ? (
        <>
          {completedAt.length === 0 ? (
            <p className="mt-5 text-sm leading-6 text-slate-700 dark:text-slate-300">
              Take a quiz to start your streak
            </p>
          ) : (
            <>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-2 text-sm text-slate-700 dark:text-slate-300">
                <span className="text-2xl font-semibold text-slate-950 dark:text-white">
                  {stats.currentStreak}-day streak
                </span>
                {stats.currentStreak > 0 && stats.quizzesToday === 0 ? (
                  <span>Play today to keep it</span>
                ) : null}
              </p>
              {stats.bestStreak > 0 ? (
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Best streak: {stats.bestStreak} {stats.bestStreak === 1 ? "day" : "days"}
                </p>
              ) : null}
            </>
          )}
          <div
            className="mt-4 flex items-center justify-between gap-2"
            role="list"
            aria-label="Quiz activity for the last seven days"
          >
            {stats.days.map((day) => (
              <div
                key={day.key}
                role="listitem"
                aria-label={`${day.label}: ${day.hasQuiz ? "played" : "no quiz"}${day.isToday ? ", today" : ""}`}
                className={`flex size-8 items-center justify-center rounded-full border text-[10px] font-semibold ${
                  day.hasQuiz
                    ? "border-violet-600 bg-violet-600 text-white"
                    : "border-slate-400 text-slate-600 dark:border-slate-500 dark:text-slate-300"
                } ${day.isToday ? "ring-2 ring-violet-400 ring-offset-2 ring-offset-white dark:ring-offset-slate-950" : ""}`}
              >
                {day.label.slice(0, 1)}
              </div>
            ))}
          </div>
          <div className="mt-auto pt-5">
            <div className="mb-2 flex items-center justify-between gap-3 text-sm">
              <p
                className={
                  goalReached
                    ? "font-medium text-emerald-700 dark:text-emerald-300"
                    : "text-slate-700 dark:text-slate-300"
                }
              >
                {stats.quizzesToday} of {dailyGoal} quizzes today
              </p>
              {goalReached ? (
                <Check
                  size={17}
                  className="text-emerald-600 dark:text-emerald-400"
                  aria-label="Daily goal reached"
                />
              ) : null}
            </div>
            <div
              className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
              role="progressbar"
              aria-label="Daily quiz goal progress"
              aria-valuemin={0}
              aria-valuemax={dailyGoal}
              aria-valuenow={Math.min(stats.quizzesToday, dailyGoal)}
            >
              <div
                className={`h-full rounded-full transition-[width] motion-reduce:transition-none ${goalReached ? "bg-emerald-500" : "bg-violet-600"}`}
                style={{ width: `${Math.min(100, (stats.quizzesToday / dailyGoal) * 100)}%` }}
              />
            </div>
          </div>
        </>
      ) : (
        <p className="mt-5 text-sm text-slate-700 dark:text-slate-300" aria-live="polite">
          Loading activity...
        </p>
      )}
    </article>
  );
}
