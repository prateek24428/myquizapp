import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAuthSession } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import { CheckCircle2, XCircle } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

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

  return (
    <main className="w-full max-w-5xl px-4 py-10 mx-auto mt-12">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-sm text-muted-foreground">Quiz statistics</p>
          <h1 className="text-3xl font-bold">{game.topic}</h1>
        </div>
        <Link href="/dashboard" className="text-sm underline underline-offset-4">
          Back to dashboard
        </Link>
      </div>

      <div className="grid gap-4 mb-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardDescription>Score</CardDescription><CardTitle className="text-3xl">{score}%</CardTitle></CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Correct</CardDescription><CardTitle className="text-3xl text-green-600">{correctAnswers}</CardTitle></CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Incorrect</CardDescription><CardTitle className="text-3xl text-red-600">{wrongAnswers}</CardTitle></CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardDescription>Time</CardDescription><CardTitle className="text-3xl">{minutes}m {seconds}s</CardTitle></CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Question review</CardTitle>
          <CardDescription>Review each answer from this quiz.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {game.questions.map((question, index) => (
            <div key={question.id} className="p-4 border rounded-lg">
              <div className="flex items-start gap-3">
                {question.isCorrect ? (
                  <CheckCircle2 className="mt-1 text-green-600 shrink-0" />
                ) : (
                  <XCircle className="mt-1 text-red-600 shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="font-medium">{index + 1}. {question.question}</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Your answer: {question.userAnswer ?? "No answer"}
                  </p>
                  {!question.isCorrect && (
                    <p className="text-sm text-green-700">Correct answer: {question.answer}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </main>
  );
};

export default StatisticsPage;
