"use client";
import { Game, Question } from "@prisma/client"
import {differenceInSeconds} from "date-fns"
import { ChevronRight, Loader2, Timer } from "lucide-react"
import React from "react"
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { formatTimeDelta } from "@/lib/utils";
import {
  PageShell,
  PrimaryButton,
  SecondaryButton,
  SurfaceCard,
} from "@/components/ui/page-chrome";

type CheckAnswerPayload = {
  questionId: string,
  userAnswer: string,
};

type Props = {
  game: Game & { questions: Pick<Question, "id" | "options" | "question">[] }
}

const MCQ = ({ game }: Props) => {
  const router = useRouter();
  const [questionIndex, setQuestionIndex] = React.useState(0);
  const [selectedChoice, setSelectedChoice] = React.useState<number | null>(null);
  const [isFinishing, setIsFinishing] = React.useState(false);
  const [now,setNow] = React.useState<Date>(new Date());
  React.useEffect(()=>{
    const interval = setInterval(()=>{
      setNow(new Date());
    },1000)
    return () => {
      clearInterval(interval)
    }
  },[])
  const safeQuestionIndex = Math.min(
    questionIndex,
    Math.max(game.questions.length - 1, 0)
  );
  const currentQuestion = React.useMemo(()=>{
    return game.questions[safeQuestionIndex];
  },[safeQuestionIndex, game.questions]);
  const options = currentQuestion?.options
    ? JSON.parse(currentQuestion.options as string) as string[]
    : [];

  const{mutate: checkAnswer, isPending: isChecking} = useMutation({
    mutationFn: async () => {
      if (selectedChoice === null || !currentQuestion) {
        throw new Error("Please select an answer first.");
      }

      const payload: CheckAnswerPayload = {
        questionId: currentQuestion.id,
        userAnswer: options[selectedChoice],
      }
      const response = await axios.post('/api/checkAnswer',payload)
      return response.data;
    }
  });

  const handleNext = React.useCallback(()=>{
    if (selectedChoice === null || isFinishing) {
      toast.error("Please select an answer first.");
      return;
    }

    checkAnswer(undefined,{
      onSuccess: async ()=>{
        if (questionIndex === game.questions.length - 1){
          setIsFinishing(true);
          try {
            await axios.post('/api/endGame', { gameId: game.id });
            router.replace(`/statistics/${game.id}`);
          } catch (error) {
            setIsFinishing(false);
            toast.error(
              axios.isAxiosError<{ error?: string }>(error)
                ? error.response?.data?.error ?? "Unable to finish the quiz."
                : "Unable to finish the quiz."
            );
          }
          return;
        }

        setSelectedChoice(null);
        setQuestionIndex((prev) => Math.min(prev + 1, game.questions.length - 1));
      },
      onError: (error) => {
        if (axios.isAxiosError<{ details?: string; error?: string }>(error)) {
          const message = error.response?.data?.details ?? error.response?.data?.error;
          toast.error(message ?? "Unable to check the answer.");
          return;
        }

        toast.error(error instanceof Error ? error.message : "Unable to check the answer.");
      },
    })
  }, [checkAnswer, game.id, game.questions.length, isFinishing, questionIndex, router, selectedChoice]);

  React.useEffect(()=>{
    const handleKeyDown=(event: KeyboardEvent)=>{
      if (isChecking || isFinishing) return;
      if(event.key=="1"){
        setSelectedChoice(0);
      }else if(event.key==="2"){
        setSelectedChoice(1);
      }else if(event.key==="3"){
        setSelectedChoice(2);
      }else if(event.key==="4"){
        setSelectedChoice(3);
      }else if(event.key==="Enter"){
        handleNext();
      }
    };
    document.addEventListener("keydown",handleKeyDown);
    return () =>{
      document.removeEventListener("keydown",handleKeyDown);
    };
  },[handleNext, isChecking, isFinishing])

  if (!currentQuestion) {
    return (
      <PageShell maxWidth="2xl" centered>
        <SurfaceCard className="w-full p-6">
          <h1 className="text-2xl font-semibold">Question unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This game does not have a question available right now.
          </p>
        </SurfaceCard>
      </PageShell>
    );
  }

  return (
    <PageShell maxWidth="2xl" centered>
      <div className="w-full space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="text-sm text-muted-foreground">Topic</span>
            <span className="min-w-0 truncate rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1.5 text-sm font-medium text-violet-900 dark:text-violet-100">
              {game.topic}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2 text-sm tabular-nums text-muted-foreground">
            <Timer size={17} aria-hidden="true" />
            {formatTimeDelta(differenceInSeconds(now, game.timeStarted))}
          </div>
        </div>

        <div className="space-y-2" aria-label="Quiz progress">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-foreground">
              Question {safeQuestionIndex + 1} of {game.questions.length}
            </span>
            <span className="text-muted-foreground">
              {Math.round(((safeQuestionIndex + 1) / game.questions.length) * 100)}%
            </span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Quiz progress"
            aria-valuemin={0}
            aria-valuemax={game.questions.length}
            aria-valuenow={safeQuestionIndex + 1}
          >
            <div
              className="h-full rounded-full bg-violet-600 transition-[width] motion-reduce:transition-none"
              style={{
                width: `${((safeQuestionIndex + 1) / game.questions.length) * 100}%`,
              }}
            />
          </div>
        </div>

        <SurfaceCard className="p-5 sm:p-7">
          <h1 className="text-xl font-semibold leading-relaxed tracking-tight sm:text-2xl">
            {currentQuestion.question}
          </h1>
        </SurfaceCard>

        <div className="space-y-3" role="radiogroup" aria-label="Answer choices">
          {options.map((option, index) => {
            const isSelected = selectedChoice === index;
            return (
              <SecondaryButton
                key={`${currentQuestion.id}-${index}`}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isChecking || isFinishing}
                className={`h-auto min-h-16 w-full justify-start gap-4 whitespace-normal rounded-xl border px-4 py-4 text-left text-base ${
                  isSelected
                    ? "border-violet-500 bg-violet-500/10 text-foreground ring-2 ring-violet-500/30 hover:bg-violet-500/15"
                    : "border-border bg-card/70 text-foreground hover:border-violet-500/50 hover:bg-violet-500/5"
                }`}
                onClick={() => setSelectedChoice(index)}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-current/20 text-sm font-semibold tabular-nums">
                  {index + 1}
                </span>
                <span className="min-w-0 whitespace-normal text-left">{option}</span>
              </SecondaryButton>
            );
          })}
        </div>

        <div className="flex justify-end">
          <PrimaryButton
            onClick={handleNext}
            disabled={selectedChoice === null || isChecking || isFinishing}
            className="h-11 min-w-32"
          >
            {(isChecking || isFinishing) && (
              <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
            )}
            {safeQuestionIndex === game.questions.length - 1 ? "Finish quiz" : "Next"}
            <ChevronRight aria-hidden="true" />
          </PrimaryButton>
        </div>
      </div>
    </PageShell>

  )
}

export default MCQ