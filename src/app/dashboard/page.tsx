import { redirect } from "next/navigation";
import { getAuthSession } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import QuizMeCard from "@/components/Dashboard/QuizMeCard";
import HistoryCard from "@/components/Dashboard/HistoryCard";
import DashboardGreeting from "@/components/Dashboard/DashboardGreeting";
import StatCard from "@/components/Dashboard/StatCard";
import AutoTopics from "./AutoTopics";
import RecentQuizzes from "./RecentQuizzes";
import Particles from "@/components/Particles";
import AnimatedContent from "@/components/AnimatedContent";
import { BookOpenCheck, ChartNoAxesColumnIncreasing, Trophy } from "lucide-react";

export const metadata = {
  title: "Dashboard | Quizmify",
};

const Dashboard = async () => {
  const session = await getAuthSession();

  if (!session?.user) {
    return redirect("/");
  }

  const firstName = session.user.name?.trim().split(/\s+/)[0] || null;
  const games = await prisma.game.findMany({
    where: { userId: session.user.id },
    orderBy: { timeStarted: "desc" },
    select: {
      id: true,
      topic: true,
      timeStarted: true,
      questions: {
        select: {
          isCorrect: true,
          percentageCorrect: true,
        },
      },
    },
  });

  const completedGames = games.filter((game) => game.questions.length > 0);
  const getScore = (questions: typeof games[number]["questions"]) => {
    if (questions.length === 0) return null;

    const total = questions.reduce((sum, question) => {
      if (question.isCorrect !== null) return sum + (question.isCorrect ? 100 : 0);
      return sum + (question.percentageCorrect ?? 0);
    }, 0);

    return Math.round(total / questions.length);
  };

  const scoredGames = completedGames
    .map((game) => ({ ...game, score: getScore(game.questions) }))
    .filter((game): game is typeof game & { score: number } => game.score !== null);
  const averageScore =
    scoredGames.length > 0
      ? Math.round(scoredGames.reduce((sum, game) => sum + game.score, 0) / scoredGames.length)
      : 0;
  const bestScore = scoredGames.reduce((best, game) => Math.max(best, game.score), 0);
  const topicBestScores: Record<string, number> = {};
  for (const game of scoredGames) {
    const topic = game.topic.trim().toLowerCase();
    topicBestScores[topic] = Math.max(topicBestScores[topic] ?? 0, game.score);
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-4 pb-12 pt-32 text-slate-900 dark:text-white sm:px-6 lg:px-8">
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-[image:var(--app-scene-background)]"
        aria-hidden="true"
      />
      <div className="pointer-events-none fixed inset-0 z-0 opacity-10 dark:opacity-55" aria-hidden="true">
        <Particles
          particleCount={420}
          particleSpread={14}
          speed={0.08}
          particleColors={["#64748b", "#cbd5e1"]}
          particleBaseSize={100}
          sizeRandomness={0.85}
          moveParticlesOnHover
          particleHoverFactor={0.45}
          glow={0.6}
          twinkle={0.3}
          drift="up"
          driftSpeed={0.3}
          clickBurst={false}
          opacity={0.7}
          pixelRatio={undefined}
          style={undefined}
          className="h-full w-full"
        />
      </div>
      <AnimatedContent
        trigger="mount"
        distance={48}
        duration={1}
        ease="power2.out"
        initialOpacity={0}
        stagger={0.12}
        className="relative z-10 mx-auto max-w-6xl space-y-10"
      >
        <header>
          <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-300">Your learning space</p>
          <DashboardGreeting firstName={firstName} />
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">Ready to test your knowledge today?</p>
        </header>

        <section aria-label="Quiz statistics" className="grid gap-3 sm:grid-cols-3">
          <StatCard
            label="Quizzes"
            value={games.length}
            caption="All-time total"
            icon={BookOpenCheck}
          />
          <StatCard
            label="Average score"
            value={scoredGames.length > 0 ? `${averageScore}%` : "N/A"}
            caption="Across completed quizzes"
            icon={ChartNoAxesColumnIncreasing}
            score={scoredGames.length > 0 ? averageScore : undefined}
          />
          <StatCard
            label="Best score"
            value={scoredGames.length > 0 ? `${bestScore}%` : "N/A"}
            caption="Across all topics"
            icon={Trophy}
            score={scoredGames.length > 0 ? bestScore : undefined}
          />
        </section>

        <section aria-label="Quiz actions" className="grid gap-4 md:grid-cols-3">
          <h2 className="sr-only">Quick actions</h2>
          <div className="md:col-span-2">
            <QuizMeCard />
          </div>
          <div>
            <HistoryCard />
          </div>
        </section>

        <RecentQuizzes quizzes={scoredGames.slice(0, 3)} />

        <section aria-labelledby="explore-topics-title">
          <div className="mb-4">
            <h2 id="explore-topics-title" className="text-lg font-semibold">Explore topics</h2>
            <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">Pick a subject and make it your next challenge.</p>
          </div>
          <AutoTopics bestScores={topicBestScores} />
        </section>
      </AnimatedContent>
    </main>
  );
};

export default Dashboard;