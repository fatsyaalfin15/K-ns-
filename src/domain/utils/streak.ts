/**
 * Pure date-based streak calculation for daily habits.
 * Keeps streak math consistent across Memory, Dexie IndexedDB, and future REST adapters.
 */
export function toLocalDateKey(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function addDaysToKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number)
  const dt = new Date(y, m - 1, d + deltaDays)
  return toLocalDateKey(dt)
}

export function calculateHabitStreaks(
  completedDates: string[],
  todayKey = toLocalDateKey(),
): { currentStreak: number; bestStreak: number } {
  const uniqueSorted = Array.from(new Set(completedDates)).sort()
  if (uniqueSorted.length === 0) {
    return { currentStreak: 0, bestStreak: 0 }
  }

  // Compute longest consecutive run across full history
  let bestStreak = 1
  let run = 1
  for (let i = 1; i < uniqueSorted.length; i += 1) {
    if (addDaysToKey(uniqueSorted[i - 1], 1) === uniqueSorted[i]) {
      run += 1
      if (run > bestStreak) bestStreak = run
    } else {
      run = 1
    }
  }

  // Compute active current streak ending today or yesterday
  const dateSet = new Set(uniqueSorted)
  const yesterdayKey = addDaysToKey(todayKey, -1)
  let anchor: string | null = null
  if (dateSet.has(todayKey)) {
    anchor = todayKey
  } else if (dateSet.has(yesterdayKey)) {
    anchor = yesterdayKey
  }

  let currentStreak = 0
  if (anchor) {
    let cursor = anchor
    while (dateSet.has(cursor)) {
      currentStreak += 1
      cursor = addDaysToKey(cursor, -1)
    }
  }

  return { currentStreak, bestStreak: Math.max(bestStreak, currentStreak) }
}
