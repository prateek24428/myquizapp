import { getAuthSession } from "@/lib/nextauth";
import { NextResponse } from "next/server";
import { quizCreationSchema } from "@/Schemas/form/quiz";
import { prisma } from "@/lib/db";
import { ZodError } from "zod";
import {
  generateQuestionsForQuiz,
  QuestionGenerationError,
} from "@/lib/question-generator";

// api/game
export async function POST(req: Request) {
  try {
    const session = await getAuthSession();
    if (!session?.user) {
      return NextResponse.json(
        {
          error: "You must be logged in!",
        },
        {
          status: 401,
        }
      );
    }
    const input = quizCreationSchema.parse(await req.json());
    const { topic, type, difficulty } = input;
    const questions = await generateQuestionsForQuiz(session.user.id, input);
    const game = await prisma.game.create({
      data: {
        gameType: type,
        timeStarted: new Date(),
        userId: session.user.id,
        topic,
        difficulty,
      },
    });
    if (type === "mcq") {
      const manyData = questions.map((question) => {
        if (
          typeof question.option1 !== "string" ||
          typeof question.option2 !== "string" ||
          typeof question.option3 !== "string"
        ) {
          throw new Error("Generated multiple-choice options are incomplete.");
        }
        let options = [
          question.answer,
          question.option1,
          question.option2,
          question.option3,
        ];
        options = options.sort(() => Math.random() - 0.5);
        return {
          question: question.question,
          answer: question.answer,
          options: JSON.stringify(options),
          gameId: game.id,
          questionType: "mcq" as const,
        };
      });
      await prisma.question.createMany({
        data: manyData,
      });
    } else if (type === "open_ended") {
      const manyData = questions.map((question) => {
        return {
          question: question.question,
          answer: question.answer,
          gameId: game.id,
          questionType: "open_ended" as const,
        };
      });
      await prisma.question.createMany({
        data: manyData,
      });
    }
    return NextResponse.json({
      gameId: game.id,
    });
  } catch (error) {
    console.error("=== /api/game ERROR ===", error);
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    if (error instanceof QuestionGenerationError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }
    const providerError = error as {
      status?: number;
      code?: string;
    };
    if (providerError.status === 429 && providerError.code === "insufficient_quota") {
      return NextResponse.json(
        { error: "Gemini quota is exhausted. Check your Google AI Studio quota or API key." },
        { status: 503 }
      );
    }
    if (providerError.status === 429) {
      return NextResponse.json(
        { error: "Gemini is temporarily rate-limited. Please try again shortly." },
        { status: 503 }
      );
    }
    if (providerError.status && providerError.status >= 500) {
      return NextResponse.json(
        { error: "Gemini is temporarily unavailable. Please try again shortly." },
        { status: 503 }
      );
    }
    if (
      error instanceof Error &&
      /request aborted|timed?\s*out/i.test(error.message)
    ) {
      return NextResponse.json(
        { error: "Gemini took too long to respond. Please try again shortly." },
        { status: 504 }
      );
    }
    if (process.env.NODE_ENV === "development" && error instanceof Error) {
      return NextResponse.json(
        { error: `Quiz generation failed: ${error.message}` },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { error: "Something went wrong!!!" },
      { status: 500 }
    );
  }
}