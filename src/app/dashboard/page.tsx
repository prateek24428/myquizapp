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
import { BookOpenCheck, ChartNoAxesColumnIncreasing, ChevronDown, Trophy } from "lucide-react";
import ScrollSection from "@/components/Dashboard/ScrollSection";
import SectionDots from "@/components/Dashboard/SectionDots";
import scrollStyles from "@/components/Dashboard/ScrollSection.module.css";
import ContinueLearningCard from "@/components/Dashboard/ContinueLearningCard";
import QuizActivityCard from "@/components/Dashboard/QuizActivityCard";
import ScoreHistoryChart from "@/components/Dashboard/ScoreHistoryChart";

export const metadata = {
  title: "Dashboard | Quizmify",
};

const sectionNavigation = [
  { id: "overview", title: "Overview" },
  { id: "your-progress", title: "Your progress" },
  { id: "explore-topics", title: "Explore topics" },
];

const countQuizzesFromLastSevenDays = (games: { timeStarted: Date }[]) => {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return games.filter((game) => game.timeStarted.getTime() >= weekAgo).length;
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
  const lowestScoreGame = scoredGames.reduce<(typeof scoredGames)[number] | null>(
    (lowest, game) => (lowest === null || game.score < lowest.score ? game : lowest),
    null
  );
  const quizzesInLast7Days = countQuizzesFromLastSevenDays(games);
  const scoreChartQuizzes = scoredGames
    .slice(0, 10)
    .reverse()
    .map(({ id, topic, score, timeStarted }) => ({
      id,
      topic,
      score,
      timeStarted: timeStarted.toISOString(),
    }));
  const topicBestScores: Record<string, number> = {};
  for (const game of scoredGames) {
    const topic = game.topic.trim().toLowerCase();
    topicBestScores[topic] = Math.max(topicBestScores[topic] ?? 0, game.score);
  }

  return (
    <main className="relative min-h-screen text-slate-900 dark:text-white">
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
      <div id="dashboard-scroll-container" className={`relative z-10 ${scrollStyles.container}`}>
        <ScrollSection
          id="overview"
          eyebrow="Overview"
          title={<DashboardGreeting firstName={firstName} />}
          headingLevel="h1"
          titleClassName="text-5xl leading-[0.96] sm:text-6xl lg:text-7xl"
        >
          <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(19rem,0.85fr)]">
            <div>
              <p className="mb-6 max-w-xl text-lg leading-7 text-slate-700 dark:text-slate-300">
                Ready to test your knowledge and build a learning habit?
              </p>
              <h2 className="sr-only">Quiz actions</h2>
              <div className={`${scrollStyles.stagger} grid gap-4 md:grid-cols-2`}>
                <QuizMeCard />
                <HistoryCard />
              </div>
              <div className={`${scrollStyles.stagger} mt-4 grid gap-4 md:grid-cols-2`}>
                <ContinueLearningCard
                  topic={lowestScoreGame?.topic ?? null}
                  score={lowestScoreGame?.score ?? null}
                />
                <QuizActivityCard
                  quizzesInLast7Days={quizzesInLast7Days}
                  hasHistory={games.length > 0}
                />
              </div>
            </div>
            <section
              aria-label="Quiz statistics"
              className={`${scrollStyles.stagger} grid gap-4 md:grid-cols-2 lg:grid-cols-1`}
            >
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
          </div>
          <div className={`${scrollStyles.hint} text-sm font-medium text-slate-700 dark:text-slate-300`}>
            <span>Scroll</span>
            <ChevronDown size={16} aria-hidden="true" />
          </div>
        </ScrollSection>

        <ScrollSection
          id="your-progress"
          eyebrow="Recent activity and scores"
          title="Your progress"
        >
          <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <RecentQuizzes
              quizzes={scoredGames.slice(0, 5)}
              headingLevel="h3"
              staggerClassName={scrollStyles.stagger}
            />
            <ScoreHistoryChart quizzes={scoreChartQuizzes} />
          </div>
        </ScrollSection>

        <ScrollSection
          id="explore-topics"
          eyebrow="Find something new to learn"
          title="Explore topics"
        >
          <p className="mb-5 text-base text-slate-700 dark:text-slate-300">
            Pick a subject and make it your next challenge.
          </p>
          <AutoTopics bestScores={topicBestScores} className={scrollStyles.stagger} />
        </ScrollSection>
      </div>
      <SectionDots sections={sectionNavigation} />
    </main>
  );
};

export default Dashboard;