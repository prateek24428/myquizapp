"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { useForm } from "react-hook-form";
import { quizCreationSchema } from "@/Schemas/form/quiz";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { BookOpen, CopyCheck, Loader2 } from "lucide-react";
import {useMutation} from "@tanstack/react-query";
import axios from "axios";
import { useRouter } from "next/navigation";

type InputType = z.infer<typeof quizCreationSchema>;

type Props = {
  initialTopic?: string;
};

const QuizCreation = ({ initialTopic = "" }: Props) => {
  const router = useRouter();
  const [generationError, setGenerationError] = React.useState<string | null>(null);
  const {mutate : getQuestions,isPending} = useMutation({
    mutationFn: async({amount, topic, type}: InputType) => {
      const response = await axios.post("/api/game",{
        amount,
        topic,
        type
      });
      return response.data
    },
  });

  const form = useForm<InputType>({
    resolver: zodResolver(quizCreationSchema),
    defaultValues: {
      amount: 3,
      topic: initialTopic,
      type: "open_ended",
    },
  });

const onSubmit = (data: InputType) => {
  setGenerationError(null);
    getQuestions(
      {
        topic: data.topic,
        type: data.type,
        amount: data.amount,
      },
      {
        onSuccess: ({ gameId }) => {
          if (form.getValues("type") == "open_ended") {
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
  form.watch();
  return (
    <div className="mx-auto w-full max-w-md">
      <Card className="bg-card shadow-lg ring-1 ring-border">
        <CardHeader>
          <CardTitle className="font-bold text-2xl">
            Create your desired QUIZ
          </CardTitle>
          <CardDescription>
            Choose your topic and start learning
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-6"
            >
              {/* Topic Field */}
              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Topic</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. JavaScript" {...field} />
                    </FormControl>
                    <FormDescription>
                      Enter the topic for your quiz
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Amount Field */}
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Number of Questions</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="3"
                        {...field}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          field.onChange(Number(e.target.value))
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-between">
                <Button  type='button'
                         onClick={()=>{
                          form.setValue("type", 'mcq')
                         }}
                         className="w-1/2 rounded-none rounded-1-1g"
                         variant={form.getValues("type")==="mcq"?"default":"secondary"}
                         >
                  <CopyCheck className="w-4 h-3 mr-3" />Multiple Choice
                </Button>
                <Button
                type='button'
                         onClick={()=>{
                          form.setValue("type", 'open_ended')
                         }}
                         className="w-1/2 rounded-none rounded-1-1g"
                         variant={form.getValues("type")==="open_ended"?"default":"secondary"}>
                  <BookOpen className="w-4 h-3 mr-3" />Open ended
                </Button>
              </div>

              {/* Submit Button */}
              <Button type="submit" disabled={isPending} className="w-full">
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating Quiz...
                  </>
                ) : (
                  "Generate Quiz"
                )}
              </Button>
              {generationError && (
                <p className="text-sm text-destructive" role="alert">
                  {generationError}
                </p>
              )}
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default QuizCreation;