import { createClient } from '@/lib/supabase/server'
import { getLevelInfo } from '@/lib/utils/leveling'
import { applyDebuffs } from '@/lib/debuffs'
import { StatBar } from '@/components/stat-bar'
import { LevelUpBanner } from '@/components/levelup-banner'
import type { Stat, StatCategory } from '@/types/app'

const CATEGORY_ORDER: StatCategory[] = ['physical', 'mental', 'financial', 'spiritual']

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Apply any pending debuffs before fetching stats so the bars reflect them
  await applyDebuffs(user!.id, supabase)

  const { data, error } = await supabase
    .from('stats')
    .select('*')
    .eq('user_id', user!.id)

  if (error || !data) return <StatsError />

  const stats = data as Stat[]
  if (stats.length === 0) return <StatsError />

  const sorted = CATEGORY_ORDER
    .map((cat) => stats.find((s) => s.category === cat))
    .filter((s): s is Stat => s != null)

  // Level-up params set by completeQuest server action
  const sp       = await searchParams
  const levelup  = sp.levelup  ? Number(sp.levelup)            : null
  const category = sp.category ? (sp.category as StatCategory) : null

  return (
    <div>
      {levelup && category && (
        <LevelUpBanner level={levelup} category={category} />
      )}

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
