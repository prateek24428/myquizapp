import { getAuthSession } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { z, ZodError } from "zod";

const paramsSchema = z.object({
  gameId: z.string().min(1),
});

type RouteContext = {
  params: Promise<{ gameId: string }>;
};

export async function POST(_request: Request, { params }: RouteContext) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { gameId } = paramsSchema.parse(await params);
    const originalGame = await prisma.game.findFirst({
      where: { id: gameId, userId: session.user.id },
      include: {
        questions: {
          where: { OR: [{ isCorrect: false }, { isCorrect: null }] },
          orderBy: { id: "asc" },
          select: {
            question: true,
            answer: true,
            options: true,
            questionType: true,
          },
        },
      },
    });

    if (!originalGame) {
      return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
    }
    if (originalGame.questions.length === 0) {
      return NextResponse.json(
        { error: "There are no incorrect or unanswered questions to retry." },
        { status: 409 }
      );
    }

    const retryGame = await prisma.$transaction(async (transaction) => {
      const createdGame = await transaction.game.create({
        data: {
          userId: session.user.id,
          topic: originalGame.topic,
          gameType: originalGame.gameType,
          difficulty: originalGame.difficulty,
          isRetry: true,
          timeStarted: new Date(),
        },
      });

      await transaction.question.createMany({
        data: originalGame.questions.map((question) => ({
          gameId: createdGame.id,
          question: question.question,
          answer: question.answer,
          options: question.options ?? undefined,
          questionType: question.questionType,
        })),
      });

      return createdGame;
    });

    return NextResponse.json({ gameId: retryGame.id }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }

    console.error("=== POST /api/games/[gameId]/retry-wrong ERROR ===", error);
    return NextResponse.json({ error: "Unable to create the retry quiz." }, { status: 500 });
  }
}
