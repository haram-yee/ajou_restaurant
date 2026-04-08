import type { DayKey, DayHours, WeekHours, StatusType } from "@/types/restaurant";

export function getKSTNow(): { datetime: string; day_of_week: DayKey; timeStr: string } {
  const now = new Date();
  const kstOffset = 9 * 60 * 60 * 1000;
  const kst = new Date(now.getTime() + kstOffset);

  const days: DayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  const day_of_week = days[kst.getUTCDay()];

  const pad = (n: number) => String(n).padStart(2, "0");
  const datetime = `${kst.getUTCFullYear()}-${pad(kst.getUTCMonth() + 1)}-${pad(kst.getUTCDate())}T${pad(kst.getUTCHours())}:${pad(kst.getUTCMinutes())}:${pad(kst.getUTCSeconds())}+09:00`;
  const timeStr = `${pad(kst.getUTCHours())}:${pad(kst.getUTCMinutes())}`;

  return { datetime, day_of_week, timeStr };
}

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function getStatus(hours: WeekHours, day: DayKey, timeStr: string): StatusType {
  const dayHours = hours[day];
  if (!dayHours) return "영업종료";

  const now = timeToMinutes(timeStr);
  const open = timeToMinutes(dayHours.open);
  const close = timeToMinutes(dayHours.close);

  if (now < open || now >= close) return "영업종료";

  if (dayHours.break_start && dayHours.break_end) {
    const bs = timeToMinutes(dayHours.break_start);
    const be = timeToMinutes(dayHours.break_end);
    if (now >= bs && now < be) return "브레이크타임";
  }

  return "영업중";
}

export function getTodayHours(hours: WeekHours, day: DayKey): DayHours | null {
  return hours[day] ?? null;
}

/** Weighted random shuffle */
export function weightedShuffle<T extends { weight: number }>(items: T[]): T[] {
  return [...items]
    .map((item) => ({ item, sort: Math.random() * item.weight }))
    .sort((a, b) => b.sort - a.sort)
    .map(({ item }) => item);
}
