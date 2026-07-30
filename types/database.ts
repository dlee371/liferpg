// Hand-written to match the initial schema.
// Replace by running: npx supabase gen types typescript --project-id <id> > types/database.ts

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          username?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      stats: {
        Row: {
          id: string
          user_id: string
          category: 'physical' | 'mental' | 'financial' | 'spiritual'
          total_xp: number
          current_level: number
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          category: 'physical' | 'mental' | 'financial' | 'spiritual'
          total_xp?: number
          current_level?: number
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          category?: 'physical' | 'mental' | 'financial' | 'spiritual'
          total_xp?: number
          current_level?: number
          updated_at?: string
        }
      }
      quests: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          type: 'daily' | 'main'
          stat_category: 'physical' | 'mental' | 'financial' | 'spiritual'
          xp_value: number
          is_active: boolean
          deadline: string | null
          is_preset: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          type: 'daily' | 'main'
          stat_category: 'physical' | 'mental' | 'financial' | 'spiritual'
          xp_value: number
          is_active?: boolean
          deadline?: string | null
          is_preset?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          type?: 'daily' | 'main'
          stat_category?: 'physical' | 'mental' | 'financial' | 'spiritual'
          xp_value?: number
          is_active?: boolean
          deadline?: string | null
          is_preset?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      quest_logs: {
        Row: {
          id: string
          user_id: string
          quest_id: string
          completed_at: string
          xp_awarded: number
          stat_category: string
        }
        Insert: {
          id?: string
          user_id: string
          quest_id: string
          completed_at?: string
          xp_awarded: number
          stat_category: string
        }
        Update: {
          id?: string
          user_id?: string
          quest_id?: string
          completed_at?: string
          xp_awarded?: number
          stat_category?: string
        }
      }
      streaks: {
        Row: {
          id: string
          user_id: string
          quest_id: string
          current_streak: number
          longest_streak: number
          last_completed_date: string | null
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          quest_id: string
          current_streak?: number
          longest_streak?: number
          last_completed_date?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          quest_id?: string
          current_streak?: number
          longest_streak?: number
          last_completed_date?: string | null
          updated_at?: string
        }
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
