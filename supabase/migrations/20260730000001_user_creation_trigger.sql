-- ============================================================
-- LifeRPG — User creation trigger
-- Fires after a new row is inserted into auth.users.
-- Creates: profile, 4 stat rows, 7 seed daily quests + streak rows.
-- SECURITY DEFINER lets the function bypass RLS during signup.
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  qid UUID;
BEGIN
  -- 1. Profile
  INSERT INTO public.profiles (id)
  VALUES (NEW.id);

  -- 2. Four stat rows
  INSERT INTO public.stats (user_id, category, total_xp, current_level)
  VALUES
    (NEW.id, 'physical',  0, 1),
    (NEW.id, 'mental',    0, 1),
    (NEW.id, 'financial', 0, 1),
    (NEW.id, 'spiritual', 0, 1);

  -- 3. Seed daily quests (is_preset = true) + matching streak rows
  -- Physical
  INSERT INTO public.quests (user_id, name, description, type, stat_category, xp_value, is_preset)
  VALUES (NEW.id, 'Morning Workout', 'Any exercise for 20+ minutes', 'daily', 'physical', 20, true)
  RETURNING id INTO qid;
  INSERT INTO public.streaks (user_id, quest_id) VALUES (NEW.id, qid);

  INSERT INTO public.quests (user_id, name, description, type, stat_category, xp_value, is_preset)
  VALUES (NEW.id, 'Walk 7,000 Steps', 'Hit your daily step goal', 'daily', 'physical', 15, true)
  RETURNING id INTO qid;
  INSERT INTO public.streaks (user_id, quest_id) VALUES (NEW.id, qid);

  -- Mental
  INSERT INTO public.quests (user_id, name, description, type, stat_category, xp_value, is_preset)
  VALUES (NEW.id, 'Meditate', '10+ minutes of meditation or breathwork', 'daily', 'mental', 10, true)
  RETURNING id INTO qid;
  INSERT INTO public.streaks (user_id, quest_id) VALUES (NEW.id, qid);

  INSERT INTO public.quests (user_id, name, description, type, stat_category, xp_value, is_preset)
  VALUES (NEW.id, 'Read 20 Pages', 'Read any book for 20+ pages', 'daily', 'mental', 15, true)
  RETURNING id INTO qid;
  INSERT INTO public.streaks (user_id, quest_id) VALUES (NEW.id, qid);

  -- Financial
  INSERT INTO public.quests (user_id, name, description, type, stat_category, xp_value, is_preset)
  VALUES (NEW.id, 'Log Expenses', 'Record all spending for the day', 'daily', 'financial', 10, true)
  RETURNING id INTO qid;
  INSERT INTO public.streaks (user_id, quest_id) VALUES (NEW.id, qid);

  -- Spiritual
  INSERT INTO public.quests (user_id, name, description, type, stat_category, xp_value, is_preset)
  VALUES (NEW.id, 'Journaling', 'Write in your journal for 5+ minutes', 'daily', 'spiritual', 10, true)
  RETURNING id INTO qid;
  INSERT INTO public.streaks (user_id, quest_id) VALUES (NEW.id, qid);

  INSERT INTO public.quests (user_id, name, description, type, stat_category, xp_value, is_preset)
  VALUES (NEW.id, 'Gratitude Practice', 'Write 3 things you are grateful for', 'daily', 'spiritual', 10, true)
  RETURNING id INTO qid;
  INSERT INTO public.streaks (user_id, quest_id) VALUES (NEW.id, qid);

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger fires once per new user
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
