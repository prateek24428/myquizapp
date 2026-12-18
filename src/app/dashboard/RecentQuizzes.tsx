import Link from "next/link";
import { BookOpenCheck } from "lucide-react";
import RecentQuizItem from "@/components/Dashboard/RecentQuizItem";
import { SecondaryButton, SurfaceCard } from "@/components/ui/page-chrome";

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
        {quizzes.length > 0 ? (
          <Link
            href="/history"
            className="shrink-0 rounded-md text-sm font-medium text-violet-800 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 dark:text-violet-300"
          >
            View all
          </Link>
        ) : null}
      </div>

      {quizzes.length > 0 ? (
        <ul className={`min-h-[20rem] space-y-3 ${staggerClassName}`}>
          {quizzes.map((quiz) => (
            <RecentQuizItem key={quiz.id} {...quiz} />
          ))}
        </ul>
      ) : (
        <SurfaceCard className="flex min-h-[20rem] flex-col items-center justify-center p-6 text-center">
          <BookOpenCheck
            size={28}
            className="text-violet-700 dark:text-violet-300"
            aria-hidden="true"
          />
          <h4 className="mt-3 text-lg font-semibold text-slate-950 dark:text-white">
            No quizzes yet
          </h4>
          <p className="mt-2 max-w-xs text-sm leading-6 text-slate-700 dark:text-slate-300">
            Your latest attempts will show up here
          </p>
          <SecondaryButton asChild className="mt-5">
            <Link href="/quiz">Start a quiz</Link>
          </SecondaryButton>
        </SurfaceCard>
      )}
    </section>
  );
}
