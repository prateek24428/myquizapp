import Link from "next/link";
import { ArrowRight, BookOpenCheck } from "lucide-react";
import {
  PrimaryButton,
  SecondaryButton,
  SurfaceCard,
} from "@/components/ui/page-chrome";

const suggestedTopics = ["Python", "JavaScript", "History", "Biology"];

export default function FirstRunWelcomeCard() {
  return (
    <SurfaceCard className="flex h-full min-h-72 flex-col justify-center p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-800 dark:bg-violet-400/10 dark:text-violet-200">
          <BookOpenCheck size={23} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-semibold text-slate-950 dark:text-white">
            Take your first quiz
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
            Your scores, streak and progress will show up here.
          </p>
        </div>
      </div>

      <PrimaryButton asChild className="mt-6 w-full sm:w-auto">
        <Link href="/quiz">
          Start a quiz
          <ArrowRight aria-hidden="true" />
        </Link>
      </PrimaryButton>

      <div className="mt-6">
        <p className="mb-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          Or pick a topic
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Suggested quiz topics">
          {suggestedTopics.map((topic) => (
            <SecondaryButton
              key={topic}
              asChild
              size="sm"
              className="h-9"
            >
              <Link href={`/quiz?topic=${encodeURIComponent(topic)}`}>{topic}</Link>
            </SecondaryButton>
          ))}
        </div>
      </div>
    </SurfaceCard>
  );
}
