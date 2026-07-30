import type { Stat } from '@/types/app'
import type { LevelInfo } from '@/types/app'
import type { StatCategory } from '@/types/app'

type Props = {
  stat: Stat
  levelInfo: LevelInfo
}

// Static class strings keep Tailwind v4's content scanner happy
const CONFIG: Record<StatCategory, { label: string; icon: string; bar: string; text: string; border: string }> = {
  physical:  { label: 'Physical Health',  icon: '💪', bar: 'bg-physical',  text: 'text-physical',  border: 'border-physical' },
  mental:    { label: 'Mental Health',    icon: '🧠', bar: 'bg-mental',    text: 'text-mental',    border: 'border-mental' },
  financial: { label: 'Financial Health', icon: '💰', bar: 'bg-financial', text: 'text-financial', border: 'border-financial' },
  spiritual: { label: 'Spiritual Health', icon: '✨', bar: 'bg-spiritual', text: 'text-spiritual', border: 'border-spiritual' },
}

export function StatBar({ stat, levelInfo }: Props) {
  const cfg = CONFIG[stat.category as StatCategory]
  const { level, xpIntoLevel, xpForNextLevel, progressPct } = levelInfo

  return (
    <div className={`bg-gray-900 border ${cfg.border}/30 rounded-xl p-5 hover:border-opacity-60 transition-colors`}>
      {/* Header row */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <span className="text-xl" aria-hidden="true">{cfg.icon}</span>
          <span className={`text-sm font-semibold uppercase tracking-wider ${cfg.text}`}>
            {cfg.label}
          </span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-xs text-gray-500 uppercase tracking-wider">Lvl</span>
          <span className="text-2xl font-bold text-white tabular-nums">{level}</span>
        </div>
      </div>

      {/* XP progress bar */}
      <div className="h-2.5 bg-gray-800 rounded-full overflow-hidden mb-2">
        <div
          className={`h-full ${cfg.bar} rounded-full transition-all duration-700 ease-out`}
          style={{ width: `${progressPct}%` }}
          role="progressbar"
          aria-valuenow={xpIntoLevel}
          aria-valuemin={0}
          aria-valuemax={xpForNextLevel}
          aria-label={`${cfg.label} XP progress`}
        />
      </div>

      {/* XP numbers */}
      <div className="flex justify-between text-xs text-gray-500 tabular-nums">
        <span>{xpIntoLevel.toLocaleString()} XP</span>
        <span>{xpForNextLevel.toLocaleString()} XP to next level</span>
      </div>
    </div>
  )
}
