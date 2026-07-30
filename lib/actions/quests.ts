'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getLevelInfo } from '@/lib/utils/leveling'
import type { StatCategory, QuestType, Quest, Stat, Streak } from '@/types/app'

export type QuestFormState = { error: string } | null

export async function createQuest(
  _prev: QuestFormState,
  formData: FormData
): Promise<QuestFormState> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const name          = (formData.get('name') as string)?.trim()
  const type          = formData.get('type') as QuestType
  const stat_category = formData.get('stat_category') as StatCategory
  const xp_value      = parseInt(formData.get('xp_value') as string, 10)
  const description   = (formData.get('description') as string)?.trim() || null
  const deadlineRaw   = (formData.get('deadline') as string)?.trim()
  const deadline      = deadlineRaw || null

  if (!name)                                    return { error: 'Quest name is required' }
  if (!['daily', 'main'].includes(type))        return { error: 'Invalid quest type' }
  if (!['physical','mental','financial','spiritual'].includes(stat_category))
                                                return { error: 'Invalid stat category' }
  if (isNaN(xp_value) || xp_value <= 0)        return { error: 'XP must be a positive number' }
  if (xp_value > 1000)                          return { error: 'XP cannot exceed 1000' }

  const { data: quest, error: insertError } = await supabase
    .from('quests')
    .insert({ user_id: user.id, name, type, stat_category, xp_value, description, deadline, is_preset: false })
    .select()
    .single()

  if (insertError || !quest) return { error: insertError?.message ?? 'Failed to create quest' }

  // Every quest gets a streak row so Phase 4 can update it without INSERT logic
  await supabase.from('streaks').insert({ user_id: user.id, quest_id: quest.id })

  revalidatePath('/quests')
  redirect('/quests')
}

export async function updateQuest(
  _prev: QuestFormState,
  formData: FormData
): Promise<QuestFormState> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const id            = formData.get('id') as string
  const name          = (formData.get('name') as string)?.trim()
  const type          = formData.get('type') as QuestType
  const stat_category = formData.get('stat_category') as StatCategory
  const xp_value      = parseInt(formData.get('xp_value') as string, 10)
  const description   = (formData.get('description') as string)?.trim() || null
  const deadlineRaw   = (formData.get('deadline') as string)?.trim()
  const deadline      = deadlineRaw || null

  if (!id)                               return { error: 'Missing quest ID' }
  if (!name)                             return { error: 'Quest name is required' }
  if (isNaN(xp_value) || xp_value <= 0) return { error: 'XP must be a positive number' }
  if (xp_value > 1000)                  return { error: 'XP cannot exceed 1000' }

  const { error: updateError } = await supabase
    .from('quests')
    .update({ name, type, stat_category, xp_value, description, deadline, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', user.id)

  if (updateError) return { error: updateError.message }

  revalidatePath('/quests')
  redirect('/quests')
}

// ─── Complete quest ──────────────────────────────────────────────────────────

export type CompleteQuestState = { error: string } | null

export async function completeQuest(
  _prev: CompleteQuestState,
  formData: FormData
): Promise<CompleteQuestState> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const questId = formData.get('quest_id') as string
  if (!questId) return { error: 'Missing quest ID' }

  // 1. Fetch quest (RLS ensures it belongs to this user)
  const { data: rawQuest } = await supabase
    .from('quests').select('*').eq('id', questId).eq('user_id', user.id).single()
  const quest = rawQuest as Quest | null
  if (!quest)          return { error: 'Quest not found' }
  if (!quest.is_active) return { error: 'Quest is archived' }

  // 2. For daily quests: block duplicate completions on the same UTC calendar day
  const todayUTC     = new Date().toISOString().split('T')[0]
  const tomorrowUTC  = new Date(Date.now() + 86_400_000).toISOString().split('T')[0]

  if (quest.type === 'daily') {
    const { data: existing } = await supabase
      .from('quest_logs')
      .select('id')
      .eq('quest_id', questId)
      .eq('user_id', user.id)
      .gte('completed_at', `${todayUTC}T00:00:00.000Z`)
      .lt('completed_at',  `${tomorrowUTC}T00:00:00.000Z`)
      .limit(1)

    if (existing && existing.length > 0) return { error: 'Already completed today' }
  }

  // 3. Insert immutable quest log (XP and category snapshotted here)
  const { error: logError } = await supabase.from('quest_logs').insert({
    user_id:      user.id,
    quest_id:     questId,
    xp_awarded:   quest.xp_value,
    stat_category: quest.stat_category,
  })
  if (logError) return { error: logError.message }

  // 4. Fetch the relevant stat row
  const { data: rawStat } = await supabase
    .from('stats').select('*').eq('user_id', user.id).eq('category', quest.stat_category).single()
  const stat = rawStat as Stat | null
  if (!stat) return { error: 'Stat row not found — have you run the migrations?' }

  // 5. Compute and persist new XP + level
  const oldLevel   = stat.current_level
  const newTotalXp = stat.total_xp + quest.xp_value
  const { level: newLevel } = getLevelInfo(newTotalXp)

  const { error: statError } = await supabase
    .from('stats')
    .update({ total_xp: newTotalXp, current_level: newLevel, updated_at: new Date().toISOString() })
    .eq('id', stat.id)
    .eq('user_id', user.id)
  if (statError) return { error: statError.message }

  // 6. Update streak
  const { data: rawStreak } = await supabase
    .from('streaks').select('*').eq('quest_id', questId).eq('user_id', user.id).single()
  const streak = rawStreak as Streak | null

  if (streak) {
    const yesterdayUTC = new Date(Date.now() - 86_400_000).toISOString().split('T')[0]
    const newCurrent =
      streak.last_completed_date === yesterdayUTC ? streak.current_streak + 1 :
      streak.last_completed_date === todayUTC     ? streak.current_streak     : 1
    const newLongest = Math.max(streak.longest_streak, newCurrent)

    await supabase
      .from('streaks')
      .update({
        current_streak:      newCurrent,
        longest_streak:      newLongest,
        last_completed_date: todayUTC,
        updated_at:          new Date().toISOString(),
      })
      .eq('id', streak.id)
      .eq('user_id', user.id)
  }

  // revalidatePath must come before redirect
  revalidatePath('/dashboard')
  revalidatePath('/quests')
  revalidatePath(`/quests/${questId}`)
  revalidatePath('/history')

  // Carry level-up signal to dashboard via search param (Phase 5 reads it)
  if (newLevel > oldLevel) {
    redirect(`/dashboard?levelup=${newLevel}&category=${quest.stat_category}`)
  }
  redirect('/dashboard')
}

// ─── Archive quest ────────────────────────────────────────────────────────────

export async function archiveQuest(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const id = formData.get('id') as string

  await supabase
    .from('quests')
    .update({ is_active: false, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', user!.id)

  revalidatePath('/quests')
  redirect('/quests')
}
