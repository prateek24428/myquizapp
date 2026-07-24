import React from "react";
import { redirect } from "next/navigation";
import { getAuthSession } from "@/lib/nextauth"; // make sure this path is correct
import QuizMeCard from "@/components/Dashboard/QuizMeCard";
import HistoryCard from "@/components/Dashboard/HistoryCard";
import AutoTopics from "./AutoTopics";
import RecentActivities from "./RecentActivities"

type Props = {};

export const metadata = {
  title: "Dashboard | Quizmify",
};

const Dashboard = async (props: Props) => {
  const session = await getAuthSession();

  // protect route
  if (!session?.user) {
    return redirect("/");
  }

  return (
    <main className="p-8 mx-auto max-w-7xl mt-15">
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
        <RecentActivities/>
      </div>
    </main>
  );
};

export default Dashboard;