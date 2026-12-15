import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { quizCreationSchema } from "@/Schemas/form/quiz";
import { getAuthSession } from "@/lib/nextauth";
import {
  generateQuestionsForQuiz,
  QuestionGenerationError,
} from "@/lib/question-generator";

export const POST = async (req: Request) => {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "You must be logged in to generate a quiz." },
        { status: 401 }
      );
    }

    const input = quizCreationSchema.parse(await req.json());
    const questions = await generateQuestionsForQuiz(session.user.id, input);
    return NextResponse.json({ questions }, { status: 200 });
  } catch (error) {
    console.error("=== /api/questions ERROR ===", error);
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

    return NextResponse.json(
      { error: "Failed to generate quiz questions." },
      { status: 500 }
    );
  }
};
