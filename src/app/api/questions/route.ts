import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { quizCreationSchema } from "@/Schemas/form/quiz";
import { strict_output } from "@/lib/gpt";

export const POST = async (req: Request) => {
    try {
        // const session = await getAuthSession();
        // if (!session?.user) {
        //     return NextResponse.json(
        //         { error: "You must be logged in to generate a quiz" },
        //         {
        //             status: 401,
        //         }
        //     );
        // }

        const body = await req.json();
        const { amount, topic, type } = quizCreationSchema.parse(body);

        let questions: unknown;

        if (type === "open_ended") {
            questions = await strict_output(
                "You are a helpful AI that generates a pair of question and answer. The answer must not exceed 15 words.",
                new Array(amount).fill(`Generate a random open-ended question about ${topic}.`),
                {
                    question: "question",
                    answer: "answer with max length of 15 words",
                }
            );
        } else if (type === "mcq") {
            questions = await strict_output(
                "You are a helpful AI that generates multiple-choice questions and answers. The answer must not exceed 15 words.",
                new Array(amount).fill(`Generate a random multiple-choice question about ${topic}.`),
                {
                    question: "question",
                    answer: "answer with max length of 15 words",
                    option1: "1st option with max length of 15 words",
                    option2: "2nd option with max length of 15 words",
                    option3: "3rd option with max length of 15 words",
                }
            );
        }

        return NextResponse.json({ questions }, { status: 200 });
    } catch (error) {
        console.error("=== /api/questions ERROR ===", error);
        if (error instanceof ZodError) {
            return NextResponse.json(
                { error: error.issues },
                { status: 400 }
            );
        }
        const providerError = error as {
            status?: number;
            code?: string;
            message?: string;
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