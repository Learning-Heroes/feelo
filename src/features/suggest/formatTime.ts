import { timeRange } from '@/theme/tokens'

// No i18n yet (Decision 001 = decisions/0002): the task's texts as constants.
const UNLIMITED = '3 h o más'
const MINUTES_PER_HOUR = 60

/**
 * Available time as text (task "Texto del valor"): the maximum is "3 h o más"; otherwise
 * "{h} h" plus " {m} min" when m > 0, or "{m} min" under an hour.
 */
export function formatTime(minutes: number): string {
  if (minutes >= timeRange.max) return UNLIMITED
  const h = Math.floor(minutes / MINUTES_PER_HOUR)
  const m = minutes % MINUTES_PER_HOUR
  if (h === 0) return `${m} min`
  return m > 0 ? `${h} h ${m} min` : `${h} h`
}
