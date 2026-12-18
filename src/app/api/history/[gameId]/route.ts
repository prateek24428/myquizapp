import { getAuthSession } from "@/lib/nextauth";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z, ZodError } from "zod";

const paramsSchema = z.object({
  gameId: z.string().min(1),
});

type RouteContext = {
  params: Promise<{ gameId: string }>;
};

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const session = await getAuthSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const { gameId } = paramsSchema.parse(await params);
    const game = await prisma.game.findFirst({
      where: { id: gameId, userId: session.user.id },
      select: { id: true },
    });

    if (!game) {
      return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
    }

    await prisma.$transaction(async (transaction) => {
      await transaction.question.deleteMany({ where: { gameId } });
      await transaction.game.delete({ where: { id: gameId } });
    });
    revalidatePath("/dashboard");

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }

    console.error("=== DELETE /api/history/[gameId] ERROR ===", error);
    return NextResponse.json({ error: "Unable to delete quiz." }, { status: 500 });
  }
}
