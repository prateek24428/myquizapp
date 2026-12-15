import { CalendarDays } from "lucide-react";

type Props = {
  quizzesInLast7Days: number;
  hasHistory: boolean;
};

export default function QuizActivityCard({ quizzesInLast7Days, hasHistory }: Props) {
  return (
    <article className="flex h-full min-h-32 flex-col justify-between rounded-2xl border border-slate-200 bg-white/90 p-5 transition-colors hover:border-violet-300 motion-reduce:transition-none dark:border-slate-700/80 dark:bg-slate-950/85 dark:hover:border-violet-400/60">
      <div className="flex items-center gap-2">
        <CalendarDays size={18} className="text-violet-700 dark:text-violet-300" aria-hidden="true" />
        <h2 className="font-semibold text-slate-950 dark:text-white">Weekly activity</h2>
      </div>
      {hasHistory ? (
        <p className="mt-3 text-sm text-slate-700 dark:text-slate-300">
          <span className="text-2xl font-semibold text-slate-950 dark:text-white">
            {quizzesInLast7Days}
          </span>{" "}
          quizzes started in the last 7 days
        </p>
      ) : (
        <p className="mt-3 text-sm leading-6 text-slate-700 dark:text-slate-300">
          Your activity summary will appear here after your first quiz.
        </p>
      )}
    </article>
  );
}
