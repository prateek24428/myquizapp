import QuizCreation from '@/components/QuizCreation';
import { getAuthSession } from '@/lib/nextauth';
import { redirect } from 'next/navigation';
import React from 'react'
import { PageHeader, PageShell } from "@/components/ui/page-chrome";

export const metadata = {
    title : "Quiz | MyQuizApp"
};

type Props = {
  searchParams: Promise<{
    topic?: string;
  }>;
};

const QuizPage = async ({ searchParams }: Props) => {
  const session = await getAuthSession();
  if(!session?.user){
    return redirect('/')
  }

  const { topic } = await searchParams;

  return (
    <PageShell maxWidth="2xl">
      <PageHeader
        eyebrow="Quiz Me"
        title="Create your quiz"
        subtitle="Choose a topic, question style, and difficulty to get started."
      />
      <QuizCreation initialTopic={topic ?? ""} />
    </PageShell>
  );
};

export default QuizPage