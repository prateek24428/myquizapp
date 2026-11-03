import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAuthSession } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import { format } from "date-fns";
import { ArrowRight, CheckCircle2, Clock3 } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata = {
  title: "History | MyQuizApp",
};

const HistoryPage = async () => {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    redirect("/");
  }

  const games = await prisma.game.findMany({
    where: { userId: session.user.id },
    orderBy: { timeStarted: "desc" },
    include: {
      questions: {
        select: { isCorrect: true },
      },
    },
  });

  return (
    <main className="w-full max-w-4xl px-4 py-10 mx-auto mt-12">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-muted-foreground">Your quiz activity</p>
          <h1 className="text-3xl font-bold">History</h1>
        </div>
        <Link href="/dashboard" className="text-sm underline underline-offset-4">
          Back to dashboard
        </Link>
      </div>

      {games.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No quiz history yet</CardTitle>
            <CardDescription>Complete a quiz and it will appear here.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/quiz" className="text-sm underline underline-offset-4">
              Create a quiz
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {games.map((game) => {
            const totalQuestions = game.questions.length;
            const correctAnswers = game.questions.filter((question) => question.isCorrect).length;
            const score = totalQuestions === 0
              ? 0
              : Math.round((correctAnswers / totalQuestions) * 100);
            const durationSeconds = game.timeEnded
              ? Math.max(0, Math.floor((game.timeEnded.getTime() - game.timeStarted.getTime()) / 1000))
              : null;

            return (
              <Link key={game.id} href={`/statistics/${game.id}`} className="block transition-opacity hover:opacity-75">
                <Card>
                  <CardHeader className="flex flex-row items-start justify-between gap-4">
                    <div>
                      <CardTitle>{game.topic}</CardTitle>
                      <CardDescription>{format(game.timeStarted, "PPP p")}</CardDescription>
                    </div>
                    <ArrowRight className="mt-1 shrink-0" />
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                      {score}% score
                    </span>
                    <span>{correctAnswers}/{totalQuestions} correct</span>
                    {durationSeconds !== null && (
                      <span className="flex items-center gap-1">
                        <Clock3 className="h-4 w-4" />
                        {Math.floor(durationSeconds / 60)}m {durationSeconds % 60}s
                      </span>
                    )}
                    <span className="capitalize">{game.gameType.replace("_", " ")}</span>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
};

export default HistoryPage;
