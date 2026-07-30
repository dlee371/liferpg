import type { LevelInfo } from '@/types/app'

// XP required to advance FROM `level` to `level + 1`
// Formula: 100 * level^1.5  (rounded to integer)
export function xpForLevel(level: number): number {
  return Math.round(100 * Math.pow(level, 1.5))
}

// Given total accumulated XP, return the full level breakdown.
// This is the single source of truth for level computation — never
// trust the stored current_level column without cross-checking here.
export function getLevelInfo(totalXp: number): LevelInfo {
  let level = 1
  let remaining = totalXp

  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level)
    level++
  }

  const xpForNext = xpForLevel(level)

  return {
    level,
    xpIntoLevel: remaining,
    xpForNextLevel: xpForNext,
    progressPct: Math.round((remaining / xpForNext) * 100),
  }
}
