import type { Database } from './database'

export type Profile  = Database['public']['Tables']['profiles']['Row']
export type Stat     = Database['public']['Tables']['stats']['Row']
export type Quest    = Database['public']['Tables']['quests']['Row']
export type QuestLog = Database['public']['Tables']['quest_logs']['Row']
export type Streak   = Database['public']['Tables']['streaks']['Row']

export type StatCategory = 'physical' | 'mental' | 'financial' | 'spiritual'
export type QuestType    = 'daily' | 'main'

export const STAT_CATEGORIES: StatCategory[] = ['physical', 'mental', 'financial', 'spiritual']

export const STAT_META: Record<StatCategory, { label: string; color: string; darkColor: string }> = {
  physical:  { label: 'Physical Health',  color: 'physical',  darkColor: 'physical-dark' },
  mental:    { label: 'Mental Health',    color: 'mental',    darkColor: 'mental-dark' },
  financial: { label: 'Financial Health', color: 'financial', darkColor: 'financial-dark' },
  spiritual: { label: 'Spiritual Health', color: 'spiritual', darkColor: 'spiritual-dark' },
}

// Returned by the leveling utility
export type LevelInfo = {
  level: number
  xpIntoLevel: number
  xpForNextLevel: number
  progressPct: number  // 0–100
}
