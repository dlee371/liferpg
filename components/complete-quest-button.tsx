'use client'

import { useActionState } from 'react'
import { completeQuest } from '@/lib/actions/quests'
import type { CompleteQuestState } from '@/lib/actions/quests'

type Props = {
  questId:          string
  xpValue:          number
  isDaily:          boolean
  isCompletedToday: boolean
  currentStreak:    number
  longestStreak:    number
}

export function CompleteQuestButton({
  questId,
  xpValue,
  isDaily,
  isCompletedToday,
  currentStreak,
  longestStreak,
}: Props) {
  const [state, formAction, isPending] = useActionState<CompleteQuestState, FormData>(
    completeQuest,
    null
  )

  const alreadyDone = isDaily && isCompletedToday

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
      {/* Header row */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-300">Complete Quest</h2>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          {currentStreak > 0 && (
            <span className="text-amber-400 font-medium">🔥 {currentStreak} day streak</span>
          )}
          {longestStreak > 1 && (
            <span>Best: {longestStreak}</span>
          )}
        </div>
      </div>

      {/* Error from action */}
      {state?.error && state.error !== 'Already completed today' && (
        <p className="text-red-400 text-sm bg-red-950/40 border border-red-900 rounded-lg px-3 py-2 mb-3">
          {state.error}
        </p>
      )}

      {alreadyDone ? (
        <div className="w-full text-center py-3 rounded-xl bg-green-950/30 border border-green-900 text-green-400 text-sm font-medium">
          ✓ Completed today — come back tomorrow
        </div>
      ) : (
        <form action={formAction}>
          <input type="hidden" name="quest_id" value={questId} />
          <button
            type="submit"
            disabled={isPending}
            className="w-full bg-amber-500 hover:bg-amber-400 disabled:bg-amber-800/50 disabled:cursor-not-allowed text-gray-950 font-bold py-3 rounded-xl transition-colors text-sm"
          >
            {isPending ? 'Completing…' : `Complete Quest · +${xpValue} XP`}
          </button>
        </form>
      )}
    </div>
  )
}
