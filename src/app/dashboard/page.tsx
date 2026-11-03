import React from "react";
import { redirect } from "next/navigation";
import { getAuthSession } from "@/lib/nextauth"; // make sure this path is correct
import { prisma } from "@/lib/db";
import QuizMeCard from "@/components/Dashboard/QuizMeCard";
import HistoryCard from "@/components/Dashboard/HistoryCard";
import AutoTopics from "./AutoTopics";
import RecentActivities from "./RecentActivities"
import MagnetLines from "@/components/MagnetLines";

export const metadata = {
  title: "Dashboard | Quizmify",
};

const Dashboard = async () => {
  const session = await getAuthSession();

  // protect route
  if (!session?.user) {
    return redirect("/");
  }

  const recentActivities = await prisma.game.findMany({
    where: { userId: session.user.id },
    orderBy: { timeStarted: "desc" },
    take: 5,
    select: {
      id: true,
      topic: true,
      timeStarted: true,
    },
  });

  return (
    <main className="relative min-h-screen overflow-hidden p-8 mx-auto max-w-7xl mt-15 text-white">
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 50% -20%, #475569 0%, transparent 42%), linear-gradient(135deg, #050608 0%, #171a1f 48%, #08090b 100%)",
        }}
        aria-hidden="true"
      />
      <div className="pointer-events-none fixed inset-0 z-0 opacity-45" aria-hidden="true">
        <MagnetLines
          rows={undefined}
          columns={undefined}
          containerSize={undefined}
          accentColor={undefined}
          style={undefined}
          spacing={32}
          lineColor="#94a3b8"
          lineWidth={1.5}
          lineHeight={20}
          baseAngle={-10}
          mode="orbit"
          radius={180}
          fade={0.7}
          edgeFade={0.25}
        />
      </div>
      <div className="relative z-10">
      {/* Heading */}
      <div className="flex items-center">
        <h2 className="mr-2 text-3xl font-bold tracking-tight">
          Dashboard
        </h2>
      </div>

      {/* First Grid */}
      <div className="grid gap-4 mt-4 md:grid-cols-2">
        <QuizMeCard/>
        <HistoryCard/>
      </div>

      {/* Second Grid */}
      <div className="grid gap-4 mt-4 md:grid-cols-2 lg:grid-cols-3">
        <AutoTopics/>
        <RecentActivities activities={recentActivities}/>
      </div>
      </div>
    </main>
  );
};

export default Dashboard;