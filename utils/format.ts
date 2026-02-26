/**
 * Formatting utilities for currency, duration, and dates.
 */

/**
 * Format a number as a US dollar currency string.
 * @example formatCurrency(17.43) → "$17.43"
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Format a number as a compact hourly rate string.
 * @example formatHourlyRate(17.43) → "$17.43/hr"
 */
export function formatHourlyRate(rate: number): string {
  return `${formatCurrency(rate)}/hr`;
}

/**
 * Format duration in minutes to HH:MM:SS string.
 * @example formatDuration(90) → "1:30:00"
 */
export function formatDuration(minutes: number): string {
  const totalSeconds = Math.floor(minutes * 60);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Format elapsed seconds to HH:MM:SS for the live clock.
 * @example formatElapsedSeconds(3665) → "1:01:05"
 */
export function formatElapsedSeconds(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Format duration in minutes to a human-readable string.
 * @example formatDurationHuman(90) → "1h 30m"
 */
export function formatDurationHuman(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/**
 * Format a Unix timestamp (ms) to a readable date string.
 * @example formatDate(1700000000000) → "Mon, Nov 13"
 */
export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format a Unix timestamp (ms) to a time string.
 * @example formatTime(1700000000000) → "3:45 PM"
 */
export function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Format hours as a decimal string.
 * @example formatHours(1.5) → "1.50 hrs"
 */
export function formatHours(hours: number): string {
  return `${hours.toFixed(2)} hrs`;
}
