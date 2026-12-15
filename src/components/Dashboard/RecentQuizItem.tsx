import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

type Props = {
  id: string;
  topic: string;
  score: number;
  timeStarted: Date;
};

export default function RecentQuizItem({ id, topic, score, timeStarted }: Props) {
  return (
    <li>
      <Link
        href={`/statistics/${id}`}
        className="flex min-h-16 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/90 px-4 py-3 transition-colors hover:border-violet-300 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100 dark:border-slate-700/80 dark:bg-slate-950 dark:hover:border-violet-400/60 dark:hover:bg-slate-900"
      >
        <span className="min-w-0">
          <span className="block truncate font-medium text-slate-950 dark:text-white">{topic}</span>
          <time
            dateTime={timeStarted.toISOString()}
            className="mt-1 block text-sm text-slate-600 dark:text-slate-300"
          >
            {formatDistanceToNow(timeStarted, { addSuffix: true })}
          </time>
        </span>
        <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-200">
          {score}%
        </span>
      </Link>
    </li>
  );
}
