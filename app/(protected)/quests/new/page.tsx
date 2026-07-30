import Link from 'next/link'
import { createQuest } from '@/lib/actions/quests'
import { QuestForm } from '@/components/quest-form'

export default function NewQuestPage() {
  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/quests" className="text-gray-500 hover:text-white transition-colors text-sm">
          ← Back
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">New Quest</h1>
          <p className="text-sm text-gray-500">Define a new habit or goal</p>
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
        <QuestForm action={createQuest} submitLabel="Create Quest" />
      </div>
    </div>
  )
}
