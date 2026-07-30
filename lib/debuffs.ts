import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'
import type { Quest, Stat, Streak } from '@/types/app'
import { getLevelInfo } from './utils/leveling'

const DEBUFF_XP        = 50  // XP penalty per debuff event
const MISSED_DAYS_THRESHOLD = 2

export async function applyDebuffs(
  userId: string,
  supabase: SupabaseClient<Database>
): Promise<void> {
  const todayUTC      = new Date().toISOString().split('T')[0]
  const thresholdDate = new Date(Date.now() - MISSED_DAYS_THRESHOLD * 86_400_000)
    .toISOString().split('T')[0]

  const { data: rawQuests } = await supabase
    .from('quests')
    .select('*')
    .eq('user_id', userId)
    .eq('type', 'daily')
    .eq('is_active', true)

  const quests = (rawQuests ?? []) as Quest[]
  if (quests.length === 0) return

  for (const quest of quests) {
    const { data: rawStreak } = await supabase
      .from('streaks')
      .select('*')
      .eq('quest_id', quest.id)
      .eq('user_id', userId)
      .single()
    const streak = rawStreak as Streak | null
    if (!streak) continue

    // Already debuffed today
    if (streak.last_debuff_applied === todayUTC) continue

    // Only debuff if the quest was completed before and then missed for 2+ days.
    // New quests that were never completed are not penalised.
    if (!streak.last_completed_date) continue
    if (streak.last_completed_date > thresholdDate) continue

    // Deduct XP from the stat
    const { data: rawStat } = await supabase
      .from('stats')
      .select('*')
      .eq('user_id', userId)
      .eq('category', quest.stat_category)
      .single()
    const stat = rawStat as Stat | null
    if (!stat) continue

    const newXp    = Math.max(0, stat.total_xp - DEBUFF_XP)
    const newLevel = getLevelInfo(newXp).level

    await supabase
      .from('stats')
      .update({ total_xp: newXp, current_level: newLevel, updated_at: new Date().toISOString() })
      .eq('id', stat.id)
      .eq('user_id', userId)

    await supabase
      .from('streaks')
      .update({
        current_streak:     0,
        last_debuff_applied: todayUTC,
        updated_at:          new Date().toISOString(),
      })
      .eq('id', streak.id)
      .eq('user_id', userId)
  }
}
