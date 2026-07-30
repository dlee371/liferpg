-- ============================================================
-- LifeRPG — Initial Schema
-- Run this in the Supabase SQL Editor (or via Supabase CLI)
-- ============================================================

-- profiles: extends auth.users, one row per user
CREATE TABLE public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username    TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- stats: four life-stat rows per user
CREATE TABLE public.stats (
  id            UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category      TEXT        NOT NULL CHECK (category IN ('physical','mental','financial','spiritual')),
  total_xp      INTEGER     NOT NULL DEFAULT 0 CHECK (total_xp >= 0),
  current_level INTEGER     NOT NULL DEFAULT 1 CHECK (current_level >= 1),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, category)
);

-- quests: quest definitions (daily + main, preset + user-created)
CREATE TABLE public.quests (
  id            UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name          TEXT        NOT NULL,
  description   TEXT,
  type          TEXT        NOT NULL CHECK (type IN ('daily','main')),
  stat_category TEXT        NOT NULL CHECK (stat_category IN ('physical','mental','financial','spiritual')),
  xp_value      INTEGER     NOT NULL CHECK (xp_value > 0),
  is_active     BOOLEAN     NOT NULL DEFAULT true,
  deadline      TIMESTAMPTZ,
  is_preset     BOOLEAN     NOT NULL DEFAULT false,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- quest_logs: immutable completion records (never update/delete)
CREATE TABLE public.quest_logs (
  id            UUID        NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  quest_id      UUID        NOT NULL REFERENCES public.quests(id) ON DELETE CASCADE,
  completed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  xp_awarded    INTEGER     NOT NULL CHECK (xp_awarded > 0),
  stat_category TEXT        NOT NULL
);

-- streaks: current + longest streak per (user, quest)
CREATE TABLE public.streaks (
  id                   UUID    NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id              UUID    NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  quest_id             UUID    NOT NULL REFERENCES public.quests(id) ON DELETE CASCADE,
  current_streak       INTEGER NOT NULL DEFAULT 0,
  longest_streak       INTEGER NOT NULL DEFAULT 0,
  last_completed_date  DATE,
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, quest_id)
);

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX idx_stats_user_id          ON public.stats(user_id);
CREATE INDEX idx_quests_user_id         ON public.quests(user_id);
CREATE INDEX idx_quests_user_active     ON public.quests(user_id, is_active);
CREATE INDEX idx_quest_logs_user_id     ON public.quest_logs(user_id);
CREATE INDEX idx_quest_logs_quest_id    ON public.quest_logs(quest_id);
CREATE INDEX idx_quest_logs_completed   ON public.quest_logs(completed_at DESC);
CREATE INDEX idx_streaks_user_quest     ON public.streaks(user_id, quest_id);

-- ============================================================
-- Row Level Security
-- ============================================================
ALTER TABLE public.profiles   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stats       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quests      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quest_logs  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streaks     ENABLE ROW LEVEL SECURITY;

-- profiles (keyed on id, not user_id)
CREATE POLICY "profiles_select" ON public.profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY "profiles_insert" ON public.profiles FOR INSERT WITH CHECK (id = auth.uid());
CREATE POLICY "profiles_update" ON public.profiles FOR UPDATE USING (id = auth.uid());

-- stats
CREATE POLICY "stats_select" ON public.stats FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "stats_insert" ON public.stats FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "stats_update" ON public.stats FOR UPDATE USING (user_id = auth.uid());

-- quests
CREATE POLICY "quests_select" ON public.quests FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "quests_insert" ON public.quests FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "quests_update" ON public.quests FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "quests_delete" ON public.quests FOR DELETE USING (user_id = auth.uid());

-- quest_logs (insert-only for users — no update/delete to preserve history)
CREATE POLICY "quest_logs_select" ON public.quest_logs FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "quest_logs_insert" ON public.quest_logs FOR INSERT WITH CHECK (user_id = auth.uid());

-- streaks
CREATE POLICY "streaks_select" ON public.streaks FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "streaks_insert" ON public.streaks FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "streaks_update" ON public.streaks FOR UPDATE USING (user_id = auth.uid());
