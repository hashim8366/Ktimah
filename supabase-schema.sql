-- ================================================================
-- Ktimah - Collective Quran Khatmah Platform
-- Supabase SQL Schema
-- Run these commands in your Supabase SQL Editor
-- ================================================================

-- ----------------------------------------------------------------
-- 1. USERS TABLE
-- Extends Supabase Auth (auth.users) with profile data
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  display_name TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles"
  ON public.users FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, display_name)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create profile
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ----------------------------------------------------------------
-- 2. KHATMAHS TABLE
-- Stores the main Khatmah sessions
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.khatmahs (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id     UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title          TEXT NOT NULL,
  division_type  TEXT NOT NULL CHECK (division_type IN ('surah', 'juz', 'hizb')),
  is_private     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at     TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Row Level Security
ALTER TABLE public.khatmahs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public khatmahs are viewable by everyone"
  ON public.khatmahs FOR SELECT
  USING (is_private = FALSE OR creator_id = auth.uid());

CREATE POLICY "Authenticated users can create khatmahs"
  ON public.khatmahs FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND creator_id = auth.uid());

CREATE POLICY "Creators can update their khatmahs"
  ON public.khatmahs FOR UPDATE
  USING (creator_id = auth.uid());

CREATE POLICY "Creators can delete their khatmahs"
  ON public.khatmahs FOR DELETE
  USING (creator_id = auth.uid());

-- Index for performance
CREATE INDEX IF NOT EXISTS idx_khatmahs_creator ON public.khatmahs(creator_id);


-- ----------------------------------------------------------------
-- 3. KHATMAH_PARTS TABLE
-- Stores individual parts of each Khatmah
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.khatmah_parts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  khatmah_id      UUID NOT NULL REFERENCES public.khatmahs(id) ON DELETE CASCADE,
  part_number     INTEGER NOT NULL,
  claimed_by      UUID REFERENCES public.users(id) ON DELETE SET NULL,
  status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reading', 'completed')),
  last_read_ayah  INTEGER,
  created_at      TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(khatmah_id, part_number)
);

-- Row Level Security
ALTER TABLE public.khatmah_parts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parts are viewable by everyone"
  ON public.khatmah_parts FOR SELECT
  USING (true);

CREATE POLICY "Khatmah creators can insert parts"
  ON public.khatmah_parts FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.khatmahs
      WHERE id = khatmah_id AND creator_id = auth.uid()
    )
    OR auth.uid() IS NOT NULL
  );

CREATE POLICY "Users can claim pending parts"
  ON public.khatmah_parts FOR UPDATE
  USING (
    -- Allow if user owns the part OR if they are claiming a pending part
    claimed_by = auth.uid()
    OR (status = 'pending' AND auth.uid() IS NOT NULL)
    OR EXISTS (
      SELECT 1 FROM public.khatmahs
      WHERE id = khatmah_id AND creator_id = auth.uid()
    )
  );

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_khatmah_parts_khatmah ON public.khatmah_parts(khatmah_id);
CREATE INDEX IF NOT EXISTS idx_khatmah_parts_claimed_by ON public.khatmah_parts(claimed_by);
CREATE INDEX IF NOT EXISTS idx_khatmah_parts_status ON public.khatmah_parts(status);


-- ----------------------------------------------------------------
-- 4. REALTIME - Enable for live updates on khatmah_parts
-- ----------------------------------------------------------------
-- Run this in SQL editor:
ALTER PUBLICATION supabase_realtime ADD TABLE public.khatmah_parts;


-- ----------------------------------------------------------------
-- 5. STORAGE (Optional - for future avatar uploads)
-- ----------------------------------------------------------------
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('avatars', 'avatars', true)
-- ON CONFLICT DO NOTHING;
