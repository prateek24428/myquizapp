"use client";

import React from "react";
import { Input } from "@/components/ui/input";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { useForm, useWatch } from "react-hook-form";
import { quizCreationSchema } from "@/Schemas/form/quiz";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, BookOpen, CopyCheck, Loader2, Minus, Plus } from "lucide-react";
import {useMutation} from "@tanstack/react-query";
import axios from "axios";
import { useRouter } from "next/navigation";
import {
  PrimaryButton,
  SecondaryButton,
  SurfaceCard,
} from "@/components/ui/page-chrome";

type InputType = z.infer<typeof quizCreationSchema>;

type Props = {
  initialValues?: Partial<InputType>;
};

const QuizCreation = ({ initialValues = {} }: Props) => {
  const router = useRouter();
  const [generationError, setGenerationError] = React.useState<string | null>(null);
  const {mutate : getQuestions,isPending} = useMutation({
    mutationFn: async({amount, topic, type, difficulty}: InputType) => {
      const response = await axios.post("/api/game",{
        amount,
        topic,
        type,
        difficulty,
      });
      return response.data
    },
  });

  const form = useForm<InputType>({
    resolver: zodResolver(quizCreationSchema),
    defaultValues: {
      amount: 3,
      topic: "",
      type: "open_ended",
      difficulty: "medium",
      ...initialValues,
    },
  });
  const selectedType = useWatch({ control: form.control, name: "type" });
  const selectedDifficulty = useWatch({ control: form.control, name: "difficulty" });

const onSubmit = (data: InputType) => {
  setGenerationError(null);
    getQuestions(
      {
        topic: data.topic,
        type: data.type,
        amount: data.amount,
        difficulty: data.difficulty,
      },
      {
        onSuccess: ({ gameId }) => {
          if (data.type === "open_ended") {
            router.push(`/play/open_ended/${gameId}`);
          } else {
            router.push(`/play/mcq/${gameId}`);
          }
        },
        onError: (error: unknown) => {
          console.error("Quiz generation failed:", error);
          if (axios.isAxiosError(error)) {
            setGenerationError(error.response?.data?.error ?? "Quiz generation failed. Please try again.");
          } else {
            setGenerationError("Quiz generation failed. Please try again.");
          }
        },
      }
    );
};
  return (
    <div className="mx-auto w-full max-w-2xl">
      <SurfaceCard className="p-5 sm:p-8">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-8"
            >
              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold">Topic</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. JavaScript"
                        className="h-12 bg-background/50"
                        disabled={isPending}
                        {...field}
                      />
                    </FormControl>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="mr-1 text-xs font-medium text-muted-foreground">
                        Try:
                      </span>
                      {["Python", "JavaScript", "History", "Biology"].map((topic) => (
                        <SecondaryButton
                          key={topic}
                          type="button"
                          size="sm"
                          disabled={isPending}
                          className="h-8 rounded-full px-3 text-xs"
                          onClick={() =>
                            form.setValue("topic", topic, {
                              shouldDirty: true,
                              shouldValidate: true,
                            })
                          }
                        >
                          {topic}
                        </SecondaryButton>
                      ))}
                    </div>
                    <FormDescription>
                      Enter a topic or choose a suggestion.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold">Number of Questions</FormLabel>
                    <FormControl>
                      <div className="flex items-center gap-3">
                        <SecondaryButton
                          type="button"
                          size="icon"
                          aria-label="Decrease question count"
                          disabled={isPending || field.value <= 1}
                          onClick={() => field.onChange(Math.max(1, field.value - 1))}
                        >
                          <Minus aria-hidden="true" />
                        </SecondaryButton>
                        <output
                          className="min-w-28 rounded-lg border border-border bg-background/50 px-4 py-2 text-center text-sm font-semibold tabular-nums"
                          aria-live="polite"
                        >
                          {field.value} questions
                        </output>
                        <SecondaryButton
                          type="button"
                          size="icon"
                          aria-label="Increase question count"
                          disabled={isPending || field.value >= 10}
                          onClick={() => field.onChange(Math.min(10, field.value + 1))}
                        >
                          <Plus aria-hidden="true" />
                        </SecondaryButton>
                      </div>
                    </FormControl>
                    <FormDescription>
                      Choose between 1 and 10 questions.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="difficulty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold">Difficulty</FormLabel>
                    <FormControl>
                      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Question difficulty">
                        {(["easy", "medium", "hard"] as const).map((difficulty) => (
                          selectedDifficulty === difficulty ? (
                          <PrimaryButton
                            key={difficulty}
                            type="button"
                            disabled={isPending}
                            aria-pressed="true"
                            className="h-11 flex-1 capitalize"
                            onClick={() => field.onChange(difficulty)}
                          >
                            {difficulty}
                          </PrimaryButton>
                          ) : (
                            <SecondaryButton
                              key={difficulty}
                              type="button"
                              disabled={isPending}
                              aria-pressed="false"
                              className="h-11 flex-1 border-border bg-background/40 capitalize"
                              onClick={() => field.onChange(difficulty)}
                            >
                              {difficulty}
                            </SecondaryButton>
                          )
                        ))}
                      </div>
                    </FormControl>
                    <FormDescription>
                      Choose how challenging your questions should be
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-semibold">Question type</FormLabel>
                    <FormControl>
                      <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label="Question type">
                        <div className="space-y-2">
                          {selectedType === "mcq" ? (
                            <PrimaryButton
                              type="button"
                              disabled={isPending}
                              aria-pressed="true"
                              className="h-11 w-full justify-start"
                              onClick={() => field.onChange("mcq")}
                            >
                              <CopyCheck aria-hidden="true" />
                              Multiple Choice
                            </PrimaryButton>
                          ) : (
                            <SecondaryButton
                              type="button"
                              disabled={isPending}
                              aria-pressed="false"
                              className="h-11 w-full justify-start border-border bg-background/40"
                              onClick={() => field.onChange("mcq")}
                            >
                              <CopyCheck aria-hidden="true" />
                              Multiple Choice
                            </SecondaryButton>
                          )}
                          <p className="text-xs leading-5 text-muted-foreground">
                            Pick the best answer from four choices.
                          </p>
                        </div>
                        <div className="space-y-2">
                          {selectedType === "open_ended" ? (
                            <PrimaryButton
                              type="button"
                              disabled={isPending}
                              aria-pressed="true"
                              className="h-11 w-full justify-start"
                              onClick={() => field.onChange("open_ended")}
                            >
                              <BookOpen aria-hidden="true" />
                              Open ended
                            </PrimaryButton>
                          ) : (
                            <SecondaryButton
                              type="button"
                              disabled={isPending}
                              aria-pressed="false"
                              className="h-11 w-full justify-start border-border bg-background/40"
                              onClick={() => field.onChange("open_ended")}
                            >
                              <BookOpen aria-hidden="true" />
                              Open ended
                            </SecondaryButton>
                          )}
                          <p className="text-xs leading-5 text-muted-foreground">
                            Write your answer in your own words.
                          </p>
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <PrimaryButton type="submit" disabled={isPending} className="h-12 w-full">
                {isPending ? (
                  <>
                    <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    Generating...
                  </>
                ) : (
                  <>
                    Generate Quiz
                    <ArrowRight aria-hidden="true" />
                  </>
                )}
              </PrimaryButton>
              {generationError && (
                <p className="text-sm font-medium text-destructive" role="alert">
                  {generationError}
                </p>
              )}
            </form>
          </Form>
      </SurfaceCard>
    </div>
  );
};

export default QuizCreation;