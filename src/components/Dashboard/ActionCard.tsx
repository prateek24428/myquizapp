import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";

type Props = {
  href: string;
  title: string;
  description: string;
  action: string;
  icon: LucideIcon;
  primary?: boolean;
};

export default function ActionCard({
  href,
  title,
  description,
  action,
  icon: Icon,
  primary = false,
}: Props) {
  return (
    <Link
      href={href}
      className={`group flex h-full min-h-52 cursor-pointer flex-col justify-between rounded-2xl border p-6 shadow-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 ${
        primary
          ? "border-violet-500/50 bg-gradient-to-br from-violet-700 via-violet-800 to-indigo-950 text-white shadow-violet-950/20 hover:-translate-y-1 hover:border-violet-400"
          : "border-slate-200 bg-white/90 text-slate-950 hover:-translate-y-1 hover:border-violet-300 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-950 dark:text-white dark:hover:border-violet-400/60 dark:hover:bg-slate-900"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-xl font-semibold">{title}</h3>
          <Icon
            size={28}
            className={primary ? "text-violet-100" : "text-violet-700 dark:text-violet-300"}
            aria-hidden="true"
          />
        </div>
        <p className={`mt-3 max-w-sm text-sm leading-6 ${primary ? "text-violet-100/90" : "text-slate-600 dark:text-slate-300"}`}>
          {description}
        </p>
      </div>
      <span
        className={`mt-6 inline-flex min-h-10 w-fit items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
          primary
            ? "bg-white text-violet-900 group-hover:bg-violet-50"
            : "border border-slate-300 bg-transparent text-slate-800 group-hover:border-violet-400 group-hover:text-violet-800 dark:border-slate-600 dark:text-slate-100 dark:group-hover:border-violet-400 dark:group-hover:text-violet-200"
        }`}
      >
        {action}
        <ArrowRight size={16} aria-hidden="true" />
      </span>
    </Link>
  );
}
