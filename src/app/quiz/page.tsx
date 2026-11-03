import QuizCreation from '@/components/QuizCreation';
import { getAuthSession } from '@/lib/nextauth';
import { redirect } from 'next/navigation';
import React from 'react'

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
    <main className="min-h-screen pt-24 pb-10 px-4">
      <div className="mx-auto w-full max-w-5xl">
        <QuizCreation initialTopic={topic ?? ""} />
      </div>
    </main>
  );
};

export default QuizPage