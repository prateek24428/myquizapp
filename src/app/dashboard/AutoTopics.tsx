import {
  Bone,
  Camera,
  Leaf,
  Lightbulb,
  Plus,
  Zap,
  type LucideIcon,
} from "lucide-react";
import TopicCard from "@/components/Dashboard/TopicCard";

type Props = {
  bestScores: Record<string, number>;
  className?: string;
};

const topics: {
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    title: "Philosophy",
    description: "Explore big ideas, ethics, and the questions behind how we live.",
    icon: Lightbulb,
  },
  {
    title: "Renewable Energy",
    description: "Test your knowledge of solar, wind, and clean power.",
    icon: Zap,
  },
  {
    title: "Photography",
    description: "Learn about composition, lighting, and camera techniques.",
    icon: Camera,
  },
  {
    title: "Human Anatomy",
    description: "Explore the systems and structures of the human body.",
    icon: Bone,
  },
  {
    title: "Environmental Science",
    description: "Understand ecosystems, climate, and conservation.",
    icon: Leaf,
  },
];

export default function AutoTopics({ bestScores, className = "" }: Props) {
  return (
    <div className={`grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {topics.map(({ title, description, icon }) => (
        <TopicCard
          key={title}
          title={title}
          description={description}
          href={`/quiz?topic=${encodeURIComponent(title)}`}
          icon={icon}
          bestScore={bestScores[title.trim().toLowerCase()]}
        />
      ))}
      <TopicCard
        title="Custom topic"
        description="Choose any subject you want to explore."
        href="/quiz"
        icon={Plus}
      />
    </div>
  );
}