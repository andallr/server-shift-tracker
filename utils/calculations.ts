import type { Shift } from './storage';

/**
 * Calculate the real hourly rate for a shift.
 *
 * Formula: ((baseWage * hours) + netTips) / hours
 *
 * This gives the worker their TRUE effective hourly rate including tips.
 *
 * @param baseWage - Hourly base wage (e.g., 2.13)
 * @param durationMinutes - Shift length in minutes
 * @param netTips - Tips minus tip-outs
 * @returns Effective hourly rate in dollars
 */
export function calculateHourlyRate(
  baseWage: number,
  durationMinutes: number,
  netTips: number
): number {
  if (durationMinutes <= 0) return 0;
  const hours = durationMinutes / 60;
  const totalEarnings = baseWage * hours + netTips;
  return totalEarnings / hours;
}

/**
 * Calculate total earnings for a shift.
 */
export function calculateTotalEarnings(
  baseWage: number,
  durationMinutes: number,
  netTips: number
): number {
  if (durationMinutes <= 0) return 0;
  const hours = durationMinutes / 60;
  return baseWage * hours + netTips;
}

/**
 * Calculate average hourly rate across multiple shifts.
 */
export function calculateAverageHourlyRate(shifts: Shift[]): number {
  if (shifts.length === 0) return 0;

  const totalHours = shifts.reduce((sum, s) => sum + s.duration / 60, 0);
  const totalEarnings = shifts.reduce(
    (sum, s) => sum + s.baseWage * (s.duration / 60) + s.netTips,
    0
  );

  if (totalHours <= 0) return 0;
  return totalEarnings / totalHours;
}

/**
 * Get shifts from the current week (Mon–Sun).
 */
export function getShiftsThisWeek(shifts: Shift[]): Shift[] {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 = Sunday
  // Start of week = Monday
  const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - daysFromMonday);
  startOfWeek.setHours(0, 0, 0, 0);

  return shifts.filter((s) => s.startTime >= startOfWeek.getTime());
}

/**
 * Get shifts from the current calendar month.
 */
export function getShiftsThisMonth(shifts: Shift[]): Shift[] {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  return shifts.filter((s) => s.startTime >= startOfMonth.getTime());
}

/**
 * Summarize an array of shifts into totals.
 */
export function summarizeShifts(shifts: Shift[]): {
  totalHours: number;
  totalTips: number;
  totalEarnings: number;
  avgHourlyRate: number;
  shiftCount: number;
} {
  if (shifts.length === 0) {
    return {
      totalHours: 0,
      totalTips: 0,
      totalEarnings: 0,
      avgHourlyRate: 0,
      shiftCount: 0,
    };
  }

  const totalHours = shifts.reduce((sum, s) => sum + s.duration / 60, 0);
  const totalTips = shifts.reduce((sum, s) => sum + s.netTips, 0);
  const totalEarnings = shifts.reduce(
    (sum, s) => sum + s.baseWage * (s.duration / 60) + s.netTips,
    0
  );
  const avgHourlyRate = totalHours > 0 ? totalEarnings / totalHours : 0;

  return {
    totalHours,
    totalTips,
    totalEarnings,
    avgHourlyRate,
    shiftCount: shifts.length,
  };
}

/**
 * Determine shift performance tier relative to average.
 * Used for color-coding shift cards.
 */
export function getShiftPerformanceTier(
  shift: Shift,
  avgHourlyRate: number
): 'great' | 'normal' | 'below' {
  if (avgHourlyRate === 0) return 'normal';
  const ratio = shift.hourlyRate / avgHourlyRate;
  if (ratio >= 1.1) return 'great';   // 10%+ above average
  if (ratio < 0.9) return 'below';    // 10%+ below average
  return 'normal';
}
