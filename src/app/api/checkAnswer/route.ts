import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { compareTwoStrings } from "string-similarity";
import { GoogleGenerativeAI } from "@google/generative-ai";

const checkAnswerSchema = z.object({
  questionId: z.string(),
  userAnswer: z.string(),
});

const OPEN_ENDED_PASSING_SCORE = 50;

async function gradeOpenEndedAnswer(
  question: string,
  expectedAnswer: string,
  userAnswer: string
) {
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }

  const gemini = new GoogleGenerativeAI(apiKey);
  const model = gemini.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      temperature: 0,
      responseMimeType: "application/json",
    },
  });

  const response = await model.generateContent(`
You are grading an open-ended quiz answer.
Return only valid JSON in this exact shape:
{"score": number, "coreConceptCovered": boolean}.

Grade using this rubric:
- 80-100: Correctly answers the question, including the main concept and its
  important implications or examples.
- 50-79: The main concept is correct but the answer is incomplete, misses a
  secondary part of the question, or lacks examples.
- 0-49: The main concept is missing, incorrect, unrelated, or contradicted.
Set coreConceptCovered to true when the student's central explanation is correct,
even if a secondary part is incomplete.
Do not require the same wording, sentence structure, or order. Treat relevant
synonyms and a correct more-detailed explanation as valid.

Question: ${question}
Expected answer: ${expectedAnswer}
Student answer: ${userAnswer}
`);

  const result = JSON.parse(response.response.text()) as {
    score?: unknown;
    coreConceptCovered?: unknown;
  };
  const score = typeof result.score === "number" ? result.score : NaN;
  if (!Number.isFinite(score) || typeof result.coreConceptCovered !== "boolean") {
    throw new Error("The answer grader returned an invalid result.");
  }

  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    coreConceptCovered: result.coreConceptCovered,
  };
}

export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user) {
      return NextResponse.json(
        { error: "You must be logged in!" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { questionId, userAnswer } = checkAnswerSchema.parse(body);

    const question = await prisma.question.findUnique({
      where: { id: questionId },
    });

    if (!question) {
      return NextResponse.json(
        { error: "Question not found" },
        { status: 404 }
      );
    }

    if (question.questionType === "open_ended") {
      let percentageSimilarity: number;
      let coreConceptCovered = false;
      try {
        const gradingResult = await gradeOpenEndedAnswer(
            question.question,
            question.answer,
            userAnswer.trim()
          );
        if (gradingResult) {
          percentageSimilarity = gradingResult.score;
          coreConceptCovered = gradingResult.coreConceptCovered;
        } else {
          percentageSimilarity =
          Math.round(
            compareTwoStrings(
              userAnswer.toLowerCase().trim(),
              question.answer.toLowerCase().trim()
            ) * 100
          );
        }
      } catch (error) {
        console.error("Open-ended answer grading failed; using text similarity.", error);
        percentageSimilarity = Math.round(
          compareTwoStrings(
            userAnswer.toLowerCase().trim(),
            question.answer.toLowerCase().trim()
          ) * 100
        );
      }

      const isCorrect =
        percentageSimilarity >= OPEN_ENDED_PASSING_SCORE &&
        (coreConceptCovered || percentageSimilarity >= 80);
      await prisma.question.update({
        where: { id: questionId },
        data: {
          userAnswer,
          isCorrect,
          percentageCorrect: percentageSimilarity,
        },
      });
      return NextResponse.json(
        { percentageSimilarity, isCorrect },
        { status: 200 }
      );
    }

    const isCorrect =
      question.answer.toLowerCase().trim() === userAnswer.toLowerCase().trim();

    await prisma.question.update({
      where: { id: questionId },
      data: { userAnswer, isCorrect },
    });

    return NextResponse.json({
      isCorrect,
      correctAnswer: question.answer,
    },{status: 200});
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    console.error("=== /api/checkAnswer ERROR ===", error);
    return NextResponse.json(
      {
        error: "Something went wrong while checking the answer.",
        details:
          process.env.NODE_ENV === "development" && error instanceof Error
            ? error.message
            : undefined,
      },
      { status: 500 }
    );
  }
}
