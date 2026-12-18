import QuizCreation from '@/components/QuizCreation';
import { getAuthSession } from '@/lib/nextauth';
import { redirect } from 'next/navigation';
import React from 'react'
import { PageHeader, PageShell } from "@/components/ui/page-chrome";
import type { z } from "zod";
import { quizCreationSchema } from "@/Schemas/form/quiz";

export const metadata = {
    title : "Quiz | MyQuizApp"
};

type Props = {
  searchParams: Promise<{
    topic?: string;
    type?: string;
    amount?: string;
    difficulty?: string;
  }>;
};

const QuizPage = async ({ searchParams }: Props) => {
  const session = await getAuthSession();
  if(!session?.user){
    return redirect('/')
  }

  const { topic, type, amount, difficulty } = await searchParams;
  const parsedAmount = Number(amount);
  const parsedValues = quizCreationSchema.partial().safeParse({
    topic: topic ?? "",
    type,
    amount: Number.isInteger(parsedAmount) ? parsedAmount : undefined,
    difficulty,
  });
  const initialValues: Partial<z.infer<typeof quizCreationSchema>> = parsedValues.success
    ? parsedValues.data
    : { topic: topic ?? "" };

  return (
    <PageShell maxWidth="2xl">
      <PageHeader
        eyebrow="Quiz Me"
        title="Create your quiz"
        subtitle="Choose a topic, question style, and difficulty to get started."
      />
      <QuizCreation initialValues={initialValues} />
    </PageShell>
  );
};

export default QuizPage