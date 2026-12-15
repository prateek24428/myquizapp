import { BookOpen, ChartNoAxesColumnIncreasing, Zap } from "lucide-react";

const features = [
  {
    title: "Any topic",
    description: "Generate quizzes on whatever you want to learn.",
    Icon: BookOpen,
  },
  {
    title: "Track progress",
    description: "See your scores and history over time.",
    Icon: ChartNoAxesColumnIncreasing,
  },
  {
    title: "Instant feedback",
    description: "Learn from every answer right away.",
    Icon: Zap,
  },
];

export default function FeatureHighlights() {
  return (
    <section aria-label="Why use MyQuizApp" className="grid gap-4 md:grid-cols-3">
      {features.map(({ title, description, Icon }) => (
        <article
          key={title}
          className="group rounded-2xl border border-border bg-card/80 p-5 shadow-lg shadow-black/10 backdrop-blur-sm transition-all duration-200 hover:-translate-y-1 hover:border-violet-300/50 hover:bg-card motion-reduce:hover:translate-y-0 motion-reduce:transition-none"
        >
          <div className="mb-4 flex size-10 items-center justify-center rounded-xl border border-violet-300/20 bg-violet-400/10 text-violet-200">
            <Icon size={20} aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-card-foreground">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
        </article>
      ))}
    </section>
  );
}
