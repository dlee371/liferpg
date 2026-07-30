import { createClient } from '@/lib/supabase/server'
import { getLevelInfo } from '@/lib/utils/leveling'
import { StatBar } from '@/components/stat-bar'
import type { Stat, StatCategory } from '@/types/app'

const CATEGORY_ORDER: StatCategory[] = ['physical', 'mental', 'financial', 'spiritual']

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data, error } = await supabase
    .from('stats')
    .select('*')
    .eq('user_id', user!.id)

  if (error || !data) {
    return <StatsError />
  }

  // Cast once — explicit type avoids TypeScript narrowing stats to never
  // after the length check above
  const stats = data as Stat[]

  if (stats.length === 0) {
    return <StatsError />
  }

  // Sort into canonical display order (physical, mental, financial, spiritual)
  const sorted = CATEGORY_ORDER
    .map((cat) => stats.find((s) => s.category === cat))
    .filter((s): s is Stat => s != null)

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Your Stats</h1>
        <p className="text-sm text-gray-500">
          Complete quests to earn XP and level up each stat.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sorted.map((stat) => (
          <StatBar
            key={stat.id}
            stat={stat}
            levelInfo={getLevelInfo(stat.total_xp)}
          />
        ))}
      </div>
    </div>
  )
}

function StatsError() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-sm">
        <div className="text-4xl mb-4">⚠️</div>
        <h2 className="text-lg font-semibold text-gray-300 mb-2">Stats not found</h2>
        <p className="text-sm text-gray-500">
          Make sure you have run both Supabase migrations and that the user
          creation trigger is active.
        </p>
      </div>
    </div>
  )
}
