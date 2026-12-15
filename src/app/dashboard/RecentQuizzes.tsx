import Link from "next/link";
import RecentQuizItem from "@/components/Dashboard/RecentQuizItem";

type Quiz = {
  id: string;
  topic: string;
  timeStarted: Date;
  score: number;
};

type Props = {
  quizzes: Quiz[];
  headingLevel?: "h2" | "h3";
  staggerClassName?: string;
};

export default function RecentQuizzes({
  quizzes,
  headingLevel = "h2",
  staggerClassName = "",
}: Props) {
  const Heading = headingLevel;

  return (
    <section aria-labelledby="recent-quizzes-title">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <Heading id="recent-quizzes-title" className="text-xl font-semibold text-slate-950 dark:text-white">
            Recent quizzes
          </Heading>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Your latest completed attempts.
          </p>
        </div>
        <Link
          href="/history"
          className="shrink-0 rounded-md text-sm font-medium text-violet-800 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-violet-300"
        >
          View all
        </Link>
      </div>

      {quizzes.length > 0 ? (
        <ul className={`space-y-3 ${staggerClassName}`}>
          {quizzes.map((quiz) => (
            <RecentQuizItem key={quiz.id} {...quiz} />
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 px-5 py-6 dark:border-slate-700 dark:bg-slate-950/80">
          <p className="text-sm text-slate-700 dark:text-slate-300">
            Your completed quizzes will show up here. Ready to get started?
          </p>
          <Link
            href="/quiz"
            className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-violet-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:bg-violet-800 motion-reduce:transition-none"
          >
            Take your first quiz
          </Link>
        </div>
      )}
    </section>
  );
}
