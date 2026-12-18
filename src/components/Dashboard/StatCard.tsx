import type { LucideIcon } from "lucide-react";

type Props = {
  label: string;
  value: string | number | null | undefined;
  caption: string;
  icon: LucideIcon;
  score?: number;
};

const scoreStyles = (score: number) => {
  if (score >= 80) return { color: "text-emerald-700 dark:text-emerald-400", label: "Strong" };
  if (score >= 50) return { color: "text-amber-700 dark:text-amber-300", label: "Developing" };
  return { color: "text-rose-700 dark:text-rose-400", label: "Needs practice" };
};

export default function StatCard({ label, value, caption, icon: Icon, score }: Props) {
  const isEmpty = value === null || value === undefined;
  const scoreStyle = score === undefined || isEmpty ? null : scoreStyles(score);

  return (
    <article
      className={`min-h-44 rounded-2xl border p-6 shadow-sm transition-colors sm:p-7 ${
        isEmpty
          ? "border-dashed border-slate-300 bg-white/75 dark:border-slate-600 dark:bg-slate-950/75"
          : "border-slate-200 bg-white/90 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700/80 dark:bg-slate-950 dark:hover:border-slate-500 dark:hover:bg-slate-900"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</p>
          <p
            className={`mt-2 ${
              isEmpty
                ? "text-2xl font-medium text-slate-500 dark:text-slate-300"
                : `text-5xl font-semibold tracking-tight sm:text-6xl ${scoreStyle?.color ?? "text-slate-950 dark:text-white"}`
            }`}
          >
            {isEmpty ? "—" : value}
          </p>
        </div>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300">
          <Icon size={22} aria-hidden="true" />
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        {scoreStyle ? (
          <span className={`font-medium ${scoreStyle.color}`}>{scoreStyle.label}</span>
        ) : null}
        <span className="text-slate-600 dark:text-slate-300">{caption}</span>
      </div>
    </article>
  );
}
