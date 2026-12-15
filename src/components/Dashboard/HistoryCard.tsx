import { History } from "lucide-react";
import ActionCard from "@/components/Dashboard/ActionCard";

const HistoryCard = () => {
  return (
    <ActionCard
      href="/history"
      title="Quiz history"
      description="Revisit your previous attempts, scores, and learning progress."
      action="View history"
      icon={History}
    />
  );
};

export default HistoryCard;