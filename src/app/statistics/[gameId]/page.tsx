import { getAuthSession } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import { ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  PageHeader,
  PageShell,
  PrimaryButton,
  SecondaryButton,
  SurfaceCard,
} from "@/components/ui/page-chrome";

 type Props = {
  params: Promise<{
    gameId: string;
  }>;
};

const StatisticsPage = async ({ params }: Props) => {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    redirect("/");
  }

  const { gameId } = await params;
  const game = await prisma.game.findFirst({
    where: {
      id: gameId,
      userId: session.user.id,
    },
    include: {
      questions: {
        orderBy: { id: "asc" },
        select: {
          id: true,
          question: true,
          answer: true,
          userAnswer: true,
          isCorrect: true,
        },
      },
    },
  });

  if (!game) {
    notFound();
  }

  const correctAnswers = game.questions.filter((question) => question.isCorrect).length;
  const totalQuestions = game.questions.length;
  const wrongAnswers = totalQuestions - correctAnswers;
  const score = totalQuestions === 0
    ? 0
    : Math.round((correctAnswers / totalQuestions) * 100);
  const endedAt = game.timeEnded ?? new Date();
  const durationSeconds = Math.max(
    0,
    Math.floor((endedAt.getTime() - game.timeStarted.getTime()) / 1000)
  );
  const minutes = Math.floor(durationSeconds / 60);
  const seconds = durationSeconds % 60;
  const scoreTone =
    score >= 80
      ? {
          ring: "text-emerald-500",
          text: "text-emerald-700 dark:text-emerald-300",
        }
      : score >= 50
        ? {
            ring: "text-amber-500",
            text: "text-amber-800 dark:text-amber-300",
          }
        : {
            ring: "text-rose-500",
            text: "text-rose-700 dark:text-rose-300",
          };
  const ringCircumference = 2 * Math.PI * 48;

  return (
    <PageShell maxWidth="5xl">
      <PageHeader
        eyebrow="Quiz statistics"
        title={game.topic}
        subtitle="A summary of your score and answers for this quiz."
      />

      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SurfaceCard className="flex min-h-44 items-center justify-center gap-4 p-5">
          <div
            className="relative size-32 shrink-0"
            role="img"
            aria-label={`Quiz score: ${score}%`}
          >
            <svg viewBox="0 0 112 112" className="size-full -rotate-90" aria-hidden="true">
              <circle
                cx="56"
                cy="56"
                r="48"
                fill="none"
                stroke="currentColor"
                strokeWidth="9"
                className="text-muted"
              />
              <circle
                cx="56"
                cy="56"
                r="48"
                fill="none"
                stroke="currentColor"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringCircumference * (1 - score / 100)}
                className={scoreTone.ring}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-3xl font-bold tabular-nums ${scoreTone.text}`}>
                {score}%
              </span>
              <span className="text-xs text-muted-foreground">Score</span>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard className="flex min-h-44 flex-col justify-center p-5">
          <p className="text-sm font-medium text-muted-foreground">Correct</p>
          <p className="mt-2 text-4xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-300">
            {correctAnswers}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">answers</p>
        </SurfaceCard>

        <SurfaceCard className="flex min-h-44 flex-col justify-center p-5">
          <p className="text-sm font-medium text-muted-foreground">Incorrect</p>
          <p className="mt-2 text-4xl font-semibold tabular-nums text-rose-700 dark:text-rose-300">
            {wrongAnswers}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">answers</p>
        </SurfaceCard>

        <SurfaceCard className="flex min-h-44 flex-col justify-center p-5">
          <p className="text-sm font-medium text-muted-foreground">Time</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">
            {minutes}m {seconds}s
          </p>
          <p className="mt-1 text-sm text-muted-foreground">total duration</p>
        </SurfaceCard>
      </div>

      <section aria-labelledby="question-review-heading">
        <div className="mb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-700 dark:text-violet-300">
            Review
          </p>
          <h2 id="question-review-heading" className="mt-1 text-2xl font-semibold">
            Question review
          </h2>
        </div>
        <div className="space-y-3">
          {game.questions.map((question, index) => (
            <SurfaceCard
              key={question.id}
              className={`border-l-4 p-5 sm:p-6 ${
                question.isCorrect
                  ? "border-l-emerald-500"
                  : "border-l-rose-500"
              }`}
            >
              <div className="flex items-start gap-3">
                {question.isCorrect ? (
                  <CheckCircle2
                    className="mt-1 size-5 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-label="Correct"
                  />
                ) : (
                  <XCircle
                    className="mt-1 size-5 shrink-0 text-rose-600 dark:text-rose-400"
                    aria-label="Incorrect"
                  />
                )}
                <div className="min-w-0 space-y-3">
                  <h3 className="font-semibold leading-6">
                    {index + 1}. {question.question}
                  </h3>
                  <p className="text-sm leading-6 text-muted-foreground">
                    <span className="font-medium text-foreground">Your answer: </span>
                    {question.userAnswer ? (
                      question.userAnswer
                    ) : (
                      <span className="italic text-muted-foreground">No answer</span>
                    )}
                  </p>
                  <p className="text-sm leading-6 text-muted-foreground">
                    <span className="font-medium text-foreground">Correct answer: </span>
                    {question.answer}
                  </p>
                </div>
              </div>
            </SurfaceCard>
          ))}
        </div>
      </section>

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <SecondaryButton asChild className="w-full sm:w-auto">
          <Link href="/dashboard">Back to dashboard</Link>
        </SecondaryButton>
        <PrimaryButton asChild className="w-full sm:w-auto">
          <Link href={`/quiz?topic=${encodeURIComponent(game.topic)}`}>
            Retry this quiz
            <ArrowRight aria-hidden="true" />
          </Link>
        </PrimaryButton>
      </div>
    </PageShell>
  );
};

export default StatisticsPage;
