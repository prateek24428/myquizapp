"use client";

import { useEffect, useState } from "react";

type Props = {
  firstName: string | null;
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

export default function DashboardGreeting({ firstName }: Props) {
  const [greeting, setGreeting] = useState("Good evening");

  useEffect(() => {
    const updateGreeting = () => setGreeting(getGreeting());
    updateGreeting();
    const intervalId = window.setInterval(updateGreeting, 60_000);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
      {greeting}{firstName ? `, ${firstName}!` : "!"}
    </h1>
  );
}
