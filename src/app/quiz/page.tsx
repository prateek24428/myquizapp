import QuizCreation from '@/components/QuizCreation';
import { getAuthSession } from '@/lib/nextauth';
import { redirect } from 'next/navigation';
import React from 'react'

export const metadata = {
    title : "Quiz | MyQuizApp"
};

const QuizPage = async () => {
  const session = await getAuthSession();
  if(!session?.user){
    return redirect('/')
  }

  return (
    <main className="min-h-screen pt-24 pb-10 px-4">
      <div className="mx-auto w-full max-w-5xl">
        <QuizCreation />
      </div>
    </main>
  );
};

export default QuizPage