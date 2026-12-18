"use client";

import { useState } from "react";
import { ChartNoAxesColumnIncreasing } from "lucide-react";
import styles from "./ScrollSection.module.css";

export type ScoreHistoryQuiz = {
  id: string;
  topic: string;
  score: number;
  timeStarted: string;
};

type Props = {
  quizzes: ScoreHistoryQuiz[];
};

const width = 720;
const height = 360;
const margin = { top: 28, right: 18, bottom: 70, left: 54 };
const plotWidth = width - margin.left - margin.right;
const plotHeight = 220;
const baseline = margin.top + plotHeight;
const scoreTicks = [0, 25, 50, 75, 100];

const formatDate = (timeStarted: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(timeStarted));

export default function ScoreHistoryChart({ quizzes }: Props) {
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);

  if (quizzes.length === 0) {
    return (
      <section
        aria-labelledby="score-history-title"
        className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm dark:border-slate-700/80 dark:bg-slate-950/85 sm:p-6"
      >
        <div className="flex items-center gap-3">
          <ChartNoAxesColumnIncreasing
            size={22}
            className="text-violet-700 dark:text-violet-300"
            aria-hidden="true"
          />
          <h3 id="score-history-title" className="text-xl font-semibold text-slate-950 dark:text-white">
            Score history
          </h3>
        </div>
        <p
          role="status"
          className="mb-2 mt-4 flex min-h-10 items-center rounded-lg bg-violet-50 px-3 py-2 text-sm text-slate-700 dark:bg-violet-950/40 dark:text-slate-200"
        >
          Your score history will appear after your first quiz
        </p>
        <div className="overflow-x-auto">
          <div className="relative aspect-[2/1] min-w-[34rem]">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="absolute inset-0 size-full"
              aria-hidden="true"
            >
              {scoreTicks.map((tick) => {
                const y = margin.top + ((100 - tick) / 100) * plotHeight;
                return (
                  <g key={tick}>
                    <line
                      x1={margin.left}
                      x2={width - margin.right}
                      y1={y}
                      y2={y}
                      className="stroke-slate-200 dark:stroke-slate-800"
                    />
                    <text
                      x={margin.left - 10}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-400 text-xs dark:fill-slate-500"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}
              <line
                x1={margin.left}
                x2={margin.left}
                y1={margin.top}
                y2={baseline}
                className="stroke-slate-300 dark:stroke-slate-700"
              />
              <line
                x1={margin.left}
                x2={width - margin.right}
                y1={baseline}
                y2={baseline}
                className="stroke-slate-300 dark:stroke-slate-700"
              />
              <text
                x="15"
                y={margin.top + plotHeight / 2}
                textAnchor="middle"
                transform={`rotate(-90 15 ${margin.top + plotHeight / 2})`}
                className="fill-slate-400 text-xs dark:fill-slate-500"
              >
                Score (%)
              </text>
              <text
                x={margin.left + plotWidth / 2}
                y={height - 12}
                textAnchor="middle"
                className="fill-slate-400 text-xs dark:fill-slate-500"
              >
                Quiz date
              </text>
            </svg>
          </div>
        </div>
      </section>
    );
  }

  const step = plotWidth / quizzes.length;
  const barWidth = Math.min(34, step * 0.56);
  const activeQuiz = quizzes.find((quiz) => quiz.id === activeQuizId);

  return (
    <section
      aria-labelledby="score-history-title"
      className="rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm dark:border-slate-700/80 dark:bg-slate-950/85 sm:p-6"
    >
      <div className="flex items-center gap-3">
        <ChartNoAxesColumnIncreasing
          size={22}
          className="text-violet-700 dark:text-violet-300"
          aria-hidden="true"
        />
        <h3 id="score-history-title" className="text-xl font-semibold text-slate-950 dark:text-white">
          Score history
        </h3>
      </div>

      <div className="mt-4 overflow-x-auto">
        <div
          id="score-history-tooltip"
          role="status"
          aria-live="polite"
          className="mb-2 min-h-10 rounded-lg bg-violet-50 px-3 py-2 text-sm text-slate-800 dark:bg-violet-950/40 dark:text-slate-100"
        >
          {activeQuiz ? (
            <span>
              <strong>{activeQuiz.topic}</strong>: {activeQuiz.score}% on {formatDate(activeQuiz.timeStarted)}
            </span>
          ) : (
            "Hover over or focus a bar to see quiz details."
          )}
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto min-w-[34rem] w-full overflow-visible"
          role="group"
          aria-labelledby="score-history-title"
          aria-describedby="score-history-svg-description"
          onMouseLeave={() => setActiveQuizId(null)}
        >
          <desc id="score-history-svg-description">
            A bar chart comparing quiz scores from zero to one hundred percent. Use Tab to focus each bar for details.
          </desc>

          {scoreTicks.map((tick) => {
            const y = margin.top + ((100 - tick) / 100) * plotHeight;
            return (
              <g key={tick}>
                <line
                  x1={margin.left}
                  x2={width - margin.right}
                  y1={y}
                  y2={y}
                  className="stroke-slate-300 dark:stroke-slate-700"
                  strokeWidth="1"
                />
                <text
                  x={margin.left - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-600 text-xs dark:fill-slate-300"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          <line
            x1={margin.left}
            x2={margin.left}
            y1={margin.top}
            y2={baseline}
            className="stroke-slate-500 dark:stroke-slate-400"
          />
          <line
            x1={margin.left}
            x2={width - margin.right}
            y1={baseline}
            y2={baseline}
            className="stroke-slate-500 dark:stroke-slate-400"
          />

          <text
            x="15"
            y={margin.top + plotHeight / 2}
            textAnchor="middle"
            transform={`rotate(-90 15 ${margin.top + plotHeight / 2})`}
            className="fill-slate-700 text-xs font-medium dark:fill-slate-200"
          >
            Score (%)
          </text>
          <text
            x={margin.left + plotWidth / 2}
            y={height - 12}
            textAnchor="middle"
            className="fill-slate-700 text-xs font-medium dark:fill-slate-200"
          >
            Quiz date
          </text>

          <g className={styles.chartBars}>
            {quizzes.map((quiz, index) => {
              const center = margin.left + step * (index + 0.5);
              const score = Math.max(0, Math.min(100, quiz.score));
              const barHeight = Math.max(1, (score / 100) * plotHeight);
              const x = center - barWidth / 2;
              const y = baseline - barHeight;
              const date = formatDate(quiz.timeStarted);

              return (
                <g key={quiz.id} className={styles.chartBar}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    rx="5"
                    fill="#8b5cf6"
                    className="cursor-pointer transition-colors hover:fill-violet-400 focus-visible:stroke-violet-300 focus-visible:stroke-[3] dark:hover:fill-violet-300"
                    tabIndex={0}
                    aria-label={`${quiz.topic}, ${quiz.score} percent, ${date}`}
                    aria-describedby={activeQuizId === quiz.id ? "score-history-tooltip" : undefined}
                    onMouseEnter={() => setActiveQuizId(quiz.id)}
                    onFocus={() => setActiveQuizId(quiz.id)}
                    onBlur={() => setActiveQuizId(null)}
                  />
                  <text
                    x={center}
                    y={baseline + 20}
                    textAnchor="middle"
                    className="fill-slate-600 text-[11px] dark:fill-slate-300"
                    aria-hidden="true"
                  >
                    {date}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </section>
  );
}
