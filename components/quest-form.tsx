'use client'

import { useActionState, useState } from 'react'
import type { QuestFormState } from '@/lib/actions/quests'
import type { QuestType, StatCategory } from '@/types/app'

type InitialValues = {
  id?: string
  name?: string
  type?: QuestType
  stat_category?: StatCategory
  xp_value?: number
  description?: string | null
  deadline?: string | null
}

type Props = {
  action: (state: QuestFormState, formData: FormData) => Promise<QuestFormState>
  initialValues?: InitialValues
  submitLabel?: string
}

export function QuestForm({ action, initialValues, submitLabel = 'Save' }: Props) {
  const [state, formAction, isPending] = useActionState(action, null)
  const [questType, setQuestType] = useState<QuestType>(initialValues?.type ?? 'daily')

  return (
    <form action={formAction} className="space-y-5">
      {/* Hidden ID for edit mode */}
      {initialValues?.id && (
        <input type="hidden" name="id" value={initialValues.id} />
      )}

      {/* Quest type toggle */}
      <fieldset>
        <legend className="text-sm text-gray-300 mb-2">Quest Type</legend>
        <div className="flex gap-2">
          {(['daily', 'main'] as QuestType[]).map((t) => (
            <label
              key={t}
              className={[
                'flex-1 flex items-center justify-center py-2.5 rounded-lg border cursor-pointer transition-colors text-sm font-medium capitalize',
                questType === t
                  ? 'bg-gray-800 border-amber-400/50 text-white'
                  : 'bg-gray-900 border-gray-700 text-gray-400 hover:border-gray-600',
              ].join(' ')}
            >
              <input
                type="radio"
                name="type"
                value={t}
                checked={questType === t}
                onChange={() => setQuestType(t)}
                className="sr-only"
              />
              {t === 'daily' ? '🔁 Daily' : '🗺 Main'}
            </label>
          ))}
        </div>
      </fieldset>

      {/* Name */}
      <div>
        <label htmlFor="name" className="block text-sm text-gray-300 mb-1.5">
          Quest Name <span className="text-red-500">*</span>
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          defaultValue={initialValues?.name ?? ''}
          placeholder="e.g. Morning Run"
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50 transition-colors"
        />
      </div>

      {/* Stat Category */}
      <div>
        <label htmlFor="stat_category" className="block text-sm text-gray-300 mb-1.5">
          Stat Category <span className="text-red-500">*</span>
        </label>
        <select
          id="stat_category"
          name="stat_category"
          defaultValue={initialValues?.stat_category ?? 'physical'}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50 transition-colors"
        >
          <option value="physical">💪 Physical Health</option>
          <option value="mental">🧠 Mental Health</option>
          <option value="financial">💰 Financial Health</option>
          <option value="spiritual">✨ Spiritual Health</option>
        </select>
      </div>

      {/* XP Reward */}
      <div>
        <label htmlFor="xp_value" className="block text-sm text-gray-300 mb-1.5">
          XP Reward <span className="text-red-500">*</span>
        </label>
        <input
          id="xp_value"
          name="xp_value"
          type="number"
          required
          min={1}
          max={1000}
          defaultValue={initialValues?.xp_value ?? 10}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50 transition-colors"
        />
        <p className="text-xs text-gray-600 mt-1">Tip: daily habits ≈ 10–20 XP, big goals ≈ 50–200 XP</p>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="block text-sm text-gray-300 mb-1.5">
          Description <span className="text-gray-600 font-normal">(optional)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={2}
          defaultValue={initialValues?.description ?? ''}
          placeholder="What does completing this look like?"
          className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50 transition-colors resize-none"
        />
      </div>

      {/* Deadline — only for main quests */}
      {questType === 'main' && (
        <div>
          <label htmlFor="deadline" className="block text-sm text-gray-300 mb-1.5">
            Deadline <span className="text-gray-600 font-normal">(optional)</span>
          </label>
          <input
            id="deadline"
            name="deadline"
            type="date"
            defaultValue={initialValues?.deadline?.split('T')[0] ?? ''}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/50 transition-colors"
          />
        </div>
      )}

      {/* Error */}
      {state?.error && (
        <p className="text-red-400 text-sm bg-red-950/40 border border-red-900 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="w-full bg-amber-500 hover:bg-amber-400 disabled:bg-amber-800/50 disabled:cursor-not-allowed text-gray-950 font-bold py-2.5 rounded-lg transition-colors text-sm"
      >
        {isPending ? 'Saving…' : submitLabel}
      </button>
    </form>
  )
}
