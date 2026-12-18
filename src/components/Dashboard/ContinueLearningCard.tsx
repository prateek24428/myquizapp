import Link from "next/link";
import { ArrowRight, RotateCcw } from "lucide-react";

type Props = {
  topic: string | null;
  score: number | null;
};

const cardClass =
  "flex h-full min-h-52 items-center rounded-2xl border border-violet-300/30 bg-violet-50/90 p-5 transition-all hover:-translate-y-0.5 hover:border-violet-400 hover:shadow-lg hover:shadow-violet-950/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 dark:border-violet-400/25 dark:bg-violet-950/50";

export default function ContinueLearningCard({ topic, score }: Props) {
  if (topic === null || score === null) {
    return (
      <article className={`${cardClass} text-slate-900 dark:text-white`}>
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-800 dark:bg-violet-400/10 dark:text-violet-200">
            <RotateCcw size={19} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="font-semibold">Continue learning</h2>
            <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
              Complete a quiz and we&apos;ll suggest what to practice next
            </p>
          </div>
        </div>
      </article>
    );
  }

  return (
    <Link
      href={`/quiz?topic=${encodeURIComponent(topic)}`}
      className={`${cardClass} text-slate-900 dark:text-white`}
    >
      <div className="flex w-full items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-800 dark:bg-violet-400/10 dark:text-violet-200">
          <RotateCcw size={19} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold">Continue learning</h2>
            <ArrowRight
              size={17}
              className="shrink-0 text-violet-700 dark:text-violet-300"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
            Retry <span className="font-semibold text-slate-950 dark:text-white">{topic}</span>
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Your lowest recorded quiz score: {score}%.
          </p>
        </div>
      </div>
    </Link>
  );
}
