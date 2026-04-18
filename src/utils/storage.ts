export interface SolveRecord {
  time: number // milliseconds
  date: string // ISO string
  scramble: string
  moveCount: number
}

const STATS_KEY = 'rubiks.stats'

export function getSolveRecords(): SolveRecord[] {
  try {
    const data = localStorage.getItem(STATS_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function addSolveRecord(record: SolveRecord): void {
  const records = getSolveRecords()
  records.push(record)
  localStorage.setItem(STATS_KEY, JSON.stringify(records))
}

export function clearSolveRecords(): void {
  localStorage.removeItem(STATS_KEY)
}

// Calculate personal best
export function getPersonalBest(records: SolveRecord[]): number | null {
  if (records.length === 0) return null
  return Math.min(...records.map((r) => r.time))
}

// Calculate average of last N
export function getAverageOfN(records: SolveRecord[], n: number): number | null {
  if (records.length < n) return null
  const lastN = records.slice(-n)
  // Standard: remove best and worst, average the rest (for n >= 5)
  if (n >= 5) {
    const times = lastN.map((r) => r.time).sort((a, b) => a - b)
    const trimmed = times.slice(1, -1) // remove best and worst
    return trimmed.reduce((sum, t) => sum + t, 0) / trimmed.length
  }
  // For smaller sets, simple average
  return lastN.reduce((sum, r) => sum + r.time, 0) / n
}

// Format time in ms to MM:SS.mmm
export function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  const millis = Math.floor((ms % 1000) / 10) // 2 decimal places

  if (minutes > 0) {
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${millis.toString().padStart(2, '0')}`
  }
  return `${seconds}.${millis.toString().padStart(2, '0')}`
}
