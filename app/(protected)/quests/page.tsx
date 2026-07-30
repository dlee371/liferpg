import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { QuestCard } from '@/components/quest-card'
import type { QuestType } from '@/types/app'

export default async function QuestsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>
}) {
  const { type } = await searchParams
  const activeTab: QuestType = type === 'main' ? 'main' : 'daily'

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: quests } = await supabase
    .from('quests')
    .select('*')
    .eq('user_id', user!.id)
    .eq('is_active', true)
    .eq('type', activeTab)
    .order('is_preset', { ascending: false }) // presets listed first
    .order('created_at', { ascending: true })

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Quests</h1>
          <p className="text-sm text-gray-500">Your active quests</p>
        </div>
        <Link
          href="/quests/new"
          className="bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold text-sm px-4 py-2 rounded-lg transition-colors"
        >
          + New Quest
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-900 border border-gray-800 rounded-lg p-1 mb-6">
        <Link
          href="/quests?type=daily"
          className={[
            'flex-1 text-center py-1.5 rounded-md text-sm font-medium transition-colors',
            activeTab === 'daily'
              ? 'bg-gray-800 text-white'
              : 'text-gray-400 hover:text-white',
          ].join(' ')}
        >
          🔁 Daily Quests
        </Link>
        <Link
          href="/quests?type=main"
          className={[
            'flex-1 text-center py-1.5 rounded-md text-sm font-medium transition-colors',
            activeTab === 'main'
              ? 'bg-gray-800 text-white'
              : 'text-gray-400 hover:text-white',
          ].join(' ')}
        >
          🗺 Main Quests
        </Link>
      </div>

      {/* Quest list */}
      <div className="space-y-3">
        {!quests || quests.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">{activeTab === 'daily' ? '📋' : '🗺️'}</p>
            <p className="text-gray-400 font-medium mb-1">
              No {activeTab} quests yet
            </p>
            <p className="text-gray-600 text-sm">
              <Link href="/quests/new" className="text-amber-400 hover:underline">
                Create your first quest
              </Link>
            </p>
          </div>
        ) : (
          quests.map((quest) => <QuestCard key={quest.id} quest={quest} />)
        )}
      </div>
    </div>
  )
}
