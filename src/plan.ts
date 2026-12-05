import { createHash } from 'node:crypto';

export type Day = { date: string; count: number };
const DAY_MS = 86_400_000;
export const OFFSET = '+04:00';

export function parseDate(value: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error(`Invalid date: ${value}. Use YYYY-MM-DD.`);
  const ms = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== value) {
    throw new Error(`Invalid calendar date: ${value}`);
  }
  return ms;
}

export function makePlan(start: string, end: string, min: number, max: number, seed: string): Day[] {
  const first = parseDate(start), last = parseDate(end);
  if (first > last) throw new Error('Start date must not be after end date.');
  if (!Number.isSafeInteger(min) || !Number.isSafeInteger(max) || min < 1 || max > 30 || min > max) {
    throw new Error('Commit bounds must be integers satisfying 1 <= min <= max <= 30.');
  }
  if ((last - first) / DAY_MS + 1 > 366) throw new Error('Maximum date range is 366 days.');
  if (!seed || seed.length > 200) throw new Error('Seed must contain 1–200 characters.');
  const plan: Day[] = [];
  for (let ms = first; ms <= last; ms += DAY_MS) {
    const date = new Date(ms).toISOString().slice(0, 10);
    const value = createHash('sha256').update(JSON.stringify([seed, date])).digest().readUInt32BE(0);
    plan.push({ date, count: min + value % (max - min + 1) });
  }
  if (plan.reduce((sum, day) => sum + day.count, 0) > 3000) throw new Error('Maximum 3,000 commits per run.');
  return plan;
}

export function timestamp(date: string, index: number, count: number): string {
  // Spread timestamps between 09:00 and 18:00 in Dubai, in chronological order.
  const minute = 9 * 60 + Math.floor(index * 540 / Math.max(1, count - 1));
  const hh = String(Math.floor(minute / 60)).padStart(2, '0');
  const mm = String(minute % 60).padStart(2, '0');
  return `${date}T${hh}:${mm}:00${OFFSET}`;
}
