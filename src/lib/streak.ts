export type StreakDay = {
  key: string;
  label: string;
  hasQuiz: boolean;
  isToday: boolean;
};

export type StreakStats = {
  currentStreak: number;
  bestStreak: number;
  quizzesToday: number;
  days: StreakDay[];
};

// Examples: playing today and yesterday yields 2; yesterday alone stays alive;
// a gap before yesterday resets the current streak to 0.
const localDayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;

const dayOrdinal = (key: string) => {
  const [year, month, day] = key.split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);
};

const keyForOffset = (today: Date, offset: number) =>
  localDayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset));

export function calculateStreakStats(
  completedAt: readonly (Date | string)[],
  now: Date = new Date()
): StreakStats {
  const timestamps = completedAt
    .map((value) => (value instanceof Date ? value : new Date(value)))
    .filter((date) => Number.isFinite(date.getTime()));
  const playedDays = new Set(timestamps.map(localDayKey));
  const todayKey = localDayKey(now);
  const yesterdayKey = keyForOffset(now, -1);
  const quizzesToday = timestamps.filter((date) => localDayKey(date) === todayKey).length;

  let currentStreak = 0;
  const startingOffset = playedDays.has(todayKey)
    ? 0
    : playedDays.has(yesterdayKey)
      ? -1
      : null;
  if (startingOffset !== null) {
    let offset = startingOffset;
    while (true) {
      const key = keyForOffset(now, offset);
      if (!playedDays.has(key)) break;
      currentStreak += 1;
      offset -= 1;
    }
  }

  const ordinals = [...playedDays].map(dayOrdinal).sort((a, b) => a - b);
  let bestStreak = 0;
  let streak = 0;
  let previousOrdinal: number | null = null;
  for (const ordinal of ordinals) {
    streak = previousOrdinal !== null && ordinal === previousOrdinal + 1 ? streak + 1 : 1;
    bestStreak = Math.max(bestStreak, streak);
    previousOrdinal = ordinal;
  }

  const days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + index);
    const key = localDayKey(day);
    return {
      key,
      label: new Intl.DateTimeFormat(undefined, { weekday: "short" }).format(day),
      hasQuiz: playedDays.has(key),
      isToday: key === todayKey,
    };
  });

  return { currentStreak, bestStreak, quizzesToday, days };
}
