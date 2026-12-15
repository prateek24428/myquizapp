import { BrainCircuit } from "lucide-react";
import ActionCard from "@/components/Dashboard/ActionCard";

const QuizMeCard = () => {
  return (
    <ActionCard
      href="/quiz"
      title="Quiz Me!"
      description="Turn any topic into a quiz and get instant feedback as you learn."
      action="Start a quiz"
      icon={BrainCircuit}
      primary
    />
  );
};

export default QuizMeCard;