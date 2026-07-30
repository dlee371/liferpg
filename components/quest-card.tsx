import Link from 'next/link'
import type { Quest, StatCategory } from '@/types/app'

// Static strings so Tailwind v4's content scanner picks them up
const BADGE: Record<StatCategory, string> = {
  physical:  'bg-physical/15 text-physical',
  mental:    'bg-mental/15 text-mental',
  financial: 'bg-financial/15 text-financial',
  spiritual: 'bg-spiritual/15 text-spiritual',
}

const CATEGORY_LABEL: Record<StatCategory, string> = {
  physical:  'Physical',
  mental:    'Mental',
  financial: 'Financial',
  spiritual: 'Spiritual',
}

export function QuestCard({ quest }: { quest: Quest }) {
  const badgeClass    = BADGE[quest.stat_category as StatCategory]
  const categoryLabel = CATEGORY_LABEL[quest.stat_category as StatCategory]
  const isOverdue     = !!quest.deadline && new Date(quest.deadline) < new Date()

  return (
    <Link
      href={`/quests/${quest.id}`}
      className="block bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-gray-700 transition-colors group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-white group-hover:text-amber-400 transition-colors truncate">
            {quest.name}
          </h3>
          {quest.description && (
            <p className="text-sm text-gray-500 mt-0.5 truncate">{quest.description}</p>
          )}
        </div>
        <span className="text-xs font-bold text-amber-400 shrink-0 tabular-nums">
          +{quest.xp_value} XP
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-3">
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${badgeClass}`}>
          {categoryLabel}
        </span>

        {quest.deadline && (
          <span
            className={`text-xs px-2 py-0.5 rounded-full ${
              isOverdue
                ? 'bg-red-950/50 text-red-400'
                : 'bg-gray-800 text-gray-400'
            }`}
          >
            {isOverdue ? '⚠ Overdue · ' : ''}
            {new Date(quest.deadline).toLocaleDateString()}
          </span>
        )}

        {quest.is_preset && (
          <span className="text-xs text-gray-600">Preset</span>
        )}
      </div>
    </Link>
  )
}
