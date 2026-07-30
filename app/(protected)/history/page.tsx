import { createClient } from '@/lib/supabase/server'
import type { QuestLog, StatCategory } from '@/types/app'

type LogWithQuest = QuestLog & {
  quests: { name: string; stat_category: string } | null
}

// Static badge classes for Tailwind v4 scanner
const BADGE: Record<StatCategory, string> = {
  physical:  'bg-physical/15 text-physical',
  mental:    'bg-mental/15 text-mental',
  financial: 'bg-financial/15 text-financial',
  spiritual: 'bg-spiritual/15 text-spiritual',
}

function formatDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
}

export default async function HistoryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: rawLogs } = await supabase
    .from('quest_logs')
    .select('*, quests(name, stat_category)')
    .eq('user_id', user!.id)
    .order('completed_at', { ascending: false })
    .limit(100)

  const logs = (rawLogs ?? []) as unknown as LogWithQuest[]

  // Group by calendar date for the feed
  const grouped = logs.reduce<Record<string, LogWithQuest[]>>((acc, log) => {
    const date = log.completed_at.split('T')[0]
    if (!acc[date]) acc[date] = []
    acc[date].push(log)
    return acc
  }, {})

  const dates = Object.keys(grouped).sort((a, b) => b.localeCompare(a))

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">History</h1>
        <p className="text-sm text-gray-500">Your completed quests</p>
      </div>

      {logs.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">📜</p>
          <p className="text-gray-400 font-medium mb-1">No completions yet</p>
          <p className="text-gray-600 text-sm">Complete a quest to see it here</p>
        </div>
      ) : (
        <div className="space-y-8">
          {dates.map((date) => (
            <div key={date}>
              {/* Date header */}
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                {formatDate(date + 'T12:00:00Z')}
              </p>

              <div className="space-y-2">
                {grouped[date].map((log) => {
                  const category = (log.quests?.stat_category ?? log.stat_category) as StatCategory
                  const badgeClass = BADGE[category] ?? 'bg-gray-800 text-gray-400'

                  return (
                    <div
                      key={log.id}
                      className="flex items-center justify-between bg-gray-900 border border-gray-800 rounded-xl px-4 py-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${badgeClass}`}>
                          {category}
                        </span>
                        <span className="text-sm text-white truncate">
                          {log.quests?.name ?? 'Quest'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 ml-3">
                        <span className="text-xs font-bold text-amber-400 tabular-nums">
                          +{log.xp_awarded} XP
                        </span>
                        <span className="text-xs text-gray-600 tabular-nums">
                          {formatTime(log.completed_at)}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
