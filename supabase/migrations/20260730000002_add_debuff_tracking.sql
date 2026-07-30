-- Track the last date a debuff was applied to each quest streak.
-- Prevents applying the same debuff multiple times in one UTC day.
ALTER TABLE public.streaks
  ADD COLUMN IF NOT EXISTS last_debuff_applied date DEFAULT NULL;
