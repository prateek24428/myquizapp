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
import { BookOpen, CopyCheck } from "lucide-react";

type InputType = z.infer<typeof quizCreationSchema>;

const QuizCreation = () => {
  const form = useForm<InputType>({
    resolver: zodResolver(quizCreationSchema),
    defaultValues: {
      amount: 3,
      topic: "",
      type: "open-ended",
    },
  });

  const onSubmit = (data: InputType) => {
    console.log(data);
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
                          form.setValue("type", 'open-ended')
                         }}
                         className="w-1/2 rounded-none rounded-1-1g"
                         variant={form.getValues("type")==="open-ended"?"default":"secondary"}>
                  <BookOpen className="w-4 h-3 mr-3" />Open ended
                </Button>
              </div>

              {/* Submit Button */}
              <Button type="submit" className="w-full">
                Generate Quiz
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
};

export default QuizCreation;