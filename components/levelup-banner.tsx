'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { StatCategory } from '@/types/app'

type Props = {
  level:    number
  category: StatCategory
}

// Static color classes so Tailwind v4 scanner picks them up
const COLORS: Record<StatCategory, { border: string; text: string; glow: string }> = {
  physical:  { border: 'border-physical',  text: 'text-physical',  glow: 'shadow-physical/30'  },
  mental:    { border: 'border-mental',    text: 'text-mental',    glow: 'shadow-mental/30'    },
  financial: { border: 'border-financial', text: 'text-financial', glow: 'shadow-financial/30' },
  spiritual: { border: 'border-spiritual', text: 'text-spiritual', glow: 'shadow-spiritual/30' },
}

const LABEL: Record<StatCategory, string> = {
  physical:  'Physical Health',
  mental:    'Mental Health',
  financial: 'Financial Health',
  spiritual: 'Spiritual Health',
}

export function LevelUpBanner({ level, category }: Props) {
  const router  = useRouter()
  const [show, setShow] = useState(true)
  const colors  = COLORS[category]

  // Clean the URL so refreshing doesn't re-show the banner
  useEffect(() => {
    router.replace('/dashboard')
  }, [router])

  if (!show) return null

  return (
    <div
      className={`relative mb-6 rounded-2xl border-2 ${colors.border} bg-gray-900 px-6 py-5 shadow-xl ${colors.glow} flex items-center gap-4`}
      role="status"
    >
      <span className="text-4xl select-none">⬆️</span>

      <div className="flex-1">
        <p className="text-xs text-gray-500 uppercase tracking-widest mb-0.5">Level Up!</p>
        <p className={`text-xl font-bold ${colors.text}`}>
          {LABEL[category]} — Level {level}
        </p>
      </div>

      <button
        onClick={() => setShow(false)}
        className="text-gray-600 hover:text-gray-300 transition-colors text-xl leading-none"
        aria-label="Dismiss"
      >
        ×
      </button>
    </div>
  )
}
