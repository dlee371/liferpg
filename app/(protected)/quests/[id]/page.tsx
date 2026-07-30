import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { updateQuest, archiveQuest } from '@/lib/actions/quests'
import { QuestForm } from '@/components/quest-form'
import { CompleteQuestButton } from '@/components/complete-quest-button'
import type { Quest, Streak, StatCategory, QuestType } from '@/types/app'

export default async function QuestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: rawQuest } = await supabase
    .from('quests').select('*').eq('id', id).single()
  const quest = rawQuest as Quest | null
  if (!quest) notFound()

  // Fetch streak for this quest
  const { data: rawStreak } = await supabase
    .from('streaks').select('*').eq('quest_id', id).eq('user_id', user!.id).single()
  const streak = rawStreak as Streak | null

  // Check if already completed today (daily quests only)
  const todayUTC    = new Date().toISOString().split('T')[0]
  const tomorrowUTC = new Date(Date.now() + 86_400_000).toISOString().split('T')[0]
  let isCompletedToday = false

  if (quest.type === 'daily') {
    const { data: existing } = await supabase
      .from('quest_logs')
      .select('id')
      .eq('quest_id', id)
      .eq('user_id', user!.id)
      .gte('completed_at', `${todayUTC}T00:00:00.000Z`)
      .lt('completed_at',  `${tomorrowUTC}T00:00:00.000Z`)
      .limit(1)
    isCompletedToday = (existing?.length ?? 0) > 0
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center gap-4 mb-6">
        <Link href="/quests" className="text-gray-500 hover:text-white transition-colors text-sm">
          ← Back
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white truncate">{quest.name}</h1>
          <p className="text-xs text-gray-500 uppercase tracking-wider mt-0.5">
            {quest.type === 'daily' ? '🔁 Daily' : '🗺 Main'} · {quest.stat_category}
          </p>
        </div>
      </div>

      {/* ── Complete button (primary action) ── */}
      <div className="mb-4">
        <CompleteQuestButton
          questId={quest.id}
          xpValue={quest.xp_value}
          isDaily={quest.type === 'daily'}
          isCompletedToday={isCompletedToday}
          currentStreak={streak?.current_streak ?? 0}
          longestStreak={streak?.longest_streak ?? 0}
        />
      </div>

      {/* ── Edit form ── */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-4">
        <h2 className="text-sm font-semibold text-gray-400 mb-4">Edit Quest</h2>
        <QuestForm
          action={updateQuest}
          initialValues={{
            id:            quest.id,
            name:          quest.name,
            type:          quest.type as QuestType,
            stat_category: quest.stat_category as StatCategory,
            xp_value:      quest.xp_value,
            description:   quest.description,
            deadline:      quest.deadline,
          }}
          submitLabel="Save Changes"
        />
      </div>

      {/* ── Archive ── */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-gray-300 mb-1">Archive Quest</h2>
        <p className="text-xs text-gray-600 mb-4">
          Removes this quest from your active list. History is preserved.
        </p>
        <form action={archiveQuest}>
          <input type="hidden" name="id" value={quest.id} />
          <button
            type="submit"
            className="w-full border border-red-900 text-red-400 hover:bg-red-950/30 rounded-lg py-2.5 text-sm font-medium transition-colors"
          >
            Archive Quest
          </button>
        </form>
      </div>
    </div>
  )
}
