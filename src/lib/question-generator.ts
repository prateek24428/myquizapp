import { compareTwoStrings } from "string-similarity";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/db";
import { quizCreationSchema } from "@/Schemas/form/quiz";
import { strict_output } from "@/lib/gpt";
import { z } from "zod";

export type QuizGenerationInput = z.infer<typeof quizCreationSchema>;

export type GeneratedQuestion = {
  question: string;
  answer: string;
  option1?: string;
  option2?: string;
  option3?: string;
};

export class QuestionGenerationError extends Error {}

const normalizeText = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function validateQuestions(
  value: unknown,
  amount: number,
  type: "mcq" | "open_ended",
  previousQuestions: string[]
): GeneratedQuestion[] | null {
  if (!Array.isArray(value) || value.length !== amount) {
    return null;
  }

  const seenQuestions = previousQuestions.map(normalizeText).filter(Boolean);
  const questions: GeneratedQuestion[] = [];

  for (const item of value) {
    if (typeof item !== "object" || item === null || Array.isArray(item)) {
      return null;
    }

    const generated = item as Record<string, unknown>;
    if (
      typeof generated.question !== "string" ||
      !generated.question.trim() ||
      typeof generated.answer !== "string" ||
      !generated.answer.trim()
    ) {
      return null;
    }

    const normalizedQuestion = normalizeText(generated.question);
    if (
      !normalizedQuestion ||
      seenQuestions.some(
        (existing) => compareTwoStrings(existing, normalizedQuestion) >= 0.98
      )
    ) {
      return null;
    }
    seenQuestions.push(normalizedQuestion);

    const question: GeneratedQuestion = {
      question: generated.question.trim(),
      answer: generated.answer.trim(),
    };

    if (type === "mcq") {
      if (
        typeof generated.option1 !== "string" ||
        !generated.option1.trim() ||
        typeof generated.option2 !== "string" ||
        !generated.option2.trim() ||
        typeof generated.option3 !== "string" ||
        !generated.option3.trim()
      ) {
        return null;
      }

      const options = [
        question.answer,
        generated.option1.trim(),
        generated.option2.trim(),
        generated.option3.trim(),
      ];
      const normalizedOptions = options.map(normalizeText);
      if (
        normalizedOptions.some((option) => !option) ||
        new Set(normalizedOptions).size !== 4
      ) {
        return null;
      }

      question.option1 = generated.option1.trim();
      question.option2 = generated.option2.trim();
      question.option3 = generated.option3.trim();
    }

    questions.push(question);
  }

  return questions;
}

export async function generateQuestionsForQuiz(
  userId: string,
  { amount, topic, type, difficulty }: QuizGenerationInput
): Promise<GeneratedQuestion[]> {
  const previousGames = await prisma.game.findMany({
    where: {
      userId,
      topic: { equals: topic, mode: "insensitive" },
    },
    orderBy: { timeStarted: "desc" },
    take: 10,
    select: {
      questions: {
        select: { question: true },
      },
    },
  });
  const previousQuestions = previousGames.flatMap((game) =>
    game.questions.map((question) => question.question)
  );
  const difficultyGuidance = {
    easy: "Test foundational knowledge, definitions, and straightforward recall.",
    medium: "Test practical application, comparisons, and common scenarios.",
    hard: "Test advanced reasoning, edge cases, and deeper or multi-step understanding.",
  }[difficulty];
  const outputFormat: Record<string, string> =
    type === "mcq"
      ? {
          question: "question",
          answer: "correct answer",
          option1: "distinct incorrect option",
          option2: "distinct incorrect option",
          option3: "distinct incorrect option",
        }
      : {
          question: "question",
          answer: "answer with max length of 15 words",
        };
  const systemPrompt =
    type === "mcq"
      ? `Generate multiple-choice questions about the requested topic. Difficulty: ${difficulty}. ${difficultyGuidance} Keep each answer and option to 15 words or fewer. Provide exactly one correct answer and three plausible incorrect options. All four options for each question must be distinct.`
      : `Generate open-ended questions and answers about the requested topic. Difficulty: ${difficulty}. ${difficultyGuidance} Keep each answer to 15 words or fewer.`;

  let questions: GeneratedQuestion[] | null = null;
  let model = "gemini-3.5-flash-lite";
  let usedFallbackModel = false;
  let validationAttempts = 0;
  const rejectedQuestions: string[] = [];
  while (!questions && validationAttempts < 3) {
    const exclusions = [...previousQuestions, ...rejectedQuestions];
    const retryPrompt = exclusions.length
      ? ` Do not reuse or paraphrase any of these earlier questions: ${exclusions.join(" | ")}.`
      : "";
    const userPrompts = Array.from(
      { length: amount },
      (_, index) =>
        `Create question ${index + 1} of ${amount} about "${topic}". Each question must test a different concept or subtopic and must not repeat or paraphrase any other question in this quiz. Generate a fresh variation (attempt ${validationAttempts + 1}, ${randomUUID()}).`
    );
    let generated: unknown;
    try {
      generated = await strict_output(
        `${systemPrompt}${retryPrompt} Treat the numbered requests as one quiz and make all questions distinct.`,
        userPrompts,
        outputFormat,
        "",
        false,
        model,
        1,
        1
      );
    } catch (error) {
      const providerError = error as {
        status?: number;
        code?: string;
      };
      const retryableStatus = [429, 500, 502, 503, 504].includes(
        providerError.status ?? 0
      );
      const retryableCode = [
        "ECONNRESET",
        "ETIMEDOUT",
        "EAI_AGAIN",
        "ECONNREFUSED",
      ].includes(providerError.code ?? "");
      const requestTimedOut =
        error instanceof Error &&
        /request aborted|timed?\s*out/i.test(error.message);
      const quotaExhausted =
        providerError.status === 429 &&
        providerError.code === "insufficient_quota";

      if (
        (!retryableStatus && !retryableCode && !requestTimedOut) ||
        quotaExhausted ||
        usedFallbackModel
      ) {
        throw error;
      }

      usedFallbackModel = true;
      model = "gemini-2.5-flash";
      await new Promise((resolve) => setTimeout(resolve, 500));
      continue;
    }

    questions = validateQuestions(generated, amount, type, previousQuestions);
    validationAttempts++;

    if (!questions && Array.isArray(generated)) {
      rejectedQuestions.push(
        ...generated.flatMap((item) =>
          typeof item === "object" &&
          item !== null &&
          "question" in item &&
          typeof item.question === "string"
            ? [item.question]
            : []
        )
      );
    }
  }

  if (!questions) {
    throw new QuestionGenerationError(
      "Could not generate distinct questions and options. Please try again."
    );
  }

  return questions;
}
