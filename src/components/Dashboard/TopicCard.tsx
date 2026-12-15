import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";

type Props = {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  bestScore?: number;
};

export default function TopicCard({ title, description, href, icon: Icon, bestScore }: Props) {
  return (
    <Link
      href={href}
      className="group flex min-h-48 cursor-pointer flex-col rounded-xl border border-slate-200 bg-white/90 p-6 transition-all duration-200 hover:-translate-y-1 hover:border-violet-400 hover:shadow-lg hover:shadow-violet-950/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 dark:border-slate-700/80 dark:bg-slate-950 dark:hover:border-violet-400/70 dark:hover:bg-slate-900"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300">
          <Icon size={24} aria-hidden="true" />
        </span>
        <ArrowRight
          size={17}
          className="text-slate-500 transition-transform group-hover:translate-x-1 group-hover:text-violet-700 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 dark:text-slate-400 dark:group-hover:text-violet-300"
          aria-hidden="true"
        />
      </div>
      <h3 className="mt-5 text-lg font-semibold text-slate-950 dark:text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
        {bestScore === undefined ? description : `Your best score: ${bestScore}%`}
      </p>
    </Link>
  );
}
