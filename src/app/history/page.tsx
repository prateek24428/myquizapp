import { getAuthSession } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { redirect } from "next/navigation";
import HistoryList from "@/components/HistoryList";
import {
  PageHeader,
  PageShell,
  SecondaryButton,
} from "@/components/ui/page-chrome";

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
    <PageShell maxWidth="5xl">
      <PageHeader
        eyebrow="Your activity"
        title="Quiz history"
        subtitle={`${games.length} ${games.length === 1 ? "quiz" : "quizzes"} played`}
        action={
          <SecondaryButton asChild>
            <Link href="/dashboard">Back to dashboard</Link>
          </SecondaryButton>
        }
      />
      <HistoryList games={games} />
    </PageShell>
  );
};

export default HistoryPage;
